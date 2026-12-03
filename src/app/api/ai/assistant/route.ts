import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const message = String(body.message || "").trim();
    const budget = body.budget ? Number(body.budget) : null;
    const guests = body.guests ? Number(body.guests) : null;
    const rentalType = body.rentalType as "DAILY" | "MONTHLY" | undefined;

    const properties = await prisma.property.findMany({
      where: { deletedAt: null, isPublished: true },
      include: {
        roomTypes: { where: { deletedAt: null } },
      },
      orderBy: { sortOrder: "asc" },
    });

    const lower = message.toLowerCase();

    // Room recommendation mode
    if (budget || guests || rentalType || lower.includes("แนะนำ") || lower.includes("งบ") || lower.includes("รายวัน") || lower.includes("รายเดือน")) {
      const wantDaily = rentalType === "DAILY" || lower.includes("รายวัน");
      const recommendations = properties
        .filter((p) => (wantDaily ? p.supportsDaily : true))
        .flatMap((p) =>
          p.roomTypes
            .filter((rt) => {
              const price = wantDaily ? rt.dailyPrice : rt.monthlyPrice;
              if (!price) return false;
              if (budget && price > budget) return false;
              if (guests && rt.maxGuests < guests) return false;
              return true;
            })
            .map((rt) => ({
              propertyName: p.nameTh,
              propertySlug: p.slug,
              roomTypeName: rt.name,
              price: wantDaily ? rt.dailyPrice : rt.monthlyPrice,
              unit: wantDaily ? "บาท/คืน" : "บาท/เดือน",
              maxGuests: rt.maxGuests,
              sizeSqm: rt.sizeSqm,
            }))
        )
        .slice(0, 4);

      if (recommendations.length > 0) {
        const lines = recommendations.map(
          (r) =>
            `• ${r.propertyName} — ${r.roomTypeName} (${r.price?.toLocaleString()} ${r.unit}, พักได้สูงสุด ${r.maxGuests} ท่าน)`
        );
        return NextResponse.json({
          reply: `ขอแนะนำห้องพักในเครือภูณิศาที่ตรงกับความต้องการของคุณครับ:\n${lines.join("\n")}\n\nสามารถกดดูรายละเอียดหรือตรวจสอบห้องว่างเพื่อจองออนไลน์ได้เลยครับ`,
          recommendations,
        });
      }
    }

    if (lower.includes("จอง") || lower.includes("ขั้นตอน")) {
      return NextResponse.json({
        reply:
          "ขั้นตอนการจองห้องพักออนไลน์:\n1. เลือกโครงการและประเภทห้องที่ต้องการ\n2. ระบุวันเข้าพักและวันออกเพื่อตรวจสอบห้องว่างแบบ Real-time\n3. กรอกข้อมูลผู้จองและยืนยันเพื่อรับหมายเลขการจอง (BK-...)\n4. ชำระเงิน/อัปโหลดสลิปในระบบเพื่อให้เจ้าหน้าที่ตรวจสอบและยืนยันสิทธิ์ครับ",
      });
    }

    if (lower.includes("ติดต่อ") || lower.includes("โทร") || lower.includes("ไลน์") || lower.includes("line")) {
      return NextResponse.json({
        reply:
          "สามารถติดต่อสำนักงานใหญ่ ภูณิศา เรสซิเดนท์ ได้ที่:\n• โทร: 038-395-160, 081-910-2002, 086-324-1177\n• Line ID: @baanpunisa (เครือภูณิศา) หรือ @one85 (วันแสนสุข)\n• ที่ตั้ง: 108/7-8 ซ.คอนโดเคียงมอ ถ.มาบมะยม ต.แสนสุข จ.ชลบุรี",
      });
    }

    return NextResponse.json({
      reply:
        "สวัสดีครับ ยินดีต้อนรับสู่ Punisa Resident AI Assistant 🏠\nคุณสามารถสอบถามเรื่อง:\n• แนะนำห้องพักตามงบประมาณ (เช่น 'แนะนำห้องรายเดือนงบ 4000')\n• ห้องพักรายวัน (เช่น 'หาห้องรายวัน')\n• ขั้นตอนการจองห้องพัก\n• ข้อมูลการติดต่อและทำเลใกล้ม.บูรพา\nหากต้องการคุยกับเจ้าหน้าที่โดยตรง สามารถไปที่หน้า 'ติดต่อเรา' ได้เลยครับ",
    });
  } catch (error) {
    console.error("AI Assistant error:", error);
    return NextResponse.json({ error: "ระบบผู้ช่วย AI ขัดข้องชั่วคราว" }, { status: 500 });
  }
}
