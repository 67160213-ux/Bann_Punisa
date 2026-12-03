# Punisa Resident — Full-Stack Property Management Platform

แพลตฟอร์มเว็บไซต์และระบบบริหารจัดการหอพัก อพาร์ทเม้นท์ คอนโด และทาวน์เฮาส์ในเครือ **ภูณิศา เรสซิเดนท์ (Punisa Resident)** บางแสน จ.ชลบุรี

## Technology Stack
- **Frontend:** Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, Lucide Icons
- **Backend:** Next.js Route Handlers (REST API), Zod Validation, Jose JWT + Bcryptjs RBAC
- **Database:** PostgreSQL + Prisma ORM (32 Tables)
- **Testing:** Vitest

## Installation Guide
1. ติดตั้ง Dependencies:
   ```bash
   npm install
   ```
2. ตั้งค่าไฟล์ `.env` (ดูตัวอย่างใน `.env.example`) หรือเริ่ม PostgreSQL ผ่าน Docker:
   ```bash
   docker compose up -d
   ```
   *(หรือสำหรับการพัฒนาในเครื่อง: `npx prisma dev -n punisa -P 5432`)*
3. สร้างตารางฐานข้อมูลและ Seed ข้อมูลเริ่มต้น:
   ```bash
   npx prisma db push
   npx prisma db seed
   ```
4. รันเซิร์ฟเวอร์พัฒนา:
   ```bash
   npm run dev
   ```

## Default Test Accounts (จาก Seed Data)
- **Super Admin:** `superadmin@punisaresident.com` / `Admin@1234`
- **Admin:** `admin@punisaresident.com` / `Admin@1234`
- **Staff:** `staff@punisaresident.com` / `Staff@1234`
- **Accountant:** `accountant@punisaresident.com` / `Account@1234`
- **Customer:** `customer@punisaresident.com` / `Customer@1234`

## Main API Endpoints
- `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET|PATCH /api/auth/me`
- `GET|POST /api/properties`, `GET|PATCH|DELETE /api/properties/:id`
- `GET|POST /api/rooms`, `GET /api/rooms/availability`, `GET|PATCH /api/rooms/:id`
- `GET|POST /api/bookings`, `PATCH /api/bookings/:id/status`
- `GET|POST /api/payments`, `PATCH /api/payments/:id/verify`
- `GET|POST /api/maintenance`, `PATCH /api/maintenance/:id`
- `GET|POST|PATCH /api/reviews`, `GET|POST|PATCH|DELETE /api/faqs`, `GET|POST|PATCH /api/contact`
- `GET /api/reports`, `POST /api/upload`, `POST /api/ai/assistant`
