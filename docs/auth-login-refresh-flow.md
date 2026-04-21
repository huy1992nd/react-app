# Luồng đăng nhập, access token và refresh token

Tài liệu này mô tả cách **backend** cấp token và **phía React (FE)** cần lưu gì, gọi API khi nào — phù hợp khi bạn đang học React.

---

## Hai loại token

| Token | Dùng để | Gửi lên server như thế nào |
|--------|---------|----------------------------|
| **access token** | Gọi API được bảo vệ (`GET /auth/me`, …) | Header: `Authorization: Bearer <access_token>` |
| **refresh token** | Chỉ để xin cặp token mới khi access hết hạn | Body JSON: `POST /auth/refresh` với `{ "refresh_token": "..." }` |

**Lưu ý:** Không gửi refresh token trong header `Authorization`. Chỉ access token mới là Bearer.

---

## Sơ đồ tổng quan

```mermaid
sequenceDiagram
  participant User as Người dùng
  participant FE as React (FE)
  participant API as Backend API

  User->>FE: Nhập email / mật khẩu
  FE->>API: POST /auth/login
  API-->>FE: access_token, refresh_token, user
  FE->>FE: Lưu token + user (state / storage)

  FE->>API: GET /auth/me (Authorization: Bearer access_token)
  API-->>FE: 200 + dữ liệu user

  Note over FE,API: Khi access_token hết hạn hoặc API trả 401

  FE->>API: POST /auth/refresh { refresh_token }
  API-->>FE: access_token, refresh_token mới, user
  FE->>FE: Cập nhật token đã lưu
  FE->>API: Gọi lại request ban đầu (Bearer access_token mới)
```

---

## Luồng chi tiết sau khi đăng nhập thành công

```mermaid
flowchart TD
  A[POST /auth/login thành công] --> B[Lưu access_token và refresh_token]
  B --> C[Mỗi request API cần auth: gắn Bearer access_token]

  C --> D{Response?}
  D -->|200| E[Xử lý dữ liệu bình thường]
  D -->|401| F[Có refresh_token?]

  F -->|Không| G[Đăng xuất / về trang login]
  F -->|Có| H[POST /auth/refresh với refresh_token]

  H --> I{Refresh OK?}
  I -->|Có| J[Lưu access + refresh mới]
  J --> K[Retry request cũ với access mới]
  I -->|Không| G
```

---

## Phía React cần “cắm” vào đâu?

Bạn không bắt buộc dùng đúng tên file sau — quan trọng là **vị trí** trong ứng dụng:

### 1. Sau khi login thành công

- **Đâu:** Handler submit form đăng nhập (ví dụ trong component `LoginPage` hoặc hàm `login()` trong `AuthProvider`).
- **Làm gì:** Lưu `access_token`, `refresh_token` (và có thể `user`) vào:
  - **state React** (`useState` / context), và/hoặc
  - **`localStorage` / `sessionStorage`** nếu muốn giữ sau khi F5 (cân nhắc bảo mật với XSS).

### 2. Mỗi lần gọi API cần đăng nhập

- **Đâu:** Một chỗ tập trung — **HTTP client** (axios instance, hoặc hàm `fetch` bọc sẵn) trong `api/client.ts` (hoặc tương tự).
- **Làm gì:** Tự động thêm header:
  - `Authorization: Bearer <access_token>`  
  Lấy token từ context hoặc từ nơi bạn đã lưu ở bước 1.

### 3. Khi nhận 401 Unauthorized (đây là “điểm refresh” quan trọng)

- **Đâu:** Cùng file client (axios **response interceptor**, hoặc `fetch` bọc trong `try/catch` kiểm tra `response.status === 401`).
- **Làm gì:**
  1. **Không** vội chuyển về login nếu bạn còn `refresh_token`.
  2. Gọi `POST /auth/refresh` với body `{ "refresh_token": "..." }`.
  3. Nếu thành công: cập nhật `access_token` và `refresh_token` mới vào chỗ đã lưu, rồi **gửi lại** request vừa bị 401 (một lần) với Bearer mới.
  4. Nếu refresh cũng lỗi (401/…): xóa session, đưa user về trang login.

### 4. (Tuỳ chọn) Refresh trước khi hết hạn

- **Đâu:** `useEffect` trong layout đã đăng nhập, hoặc timer, hoặc khi decode JWT và thấy `exp` sắp tới.
- **Làm gì:** Gọi `POST /auth/refresh` định kỳ hoặc khi còn vài phút — giảm số lần user gặp 401 giữa chừng.

### 5. Đăng xuất

- **Đâu:** Nút “Đăng xuất”.
- **Làm gì:** Xóa `access_token` và `refresh_token` khỏi state/storage; xóa header mặc định trên client nếu có.

---

## Mapping nhanh: file / khái niệm React thường gặp

| Vị trí trong app | Việc cần làm |
|-------------------|----------------|
| `AuthProvider` (Context) | Giữ `user`, `accessToken`, `refreshToken`; hàm `login`, `logout`, có thể `setTokens` sau refresh |
| `api/client.ts` | Base URL, gắn Bearer, xử lý 401 → refresh → retry |
| `ProtectedRoute` | Chưa có token → redirect `/login` |
| Form login | Gọi `POST /auth/login`, dispatch vào Context |

---

## Endpoint backend (tham chiếu)

- `POST /auth/login` — body: `{ "email", "password" }` → `access_token`, `refresh_token`, `user`
- `POST /auth/refresh` — body: `{ "refresh_token" }` → cùng cấu trúc như login
- `GET /auth/me` — header Bearer **access_token**

Chi tiết request/response xem Swagger tại `/api` khi chạy server API.

---

## Một lỗi thường gặp khi học

- Gửi **refresh token** trong header `Authorization` → backend từ chối (access JWT phải có `typ: 'access'`).
- Gọi refresh **song song** nhiều lần khi nhiều request cùng 401 → nên **hàng đợi** (chỉ một request refresh, các request khác chờ token mới rồi retry).

---

*Tài liệu này chỉ mô tả luồng; cách triển khai chi tiết trong repo có thể khác tên file nhưng vẫn theo các “điểm cắm” ở trên.*
