import {
  PrismaClient,
  RoleCode,
  PropertyType,
  RoomCategory,
  RoomStatus,
  BookingType,
  BookingStatus,
  PaymentMethod,
  PaymentStatus,
  InvoiceStatus,
  MeterType,
  MaintenanceStatus,
  MaintenancePriority,
} from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding Punisa Resident database...");

  // 1. Roles & Permissions
  const rolesData: { code: RoleCode; name: string; description: string }[] = [
    { code: RoleCode.SUPER_ADMIN, name: "Super Admin", description: "เข้าถึงทุกระบบ จัดการ Admin และตั้งค่าระบบ" },
    { code: RoleCode.ADMIN, name: "Administrator", description: "จัดการโครงการ ห้องพัก การจอง ผู้เช่า และการเงิน" },
    { code: RoleCode.STAFF, name: "Staff", description: "จัดการการจอง รับเรื่องแจ้งซ่อม และติดต่อผู้เช่า" },
    { code: RoleCode.ACCOUNTANT, name: "Accountant", description: "จัดการใบแจ้งหนี้ ตรวจสอบการชำระเงิน และดูรายงานการเงิน" },
    { code: RoleCode.CUSTOMER, name: "Customer", description: "จัดการบัญชีตัวเอง จองห้องพัก ดูประวัติ และแจ้งซ่อม" },
  ];

  const roleMap: Record<string, string> = {};
  for (const r of rolesData) {
    const role = await prisma.role.upsert({
      where: { code: r.code },
      update: { name: r.name, description: r.description },
      create: r,
    });
    roleMap[r.code] = role.id;
  }

  const defaultPermissions: { role: RoleCode; resource: string; action: string }[] = [
    { role: RoleCode.SUPER_ADMIN, resource: "*", action: "*" },
    { role: RoleCode.ADMIN, resource: "properties", action: "manage" },
    { role: RoleCode.ADMIN, resource: "rooms", action: "manage" },
    { role: RoleCode.ADMIN, resource: "bookings", action: "manage" },
    { role: RoleCode.ADMIN, resource: "payments", action: "manage" },
    { role: RoleCode.ADMIN, resource: "maintenance", action: "manage" },
    { role: RoleCode.ADMIN, resource: "reports", action: "read" },
    { role: RoleCode.STAFF, resource: "bookings", action: "manage" },
    { role: RoleCode.STAFF, resource: "maintenance", action: "manage" },
    { role: RoleCode.ACCOUNTANT, resource: "payments", action: "verify" },
    { role: RoleCode.ACCOUNTANT, resource: "invoices", action: "manage" },
    { role: RoleCode.ACCOUNTANT, resource: "reports", action: "read" },
    { role: RoleCode.CUSTOMER, resource: "bookings", action: "create_own" },
    { role: RoleCode.CUSTOMER, resource: "maintenance", action: "create_own" },
  ];

  for (const p of defaultPermissions) {
    await prisma.permission.upsert({
      where: {
        roleId_resource_action: {
          roleId: roleMap[p.role],
          resource: p.resource,
          action: p.action,
        },
      },
      update: {},
      create: {
        roleId: roleMap[p.role],
        resource: p.resource,
        action: p.action,
      },
    });
  }

  // 2. Users
  const adminHash = await bcrypt.hash("Admin@1234", 10);
  const staffHash = await bcrypt.hash("Staff@1234", 10);
  const accountHash = await bcrypt.hash("Account@1234", 10);
  const customerHash = await bcrypt.hash("Customer@1234", 10);

  await prisma.user.upsert({
    where: { email: "superadmin@punisaresident.com" },
    update: {},
    create: {
      email: "superadmin@punisaresident.com",
      passwordHash: adminHash,
      fullName: "ผู้ดูแลระบบสูงสุด ภูณิศา",
      phone: "081-910-2002",
      roleId: roleMap[RoleCode.SUPER_ADMIN],
    },
  });

  const adminUser = await prisma.user.upsert({
    where: { email: "admin@punisaresident.com" },
    update: {},
    create: {
      email: "admin@punisaresident.com",
      passwordHash: adminHash,
      fullName: "ผู้จัดการโครงการ ภูณิศา",
      phone: "038-395-160",
      roleId: roleMap[RoleCode.ADMIN],
    },
  });

  const staffUser = await prisma.user.upsert({
    where: { email: "staff@punisaresident.com" },
    update: {},
    create: {
      email: "staff@punisaresident.com",
      passwordHash: staffHash,
      fullName: "เจ้าหน้าที่ดูแลหอพักและช่าง",
      phone: "086-324-1177",
      roleId: roleMap[RoleCode.STAFF],
    },
  });

  await prisma.user.upsert({
    where: { email: "accountant@punisaresident.com" },
    update: {},
    create: {
      email: "accountant@punisaresident.com",
      passwordHash: accountHash,
      fullName: "ฝ่ายบัญชีและการเงิน ภูณิศา",
      phone: "038-395-160",
      roleId: roleMap[RoleCode.ACCOUNTANT],
    },
  });

  const customerUser = await prisma.user.upsert({
    where: { email: "customer@punisaresident.com" },
    update: {},
    create: {
      email: "customer@punisaresident.com",
      passwordHash: customerHash,
      fullName: "นภัสสร ใจดี",
      phone: "089-123-4567",
      roleId: roleMap[RoleCode.CUSTOMER],
    },
  });

  const customerProfile = await prisma.customer.upsert({
    where: { userId: customerUser.id },
    update: {},
    create: {
      userId: customerUser.id,
      address: "169 ถ.ลงหาดบางแสน ต.แสนสุข อ.เมือง จ.ชลบุรี 20131",
      emergencyContact: "สมชาย ใจดี",
      emergencyPhone: "081-555-9999",
      lineId: "@naphatsorn",
    },
  });

  // 3. Facilities
  const facilitiesList = [
    { nameTh: "เครื่องปรับอากาศ", nameEn: "Air Conditioning", icon: "Wind", category: "ROOM" },
    { nameTh: "เฟอร์นิเจอร์บิวท์อิน", nameEn: "Built-in Furniture", icon: "BedDouble", category: "ROOM" },
    { nameTh: "โทรทัศน์", nameEn: "Television", icon: "Tv", category: "ROOM" },
    { nameTh: "ตู้เย็น", nameEn: "Refrigerator", icon: "Refrigerator", category: "ROOM" },
    { nameTh: "เครื่องทำน้ำอุ่น", nameEn: "Water Heater", icon: "Droplets", category: "ROOM" },
    { nameTh: "Wi-Fi ความเร็วสูง / LAN", nameEn: "High-Speed Wi-Fi & LAN", icon: "Wifi", category: "ROOM" },
    { nameTh: "ระบบคีย์การ์ด / สแกนนิ้ว", nameEn: "Keycard & Finger Scan", icon: "KeyRound", category: "SECURITY" },
    { nameTh: "กล้องวงจรปิด CCTV", nameEn: "24/7 CCTV", icon: "Camera", category: "SECURITY" },
    { nameTh: "รปภ. และแม่บ้าน 24 ชม.", nameEn: "24/7 Security & Housekeeping", icon: "ShieldCheck", category: "SECURITY" },
    { nameTh: "ที่จอดรถกว้างขวาง", nameEn: "Parking Lot", icon: "Car", category: "BUILDING" },
    { nameTh: "เครื่องซักผ้าหยอดเหรียญ", nameEn: "Coin Washing Machine", icon: "WashingMachine", category: "BUILDING" },
    { nameTh: "ตู้น้ำดื่มหยอดเหรียญ", nameEn: "Drinking Water Dispenser", icon: "GlassWater", category: "BUILDING" },
  ];

  const facilityMap: Record<string, string> = {};
  for (const f of facilitiesList) {
    const fac = await prisma.facility.upsert({
      where: { nameEn: f.nameEn },
      update: f,
      create: f,
    });
    facilityMap[f.nameEn] = fac.id;
  }

  // 4. Properties (7 authentic Punisa Resident properties)
  const propertiesData = [
    {
      slug: "greenplace",
      nameTh: "กรีนเพลส อพาร์ทเม้นท์",
      nameEn: "Green Place Apartment",
      propertyType: PropertyType.FEMALE_DORM,
      tagline: "หอพักหญิงมาตรฐาน พม. บรรยากาศร่มรื่น ปลอดภัย ถนนมาบมะยม",
      description:
        "กรีนเพลส อพาร์ทเม้นท์ หอพักหญิงในเครือภูณิศา เรสซิเดนท์ ตั้งอยู่บนถนนมาบมะยม ใกล้มหาวิทยาลัยบูรพาเพียง 5 นาที ห้องพักสะอาด กว้างขวาง เฟอร์นิเจอร์บิวท์อินครบครัน พร้อมระบบคีย์การ์ด กล้องวงจรปิด และเจ้าหน้าที่ดูแลตลอด 24 ชั่วโมง",
      address: "ถนนมาบมะยม ต.แสนสุข อ.เมือง จ.ชลบุรี 20130",
      subdistrict: "แสนสุข",
      district: "เมืองชลบุรี",
      phone: "038-395-160, 081-910-2002",
      lineId: "@baanpunisa",
      facebookUrl: "https://www.facebook.com/Tati0099/",
      tiktokHandle: "punisa.resident",
      latitude: 13.275055,
      longitude: 100.931929,
      mapEmbedUrl:
        "https://www.google.com/maps/embed?pb=!1m14!1m8!1m3!1d7766.41227402318!2d100.931929!3d13.275055!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3102b4e30f4c558d%3A0xdd50365e10e091df!2z4LiB4Lij4Li14LiZ4LmA4Lie4Lil4LiqIOC4muC4suC4h-C5geC4quC4mSAoR3JlZW4gUGxhY2Up!5e0!3m2!1sth!2sth!4v1746413670510!5m2!1sth!2sth",
      coverImage: "/images/punisa/greenplace.jpg",
      supportsDaily: false,
      supportsMonthly: true,
      minPriceMonthly: 3500,
      isFeatured: true,
      sortOrder: 1,
      genderRule: "FEMALE_ONLY",
      roomTypes: [
        { name: "ห้องเดี่ยว (Single Room)", category: RoomCategory.SINGLE, sizeSqm: 26, maxGuests: 2, monthlyPrice: 3500, depositAmount: 5000 },
        { name: "ห้องคู่ (Double 1 Bed + 1 Living)", category: RoomCategory.DOUBLE, sizeSqm: 36, maxGuests: 4, monthlyPrice: 4800, depositAmount: 7000 },
      ],
    },
    {
      slug: "baanpunisa",
      nameTh: "บ้านภูณิศา",
      nameEn: "Baan Punisa",
      propertyType: PropertyType.MIXED_DORM,
      tagline: "หอพักชายและหญิงแยกอาคารชัดเจน ซอยคอนโดเคียงมอ ใกล้ม.บูรพา",
      description:
        "บ้านภูณิศา หอพักมาตรฐานกระทรวง พม. แยกอาคารหอพักชายและหอพักหญิงอย่างชัดเจนตามพระราชบัญญัติหอพัก ตั้งอยู่ซอยคอนโดเคียงมอ ถนนมาบมะยม เดินทางไป ม.บูรพา สะดวกสบาย มีทั้งห้องเดี่ยวและห้องคู่",
      address: "108/7-8 ซอยคอนโดเคียงมอ ถนนมาบมะยม ต.แสนสุข อ.เมือง จ.ชลบุรี 20130",
      subdistrict: "แสนสุข",
      district: "เมืองชลบุรี",
      phone: "038-395-160, 081-910-2002",
      lineId: "@baanpunisa",
      facebookUrl: "https://www.facebook.com/Tati0099/",
      tiktokHandle: "punisa.resident",
      latitude: 13.273617,
      longitude: 100.929992,
      mapEmbedUrl:
        "https://www.google.com/maps/embed?pb=!1m14!1m8!1m3!1d7766.458259147817!2d100.929992!3d13.273617!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3102b4e3c872df9f%3A0xf0b1d502e4d63b48!2z4Lia4LmJ4Liy4LiZ4Lig4Li54LiT4Li04Lio4LiyIEJhYW5wdW5pc2E!5e0!3m2!1sth!2sth!4v1746414200166!5m2!1sth!2sth",
      coverImage: "/images/punisa/baanpunisa.jpg",
      supportsDaily: false,
      supportsMonthly: true,
      minPriceMonthly: 3200,
      isFeatured: true,
      sortOrder: 2,
      genderRule: "SEPARATE_BUILDINGS",
      roomTypes: [
        { name: "ห้องเดี่ยว (Single Standard)", category: RoomCategory.STANDARD, sizeSqm: 25.2, maxGuests: 2, monthlyPrice: 3200, depositAmount: 5000 },
        { name: "ห้องพิเศษ (Special Room)", category: RoomCategory.SPECIAL, sizeSqm: 34, maxGuests: 3, monthlyPrice: 4200, depositAmount: 6000 },
        { name: "ห้องคู่ (Double Suite)", category: RoomCategory.DOUBLE, sizeSqm: 40, maxGuests: 4, monthlyPrice: 5000, depositAmount: 7500 },
      ],
    },
    {
      slug: "punisavilla",
      nameTh: "ภูณิศาวิลล่า",
      nameEn: "Punisa Villa",
      propertyType: PropertyType.FEMALE_DORM,
      tagline: "หอพักหญิงสไตล์วิลล่า เงียบสงบ เป็นส่วนตัว ซอยคอนโดเคียงมอ",
      description:
        "ภูณิศาวิลล่า หอพักหญิงระดับพรีเมียมในเครือภูณิศา เน้นความเงียบสงบและความปลอดภัยสูงสุด เหมาะสำหรับนิสิตหญิงและผู้ที่ต้องการความเป็นส่วนตัวในการอ่านหนังสือและพักผ่อน",
      address: "ซอยคอนโดเคียงมอ ถนนมาบมะยม ต.แสนสุข อ.เมือง จ.ชลบุรี 20130",
      subdistrict: "แสนสุข",
      district: "เมืองชลบุรี",
      phone: "038-395-160, 086-324-1177",
      lineId: "@baanpunisa",
      facebookUrl: "https://www.facebook.com/Tati0099/",
      tiktokHandle: "punisa.resident",
      latitude: 13.273578,
      longitude: 100.929647,
      mapEmbedUrl:
        "https://www.google.com/maps/embed?pb=!1m14!1m8!1m3!1d7766.459506242308!2d100.92964700000002!3d13.273578!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3102b56fc0fbfa39%3A0xcc19a2a3abf95290!2z4Lir4Lit4Lie4Lix4LiB4Lig4Li54LiT4Li04Lio4Liy4Lin4Li04Lil4Lil4LmI4Liy!5e0!3m2!1sth!2sth!4v1746414281816!5m2!1sth!2sth",
      coverImage: "/images/punisa/punisavilla.jpg",
      supportsDaily: false,
      supportsMonthly: true,
      minPriceMonthly: 3800,
      isFeatured: true,
      sortOrder: 3,
      genderRule: "FEMALE_ONLY",
      roomTypes: [
        { name: "ห้องเดี่ยววิลล่า (Single)", category: RoomCategory.SINGLE, sizeSqm: 28, maxGuests: 2, monthlyPrice: 3800, depositAmount: 5500 },
        { name: "ห้องคู่สวีท (Double)", category: RoomCategory.DOUBLE, sizeSqm: 38, maxGuests: 4, monthlyPrice: 5000, depositAmount: 7500 },
      ],
    },
    {
      slug: "onesaensuk",
      nameTh: "วันแสนสุข อพาร์ทเม้นท์",
      nameEn: "One Saensuk Bangsaen",
      propertyType: PropertyType.APARTMENT,
      tagline: "ห้องพักรายวันและรายเดือน รีโนเวทใหม่ สไตล์โมเดิร์น ถนนหลังวัดกลางดอน",
      description:
        "วันแสนสุข บางแสน ให้บริการทั้งห้องพักรายวันสำหรับนักท่องเที่ยว/ผู้ปกครอง และห้องพักรายเดือนรีโนเวทใหม่ทั้งหมด ตกแต่งสไตล์โมเดิร์น ห้องกว้างขวาง อยู่สบาย พร้อมสิ่งอำนวยความสะดวกครบครัน",
      address: "ถนนหลังวัดกลางดอน ต.แสนสุข อ.เมือง จ.ชลบุรี 20130",
      subdistrict: "แสนสุข",
      district: "เมืองชลบุรี",
      phone: "038-110-038, 081-910-2002",
      lineId: "@one85",
      facebookUrl: "https://www.facebook.com/Tati0099/",
      tiktokHandle: "onesaensuk85",
      latitude: 13.284014,
      longitude: 100.935823,
      mapEmbedUrl:
        "https://www.google.com/maps/embed?pb=!1m14!1m8!1m3!1d7766.125668200877!2d100.935823!3d13.284014!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3102b5d8a3b2521b%3A0xb2b94fdb9f794eed!2z4Lin4Lix4LiZ4LmB4Liq4LiZ4Liq4Li44LiCIChPbmVzYWVuc3VrIEJhbmdzYWVuKQ!5e0!3m2!1sth!2sth!4v1746626265879!5m2!1sth!2sth",
      coverImage: "https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=1200&q=80",
      supportsDaily: true,
      supportsMonthly: true,
      minPriceDaily: 690,
      minPriceMonthly: 4200,
      isFeatured: true,
      sortOrder: 4,
      genderRule: "MIXED",
      roomTypes: [
        { name: "ห้องพักรายวัน (Daily Modern)", category: RoomCategory.DAILY, sizeSqm: 28, maxGuests: 2, dailyPrice: 690, monthlyPrice: 4500, depositAmount: 500 },
        { name: "ห้องพักรายเดือน (Monthly Renovated)", category: RoomCategory.MONTHLY, sizeSqm: 30, maxGuests: 2, monthlyPrice: 4200, depositAmount: 6000 },
        { name: "ห้องพิเศษโมเดิร์น (Special Suite)", category: RoomCategory.SPECIAL, sizeSqm: 38, maxGuests: 4, dailyPrice: 990, monthlyPrice: 5500, depositAmount: 8000 },
      ],
    },
    {
      slug: "the-beach-bangsaen",
      nameTh: "เดอะบีช บางแสน คอนโด",
      nameEn: "The Beach Bangsaen Condo",
      propertyType: PropertyType.CONDO,
      tagline: "คอนโดห้องพักรายวัน ใกล้หาดบางแสน สิ่งอำนวยความสะดวกครบระดับโรงแรม",
      description:
        "เดอะบีช บางแสน คอนโด ให้บริการห้องพักรายวันบรรยากาศรีสอร์ท ใกล้ชายหาดบางแสน ร้านอาหาร และแหล่งท่องเที่ยว เหมาะสำหรับการพักผ่อนในวันหยุด",
      address: "ต.แสนสุข อ.เมือง จ.ชลบุรี 20130",
      subdistrict: "แสนสุข",
      district: "เมืองชลบุรี",
      phone: "038-110-038, 081-910-2002",
      lineId: "@one85",
      coverImage: "https://images.unsplash.com/photo-1512918728675-ed5a9ecdebfd?auto=format&fit=crop&w=1200&q=80",
      supportsDaily: true,
      supportsMonthly: false,
      minPriceDaily: 950,
      isFeatured: true,
      sortOrder: 5,
      genderRule: "MIXED",
      roomTypes: [
        { name: "คอนโดรายวัน Standard", category: RoomCategory.DAILY, sizeSqm: 32, maxGuests: 2, dailyPrice: 950, depositAmount: 500 },
        { name: "คอนโดรายวัน Special Sea Breeze", category: RoomCategory.SPECIAL, sizeSqm: 42, maxGuests: 4, dailyPrice: 1350, depositAmount: 1000 },
      ],
    },
    {
      slug: "baan-fahkram",
      nameTh: "บ้านฟ้าคราม",
      nameEn: "Baan Fahkram",
      propertyType: PropertyType.MIXED_DORM,
      tagline: "หอพักรวมบรรยากาศอบอุ่น ราคาย่อมเยา ใกล้มหาวิทยาลัยบูรพา",
      description:
        "บ้านฟ้าคราม หอพักรวมในเครือภูณิศา ตอบโจทย์นิสิตนักศึกษาและคนทำงานที่ต้องการห้องพักสะอาด ปลอดภัย ในราคาคุ้มค่า",
      address: "ต.แสนสุข อ.เมือง จ.ชลบุรี 20130",
      subdistrict: "แสนสุข",
      district: "เมืองชลบุรี",
      phone: "038-395-160, 081-910-2002",
      lineId: "@baanpunisa",
      coverImage: "https://images.unsplash.com/photo-1493809842364-78817add7ffb?auto=format&fit=crop&w=1200&q=80",
      supportsDaily: false,
      supportsMonthly: true,
      minPriceMonthly: 3200,
      isFeatured: false,
      sortOrder: 6,
      genderRule: "MIXED",
      roomTypes: [
        { name: "ห้องมาตรฐาน (Standard)", category: RoomCategory.STANDARD, sizeSqm: 25, maxGuests: 2, monthlyPrice: 3200, depositAmount: 4500 },
      ],
    },
    {
      slug: "punisa-town",
      nameTh: "ภูณิศาทาวน์ (ทาวน์เฮาส์)",
      nameEn: "Punisa Townhouse",
      propertyType: PropertyType.TOWNHOUSE,
      tagline: "ทาวน์เฮาส์ 2 ชั้น ใกล้ประตูหน้า ม.บูรพา 350 เมตร มิเตอร์น้ำ-ไฟหลวง",
      description:
        "ภูณิศาทาวน์ ทาวน์เฮาส์ 2 ชั้น ขนาด 18 ตารางวา แบบ 2 ห้องนอน 2 ห้องน้ำ 1 ห้องโถงใหญ่ ทำเลเดินไปประตูหน้า ม.บูรพา เพียง 350 เมตร ใกล้ 7-11 ห้างแหลมทอง และ รพ.ม.บูรพา จ่ายค่าน้ำ-ค่าไฟตามมิเตอร์หลวง",
      address: "ใกล้ประตูหน้า ม.บูรพา ต.แสนสุข อ.เมือง จ.ชลบุรี 20130",
      subdistrict: "แสนสุข",
      district: "เมืองชลบุรี",
      phone: "038-395-160, 081-910-2002",
      lineId: "@baanpunisa",
      coverImage: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80",
      supportsDaily: false,
      supportsMonthly: true,
      minPriceMonthly: 8500,
      isFeatured: false,
      sortOrder: 7,
      genderRule: "MIXED",
      roomTypes: [
        { name: "ทาวน์เฮาส์ 2 ห้องนอน 2 ห้องน้ำ", category: RoomCategory.TOWNHOUSE, sizeSqm: 72, maxGuests: 4, monthlyPrice: 8500, depositAmount: 15000, waterRatePerUnit: 18, electricRatePerUnit: 5 },
      ],
    },
  ];

  const createdRooms: { id: string; propertyId: string; roomTypeId: string; roomNumber: string; monthlyPrice: number; dailyPrice: number | null }[] = [];

  for (const pData of propertiesData) {
    const { roomTypes, genderRule, ...propFields } = pData;
    const property = await prisma.property.upsert({
      where: { slug: propFields.slug },
      update: propFields,
      create: propFields,
    });

    const building = await prisma.building.upsert({
      where: { propertyId_code: { propertyId: property.id, code: "A" } },
      update: { name: "อาคาร A", genderRule, totalFloors: 3 },
      create: {
        propertyId: property.id,
        name: "อาคาร A",
        code: "A",
        genderRule,
        totalFloors: 3,
      },
    });

    const floor1 = await prisma.floor.upsert({
      where: { buildingId_floorNumber: { buildingId: building.id, floorNumber: 1 } },
      update: {},
      create: { buildingId: building.id, floorNumber: 1, name: "ชั้น 1" },
    });
    const floor2 = await prisma.floor.upsert({
      where: { buildingId_floorNumber: { buildingId: building.id, floorNumber: 2 } },
      update: {},
      create: { buildingId: building.id, floorNumber: 2, name: "ชั้น 2" },
    });

    for (let idx = 0; idx < roomTypes.length; idx++) {
      const rtData = roomTypes[idx];
      let rt = await prisma.roomType.findFirst({
        where: { propertyId: property.id, name: rtData.name },
      });
      if (!rt) {
        rt = await prisma.roomType.create({
          data: {
            propertyId: property.id,
            ...rtData,
          },
        });
      }

      // Create 2 sample rooms per room type
      for (let rIdx = 1; rIdx <= 2; rIdx++) {
        const floor = rIdx === 1 ? floor1 : floor2;
        const roomNumber = `${rIdx}0${idx + 1}`;
        const room = await prisma.room.upsert({
          where: { buildingId_roomNumber: { buildingId: building.id, roomNumber } },
          update: {},
          create: {
            propertyId: property.id,
            buildingId: building.id,
            floorId: floor.id,
            roomTypeId: rt.id,
            roomNumber,
            status: RoomStatus.AVAILABLE,
          },
        });

        createdRooms.push({
          id: room.id,
          propertyId: property.id,
          roomTypeId: rt.id,
          roomNumber: room.roomNumber,
          monthlyPrice: rt.monthlyPrice || 4000,
          dailyPrice: rt.dailyPrice,
        });

        // Room images
        const existingImg = await prisma.roomImage.findFirst({ where: { roomId: room.id } });
        if (!existingImg) {
          await prisma.roomImage.create({
            data: {
              roomId: room.id,
              url: propFields.coverImage || "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1200&q=80",
              caption: `${propFields.nameTh} - ห้อง ${roomNumber}`,
              isPrimary: true,
            },
          });
        }

        // Link facilities
        const coreFacs = ["Air Conditioning", "Built-in Furniture", "High-Speed Wi-Fi & LAN", "Keycard & Finger Scan", "24/7 CCTV"];
        for (const fName of coreFacs) {
          if (facilityMap[fName]) {
            await prisma.roomFacility.upsert({
              where: { roomId_facilityId: { roomId: room.id, facilityId: facilityMap[fName] } },
              update: {},
              create: { roomId: room.id, facilityId: facilityMap[fName] },
            });
          }
        }

        // Utility meters
        for (const mType of [MeterType.WATER, MeterType.ELECTRICITY]) {
          await prisma.utilityMeter.upsert({
            where: { roomId_meterType: { roomId: room.id, meterType: mType } },
            update: {},
            create: {
              roomId: room.id,
              meterType: mType,
              meterNumber: `${propFields.slug.slice(0, 3).toUpperCase()}-${roomNumber}-${mType[0]}`,
            },
          });
        }
      }
    }
  }

  // 5. Sample Booking, Tenant, Invoice, Payment, Receipt, Maintenance for Customer
  if (createdRooms.length > 0) {
    const sampleRoom = createdRooms[0];
    const bookingCount = await prisma.booking.count();
    if (bookingCount === 0) {
      const booking = await prisma.booking.create({
        data: {
          bookingNumber: "BK-202611-0001",
          propertyId: sampleRoom.propertyId,
          roomTypeId: sampleRoom.roomTypeId,
          roomId: sampleRoom.id,
          customerId: customerProfile.id,
          bookingType: BookingType.MONTHLY,
          status: BookingStatus.CONFIRMED,
          checkInDate: new Date("2026-11-01"),
          checkOutDate: new Date("2027-05-01"),
          guestsCount: 1,
          guestName: customerUser.fullName,
          guestEmail: customerUser.email,
          guestPhone: customerUser.phone || "089-123-4567",
          guestLineId: "@naphatsorn",
          baseAmount: sampleRoom.monthlyPrice,
          depositAmount: 5000,
          totalAmount: sampleRoom.monthlyPrice + 5000,
        },
      });

      await prisma.room.update({
        where: { id: sampleRoom.id },
        data: { status: RoomStatus.OCCUPIED },
      });

      await prisma.tenant.create({
        data: {
          customerId: customerProfile.id,
          roomId: sampleRoom.id,
          contractNumber: "CT-202611-0001",
          startDate: new Date("2026-11-01"),
          endDate: new Date("2027-05-01"),
          monthlyRent: sampleRoom.monthlyPrice,
          depositPaid: 5000,
        },
      });

      const invoice = await prisma.invoice.create({
        data: {
          invoiceNumber: "INV-202611-0001",
          bookingId: booking.id,
          billingMonth: "2026-11",
          dueDate: new Date("2026-11-05"),
          subtotal: sampleRoom.monthlyPrice + 5000,
          totalAmount: sampleRoom.monthlyPrice + 5000,
          paidAmount: sampleRoom.monthlyPrice + 5000,
          status: InvoiceStatus.PAID,
          items: {
            create: [
              { description: "ค่าเช่าห้องพักเดือน พ.ย. 2569", quantity: 1, unitPrice: sampleRoom.monthlyPrice, totalPrice: sampleRoom.monthlyPrice, itemType: "RENT" },
              { description: "เงินประกันห้องพัก", quantity: 1, unitPrice: 5000, totalPrice: 5000, itemType: "DEPOSIT" },
            ],
          },
        },
      });

      const payment = await prisma.payment.create({
        data: {
          paymentNumber: "PAY-202611-0001",
          bookingId: booking.id,
          invoiceId: invoice.id,
          amount: sampleRoom.monthlyPrice + 5000,
          method: PaymentMethod.BANK_TRANSFER,
          status: PaymentStatus.VERIFIED,
          paidAt: new Date("2026-11-01T10:30:00Z"),
          verifiedById: adminUser.id,
          verifiedAt: new Date("2026-11-01T11:00:00Z"),
        },
      });

      await prisma.receipt.create({
        data: {
          receiptNumber: "REC-202611-0001",
          paymentId: payment.id,
          amount: payment.amount,
          issuedTo: customerUser.fullName,
        },
      });

      await prisma.maintenanceRequest.create({
        data: {
          ticketNumber: "MT-202611-0001",
          propertyId: sampleRoom.propertyId,
          roomId: sampleRoom.id,
          requesterName: customerUser.fullName,
          requesterPhone: customerUser.phone || "089-123-4567",
          category: "AC",
          title: "ล้างแอร์ประจำรอบ",
          description: "แอร์ไม่ค่อยเย็น อยากให้ช่างเข้ามาตรวจเช็กและล้างทำความสะอาดครับ",
          priority: MaintenancePriority.MEDIUM,
          status: MaintenanceStatus.IN_PROGRESS,
          assignedToId: staffUser.id,
        },
      });

      await prisma.expense.create({
        data: {
          propertyId: sampleRoom.propertyId,
          category: "MAINTENANCE",
          title: "ค่าบำรุงรักษาเครื่องปรับอากาศและระบบคีย์การ์ด",
          amount: 2400,
          expenseDate: new Date("2026-11-10"),
          vendor: "บริษัท บางแสนแอร์เซอร์วิส จำกัด",
        },
      });
    }
  }

  // 6. FAQs (from reference website)
  const faqsData = [
    { question: "ไกลไหมคะจากมหาวิทยาลัยบูรพา?", answer: "ใกล้มากครับ ใช้เวลาเดินทางเพียง 5 นาทีเท่านั้น (ภูณิศาทาวน์เดินเพียง 350 เมตร)", category: "LOCATION", sortOrder: 1 },
    { question: "สัญญาเช่ารายเดือนนานเท่าไหร่?", answer: "มีให้เลือกแบบสัญญาเช่า 6 เดือน และ 12 เดือนครับ สำหรับผู้เข้าพักระยะสั้นสามารถเลือกพักรายวันที่ One Saensuk หรือ The Beach Bangsaen ได้", category: "CONTRACT", sortOrder: 2 },
    { question: "ราคาค่าเช่าห้องเดือนละเท่าไหร่?", answer: "แบบห้องเดี่ยวและห้องคู่เริ่มต้นประมาณ 3,200 - 5,000 บาท/เดือน ขึ้นอยู่กับโครงการและขนาดห้อง", category: "PRICING", sortOrder: 3 },
    { question: "อยู่ได้ห้องละกี่คน?", answer: "รองรับ 1–4 ท่านตามประเภทห้อง (ห้องเดี่ยว 1-2 ท่าน, ห้องคู่ 2-4 ท่าน แยกสัดส่วนห้องนอนและห้องนั่งเล่น)", category: "ROOM", sortOrder: 4 },
    { question: "มีระบบรักษาความปลอดภัยอย่างไรบ้าง?", answer: "หอพักในเครือได้รับการรับรองตาม พ.ร.บ. หอพัก (พม.) แยกหอชาย-หญิงชัดเจน มีระบบ Key Card / Finger Scan กล้องวงจรปิด CCTV และ รปภ. 24 ชั่วโมง", category: "SECURITY", sortOrder: 5 },
  ];

  const faqCount = await prisma.faq.count();
  if (faqCount === 0) {
    await prisma.faq.createMany({ data: faqsData });
  }

  // 7. Reviews
  const reviewCount = await prisma.review.count();
  if (reviewCount === 0) {
    const props = await prisma.property.findMany({ take: 4 });
    if (props.length > 0) {
      await prisma.review.createMany({
        data: [
          { propertyId: props[0].id, reviewerName: "นิสิต ม.บูรพา ปี 3", rating: 5, comment: "ห้องสะอาด เงียบสงบ เดินทางไปมอสะดวกมาก พี่เจ้าหน้าที่ดูแลดีตลอดครับ", isApproved: true },
          { propertyId: props[1 % props.length].id, reviewerName: "คุณพิมพ์ชนก", rating: 5, comment: "ปลอดภัยมาก แยกหอหญิงชัดเจน ระบบคีย์การ์ดและกล้องวงจรปิดครบอุ่นใจเลยค่ะ", isApproved: true },
          { propertyId: props[2 % props.length].id, reviewerName: "คุณธนกฤต", rating: 4, comment: "พักรายวันที่วันแสนสุข ห้องกว้าง สไตล์โมเดิร์น จอดรถสะดวก ใกล้ร้านอาหาร", isApproved: true },
        ],
      });
    }
  }

  // 8. Legal Website Pages
  const legalPages = [
    { slug: "privacy-policy", title: "นโยบายความเป็นส่วนตัว (Privacy Policy)", content: "ภูณิศา เรสซิเดนท์ ให้ความสำคัญกับการคุ้มครองข้อมูลส่วนบุคคลตาม พ.ร.บ. คุ้มครองข้อมูลส่วนบุคคล (PDPA) ข้อมูลการจองและการยืนยันตัวตนจะใช้เพื่อการให้บริการที่พักเท่านั้น" },
    { slug: "cookie-policy", title: "นโยบายคุกกี้ (Cookie Policy)", content: "เว็บไซต์ใช้คุกกี้ที่จำเป็นสำหรับการเข้าสู่ระบบ ความปลอดภัย และจดจำการตั้งค่าของผู้ใช้งาน" },
    { slug: "terms", title: "ข้อกำหนดและเงื่อนไขการใช้บริการ (Terms & Conditions)", content: "ผู้เข้าพักตกลงปฏิบัติตามระเบียบหอพักตาม พ.ร.บ. หอพัก และกฎของแต่ละโครงการอย่างเคร่งครัด" },
    { slug: "booking-policy", title: "นโยบายการจองห้องพัก (Booking Policy)", content: "การจองห้องพักจะมีผลสมบูรณ์เมื่อผู้จองชำระเงินค่ามัดจำและได้รับการยืนยันจากผู้ดูแลโครงการ" },
    { slug: "cancellation-policy", title: "นโยบายการยกเลิกการจอง (Cancellation Policy)", content: "สามารถแจ้งยกเลิกหรือเลื่อนวันเข้าพักล่วงหน้าอย่างน้อย 7 วันก่อนวันเช็คอิน ตามเงื่อนไขของแต่ละประเภทห้อง" },
  ];

  for (const page of legalPages) {
    await prisma.websitePage.upsert({
      where: { slug: page.slug },
      update: {},
      create: page,
    });
  }

  // 9. Settings
  const settingsData = [
    { key: "site_name", value: "Punisa Resident (ภูณิศา เรสซิเดนท์)", group: "GENERAL", description: "ชื่อเว็บไซต์" },
    { key: "hq_address", value: "108/7-8 ซอยคอนโดเคียงมอ ถนนมาบมะยม ต.แสนสุข อ.เมือง จ.ชลบุรี 20130", group: "CONTACT", description: "ที่อยู่สำนักงานใหญ่" },
    { key: "hq_phone", value: "038-395-160, 081-910-2002, 086-324-1177", group: "CONTACT", description: "เบอร์ติดต่อหลัก" },
    { key: "hq_email", value: "office.punisa@gmail.com", group: "CONTACT", description: "อีเมลติดต่อ" },
    { key: "bank_info", value: "ธนาคารกสิกรไทย บัญชี บจก. ภูณิศา เรสซิเดนท์ (กรุณาติดต่อเจ้าหน้าที่เพื่อรับเลขที่บัญชีล่าสุด)", group: "FINANCE", description: "ข้อมูลบัญชีโอนเงิน" },
  ];

  for (const s of settingsData) {
    await prisma.setting.upsert({
      where: { key: s.key },
      update: {},
      create: s,
    });
  }

  console.log("Seeding completed successfully!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
