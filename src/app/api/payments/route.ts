import { NextRequest, NextResponse } from "next/server";
import { BookingStatus, PaymentMethod, PaymentStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { FINANCE_ROLES, requireApiAuth, writeAuditLog } from "@/lib/rbac";
import { paymentSubmitSchema } from "@/validations";
import { generateCode } from "@/lib/utils";

export async function GET() {
  const auth = await requireApiAuth();
  if ("error" in auth) return auth.error;

  const isFinance = FINANCE_ROLES.includes(auth.session.role);
  if (!isFinance && !auth.session.customerId) {
    return NextResponse.json({ payments: [] });
  }

  const payments = await prisma.payment.findMany({
    where: {
      deletedAt: null,
      ...(isFinance
        ? {}
        : {
            booking: {
              customerId: auth.session.customerId!,
            },
          }),
    },
    include: {
      booking: {
        select: {
          id: true,
          bookingNumber: true,
          guestName: true,
          property: { select: { nameTh: true } },
        },
      },
      invoice: { select: { id: true, invoiceNumber: true, totalAmount: true } },
      receipt: true,
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ payments });
}

export async function POST(req: NextRequest) {
  const auth = await requireApiAuth();
  if ("error" in auth) return auth.error;

  try {
    const body = await req.json();
    const parsed = paymentSubmitSchema.safeParse({
      ...body,
      amount: Number(body.amount),
    });

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "ข้อมูลการชำระเงินไม่ถูกต้อง" },
        { status: 400 }
      );
    }

    const data = parsed.data;
    if (data.transactionRef) {
      const dup = await prisma.payment.findUnique({
        where: { transactionRef: data.transactionRef },
      });
      if (dup) {
        return NextResponse.json(
          { error: "หมายเลขอ้างอิงธุรกรรมนี้ถูกใช้แล้ว" },
          { status: 409 }
        );
      }
    }

    // Never mark verified merely from slip upload; require admin/gateway verification
    const status = PaymentStatus.SUBMITTED;

    const payment = await prisma.$transaction(async (tx) => {
      const p = await tx.payment.create({
        data: {
          paymentNumber: generateCode("PAY"),
          bookingId: data.bookingId || null,
          invoiceId: data.invoiceId || null,
          amount: data.amount,
          method: data.method as PaymentMethod,
          status,
          slipUrl: data.slipUrl || null,
          transactionRef: data.transactionRef || null,
          paidAt: new Date(),
        },
      });

      if (data.bookingId) {
        await tx.booking.update({
          where: { id: data.bookingId },
          data: { status: BookingStatus.PAYMENT_VERIFICATION },
        });
      }

      return p;
    });

    await writeAuditLog({
      userId: auth.session.userId,
      action: "SUBMIT_PAYMENT",
      entity: "payments",
      entityId: payment.id,
      details: `${payment.paymentNumber} (${payment.amount} THB)`,
    });

    return NextResponse.json({ payment }, { status: 201 });
  } catch (error) {
    console.error("POST /api/payments error:", error);
    return NextResponse.json({ error: "ไม่สามารถบันทึกข้อมูลการชำระเงินได้" }, { status: 500 });
  }
}
