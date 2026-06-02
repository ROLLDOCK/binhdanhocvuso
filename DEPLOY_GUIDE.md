# 🚀 Hướng dẫn triển khai — Bình Dân Học Vụ Số

Mô hình: **Backend (Node + Express + Socket.IO)** chạy bằng **pm2**, **Frontend** build tĩnh do **Apache/Nginx** phục vụ và **proxy `/api`, `/uploads`, `/socket.io`** sang backend. MySQL dùng XAMPP hoặc MySQL server.

## 1. Yêu cầu máy chủ
- Node.js 18+ và npm
- MySQL 8 (hoặc MariaDB) — tạo database `binhdanhocvuso`
- pm2: `npm i -g pm2`
- Apache (đã bật `mod_proxy`, `mod_proxy_http`, `mod_proxy_wstunnel`, `mod_rewrite`) hoặc Nginx

## 2. Lấy mã nguồn & cấu hình
```bash
git clone https://github.com/ROLLDOCK/binhdanhocvuso.git
cd binhdanhocvuso
npm install                       # zod (shared) + công cụ

# Backend
cd backend
cp .env.example .env
#  - DATABASE_URL trỏ tới MySQL production
#  - JWT_SECRET / JWT_REFRESH_SECRET: tạo chuỗi mạnh:
#      node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
#  - GOOGLE_GENERATIVE_AI_API_KEY: key Gemini có quota (để bật AI)
#  - FRONTEND_URL: https://tenmien.cua.ban
npm ci
npx prisma migrate deploy         # áp migration đã commit
npm run seed                      # nạp dữ liệu nền (kỹ năng, huy hiệu...)
npm run embed                     # (tùy chọn) tạo embedding RAG — cần API key
```

## 3. Chạy backend với pm2
```bash
cd backend
pm2 start "npm run start" --name binhdan-api
pm2 save
pm2 startup        # để tự chạy lại sau reboot (làm theo lệnh in ra)

# Theo dõi
pm2 logs binhdan-api --lines 50
pm2 restart binhdan-api
```
> Backend lắng nghe `PORT` (mặc định 5000). Đặt sau reverse proxy; không mở 5000 ra Internet.

## 4. Build frontend
```bash
cd ../frontend
npm ci
npm run build      # ra thư mục dist/
```
- **Không** đặt `VITE_API_URL` — frontend gọi `/api` tương đối, để proxy xử lý.
- Triển khai nội dung `dist/` lên web root (vd `/var/www/binhdan` hoặc `htdocs/binhdan`).

## 5. Apache: phục vụ SPA + proxy API
VirtualHost mẫu (`/etc/apache2/sites-available/binhdan.conf`):
```apache
<VirtualHost *:80>
    ServerName binhdan.tinh.gov.vn
    DocumentRoot /var/www/binhdan/dist

    # Proxy API + realtime sang backend Node (pm2 :5000)
    ProxyPreserveHost On
    ProxyPass        /api          http://127.0.0.1:5000/api
    ProxyPassReverse /api          http://127.0.0.1:5000/api
    ProxyPass        /uploads      http://127.0.0.1:5000/uploads
    ProxyPassReverse /uploads      http://127.0.0.1:5000/uploads
    # Socket.IO (WebSocket)
    ProxyPass        /socket.io    ws://127.0.0.1:5000/socket.io
    ProxyPassReverse /socket.io    ws://127.0.0.1:5000/socket.io

    # SPA fallback: mọi route khác trả index.html
    <Directory /var/www/binhdan/dist>
        Options -Indexes
        AllowOverride All
        Require all granted
        RewriteEngine On
        RewriteCond %{REQUEST_FILENAME} !-f
        RewriteCond %{REQUEST_FILENAME} !-d
        RewriteCond %{REQUEST_URI} !^/(api|uploads|socket\.io)
        RewriteRule . /index.html [L]
    </Directory>
</VirtualHost>
```
```bash
a2enmod proxy proxy_http proxy_wstunnel rewrite
a2ensite binhdan && systemctl reload apache2
```

### Nginx (thay thế Apache)
```nginx
server {
    listen 80;
    server_name binhdan.tinh.gov.vn;
    root /var/www/binhdan/dist;

    location /api        { proxy_pass http://127.0.0.1:5000; }
    location /uploads    { proxy_pass http://127.0.0.1:5000; }
    location /socket.io  {
        proxy_pass http://127.0.0.1:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
    }
    location / { try_files $uri /index.html; }
}
```

## 6. HTTPS
Dùng Let's Encrypt: `certbot --apache` (hoặc `--nginx`). Sau khi có HTTPS, cập nhật `FRONTEND_URL=https://...` trong `backend/.env` rồi `pm2 restart binhdan-api`.

## 7. Cập nhật phiên bản
```bash
git pull
cd backend && npm ci && npx prisma migrate deploy && pm2 restart binhdan-api
cd ../frontend && npm ci && npm run build   # dist/ tự được Apache phục vụ
```

## 8. Kiểm tra sau triển khai
- `https://tenmien/api/health` → `{ success: true }`
- Đăng nhập, học 1 kỹ năng, nhận huy hiệu (confetti + thông báo realtime).
- Trang quản trị `/admin` (đổi mật khẩu admin mặc định!).
- Nếu có API key: thử "Hỏi Ong Số" và "Kiểm tra lừa đảo".

## Ghi chú vận hành
- Sao lưu MySQL định kỳ (`mysqldump binhdanhocvuso`).
- `uploads/` chứa ảnh thực hành người dùng — sao lưu nếu cần.
- Đổi `ADMIN_PASSWORD` mặc định và secret JWT trước khi mở công khai.
