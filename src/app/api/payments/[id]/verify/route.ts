import { NextRequest, NextResponse } from "next/server";
import { BookingStatus, InvoiceStatus, PaymentStatus, RoomStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { FINANCE_ROLES, requireApiAuth, writeAuditLog } from "@/lib/rbac";
import { generateCode } from "@/lib/utils";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiAuth(FINANCE_ROLES);
  if ("error" in auth) return auth.error;

  const { id } = await context.params;
  const body = await req.json();
  const action = body.action as "APPROVE" | "REJECT";

  const payment = await prisma.payment.findUnique({
    where: { id },
    include: {
      booking: { include: { customer: true } },
      invoice: true,
    },
  });

  if (!payment) {
    return NextResponse.json({ error: "ไม่พบรายการชำระเงิน" }, { status: 404 });
  }

  const result = await prisma.$transaction(async (tx) => {
    if (action === "APPROVE") {
      const updated = await tx.payment.update({
        where: { id },
        data: {
          status: PaymentStatus.VERIFIED,
          verifiedById: auth.session.userId,
          verifiedAt: new Date(),
        },
      });

      if (payment.invoiceId && payment.invoice) {
        const newPaid = payment.invoice.paidAmount + payment.amount;
        await tx.invoice.update({
          where: { id: payment.invoiceId },
          data: {
            paidAmount: newPaid,
            status: newPaid >= payment.invoice.totalAmount ? InvoiceStatus.PAID : InvoiceStatus.PARTIAL,
          },
        });
      }

      if (payment.bookingId && payment.booking) {
        await tx.booking.update({
          where: { id: payment.bookingId },
          data: { status: BookingStatus.CONFIRMED },
        });
        await tx.room.update({
          where: { id: payment.booking.roomId },
          data: { status: RoomStatus.RESERVED },
        });

        if (payment.booking.customer?.userId) {
          await tx.notification.create({
            data: {
              userId: payment.booking.customer.userId,
              title: "ยืนยันการชำระเงินสำเร็จ",
              message: `รายการ ${payment.paymentNumber} ได้รับการตรวจสอบแล้ว การจอง ${payment.booking.bookingNumber} ยืนยันเรียบร้อย`,
              type: "PAYMENT",
              link: "/customer/payments",
            },
          });
        }
      }

      const existingReceipt = await tx.receipt.findUnique({ where: { paymentId: payment.id } });
      if (!existingReceipt) {
        await tx.receipt.create({
          data: {
            receiptNumber: generateCode("REC"),
            paymentId: payment.id,
            amount: payment.amount,
            issuedTo: payment.booking?.guestName || "ลูกค้าภูณิศา เรสซิเดนท์",
          },
        });
      }

      return updated;
    } else {
      const updated = await tx.payment.update({
        where: { id },
        data: {
          status: PaymentStatus.REJECTED,
          verifiedById: auth.session.userId,
          verifiedAt: new Date(),
          rejectionReason: body.reason || "หลักฐานการชำระเงินไม่ถูกต้อง",
        },
      });

      if (payment.bookingId) {
        await tx.booking.update({
          where: { id: payment.bookingId },
          data: { status: BookingStatus.AWAITING_PAYMENT },
        });
      }

      return updated;
    }
  });

  await writeAuditLog({
    userId: auth.session.userId,
    action: `PAYMENT_${action}`,
    entity: "payments",
    entityId: id,
  });

  return NextResponse.json({ payment: result });
}
