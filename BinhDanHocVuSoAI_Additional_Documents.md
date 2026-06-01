# BinhDanHocVuSoAI_Additional_Documents.md

# 1. DATABASE DESIGN V1

## Core Tables

### users
- id
- zalo_id
- full_name
- avatar_url
- age_group
- commune_id
- level
- total_xp
- current_streak
- created_at

### skills
- id
- code
- name
- category
- description
- difficulty

### user_skills
- user_id
- skill_id
- recognize_completed
- understand_completed
- practice_completed
- progress_percent

### badges
- id
- code
- name
- rarity

### user_badges
- user_id
- badge_id
- earned_at

### lessons
- id
- skill_id
- title
- content

### questions
- id
- skill_id
- type
- prompt
- answer

### pending_tasks
- id
- user_id
- skill_id
- status

### ai_logs
- id
- user_id
- agent_name
- prompt
- response

---

# 2. API DESIGN V1

## Auth
POST /api/auth/zalo-login
GET /api/users/me

## Skills
GET /api/skills
GET /api/skills/{id}
POST /api/skills/{id}/complete

## Lessons
GET /api/lessons/{id}

## Badges
GET /api/badges
GET /api/users/me/badges

## Progress
GET /api/users/me/progress

## AI
POST /api/ai/tutor
POST /api/ai/vision
POST /api/ai/generate-question
POST /api/ai/recommend

## Dashboard
GET /api/stats
GET /api/leaderboard

---

# 3. UI WIREFRAME

## Home Screen

[Avatar]
Xin chào

XP
Level
Streak

[Thử thách hôm nay]

[Hành trình khám phá]

[Hỏi Ong Số]

[Huy hiệu]

---

## Journey Screen

🏠 Cuộc sống hằng ngày
🛒 Đi chợ
🏦 Ngân hàng
🏥 Bệnh viện
🏛 Dịch vụ công
🤖 AI

---

## Game Screen

[Ảnh lớn]

Câu hỏi

[A]
[B]
[C]
[D]

---

## Citizen Profile

Avatar
Tên
Level
XP

Kỹ năng
Huy hiệu
Chuỗi ngày

---

# 4. AI ARCHITECTURE

## Agent 01
Ong Số Tutor

## Agent 02
Vision

## Agent 03
Question Generator

## Agent 04
Personalization

## Agent 05
Assessment

## Agent 06
Anti Scam

## Agent 07
Citizen Assistant

### Model
Qwen

### Vision Model
Qwen-VL

### Knowledge Base
National Digital Skills Dictionary

### Retrieval
RAG

---

# 5. NATIONAL DIGITAL SKILLS DICTIONARY

## Category 1
Technology Around Us

- Smartphone
- Computer
- Printer
- Camera
- Wifi
- Bluetooth
- USB
- Kiosk

## Category 2
Digital Citizen

- VNeID
- Public Service
- Digital Health Insurance
- Electronic Profile

## Category 3
Digital Payment

- QR
- ATM
- POS
- Mobile Banking
- E-wallet

## Category 4
Cyber Safety

- OTP
- Scam
- Malware
- Strong Password
- 2FA

## Category 5
AI

- AI Basics
- AI Search
- AI Chat
- AI Image
- AI Safety

---

# 6. DEMO SCRIPT AI FOR LIFE

## Character

Bác Lan
68 tuổi

## Demo Flow

1. Đăng nhập Zalo

2. Nhận cấp độ:
🌱 Mầm số

3. Học QR Code

4. Trả lời 3 câu hỏi

5. Chụp QR thật

6. AI nhận diện thành công

7. Nhận huy hiệu:
🏅 Chuyên gia QR

8. Hỏi Ong Số:
"OTP là gì?"

9. Ong Số trả lời

10. Hồ sơ cập nhật:
🌿 Tập sự số

## Key Message

AI không thay thế con người.

AI giúp mọi người dân học kỹ năng số dễ dàng hơn.
