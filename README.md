# fullstack-turbo

Monorepo dùng [Turborepo](https://turbo.build) quản lý **backend NestJS** và **frontend React (Vite)**.

## Yêu cầu

- **Node.js** ≥ 20
- **npm** (phiên bản khớp `packageManager` trong `package.json`)

## Cấu trúc thư mục

```
apps/
  api/    # NestJS — API HTTP
  web/    # React + TypeScript + Vite — giao diện
```

## Cài đặt

Từ thư mục gốc của repo:

```bash
npm install
```

## Scripts (root)

| Lệnh | Mô tả |
|------|--------|
| `npm run dev` | Chạy song song `dev` của tất cả package (API + web) qua Turbo |
| `npm run build` | Build production cho toàn monorepo |
| `npm run lint` | Chạy ESLint trên các package |
| `npm run start:api` | Chỉ chạy API (Nest) |
| `npm run start:web` | Chỉ chạy frontend (Vite dev server) |

## Chạy phát triển

```bash
npm run dev
```

- **Frontend:** thường là `http://localhost:5173` (Vite).
- **API:** `http://localhost:3000` (Nest), trừ khi đổi `PORT`.

Kiểm tra nhanh API: mở `http://localhost:3000/health` — phản hồi JSON `{ "status": "ok" }`.

## Biến môi trường (API)

| Biến | Mô tả | Mặc định |
|------|--------|----------|
| `PORT` | Cổng HTTP của Nest | `3000` |
| `CORS_ORIGIN` | Origin được phép gọi API (CORS) | `http://localhost:5173` |

## Công nghệ

- **Orchestration:** Turborepo
- **Backend:** NestJS
- **Frontend:** React, TypeScript, Vite

Chi tiết từng app có thể xem trong `apps/api/README.md` và `apps/web/README.md` (nếu có).
