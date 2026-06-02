# 📱 Zalo Mini App — Bình Dân Học Vụ Số

Đây là **bản Zalo Mini App** (chạy trong ứng dụng Zalo), **tái dùng backend** `/api` của dự án. Viết bằng **ZMP** (`zmp-ui`, `zmp-sdk`) + Vite + React.

> Hiện đã port các màn hình lõi: **Trang chủ, Thế giới, Kỹ năng (3 bước + cho nợ), Hồ sơ** và **đăng nhập Zalo** tự động. Các phần Game/AI/Chống lừa đảo/Leaderboard có thể port thêm sau (dùng đúng API như bản web).

## Bạn cần chuẩn bị
1. **Tài khoản Zalo Developer** → tạo ứng dụng tại https://developers.zalo.me → lấy **App ID** + **App Secret**.
2. Đăng ký **Mini App** tại https://mini.zalo.me (gắn với App ID ở trên) → lấy **Mini App ID**.
3. Cài **Zalo Mini App Studio** (hoặc dùng `zmp-cli`: `npm i -g zmp-cli`).
4. **Backend chạy public**: Mini App không proxy được như web dev — backend `/api` phải truy cập được qua HTTPS. Khi dev, dùng **ngrok/cloudflared** trỏ tới `http://localhost:5000`.

## Cấu hình
**Backend** (`backend/.env`):
```
ZALO_APP_ID=...           # từ developers.zalo.me
ZALO_APP_SECRET=...        # cần để đổi phone token lấy SĐT
```
**Mini App** (`miniapp/.env`):
```
VITE_API_BASE=https://<domain-backend-public>/api
```
Khai báo `<domain-backend-public>` vào **danh sách domain được phép** của Mini App (trong cấu hình trên mini.zalo.me) để Zalo cho phép gọi API ra ngoài.

## Chạy & xem thử
```bash
cd miniapp
npm install
cp .env.example .env        # sửa VITE_API_BASE
# Xem trong Zalo Mini App Studio / simulator:
npm run start               # = zmp start (cần zmp-cli + Studio)
# Build tĩnh (kiểm tra biên dịch, không có runtime Zalo):
npm run build               # ra ../www
```
> `npm run dev` (vite thường) mở được giao diện nhưng **các API Zalo (`getAccessToken`, `getPhoneNumber`) chỉ hoạt động bên trong Zalo** (Studio hoặc app thật). Ngoài Zalo sẽ không đăng nhập được.

## Luồng đăng nhập (đã hiện thực)
`miniapp/src/services/auth.ts` → `loginWithZalo()`:
1. `getAccessToken()` (zmp-sdk) lấy access token người dùng.
2. `getPhoneNumber()` (nếu user đồng ý) lấy **phone token**.
3. Gửi `{ accessToken, phoneToken }` lên `POST /api/auth/zalo-login`.
4. Backend xác minh với **Zalo Graph API** (`/me`, `/me/info`), tạo/cập nhật user theo `zaloId`, cấp **JWT** hệ thống → lưu `localStorage`, dùng cho mọi API tiếp theo.

> Để lấy được SĐT cần **liên kết Official Account (OA)** và xin quyền `scope.userPhonenumber` (Zalo duyệt).

## Triển khai chính thức
```bash
zmp login        # đăng nhập tài khoản Zalo Developer
zmp deploy       # đẩy bản test lên Mini App
```
Sau đó vào mini.zalo.me → tạo **phiên bản testing**, quét QR mở trong Zalo để test thật → khi ổn thì **gửi duyệt (review)** để phát hành.

## Việc còn lại (tùy chọn, không bắt buộc cho bản chạy đầu)
- Port màn hình **Game** (trả lời câu hỏi), **Hỏi Ong Số**, **Kiểm tra lừa đảo**, **Bảng xếp hạng** — logic API đã sẵn ở backend.
- Dùng **camera Zalo** (`zmp-sdk` chooseImage) cho bước thực hành thay vì "cho nợ".
- Lưu token bằng `zmp-sdk` storage thay cho `localStorage` nếu cần bền hơn.

## Mình (Claude) giúp được gì tiếp
- Port thêm màn hình Game/AI/Leaderboard sang Mini App.
- Hoàn thiện lấy SĐT + OA, xử lý quyền.
- **Không** thay bạn: tạo tài khoản Zalo, lấy App Secret, qua vòng duyệt, test trong Zalo thật.
