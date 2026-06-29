import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// ---------------- Dữ liệu nền ----------------
const LEVELS = [
  { code: 'mam_so', name: '🌱 Mầm số', minXp: 0, sortOrder: 1 },
  { code: 'tap_su_so', name: '🌿 Tập sự số', minXp: 50, sortOrder: 2 },
  { code: 'cong_dan_so', name: '🧑‍💻 Công dân số', minXp: 200, sortOrder: 3 },
  { code: 'cong_dan_an_toan', name: '🛡️ Công dân số an toàn', minXp: 500, sortOrder: 4 },
  { code: 'cong_dan_ai', name: '🤖 Công dân AI', minXp: 1000, sortOrder: 5 },
  { code: 'dai_su_so', name: '🏅 Đại sứ số', minXp: 2000, sortOrder: 6 },
];

const WORLDS = [
  { code: 'cuoc_song', name: 'Cuộc sống hằng ngày', icon: '🏠', sortOrder: 1 },
  { code: 'di_cho', name: 'Đi chợ', icon: '🛒', sortOrder: 2 },
  { code: 'ngan_hang', name: 'Ngân hàng', icon: '🏦', sortOrder: 3 },
  { code: 'benh_vien', name: 'Bệnh viện', icon: '🏥', sortOrder: 4 },
  { code: 'dich_vu_cong', name: 'Dịch vụ công', icon: '🏛️', sortOrder: 5 },
  { code: 'ai', name: 'AI trong cuộc sống', icon: '🤖', sortOrder: 6 },
  { code: 'mang_xa_hoi', name: 'Mạng xã hội & Thông tin', icon: '💬', sortOrder: 7 },
];

const COMMUNES = [
  { name: 'Phường Tân Lợi', district: 'TP. Buôn Ma Thuột' },
  { name: 'Phường Thành Công', district: 'TP. Buôn Ma Thuột' },
  { name: 'Xã Ea Tu', district: 'TP. Buôn Ma Thuột' },
  { name: 'Xã Hòa Thắng', district: 'TP. Buôn Ma Thuột' },
  { name: 'Thị trấn Ea Pốk', district: 'Huyện Cư M’gar' },
];

const DICTIONARY = [
  { category: 'cong_nghe', term: 'Điện thoại thông minh', description: 'Điện thoại có màn hình cảm ứng, cài được ứng dụng, kết nối Internet để gọi điện, nhắn tin, học tập và thanh toán.', example: 'Dùng điện thoại để gọi video cho con cháu ở xa.' },
  { category: 'cong_nghe', term: 'Wifi', description: 'Mạng Internet không dây trong nhà hoặc nơi công cộng, giúp truy cập mạng mà không tốn dung lượng 4G.', example: 'Kết nối Wifi quán cà phê để xem tin tức.' },
  { category: 'cong_nghe', term: 'Bluetooth', description: 'Kết nối không dây tầm gần giữa hai thiết bị như điện thoại với loa, tai nghe.', example: 'Kết nối điện thoại với loa Bluetooth để nghe nhạc.' },
  { category: 'cong_nghe', term: 'USB', description: 'Thiết bị nhỏ để lưu và mang dữ liệu (ảnh, tài liệu) giữa các máy.', example: 'Chép ảnh từ máy tính ra USB mang đi in.' },
  { category: 'cong_nghe', term: 'Kiosk', description: 'Máy tự phục vụ đặt ở nơi công cộng để tra cứu, lấy số, làm thủ tục.', example: 'Lấy số khám bệnh ở máy kiosk tại bệnh viện.' },
  { category: 'thanh_toan', term: 'Mã QR', description: 'Ô vuông đen trắng chứa thông tin. Quét bằng camera điện thoại để thanh toán hoặc mở liên kết.', example: 'Quét mã QR ở quầy để trả tiền rau mà không cần tiền mặt.' },
  { category: 'thanh_toan', term: 'ATM', description: 'Máy rút tiền tự động của ngân hàng, dùng thẻ và mã PIN để rút/chuyển tiền.', example: 'Ra ATM rút tiền mặt cuối tháng.' },
  { category: 'thanh_toan', term: 'POS', description: 'Máy quẹt thẻ ở cửa hàng để thanh toán không dùng tiền mặt.', example: 'Quẹt thẻ qua máy POS khi mua hàng siêu thị.' },
  { category: 'thanh_toan', term: 'Mobile Banking', description: 'Ứng dụng ngân hàng trên điện thoại để chuyển tiền, xem số dư, thanh toán hóa đơn.', example: 'Chuyển tiền điện qua app ngân hàng mà không cần ra quầy.' },
  { category: 'thanh_toan', term: 'Ví điện tử', description: 'Ứng dụng giữ tiền trên điện thoại (Momo, ZaloPay, VNPay) để thanh toán nhanh.', example: 'Dùng ví Momo trả tiền gửi xe.' },
  { category: 'cong_dan_so', term: 'VNeID', description: 'Ứng dụng định danh điện tử của Bộ Công an, thay cho giấy tờ tùy thân khi làm thủ tục.', example: 'Xuất trình VNeID mức 2 thay căn cước khi đi máy bay nội địa.' },
  { category: 'cong_dan_so', term: 'Cổng dịch vụ công', description: 'Trang web để người dân làm thủ tục hành chính trực tuyến mà không cần đến cơ quan.', example: 'Đăng ký tạm trú qua Cổng dịch vụ công.' },
  { category: 'cong_dan_so', term: 'VssID', description: 'Ứng dụng bảo hiểm xã hội số, xem quá trình đóng BHXH, thẻ BHYT điện tử.', example: 'Dùng thẻ BHYT trên VssID khi đi khám bệnh.' },
  { category: 'cong_dan_so', term: 'Chữ ký số', description: 'Chữ ký điện tử có giá trị pháp lý để ký văn bản trực tuyến.', example: 'Ký hợp đồng điện tử bằng chữ ký số.' },
  { category: 'an_toan', term: 'OTP', description: 'Mã dùng một lần gửi qua tin nhắn để xác nhận giao dịch. Tuyệt đối không đọc OTP cho người khác.', example: 'Nhập mã OTP ngân hàng gửi để xác nhận chuyển tiền.' },
  { category: 'an_toan', term: 'Lừa đảo trực tuyến', description: 'Thủ đoạn giả mạo công an, ngân hàng, người thân để chiếm đoạt tiền hoặc thông tin.', example: 'Cuộc gọi tự xưng công an yêu cầu chuyển tiền là dấu hiệu lừa đảo.' },
  { category: 'an_toan', term: 'Phần mềm độc hại', description: 'Ứng dụng xấu cài lén vào máy để đánh cắp thông tin hoặc tiền.', example: 'Không cài app lạ ngoài CH Play/App Store.' },
  { category: 'an_toan', term: 'Mật khẩu mạnh', description: 'Mật khẩu dài, có chữ hoa, chữ thường, số và ký tự đặc biệt, khó đoán.', example: 'Đặt mật khẩu như "Bmt@2026!" thay vì "123456".' },
  { category: 'an_toan', term: 'Xác thực 2 lớp (2FA)', description: 'Lớp bảo vệ thứ hai ngoài mật khẩu, thường là mã OTP, giúp tài khoản an toàn hơn.', example: 'Bật 2FA cho tài khoản Facebook, Zalo.' },
  { category: 'ai', term: 'Trí tuệ nhân tạo (AI)', description: 'Công nghệ giúp máy tính học và hỗ trợ con người như trò chuyện, dịch, gợi ý.', example: 'Hỏi AI cách nấu món canh chua.' },
  { category: 'ai', term: 'Trợ lý AI trò chuyện', description: 'Ứng dụng như ChatGPT, Gemini trả lời câu hỏi, soạn văn bản bằng ngôn ngữ tự nhiên.', example: 'Nhờ AI soạn giúp đơn xin phép.' },
  { category: 'ai', term: 'Tìm kiếm bằng AI', description: 'Dùng AI để tìm thông tin nhanh, có giải thích dễ hiểu.', example: 'Hỏi AI lịch tiêm chủng cho trẻ.' },
  { category: 'ai', term: 'Trợ lý giọng nói', description: 'Ra lệnh bằng lời nói để gọi điện, nhắn tin, tra cứu mà không cần gõ.', example: 'Nói "gọi cho con gái" để máy tự gọi.' },
  { category: 'ai', term: 'Tạo ảnh bằng AI', description: 'Mô tả bằng lời để AI vẽ ra hình ảnh.', example: 'Tạo thiệp chúc Tết bằng AI.' },
];

// ---------------- Kỹ năng ----------------
type QDef = { type: string; prompt: string; options?: unknown; answer: unknown; xp?: number; mediaUrl?: string; explanation?: string };

// Ảnh QR (SVG data-URI, không cần mạng) cho câu "đoán hình"
const QR_SVG =
  "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 90 90'><rect width='90' height='90' fill='white'/><g fill='black'><rect x='5' y='5' width='25' height='25'/><rect x='60' y='5' width='25' height='25'/><rect x='5' y='60' width='25' height='25'/></g><g fill='white'><rect x='10' y='10' width='15' height='15'/><rect x='65' y='10' width='15' height='15'/><rect x='10' y='65' width='15' height='15'/></g><g fill='black'><rect x='13' y='13' width='9' height='9'/><rect x='68' y='13' width='9' height='9'/><rect x='13' y='68' width='9' height='9'/><rect x='40' y='8' width='6' height='6'/><rect x='50' y='18' width='6' height='6'/><rect x='40' y='40' width='6' height='6'/><rect x='52' y='44' width='6' height='6'/><rect x='66' y='52' width='6' height='6'/><rect x='44' y='62' width='6' height='6'/><rect x='72' y='72' width='6' height='6'/><rect x='56' y='72' width='6' height='6'/></g></svg>";
const QR_IMG = 'data:image/svg+xml;base64,' + Buffer.from(QR_SVG).toString('base64');

// Icon tile dạng SVG data-URI (offline, tự tạo — không vướng bản quyền/mạng).
const svgIcon = (emoji: string, bg = '#FEF3C7') =>
  'data:image/svg+xml;base64,' +
  Buffer.from(
    `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 120'><rect width='120' height='120' rx='24' fill='${bg}'/><text x='60' y='84' font-size='62' text-anchor='middle'>${emoji}</text></svg>`,
  ).toString('base64');

// Bộ media khởi tạo cho "Thư viện": icon offline tự tạo (an toàn pháp lý).
// Admin có thể thêm ảnh/video thật từ nguồn mở (Pexels, OpenMoji, unDraw...).
type MediaDef = {
  code: string;
  type: 'image' | 'icon' | 'video' | 'audio';
  title: string;
  url: string;
  category: string;
  tags: string[];
  alt?: string;
  source?: string;
  license?: string;
};
const MEDIA: MediaDef[] = [
  { code: 'ic_qr', type: 'icon', title: 'Mã QR', url: QR_IMG, category: 'thanh_toan', tags: ['qr', 'thanh toán'], source: 'Tự tạo', license: 'Tự tạo' },
  { code: 'ic_shield', type: 'icon', title: 'Lá chắn an toàn', url: svgIcon('🛡️', '#DCFCE7'), category: 'an_toan', tags: ['an toàn', 'bảo vệ'], source: 'Tự tạo', license: 'Tự tạo' },
  { code: 'ic_warning', type: 'icon', title: 'Cảnh báo lừa đảo', url: svgIcon('🚨', '#FEE2E2'), category: 'an_toan', tags: ['lừa đảo', 'cảnh báo'], source: 'Tự tạo', license: 'Tự tạo' },
  { code: 'ic_otp', type: 'icon', title: 'Mã OTP', url: svgIcon('🔐', '#FEF9C3'), category: 'an_toan', tags: ['otp', 'mật khẩu'], source: 'Tự tạo', license: 'Tự tạo' },
  { code: 'ic_phone', type: 'icon', title: 'Điện thoại thông minh', url: svgIcon('📱', '#E0F2FE'), category: 'cong_nghe', tags: ['điện thoại'], source: 'Tự tạo', license: 'Tự tạo' },
  { code: 'ic_wifi', type: 'icon', title: 'Wifi', url: svgIcon('📶', '#E0F2FE'), category: 'cong_nghe', tags: ['wifi', 'mạng'], source: 'Tự tạo', license: 'Tự tạo' },
  { code: 'ic_atm', type: 'icon', title: 'Máy ATM', url: svgIcon('🏧', '#FCE7F3'), category: 'ngan_hang', tags: ['atm', 'rút tiền'], source: 'Tự tạo', license: 'Tự tạo' },
  { code: 'ic_card', type: 'icon', title: 'Thẻ ngân hàng', url: svgIcon('💳', '#FCE7F3'), category: 'ngan_hang', tags: ['thẻ', 'ngân hàng'], source: 'Tự tạo', license: 'Tự tạo' },
  { code: 'ic_bank', type: 'icon', title: 'Ngân hàng', url: svgIcon('🏦', '#FCE7F3'), category: 'ngan_hang', tags: ['ngân hàng'], source: 'Tự tạo', license: 'Tự tạo' },
  { code: 'ic_vneid', type: 'icon', title: 'Định danh điện tử VNeID', url: svgIcon('🪪', '#E0E7FF'), category: 'cong_dan_so', tags: ['vneid', 'căn cước'], source: 'Tự tạo', license: 'Tự tạo' },
  { code: 'ic_hospital', type: 'icon', title: 'Bệnh viện', url: svgIcon('🏥', '#DBEAFE'), category: 'dich_vu_cong', tags: ['bệnh viện', 'y tế'], source: 'Tự tạo', license: 'Tự tạo' },
  { code: 'ic_gov', type: 'icon', title: 'Dịch vụ công', url: svgIcon('🏛️', '#E0E7FF'), category: 'cong_dan_so', tags: ['dịch vụ công'], source: 'Tự tạo', license: 'Tự tạo' },
  { code: 'ic_ai', type: 'icon', title: 'Trợ lý AI', url: svgIcon('🤖', '#EDE9FE'), category: 'ai', tags: ['ai', 'trợ lý'], source: 'Tự tạo', license: 'Tự tạo' },
  { code: 'ic_bee', type: 'icon', title: 'Ong Số', url: svgIcon('🐝', '#FEF3C7'), category: 'thuong_hieu', tags: ['mascot', 'ong số'], source: 'Tự tạo', license: 'Tự tạo' },
  { code: 'ic_coffee_dl', type: 'icon', title: 'Cà phê Đắk Lắk', url: svgIcon('☕', '#Fef3c7'), category: 'dak_lak', tags: ['đắk lắk', 'cà phê'], source: 'Tự tạo', license: 'Tự tạo' },
  { code: 'ic_call', type: 'icon', title: 'Gọi khẩn cấp', url: svgIcon('📞', '#FEE2E2'), category: 'an_toan', tags: ['gọi', 'khẩn cấp', '113'], source: 'Tự tạo', license: 'Tự tạo' },
  { code: 'ic_chat', type: 'icon', title: 'Tin nhắn / Zalo', url: svgIcon('💬', '#E0F2FE'), category: 'cong_nghe', tags: ['zalo', 'tin nhắn', 'mạng xã hội'], source: 'Tự tạo', license: 'Tự tạo' },
  { code: 'ic_social', type: 'icon', title: 'Mạng xã hội', url: svgIcon('👥', '#E0F2FE'), category: 'cong_nghe', tags: ['mạng xã hội', 'facebook'], source: 'Tự tạo', license: 'Tự tạo' },
  { code: 'ic_news', type: 'icon', title: 'Tin giả & kiểm chứng', url: svgIcon('📰', '#FEE2E2'), category: 'an_toan', tags: ['tin giả', 'deepfake', 'kiểm chứng'], source: 'Tự tạo', license: 'Tự tạo' },
  { code: 'ic_cart', type: 'icon', title: 'Mua sắm online', url: svgIcon('🛒', '#FEF3C7'), category: 'thanh_toan', tags: ['mua hàng', 'online', 'lừa đảo'], source: 'Tự tạo', license: 'Tự tạo' },
];
type LDef = { step: 'recognize' | 'understand' | 'practice'; title: string; content: string };
interface SkillDef {
  code: string;
  name: string;
  world: string;
  category: string;
  difficulty: number;
  xp?: number;
  lessons?: LDef[];
  questions?: QDef[];
}

const FEATURED: Record<string, { lessons: LDef[]; questions: QDef[] }> = {
  qr: {
    lessons: [
      { step: 'recognize', title: 'Nhận diện mã QR', content: 'Mã QR là ô vuông đen trắng thường dán ở quầy thu ngân, hóa đơn, áp phích. Khi thấy ô vuông này, bạn có thể dùng camera điện thoại để quét.' },
      { step: 'understand', title: 'Hiểu cách quét mã QR', content: 'Bước 1: Mở ứng dụng Camera hoặc app ngân hàng/ví. Bước 2: Hướng camera vào mã QR cho rõ nét. Bước 3: Màn hình hiện liên kết hoặc thông tin thanh toán — kiểm tra đúng người/đúng số tiền rồi xác nhận. Lưu ý: chỉ quét mã ở nơi tin cậy.' },
      { step: 'practice', title: 'Thực hành quét mã QR', content: 'Hãy tìm một mã QR thật (trên hóa đơn, quầy hàng, áp phích) và chụp lại. Ong Số sẽ xác nhận bạn đã nhận ra mã QR ngoài đời.' },
    ],
    questions: [
      { type: 'dung_sai', prompt: 'Mã QR có thể quét bằng camera điện thoại để thanh toán.', options: ['Đúng', 'Sai'], answer: 0, xp: 10 },
      { type: 'doan_hinh', prompt: 'Đây là biểu tượng gì?', options: ['Mã QR', 'Mã vạch', 'Biểu tượng Wifi', 'Ảnh đại diện'], answer: 0, mediaUrl: QR_IMG, xp: 10 },
      { type: 'doan_hinh', prompt: 'Đâu là việc nên làm trước khi xác nhận thanh toán bằng QR?', options: ['Kiểm tra đúng tên người nhận và số tiền', 'Cho người lạ mượn điện thoại quét hộ', 'Quét bất kỳ mã nào thấy trên đường', 'Tắt máy ngay lập tức'], answer: 0, xp: 10 },
      { type: 'dung_sai', prompt: 'Nên quét mọi mã QR dán ngoài đường kể cả không rõ nguồn gốc.', options: ['Đúng', 'Sai'], answer: 1, xp: 10 },
      { type: 'chon_nhieu', prompt: 'Khi quét mã QR để thanh toán, nên làm gì? (chọn tất cả)', options: ['Kiểm tra đúng tên người nhận', 'Kiểm tra đúng số tiền', 'Quét mã dán đè lên mã cũ', 'Chỉ quét ở nơi tin cậy'], answer: [0, 1, 3], xp: 15 },
    ],
  },
  otp: {
    lessons: [
      { step: 'recognize', title: 'OTP là gì', content: 'OTP là mã gồm 4–6 số ngân hàng gửi qua tin nhắn mỗi khi bạn giao dịch. Mã chỉ dùng một lần và hết hạn sau ít phút.' },
      { step: 'understand', title: 'Vì sao OTP quan trọng', content: 'OTP là chìa khóa cuối cùng bảo vệ tiền của bạn. Kẻ gian thường gọi điện, nhắn tin để lừa bạn đọc OTP. Nguyên tắc vàng: KHÔNG đọc, KHÔNG gửi OTP cho bất kỳ ai, kể cả người tự xưng là nhân viên ngân hàng hay công an.' },
      { step: 'practice', title: 'Thực hành nhận biết OTP', content: 'Mở tin nhắn ngân hàng gần nhất có chứa mã OTP (che phần số) và chụp lại để nhận biết. Tuyệt đối không gửi mã thật cho ai.' },
    ],
    questions: [
      { type: 'dung_sai', prompt: 'Bạn nên đọc mã OTP cho người gọi điện tự xưng là nhân viên ngân hàng.', options: ['Đúng', 'Sai'], answer: 1, xp: 10 },
      { type: 'doan_hinh', prompt: 'Khi có người lạ hỏi mã OTP, bạn nên?', options: ['Từ chối và cúp máy', 'Đọc mã cho họ', 'Gửi ảnh chụp tin nhắn OTP', 'Nhập mã vào link họ gửi'], answer: 0, xp: 10 },
      { type: 'dung_sai', prompt: 'Mã OTP chỉ dùng một lần và sẽ hết hạn sau ít phút.', options: ['Đúng', 'Sai'], answer: 0, xp: 10 },
      { type: 'nghe_chon', prompt: 'Một người gọi điện nói cần mã OTP để "kiểm tra tài khoản giúp bạn". Bạn nên làm gì?', options: ['Không đọc, cúp máy ngay', 'Đọc mã cho họ', 'Nhắn mã qua Zalo'], answer: 0, xp: 12 },
      { type: 'chon_nhieu', prompt: 'Những điều TUYỆT ĐỐI KHÔNG làm với mã OTP? (chọn tất cả)', options: ['Đọc cho người gọi điện', 'Gửi ảnh chụp mã OTP', 'Tự nhập khi chính mình giao dịch', 'Nhập vào đường link lạ'], answer: [0, 1, 3], xp: 15 },
    ],
  },
  atm: {
    lessons: [
      { step: 'recognize', title: 'Nhận diện máy ATM', content: 'ATM là máy của ngân hàng đặt ở trụ sở, siêu thị, nơi công cộng để rút tiền bằng thẻ và mã PIN.' },
      { step: 'understand', title: 'Các bước rút tiền ATM', content: 'Bước 1: Đưa thẻ vào khe. Bước 2: Nhập mã PIN (che tay khi nhập). Bước 3: Chọn "Rút tiền" và số tiền. Bước 4: Lấy tiền, lấy thẻ và lấy hóa đơn. Lưu ý: che bàn phím, quan sát xung quanh, không nhờ người lạ giúp.' },
      { step: 'practice', title: 'Thực hành tại ATM', content: 'Chụp ảnh một máy ATM (không chụp lúc nhập PIN) để nhận diện. Ghi nhớ che tay khi nhập mã.' },
    ],
    questions: [
      { type: 'dung_sai', prompt: 'Nên che tay khi nhập mã PIN ở máy ATM.', options: ['Đúng', 'Sai'], answer: 0, xp: 10 },
      { type: 'doan_hinh', prompt: 'Sau khi rút tiền xong, bạn cần nhớ lấy gì?', options: ['Thẻ và hóa đơn', 'Chỉ tiền, bỏ thẻ lại', 'Để máy tự giữ thẻ', 'Nhờ người sau lấy thẻ giúp'], answer: 0, xp: 10 },
      { type: 'keo_tha', prompt: 'Sắp xếp đúng thứ tự các bước rút tiền ATM:', options: ['Đưa thẻ vào máy', 'Nhập mã PIN (che tay)', 'Chọn "Rút tiền" và số tiền', 'Lấy tiền, lấy thẻ và hóa đơn'], answer: [0, 1, 2, 3], xp: 15 },
      { type: 'ghep_cap', prompt: 'Ghép mỗi thứ với mô tả đúng:', options: { left: ['Thẻ ATM', 'Mã PIN', 'Hóa đơn'], right: ['Dùng để rút tiền', 'Mã bí mật cần che', 'Giấy xác nhận giao dịch'] }, answer: [0, 1, 2], xp: 15 },
      { type: 'nghe_chon', prompt: 'Ở cây ATM, một người lạ đề nghị "giúp bạn rút tiền cho nhanh". Bạn nên làm gì?', options: ['Từ chối, tự mình thao tác', 'Đưa thẻ và mã PIN cho họ', 'Nhờ họ nhập PIN giúp'], answer: 0, xp: 12 },
    ],
  },
  vneid: {
    lessons: [
      { step: 'recognize', title: 'VNeID là gì', content: 'VNeID là ứng dụng định danh điện tử do Bộ Công an cấp, chứa thông tin căn cước và giấy tờ của bạn trên điện thoại.' },
      { step: 'understand', title: 'Dùng VNeID làm gì', content: 'VNeID giúp xuất trình giấy tờ, làm thủ tục hành chính, tích hợp giấy phép lái xe, BHYT... Định danh mức 2 có giá trị thay căn cước trong nhiều trường hợp. Bảo vệ mật khẩu và không cho người khác mượn tài khoản.' },
      { step: 'practice', title: 'Thực hành mở VNeID', content: 'Mở ứng dụng VNeID trên điện thoại và chụp màn hình trang chính (che thông tin cá nhân) để nhận diện.' },
    ],
    questions: [
      { type: 'dung_sai', prompt: 'VNeID mức 2 có thể thay căn cước công dân trong nhiều thủ tục.', options: ['Đúng', 'Sai'], answer: 0, xp: 10 },
      { type: 'dung_sai', prompt: 'Nên cho người lạ mượn tài khoản VNeID của mình.', options: ['Đúng', 'Sai'], answer: 1, xp: 10 },
      { type: 'chon_nhieu', prompt: 'VNeID có thể dùng để làm gì? (chọn tất cả đáp án đúng)', options: ['Xuất trình giấy tờ tuỳ thân', 'Làm thủ tục hành chính', 'Tích hợp giấy phép lái xe, BHYT', 'Cho người lạ mượn để vay tiền'], answer: [0, 1, 2], xp: 15 },
    ],
  },
  lua_dao: {
    lessons: [
      { step: 'recognize', title: 'Nhận diện lừa đảo', content: 'Lừa đảo trực tuyến thường có dấu hiệu: hối thúc gấp, dọa dẫm (nợ cước, vi phạm), hứa trúng thưởng, yêu cầu chuyển tiền hoặc cung cấp OTP/mật khẩu, gửi link lạ.' },
      { step: 'understand', title: 'Cách phòng tránh', content: 'Nguyên tắc: BÌNH TĨNH - KHÔNG VỘI. Không chuyển tiền, không cung cấp OTP/mật khẩu, không bấm link lạ. Hãy gọi lại số tổng đài chính thức hoặc hỏi người thân. Công an, ngân hàng KHÔNG bao giờ yêu cầu chuyển tiền qua điện thoại.' },
      { step: 'practice', title: 'Thực hành cảnh giác', content: 'Hãy thử dùng tính năng "Kiểm tra lừa đảo" của Ong Số: dán một tin nhắn nghi ngờ để AI phân tích.' },
    ],
    questions: [
      { type: 'dung_sai', prompt: 'Công an thật sẽ gọi điện yêu cầu bạn chuyển tiền để "chứng minh trong sạch".', options: ['Đúng', 'Sai'], answer: 1, xp: 10 },
      { type: 'doan_hinh', prompt: 'Nhận được tin nhắn "bạn trúng thưởng, bấm link nhận quà", bạn nên?', options: ['Bỏ qua, không bấm link', 'Bấm link ngay', 'Cung cấp số tài khoản', 'Gửi OTP để nhận thưởng'], answer: 0, xp: 10 },
      { type: 'dung_sai', prompt: 'Khi nghi ngờ, nên bình tĩnh hỏi người thân hoặc gọi tổng đài chính thức.', options: ['Đúng', 'Sai'], answer: 0, xp: 10 },
      { type: 'chon_nhieu', prompt: 'Đâu là những DẤU HIỆU của lừa đảo? (chọn tất cả đáp án đúng)', options: ['Hối thúc chuyển tiền gấp', 'Yêu cầu đọc mã OTP', 'Người thân hẹn cà phê cuối tuần', 'Dọa bạn liên quan vụ án, nợ cước'], answer: [0, 1, 3], mediaUrl: svgIcon('🚨', '#FEE2E2'), xp: 15 },
      { type: 'nghe_chon', prompt: 'Có người gọi điện tự xưng là công an, yêu cầu bạn chuyển tiền để "chứng minh trong sạch". Bạn nên làm gì?', options: ['Cúp máy, gọi lại tổng đài chính thức hoặc hỏi người thân', 'Chuyển tiền ngay cho yên chuyện', 'Đọc mã OTP để họ kiểm tra'], answer: 0, xp: 12 },
    ],
  },
  ai_chat: {
    lessons: [
      { step: 'recognize', title: 'Trợ lý AI là gì', content: 'Trợ lý AI (như ChatGPT, Gemini) là ứng dụng bạn gõ hoặc nói câu hỏi, AI trả lời bằng tiếng Việt dễ hiểu.' },
      { step: 'understand', title: 'Dùng AI thế nào', content: 'Hãy hỏi cụ thể, ví dụ: "Hướng dẫn tôi cách đặt lịch khám bệnh online". AI có thể nhầm, nên kiểm tra lại thông tin quan trọng. Không cung cấp mật khẩu, OTP, thông tin nhạy cảm cho AI.' },
      { step: 'practice', title: 'Thực hành hỏi Ong Số', content: 'Hãy mở mục "Hỏi Ong Số" và đặt một câu hỏi về kỹ năng số bạn quan tâm.' },
    ],
    questions: [
      { type: 'dung_sai', prompt: 'Có thể nhờ trợ lý AI giải thích một thủ tục bằng tiếng Việt dễ hiểu.', options: ['Đúng', 'Sai'], answer: 0, xp: 10 },
      { type: 'dung_sai', prompt: 'Nên cung cấp mật khẩu ngân hàng cho AI để được giúp đỡ.', options: ['Đúng', 'Sai'], answer: 1, xp: 10 },
      { type: 'chon_nhieu', prompt: 'Điều gì KHÔNG nên cung cấp cho trợ lý AI? (chọn tất cả)', options: ['Mật khẩu ngân hàng', 'Mã OTP', 'Câu hỏi về cách nấu ăn', 'Số CMND/CCCD'], answer: [0, 1, 3], xp: 15 },
    ],
  },
};

// Nội dung VIẾT TAY cho các kỹ năng template (trước đây dùng mẫu chung chung).
// Mỗi kỹ năng: 3 bài học cụ thể + 3 câu hỏi đa dạng (đúng/sai, đoán hình có ảnh, chọn nhiều).
const EXTRA: Record<string, { lessons: LDef[]; questions: QDef[] }> = {
  // ---------------- Cuộc sống hằng ngày ----------------
  smartphone: {
    lessons: [
      { step: 'recognize', title: 'Nhận diện: Điện thoại thông minh', content: 'Điện thoại thông minh có màn hình cảm ứng lớn, cài được nhiều ứng dụng. Bạn dùng ngón tay chạm và vuốt thay vì bấm phím cứng.' },
      { step: 'understand', title: 'Hiểu về: Các thao tác cơ bản', content: 'Chạm 1 lần để mở ứng dụng; vuốt lên/xuống để cuộn; nút nguồn để bật/tắt màn hình; nút Home (hoặc vuốt từ cạnh dưới) để về màn hình chính.' },
      { step: 'practice', title: 'Thực hành: Mở một ứng dụng', content: 'Hãy mở thử một ứng dụng bất kỳ rồi quay về màn hình chính, và chụp lại màn hình chính.' },
    ],
    questions: [
      { type: 'dung_sai', prompt: 'Chỉ cần chạm nhẹ một lần vào biểu tượng là mở được ứng dụng.', options: ['Đúng', 'Sai'], answer: 0, xp: 10 },
      { type: 'doan_hinh', prompt: 'Để quay về màn hình chính, bạn làm gì?', options: ['Bấm hoặc vuốt nút Home ở dưới màn hình', 'Tắt nguồn điện thoại', 'Tháo pin ra', 'Lắc mạnh điện thoại'], answer: 0, xp: 10, mediaUrl: svgIcon('📱', '#E0F2FE') },
      { type: 'chon_nhieu', prompt: 'Những nút thường có trên điện thoại?', options: ['Nút nguồn (bật/tắt)', 'Nút tăng/giảm âm lượng', 'Nút về màn hình chính', 'Nút in giấy'], answer: [0, 1, 2], xp: 15 },
    ],
  },
  wifi: {
    lessons: [
      { step: 'recognize', title: 'Nhận diện: Wifi', content: 'Wifi là mạng Internet không dây trong nhà hoặc nơi công cộng. Biểu tượng là hình các vạch sóng cong (quạt sóng).' },
      { step: 'understand', title: 'Hiểu về: Cách kết nối', content: 'Vào Cài đặt → Wifi → bật lên → chọn tên mạng nhà bạn → nhập đúng mật khẩu → bấm Kết nối. Dùng Wifi thì không tốn dung lượng 4G.' },
      { step: 'practice', title: 'Thực hành: Kết nối Wifi', content: 'Hãy kết nối Wifi ở nhà hoặc ở quán, rồi chụp lại màn hình có biểu tượng Wifi đã bật.' },
    ],
    questions: [
      { type: 'dung_sai', prompt: 'Kết nối Wifi giúp vào mạng mà không tốn dung lượng 4G.', options: ['Đúng', 'Sai'], answer: 0, xp: 10 },
      { type: 'doan_hinh', prompt: 'Khi chọn mạng Wifi có hình ổ khoá, bạn cần gì?', options: ['Nhập đúng mật khẩu Wifi', 'Trả thêm tiền mặt', 'Gọi cho ngân hàng', 'Khởi động lại nhà mạng'], answer: 0, xp: 10, mediaUrl: svgIcon('📶', '#E0F2FE') },
      { type: 'dung_sai', prompt: 'Nên cẩn thận khi dùng Wifi công cộng để giao dịch ngân hàng quan trọng.', options: ['Đúng', 'Sai'], answer: 0, xp: 10 },
    ],
  },
  bluetooth: {
    lessons: [
      { step: 'recognize', title: 'Nhận diện: Bluetooth', content: 'Bluetooth là kết nối không dây tầm gần giữa hai thiết bị, ví dụ điện thoại với loa hoặc tai nghe.' },
      { step: 'understand', title: 'Hiểu về: Ghép đôi thiết bị', content: 'Bật Bluetooth trên điện thoại; bật cả thiết bị kia (loa/tai nghe) → chọn tên thiết bị trong danh sách để ghép đôi. Bluetooth chỉ kết nối ở khoảng cách gần.' },
      { step: 'practice', title: 'Thực hành: Kết nối loa/tai nghe', content: 'Nếu có loa hoặc tai nghe Bluetooth, hãy kết nối với điện thoại và chụp lại.' },
    ],
    questions: [
      { type: 'dung_sai', prompt: 'Bluetooth dùng để kết nối điện thoại với loa, tai nghe ở gần.', options: ['Đúng', 'Sai'], answer: 0, xp: 10 },
      { type: 'doan_hinh', prompt: 'Để nghe nhạc qua loa Bluetooth, bước đầu tiên là?', options: ['Bật Bluetooth trên cả điện thoại và loa', 'Cắm dây mạng vào loa', 'Nạp 4G cho loa', 'Gọi điện cho người bán'], answer: 0, xp: 10 },
      { type: 'dung_sai', prompt: 'Bluetooth kết nối được ở khoảng cách rất xa, hàng cây số.', options: ['Đúng', 'Sai'], answer: 1, xp: 10 },
    ],
  },
  camera: {
    lessons: [
      { step: 'recognize', title: 'Nhận diện: Máy ảnh', content: 'Ứng dụng Máy ảnh có biểu tượng hình chiếc máy ảnh, dùng để chụp ảnh và quay video.' },
      { step: 'understand', title: 'Hiểu về: Chụp và quay', content: 'Mở Máy ảnh → hướng vào vật cần chụp → bấm nút tròn lớn để chụp. Muốn quay video thì chuyển sang chế độ Video rồi bấm quay. Ảnh được lưu trong Thư viện.' },
      { step: 'practice', title: 'Thực hành: Chụp một tấm ảnh', content: 'Hãy chụp một tấm ảnh, mở Thư viện xem lại, rồi chụp/giữ lại tấm ảnh đó.' },
    ],
    questions: [
      { type: 'dung_sai', prompt: 'Bấm nút tròn lớn để chụp ảnh.', options: ['Đúng', 'Sai'], answer: 0, xp: 10 },
      { type: 'doan_hinh', prompt: 'Muốn quay video thay vì chụp ảnh, bạn?', options: ['Chuyển sang chế độ Video rồi bấm quay', 'Tắt máy ảnh đi', 'Xoay điện thoại 3 vòng', 'Gọi cho con cháu'], answer: 0, xp: 10, mediaUrl: svgIcon('📷', '#E0F2FE') },
      { type: 'chon_nhieu', prompt: 'Sau khi chụp, bạn có thể làm gì với ảnh?', options: ['Xem lại trong Thư viện ảnh', 'Gửi cho người thân qua Zalo', 'Xoá nếu chụp hỏng', 'Ảnh tự động in ra giấy'], answer: [0, 1, 2], xp: 15 },
    ],
  },
  usb: {
    lessons: [
      { step: 'recognize', title: 'Nhận diện: USB & thẻ nhớ', content: 'USB là thiết bị nhỏ cắm vào máy để lưu và mang dữ liệu (ảnh, tài liệu) giữa các máy.' },
      { step: 'understand', title: 'Hiểu về: Chép dữ liệu', content: 'Cắm USB vào cổng → mở Quản lý tệp → chép ảnh/tài liệu vào hoặc lấy ra. Khi rút nên chọn "Ngắt an toàn" rồi mới rút.' },
      { step: 'practice', title: 'Thực hành: Chép một tệp', content: 'Nếu có USB, hãy chép một tấm ảnh vào USB và chụp lại màn hình.' },
    ],
    questions: [
      { type: 'dung_sai', prompt: 'USB dùng để lưu và mang ảnh, tài liệu giữa các máy.', options: ['Đúng', 'Sai'], answer: 0, xp: 10 },
      { type: 'doan_hinh', prompt: 'Khi muốn rút USB ra, nên làm gì?', options: ['Chọn "Ngắt an toàn" rồi mới rút', 'Giật mạnh ra ngay lập tức', 'Đổ nước rửa USB', 'Bẻ đôi USB'], answer: 0, xp: 10 },
      { type: 'dung_sai', prompt: 'Không nên cắm USB lạ không rõ nguồn gốc vào máy của mình.', options: ['Đúng', 'Sai'], answer: 0, xp: 10 },
    ],
  },
  danh_ba: {
    lessons: [
      { step: 'recognize', title: 'Nhận diện: Danh bạ', content: 'Danh bạ là nơi lưu tên và số điện thoại của người thân, bạn bè để gọi nhanh mà không cần nhớ số.' },
      { step: 'understand', title: 'Hiểu về: Lưu số và gọi', content: 'Mở Danh bạ → bấm dấu + → nhập tên và số điện thoại → Lưu. Để gọi: chọn tên người → bấm nút gọi (hình ống nghe).' },
      { step: 'practice', title: 'Thực hành: Lưu và gọi', content: 'Hãy lưu một số mới và gọi thử cho người thân, rồi chụp lại danh bạ.' },
    ],
    questions: [
      { type: 'dung_sai', prompt: 'Lưu danh bạ giúp gọi nhanh mà không cần nhớ số.', options: ['Đúng', 'Sai'], answer: 0, xp: 10 },
      { type: 'doan_hinh', prompt: 'Để gọi cho người đã lưu trong danh bạ, bạn?', options: ['Mở Danh bạ, chọn tên, bấm nút gọi', 'Gõ lại số từ đầu mỗi lần', 'Nhắn tin cho tổng đài', 'Tắt máy đi'], answer: 0, xp: 10, mediaUrl: svgIcon('☎️', '#E0F2FE') },
      { type: 'chon_nhieu', prompt: 'Thông tin nên lưu cho một người trong danh bạ?', options: ['Tên người', 'Số điện thoại', 'Quan hệ (con, cháu, hàng xóm...)', 'Mật khẩu ngân hàng của họ'], answer: [0, 1, 2], xp: 15 },
    ],
  },
  tin_nhan: {
    lessons: [
      { step: 'recognize', title: 'Nhận diện: Tin nhắn', content: 'Ứng dụng Tin nhắn (hoặc Zalo) dùng để gửi chữ, ảnh cho người khác mà không cần gọi điện.' },
      { step: 'understand', title: 'Hiểu về: Gửi tin nhắn', content: 'Mở Tin nhắn → chọn người nhận → gõ nội dung → bấm nút gửi (hình mũi tên). Cảnh giác tin nhắn lạ kèm đường link.' },
      { step: 'practice', title: 'Thực hành: Gửi lời hỏi thăm', content: 'Hãy gửi một tin nhắn hỏi thăm người thân và chụp lại.' },
    ],
    questions: [
      { type: 'dung_sai', prompt: 'Bấm nút mũi tên (gửi) để gửi tin nhắn đi.', options: ['Đúng', 'Sai'], answer: 0, xp: 10 },
      { type: 'doan_hinh', prompt: 'Nhận tin nhắn lạ kèm đường link "trúng thưởng", bạn nên?', options: ['Không bấm vào link, có thể là lừa đảo', 'Bấm ngay để nhận quà', 'Gửi số CCCD để xác nhận', 'Chuyển trước phí nhận thưởng'], answer: 0, xp: 10, mediaUrl: svgIcon('✉️', '#FEE2E2') },
      { type: 'dung_sai', prompt: 'Có thể gửi kèm ảnh trong tin nhắn.', options: ['Đúng', 'Sai'], answer: 0, xp: 10 },
    ],
  },
  ban_phim: {
    lessons: [
      { step: 'recognize', title: 'Nhận diện: Bàn phím', content: 'Bàn phím tự hiện ra khi bạn chạm vào một ô nhập chữ. Có thể gõ tiếng Việt có dấu.' },
      { step: 'understand', title: 'Hiểu về: Gõ Telex', content: 'Kiểu Telex: aa→â, aw→ă, oo→ô, ow→ơ, dd→đ. Thêm dấu: s (sắc), f (huyền), r (hỏi), x (ngã), j (nặng). Ví dụ: "banj" → "bạn".' },
      { step: 'practice', title: 'Thực hành: Gõ tên có dấu', content: 'Hãy gõ tên của bạn có dấu đầy đủ rồi chụp lại.' },
    ],
    questions: [
      { type: 'dung_sai', prompt: 'Trong kiểu Telex, gõ "dd" sẽ ra chữ "đ".', options: ['Đúng', 'Sai'], answer: 0, xp: 10 },
      { type: 'doan_hinh', prompt: 'Để gõ chữ "â" theo kiểu Telex, bạn gõ?', options: ['aa', 'ax', 'oo', 'dd'], answer: 0, xp: 10 },
      { type: 'doan_hinh', prompt: 'Để được dấu sắc (chữ á), bạn gõ thêm chữ?', options: ['s', 'f', 'r', 'j'], answer: 0, xp: 10 },
    ],
  },
  mat_khau_manh: {
    lessons: [
      { step: 'recognize', title: 'Nhận diện: Mật khẩu', content: 'Mật khẩu bảo vệ tài khoản của bạn. Mật khẩu yếu như "123456" rất dễ bị kẻ xấu đoán ra.' },
      { step: 'understand', title: 'Hiểu về: Mật khẩu mạnh', content: 'Mật khẩu mạnh nên dài, có chữ hoa, chữ thường, số và ký tự đặc biệt. Tránh dùng ngày sinh, số điện thoại, hay 123456. Ví dụ: "Bmt@2026!".' },
      { step: 'practice', title: 'Thực hành: Nghĩ một mật khẩu mạnh', content: 'Hãy nghĩ một mật khẩu mạnh (không nói ra), viết cất ở nơi an toàn, rồi chụp lại nơi cất giữ.' },
    ],
    questions: [
      { type: 'dung_sai', prompt: 'Mật khẩu "123456" là an toàn.', options: ['Đúng', 'Sai'], answer: 1, xp: 10 },
      { type: 'doan_hinh', prompt: 'Mật khẩu nào mạnh nhất?', options: ['Bmt@2026!', '123456', 'matkhau', '000000'], answer: 0, xp: 10, mediaUrl: svgIcon('🛡️', '#DCFCE7') },
      { type: 'chon_nhieu', prompt: 'Mật khẩu mạnh nên có gì?', options: ['Chữ hoa và chữ thường', 'Chữ số', 'Ký tự đặc biệt (@, !, #)', 'Tên và ngày sinh của mình'], answer: [0, 1, 2], xp: 15 },
    ],
  },
  '2fa': {
    lessons: [
      { step: 'recognize', title: 'Nhận diện: Xác thực 2 lớp', content: 'Xác thực 2 lớp (2FA) là lớp bảo vệ thứ hai ngoài mật khẩu, thường là một mã OTP gửi về điện thoại.' },
      { step: 'understand', title: 'Hiểu về: Vì sao an toàn hơn', content: 'Khi bật 2FA cho Facebook, Zalo hay ngân hàng, kẻ xấu dù biết mật khẩu vẫn không vào được vì thiếu mã OTP gửi về máy bạn.' },
      { step: 'practice', title: 'Thực hành: Bật 2 lớp', content: 'Hãy vào phần Bảo mật của một tài khoản, bật xác thực 2 lớp và chụp lại.' },
    ],
    questions: [
      { type: 'dung_sai', prompt: 'Xác thực 2 lớp giúp tài khoản an toàn hơn.', options: ['Đúng', 'Sai'], answer: 0, xp: 10 },
      { type: 'doan_hinh', prompt: 'Xác thực 2 lớp thường dùng thêm gì khi đăng nhập?', options: ['Mã OTP gửi về điện thoại', 'Chữ ký tay', 'Ảnh CMND gửi người lạ', 'Số tiền chuyển khoản'], answer: 0, xp: 10, mediaUrl: svgIcon('🔐', '#FEF9C3') },
      { type: 'dung_sai', prompt: 'Nên đọc mã OTP của lớp bảo vệ thứ hai cho người lạ gọi điện hỏi.', options: ['Đúng', 'Sai'], answer: 1, xp: 10 },
    ],
  },
  ma_doc: {
    lessons: [
      { step: 'recognize', title: 'Nhận diện: Phần mềm độc hại', content: 'Phần mềm độc hại là ứng dụng xấu được cài lén vào máy để đánh cắp thông tin hoặc tiền của bạn.' },
      { step: 'understand', title: 'Hiểu về: Cách phòng tránh', content: 'Chỉ tải ứng dụng từ kho chính thức (CH Play, App Store). Không cài file lạ gửi qua tin nhắn/Zalo. Không cấp quyền tuỳ tiện cho ứng dụng.' },
      { step: 'practice', title: 'Thực hành: Rà soát ứng dụng', content: 'Hãy xem trong máy có ứng dụng lạ không rõ nguồn gốc không, và chụp lại danh sách ứng dụng.' },
    ],
    questions: [
      { type: 'dung_sai', prompt: 'Chỉ nên tải ứng dụng từ kho chính thức (CH Play, App Store).', options: ['Đúng', 'Sai'], answer: 0, xp: 10 },
      { type: 'doan_hinh', prompt: 'Người lạ gửi file lạ qua Zalo bảo cài để "nhận quà", bạn?', options: ['Không cài, đây là dấu hiệu cài mã độc', 'Cài ngay để nhận quà', 'Gửi lại cho bạn bè cùng cài', 'Tắt chống virus rồi cài'], answer: 0, xp: 10, mediaUrl: svgIcon('🚨', '#FEE2E2') },
      { type: 'chon_nhieu', prompt: 'Cách phòng phần mềm độc hại?', options: ['Tải ứng dụng từ kho chính thức', 'Không cài file lạ', 'Không bấm link lạ', 'Cho người lạ mượn máy cài hộ'], answer: [0, 1, 2], xp: 15 },
    ],
  },
  link_gia: {
    lessons: [
      { step: 'recognize', title: 'Nhận diện: Link giả', content: 'Link giả là đường dẫn giả mạo ngân hàng, cơ quan nhà nước để lừa bạn nhập mật khẩu, OTP.' },
      { step: 'understand', title: 'Hiểu về: Dấu hiệu nhận biết', content: 'Địa chỉ web sai chính tả so với trang thật; tin nhắn hối thúc "tài khoản bị khoá, bấm ngay"; yêu cầu nhập mật khẩu/OTP. Hãy kiểm tra kỹ, nghi ngờ thì hỏi người thân.' },
      { step: 'practice', title: 'Thực hành: Xử lý link lạ', content: 'Khi nhận link lạ, hãy bỏ qua hoặc hỏi người thân. Chụp lại tin nhắn nghi ngờ (nếu có) để cảnh giác.' },
    ],
    questions: [
      { type: 'dung_sai', prompt: 'Link lạ hối thúc nhập mật khẩu/OTP thường là lừa đảo.', options: ['Đúng', 'Sai'], answer: 0, xp: 10 },
      { type: 'doan_hinh', prompt: 'Tin nhắn "tài khoản bị khoá, bấm link để mở" từ số lạ, bạn?', options: ['Không bấm, gọi tổng đài ngân hàng chính thức để hỏi', 'Bấm link và nhập mật khẩu ngay', 'Nhập luôn mã OTP', 'Chuyển tiền để "mở khoá"'], answer: 0, xp: 10, mediaUrl: svgIcon('🚨', '#FEE2E2') },
      { type: 'dung_sai', prompt: 'Trang web ngân hàng giả thường có địa chỉ sai chính tả so với trang thật.', options: ['Đúng', 'Sai'], answer: 0, xp: 10 },
    ],
  },
  // ---------------- Đi chợ ----------------
  vi_dien_tu: {
    lessons: [
      { step: 'recognize', title: 'Nhận diện: Ví điện tử', content: 'Ví điện tử (Momo, ZaloPay, VNPay) là ứng dụng giữ tiền trên điện thoại để thanh toán nhanh.' },
      { step: 'understand', title: 'Hiểu về: Cách dùng ví', content: 'Liên kết với ngân hàng → nạp tiền vào ví → quét mã QR hoặc chọn người nhận để trả. Nên đặt mật khẩu/vân tay để mở ví.' },
      { step: 'practice', title: 'Thực hành: Xem số dư ví', content: 'Hãy mở ứng dụng ví điện tử, xem số dư và chụp lại (che số nếu muốn).' },
    ],
    questions: [
      { type: 'dung_sai', prompt: 'Ví điện tử giúp thanh toán nhanh mà không cần tiền mặt.', options: ['Đúng', 'Sai'], answer: 0, xp: 10 },
      { type: 'doan_hinh', prompt: 'Khi trả tiền bằng ví điện tử, nên?', options: ['Kiểm tra đúng số tiền và người nhận trước khi xác nhận', 'Đưa điện thoại cho người lạ bấm hộ', 'Đọc mật khẩu ví cho người bán', 'Xác nhận thật nhanh không cần xem'], answer: 0, xp: 10, mediaUrl: svgIcon('💳', '#FCE7F3') },
      { type: 'dung_sai', prompt: 'Nên đặt mật khẩu hoặc vân tay để mở ví điện tử.', options: ['Đúng', 'Sai'], answer: 0, xp: 10 },
    ],
  },
  mua_online: {
    lessons: [
      { step: 'recognize', title: 'Nhận diện: Mua hàng online', content: 'Mua hàng online là đặt hàng qua ứng dụng/website, hàng được giao tận nhà.' },
      { step: 'understand', title: 'Hiểu về: Mua an toàn', content: 'Chọn shop uy tín, xem đánh giá của người mua trước. Ưu tiên thanh toán khi nhận hàng (COD), kiểm tra hàng rồi mới trả tiền.' },
      { step: 'practice', title: 'Thực hành: Xem đánh giá', content: 'Hãy xem một sản phẩm và đọc đánh giá của người mua, rồi chụp lại.' },
    ],
    questions: [
      { type: 'dung_sai', prompt: 'Nên xem đánh giá của người mua trước khi đặt hàng.', options: ['Đúng', 'Sai'], answer: 0, xp: 10 },
      { type: 'doan_hinh', prompt: 'Shop lạ yêu cầu chuyển khoản trước toàn bộ tiền mới giao, bạn?', options: ['Cẩn thận, ưu tiên thanh toán khi nhận hàng (COD)', 'Chuyển hết ngay không cần nghĩ', 'Gửi luôn mã OTP ngân hàng', 'Cho số thẻ và mã phía sau thẻ'], answer: 0, xp: 10 },
      { type: 'chon_nhieu', prompt: 'Mua online an toàn nên làm gì?', options: ['Chọn shop uy tín, nhiều đánh giá tốt', 'Kiểm tra hàng khi nhận', 'Giữ lại đơn hàng/hoá đơn', 'Chuyển khoản trước cho shop lạ không rõ'], answer: [0, 1, 2], xp: 15 },
    ],
  },
  so_sanh_gia: {
    lessons: [
      { step: 'recognize', title: 'Nhận diện: So sánh giá', content: 'Cùng một món hàng, mỗi nơi bán một giá khác nhau. So sánh giúp bạn mua được giá hợp lý.' },
      { step: 'understand', title: 'Hiểu về: Xem giá và đánh giá', content: 'Xem giá ở vài shop, đọc đánh giá sao và bình luận thật. Cảnh giác giá rẻ bất thường vì có thể là hàng giả hoặc lừa đảo.' },
      { step: 'practice', title: 'Thực hành: So giá một món', content: 'Hãy so sánh giá một món hàng ở 2 nơi khác nhau và chụp lại.' },
    ],
    questions: [
      { type: 'dung_sai', prompt: 'Nên so sánh giá ở vài nơi trước khi mua.', options: ['Đúng', 'Sai'], answer: 0, xp: 10 },
      { type: 'doan_hinh', prompt: 'Một món có giá rẻ bất thường so với nơi khác, bạn nên?', options: ['Cảnh giác, có thể là hàng giả hoặc lừa đảo', 'Mua thật nhiều ngay lập tức', 'Tin tuyệt đối vì rẻ là tốt', 'Chuyển tiền đặt cọc ngay'], answer: 0, xp: 10 },
      { type: 'dung_sai', prompt: 'Đánh giá nhiều sao kèm bình luận thật giúp nhận biết shop tốt hơn.', options: ['Đúng', 'Sai'], answer: 0, xp: 10 },
    ],
  },
  ma_giam_gia: {
    lessons: [
      { step: 'recognize', title: 'Nhận diện: Mã giảm giá', content: 'Mã giảm giá (voucher) giúp bạn bớt tiền khi mua hàng online.' },
      { step: 'understand', title: 'Hiểu về: Cách dùng mã', content: 'Tìm mã trong ứng dụng → bấm "Lưu" → khi thanh toán chọn "Áp dụng mã giảm giá". Xem điều kiện áp dụng (giá trị đơn tối thiểu, hạn dùng).' },
      { step: 'practice', title: 'Thực hành: Lưu một mã', content: 'Hãy tìm và lưu một mã giảm giá trong ứng dụng mua sắm, rồi chụp lại.' },
    ],
    questions: [
      { type: 'dung_sai', prompt: 'Mã giảm giá giúp tiết kiệm tiền khi mua hàng.', options: ['Đúng', 'Sai'], answer: 0, xp: 10 },
      { type: 'doan_hinh', prompt: 'Để được giảm tiền, khi thanh toán bạn cần?', options: ['Chọn "Áp dụng mã giảm giá"', 'Gọi cho người giao hàng', 'In mã ra giấy', 'Trả thêm phí mở mã'], answer: 0, xp: 10 },
      { type: 'dung_sai', prompt: 'Có người lạ xin mã OTP để "tặng voucher" — nên cho họ.', options: ['Đúng', 'Sai'], answer: 1, xp: 10 },
    ],
  },
  giao_hang: {
    lessons: [
      { step: 'recognize', title: 'Nhận diện: Theo dõi đơn hàng', content: 'Sau khi đặt, mỗi đơn hàng có mã để bạn theo dõi đang đi tới đâu.' },
      { step: 'understand', title: 'Hiểu về: Xem trạng thái', content: 'Mở ứng dụng → mục Đơn hàng → xem trạng thái (đang giao, đã giao). Khi nhận hàng, kiểm tra rồi mới trả tiền.' },
      { step: 'practice', title: 'Thực hành: Xem một đơn', content: 'Hãy mở mục Đơn hàng và xem trạng thái một đơn, rồi chụp lại.' },
    ],
    questions: [
      { type: 'dung_sai', prompt: 'Có thể theo dõi đơn hàng đang đi tới đâu trong ứng dụng.', options: ['Đúng', 'Sai'], answer: 0, xp: 10 },
      { type: 'doan_hinh', prompt: 'Người giao hàng gọi báo "cần chuyển khoản phí trước khi giao", bạn?', options: ['Cảnh giác, nhận hàng và trả tiền mặt khi nhận', 'Chuyển khoản ngay theo lời họ', 'Đọc mã OTP cho họ', 'Gửi ảnh thẻ ngân hàng'], answer: 0, xp: 10 },
      { type: 'dung_sai', prompt: 'Nên kiểm tra hàng khi nhận trước khi trả tiền.', options: ['Đúng', 'Sai'], answer: 0, xp: 10 },
    ],
  },
  hoa_don_dt: {
    lessons: [
      { step: 'recognize', title: 'Nhận diện: Hoá đơn điện tử', content: 'Hoá đơn điện tử là hoá đơn gửi qua email hoặc ứng dụng thay cho hoá đơn giấy.' },
      { step: 'understand', title: 'Hiểu về: Xem và lưu', content: 'Sau khi mua, hoá đơn được gửi vào email hoặc lưu trong ứng dụng. Bạn có thể xem lại, tải về để đối chiếu khi cần.' },
      { step: 'practice', title: 'Thực hành: Tìm một hoá đơn', content: 'Hãy tìm một hoá đơn điện tử trong email hoặc ứng dụng và chụp lại.' },
    ],
    questions: [
      { type: 'dung_sai', prompt: 'Hoá đơn điện tử có thể xem lại trong email hoặc ứng dụng.', options: ['Đúng', 'Sai'], answer: 0, xp: 10 },
      { type: 'doan_hinh', prompt: 'Hoá đơn điện tử thường được gửi tới đâu?', options: ['Email hoặc ứng dụng của bạn', 'Gửi bằng thư tay qua bưu điện', 'Đọc qua loa phường', 'Dán ở chợ'], answer: 0, xp: 10 },
      { type: 'dung_sai', prompt: 'Nên lưu lại hoá đơn để đối chiếu khi cần.', options: ['Đúng', 'Sai'], answer: 0, xp: 10 },
    ],
  },
  // ---------------- Ngân hàng ----------------
  pos: {
    lessons: [
      { step: 'recognize', title: 'Nhận diện: Máy POS', content: 'Máy POS ở cửa hàng dùng để quẹt hoặc chạm thẻ ngân hàng khi thanh toán không dùng tiền mặt.' },
      { step: 'understand', title: 'Hiểu về: Cách quẹt thẻ', content: 'Đưa thẻ quẹt hoặc chạm vào máy POS → nếu máy yêu cầu thì nhập mã PIN (nhớ che tay) → lấy lại thẻ và giữ hoá đơn.' },
      { step: 'practice', title: 'Thực hành: Quẹt thẻ', content: 'Khi mua hàng, hãy quan sát hoặc tự quẹt thẻ ở máy POS và chụp lại biên lai.' },
    ],
    questions: [
      { type: 'dung_sai', prompt: 'Khi nhập mã PIN ở máy POS, nên che tay lại.', options: ['Đúng', 'Sai'], answer: 0, xp: 10 },
      { type: 'doan_hinh', prompt: 'Sau khi quẹt thẻ POS xong, nên?', options: ['Lấy lại thẻ và giữ hoá đơn', 'Để quên thẻ ở quầy', 'Đọc mã PIN cho nhân viên', 'Đưa thẻ cho người lạ giữ'], answer: 0, xp: 10, mediaUrl: svgIcon('💳', '#FCE7F3') },
      { type: 'dung_sai', prompt: 'Nên đưa thẻ và mã PIN cho người khác quẹt hộ ở nơi lạ.', options: ['Đúng', 'Sai'], answer: 1, xp: 10 },
    ],
  },
  mobile_banking: {
    lessons: [
      { step: 'recognize', title: 'Nhận diện: Mobile Banking', content: 'Mobile Banking là ứng dụng ngân hàng trên điện thoại để chuyển tiền, xem số dư, thanh toán hoá đơn.' },
      { step: 'understand', title: 'Hiểu về: Đăng nhập an toàn', content: 'Đăng nhập bằng mật khẩu hoặc vân tay. Mọi giao dịch xác nhận bằng OTP. Không cho ai mượn, không đọc OTP cho người lạ.' },
      { step: 'practice', title: 'Thực hành: Xem số dư', content: 'Hãy mở ứng dụng ngân hàng, xem số dư và chụp lại (che số tài khoản).' },
    ],
    questions: [
      { type: 'dung_sai', prompt: 'Mobile Banking cho phép chuyển tiền mà không cần ra quầy.', options: ['Đúng', 'Sai'], answer: 0, xp: 10 },
      { type: 'doan_hinh', prompt: 'Để bảo vệ ứng dụng ngân hàng, nên?', options: ['Đặt mật khẩu/vân tay và không cho ai mượn', 'Ghi mật khẩu dán sau điện thoại', 'Đọc OTP cho người gọi điện', 'Cho người lạ đăng nhập hộ'], answer: 0, xp: 10, mediaUrl: svgIcon('🏦', '#FCE7F3') },
      { type: 'chon_nhieu', prompt: 'Khi dùng Mobile Banking, tuyệt đối KHÔNG nên làm gì?', options: ['Đọc OTP cho người lạ', 'Cho người khác mật khẩu', 'Bấm link lạ để "nâng cấp app"', 'Kiểm tra kỹ số tiền trước khi chuyển'], answer: [0, 1, 2], xp: 15 },
    ],
  },
  chuyen_khoan: {
    lessons: [
      { step: 'recognize', title: 'Nhận diện: Chuyển khoản', content: 'Chuyển khoản là gửi tiền từ tài khoản của bạn sang người khác qua ứng dụng ngân hàng.' },
      { step: 'understand', title: 'Hiểu về: Các bước chuyển tiền', content: 'Chọn Chuyển tiền → nhập số tài khoản và ngân hàng → KIỂM TRA ĐÚNG TÊN người nhận → nhập số tiền → xác nhận bằng OTP. Sai số tài khoản có thể mất tiền.' },
      { step: 'practice', title: 'Thực hành: Kiểm tra tên người nhận', content: 'Nếu có thể, hãy chuyển một khoản nhỏ cho người thân và kiểm tra kỹ tên người nhận, rồi chụp lại.' },
    ],
    questions: [
      { type: 'dung_sai', prompt: 'Trước khi chuyển, phải kiểm tra đúng tên người nhận.', options: ['Đúng', 'Sai'], answer: 0, xp: 10 },
      { type: 'doan_hinh', prompt: 'Người tự xưng công an gọi yêu cầu chuyển tiền "để chứng minh trong sạch", bạn?', options: ['Không chuyển, đây là lừa đảo, báo người thân/công an khu vực', 'Chuyển ngay theo lời họ', 'Đọc OTP cho họ', 'Cung cấp số thẻ và mật khẩu'], answer: 0, xp: 10, mediaUrl: svgIcon('🚨', '#FEE2E2') },
      { type: 'dung_sai', prompt: 'Chuyển nhầm số tài khoản có thể mất tiền, nên kiểm tra kỹ.', options: ['Đúng', 'Sai'], answer: 0, xp: 10 },
    ],
  },
  sao_ke: {
    lessons: [
      { step: 'recognize', title: 'Nhận diện: Sao kê & số dư', content: 'Sao kê là danh sách các giao dịch đã thực hiện. Số dư là số tiền còn trong tài khoản.' },
      { step: 'understand', title: 'Hiểu về: Kiểm tra giao dịch', content: 'Trong ứng dụng ngân hàng → Lịch sử giao dịch/Sao kê → xem các khoản tiền vào, tiền ra. Kiểm tra định kỳ để phát hiện giao dịch lạ.' },
      { step: 'practice', title: 'Thực hành: Xem lịch sử', content: 'Hãy mở lịch sử giao dịch và xem một khoản gần nhất, rồi chụp lại (che số nhạy cảm).' },
    ],
    questions: [
      { type: 'dung_sai', prompt: 'Sao kê giúp kiểm tra các khoản tiền vào/ra tài khoản.', options: ['Đúng', 'Sai'], answer: 0, xp: 10 },
      { type: 'doan_hinh', prompt: 'Thấy một giao dịch lạ mình không thực hiện, nên?', options: ['Liên hệ ngay tổng đài ngân hàng chính thức', 'Bỏ qua không quan tâm', 'Đọc OTP cho người gọi điện hỏi', 'Chuyển thêm tiền để "kiểm tra"'], answer: 0, xp: 10 },
      { type: 'dung_sai', prompt: 'Nên kiểm tra sao kê định kỳ để phát hiện giao dịch lạ.', options: ['Đúng', 'Sai'], answer: 0, xp: 10 },
    ],
  },
  khoa_the: {
    lessons: [
      { step: 'recognize', title: 'Nhận diện: Khoá thẻ', content: 'Khi mất thẻ hoặc nghi ngờ lộ thông tin thẻ, bạn cần khoá thẻ ngay để tránh bị mất tiền.' },
      { step: 'understand', title: 'Hiểu về: Cách khoá thẻ', content: 'Trong ứng dụng ngân hàng có nút Khoá thẻ; hoặc gọi tổng đài ngân hàng để khoá khẩn cấp. Nên biết trước số tổng đài ngân hàng của mình.' },
      { step: 'practice', title: 'Thực hành: Tìm nút khoá thẻ', content: 'Hãy tìm nút Khoá thẻ trong ứng dụng (không bấm khoá thật) và chụp lại.' },
    ],
    questions: [
      { type: 'dung_sai', prompt: 'Khi mất thẻ, nên khoá thẻ ngay để tránh bị mất tiền.', options: ['Đúng', 'Sai'], answer: 0, xp: 10 },
      { type: 'doan_hinh', prompt: 'Phát hiện mất thẻ ngân hàng, việc cần làm ngay?', options: ['Khoá thẻ qua app hoặc gọi tổng đài ngân hàng', 'Đợi vài ngày xem sao', 'Đăng số thẻ lên mạng nhờ tìm', 'Cho người nhặt được biết mã PIN'], answer: 0, xp: 10, mediaUrl: svgIcon('💳', '#FCE7F3') },
      { type: 'dung_sai', prompt: 'Nên biết số tổng đài ngân hàng của mình để gọi khi khẩn cấp.', options: ['Đúng', 'Sai'], answer: 0, xp: 10 },
    ],
  },
  tiet_kiem_online: {
    lessons: [
      { step: 'recognize', title: 'Nhận diện: Tiết kiệm online', content: 'Gửi tiết kiệm online là mở sổ tiết kiệm ngay trên ứng dụng ngân hàng, không cần ra quầy.' },
      { step: 'understand', title: 'Hiểu về: Cách gửi', content: 'Trong ứng dụng → Tiết kiệm → chọn kỳ hạn và số tiền → xác nhận. Xem kỹ lãi suất từng kỳ hạn. Chỉ gửi trong chính app ngân hàng, không qua link lạ.' },
      { step: 'practice', title: 'Thực hành: Xem lãi suất', content: 'Hãy mở mục Tiết kiệm trong app, xem lãi suất các kỳ hạn và chụp lại.' },
    ],
    questions: [
      { type: 'dung_sai', prompt: 'Có thể gửi tiết kiệm qua app ngân hàng mà không cần ra quầy.', options: ['Đúng', 'Sai'], answer: 0, xp: 10 },
      { type: 'doan_hinh', prompt: 'Trước khi gửi tiết kiệm online, nên xem gì?', options: ['Kỳ hạn và lãi suất', 'Chỉ cần nhắm mắt bấm', 'Số điện thoại người lạ', 'Mật khẩu của người khác'], answer: 0, xp: 10 },
      { type: 'dung_sai', prompt: 'Chỉ nên gửi tiết kiệm trong chính app ngân hàng của mình, không qua link lạ.', options: ['Đúng', 'Sai'], answer: 0, xp: 10 },
    ],
  },
  // ---------------- Bệnh viện ----------------
  vssid: {
    lessons: [
      { step: 'recognize', title: 'Nhận diện: VssID', content: 'VssID là ứng dụng bảo hiểm xã hội số, có thẻ BHYT điện tử thay cho thẻ giấy.' },
      { step: 'understand', title: 'Hiểu về: Dùng VssID', content: 'Cài VssID → đăng nhập bằng mã số BHXH → xem thẻ BHYT, quá trình đóng bảo hiểm. Khi đi khám có thể xuất trình thẻ BHYT trên app.' },
      { step: 'practice', title: 'Thực hành: Xem thẻ BHYT', content: 'Hãy mở VssID, xem thẻ BHYT điện tử và chụp lại (che mã số).' },
    ],
    questions: [
      { type: 'dung_sai', prompt: 'VssID cho phép dùng thẻ BHYT điện tử khi đi khám bệnh.', options: ['Đúng', 'Sai'], answer: 0, xp: 10 },
      { type: 'doan_hinh', prompt: 'Đi khám bệnh, thay vì thẻ BHYT giấy bạn có thể?', options: ['Xuất trình thẻ BHYT trên app VssID', 'Tự in thẻ giả', 'Mượn thẻ của người khác', 'Bỏ qua không cần BHYT'], answer: 0, xp: 10, mediaUrl: svgIcon('🏥', '#DBEAFE') },
      { type: 'dung_sai', prompt: 'Không nên cho người lạ mượn tài khoản VssID của mình.', options: ['Đúng', 'Sai'], answer: 0, xp: 10 },
    ],
  },
  dat_lich_kham: {
    lessons: [
      { step: 'recognize', title: 'Nhận diện: Đặt lịch khám', content: 'Đặt lịch khám online qua app/website bệnh viện giúp bạn đỡ phải xếp hàng lâu.' },
      { step: 'understand', title: 'Hiểu về: Các bước đặt lịch', content: 'Chọn bệnh viện → chọn khoa, ngày và giờ → điền thông tin cá nhân → xác nhận. Nhớ đến đúng giờ đã hẹn.' },
      { step: 'practice', title: 'Thực hành: Xem chức năng đặt lịch', content: 'Hãy xem chức năng đặt lịch khám của một bệnh viện và chụp lại.' },
    ],
    questions: [
      { type: 'dung_sai', prompt: 'Đặt lịch khám online giúp đỡ phải xếp hàng lâu.', options: ['Đúng', 'Sai'], answer: 0, xp: 10 },
      { type: 'doan_hinh', prompt: 'Khi đặt lịch khám online cần chuẩn bị gì?', options: ['Thông tin cá nhân và chọn ngày giờ phù hợp', 'Số thẻ ngân hàng và mã PIN', 'Mật khẩu Facebook', 'Ảnh CMND gửi người lạ'], answer: 0, xp: 10 },
      { type: 'dung_sai', prompt: 'Nên đến đúng giờ đã hẹn khi đặt lịch khám.', options: ['Đúng', 'Sai'], answer: 0, xp: 10 },
    ],
  },
  ho_so_suc_khoe: {
    lessons: [
      { step: 'recognize', title: 'Nhận diện: Hồ sơ sức khoẻ điện tử', content: 'Hồ sơ sức khoẻ điện tử lưu thông tin khám chữa bệnh của bạn: tiền sử bệnh, đơn thuốc, kết quả xét nghiệm.' },
      { step: 'understand', title: 'Hiểu về: Lợi ích', content: 'Xem trên app y tế hoặc VNeID. Bác sĩ xem được tiền sử bệnh nên bạn đỡ phải khai lại nhiều lần. Đây là thông tin riêng tư, cần bảo mật.' },
      { step: 'practice', title: 'Thực hành: Tìm hồ sơ sức khoẻ', content: 'Hãy tìm mục hồ sơ sức khoẻ (nếu có) trong app và xem, rồi chụp lại.' },
    ],
    questions: [
      { type: 'dung_sai', prompt: 'Hồ sơ sức khoẻ điện tử lưu thông tin khám chữa bệnh của bạn.', options: ['Đúng', 'Sai'], answer: 0, xp: 10 },
      { type: 'doan_hinh', prompt: 'Lợi ích của hồ sơ sức khoẻ điện tử?', options: ['Bác sĩ xem được tiền sử bệnh, đỡ khai lại nhiều lần', 'Ai cũng xem được tự do', 'Thay thế việc đi khám bệnh', 'Dùng để vay tiền'], answer: 0, xp: 10 },
      { type: 'dung_sai', prompt: 'Thông tin sức khoẻ là riêng tư, không nên chia sẻ tuỳ tiện.', options: ['Đúng', 'Sai'], answer: 0, xp: 10 },
    ],
  },
  tra_cuu_thuoc: {
    lessons: [
      { step: 'recognize', title: 'Nhận diện: Tra cứu thuốc', content: 'Bạn có thể tra tên thuốc, công dụng, cách dùng qua app hoặc website chính thống.' },
      { step: 'understand', title: 'Hiểu về: Tra ở nguồn tin cậy', content: 'Tra ở nguồn tin cậy (cơ sở y tế, dược sĩ). KHÔNG tự ý mua thuốc theo lời mách trên mạng hay "thuốc thần chữa bách bệnh".' },
      { step: 'practice', title: 'Thực hành: Tra một loại thuốc', content: 'Hãy tra một loại thuốc thông thường ở nguồn chính thống và chụp lại.' },
    ],
    questions: [
      { type: 'dung_sai', prompt: 'Nên tra thông tin thuốc ở nguồn chính thống, tin cậy.', options: ['Đúng', 'Sai'], answer: 0, xp: 10 },
      { type: 'doan_hinh', prompt: 'Người lạ trên mạng khuyên mua "thuốc thần chữa bách bệnh", bạn?', options: ['Không tin, hỏi bác sĩ/dược sĩ trước', 'Mua ngay thật nhiều', 'Chuyển tiền đặt cọc liền', 'Chia sẻ cho mọi người cùng mua'], answer: 0, xp: 10 },
      { type: 'dung_sai', prompt: 'Nên hỏi bác sĩ hoặc dược sĩ trước khi dùng thuốc lạ.', options: ['Đúng', 'Sai'], answer: 0, xp: 10 },
    ],
  },
  tu_van_tu_xa: {
    lessons: [
      { step: 'recognize', title: 'Nhận diện: Tư vấn y tế từ xa', content: 'Tư vấn y tế từ xa là khám/tư vấn với bác sĩ qua cuộc gọi video, không cần đến tận viện.' },
      { step: 'understand', title: 'Hiểu về: Cách tư vấn', content: 'Đặt lịch tư vấn → gọi video với bác sĩ → mô tả triệu chứng rõ ràng → nhận lời khuyên hoặc đơn thuốc điện tử. Cần mạng tốt. Chỉ dùng cơ sở y tế chính thống.' },
      { step: 'practice', title: 'Thực hành: Tìm hiểu dịch vụ', content: 'Hãy tìm hiểu dịch vụ tư vấn từ xa của một bệnh viện và chụp lại.' },
    ],
    questions: [
      { type: 'dung_sai', prompt: 'Tư vấn y tế từ xa giúp gặp bác sĩ qua video mà không cần đến viện.', options: ['Đúng', 'Sai'], answer: 0, xp: 10 },
      { type: 'doan_hinh', prompt: 'Khi tư vấn y tế từ xa, bạn cần?', options: ['Kết nối mạng tốt và mô tả triệu chứng rõ ràng', 'Cung cấp mật khẩu ngân hàng', 'Gửi mã OTP cho bác sĩ', 'Chuyển tiền cho người lạ'], answer: 0, xp: 10 },
      { type: 'dung_sai', prompt: 'Chỉ nên dùng dịch vụ tư vấn của cơ sở y tế chính thống.', options: ['Đúng', 'Sai'], answer: 0, xp: 10 },
    ],
  },
  lay_so_kiosk: {
    lessons: [
      { step: 'recognize', title: 'Nhận diện: Kiosk lấy số', content: 'Kiosk là máy tự phục vụ đặt ở bệnh viện để bạn tự lấy số thứ tự khám.' },
      { step: 'understand', title: 'Hiểu về: Cách lấy số', content: 'Chạm vào màn hình kiosk → quét thẻ BHYT/CCCD hoặc nhập thông tin theo hướng dẫn → lấy phiếu số → ngồi chờ gọi số. Làm theo màn hình từng bước.' },
      { step: 'practice', title: 'Thực hành: Lấy số', content: 'Hãy quan sát hoặc dùng kiosk lấy số khám và chụp lại phiếu số.' },
    ],
    questions: [
      { type: 'dung_sai', prompt: 'Kiosk ở bệnh viện giúp tự lấy số thứ tự khám.', options: ['Đúng', 'Sai'], answer: 0, xp: 10 },
      { type: 'doan_hinh', prompt: 'Để lấy số ở kiosk, thường bạn?', options: ['Quét thẻ BHYT/CCCD hoặc nhập thông tin theo màn hình', 'Đập vào máy cho ra số', 'Gọi điện cho bác sĩ', 'Trả tiền mặt cho máy'], answer: 0, xp: 10 },
      { type: 'dung_sai', prompt: 'Nên làm theo hướng dẫn trên màn hình kiosk từng bước.', options: ['Đúng', 'Sai'], answer: 0, xp: 10 },
    ],
  },
  // ---------------- Dịch vụ công ----------------
  dvc_quocgia: {
    lessons: [
      { step: 'recognize', title: 'Nhận diện: Cổng dịch vụ công', content: 'Cổng dịch vụ công quốc gia (dichvucong.gov.vn) là nơi làm thủ tục hành chính online, không cần đến cơ quan.' },
      { step: 'understand', title: 'Hiểu về: Cách làm thủ tục', content: 'Đăng nhập bằng tài khoản VNeID → chọn thủ tục → điền hồ sơ, đính kèm giấy tờ → nộp. Theo dõi kết quả online. Chỉ làm trên trang chính thức, cảnh giác trang giả.' },
      { step: 'practice', title: 'Thực hành: Xem một thủ tục', content: 'Hãy vào Cổng dịch vụ công và xem một thủ tục, rồi chụp lại.' },
    ],
    questions: [
      { type: 'dung_sai', prompt: 'Cổng dịch vụ công giúp làm thủ tục mà không cần đến cơ quan.', options: ['Đúng', 'Sai'], answer: 0, xp: 10 },
      { type: 'doan_hinh', prompt: 'Để đăng nhập Cổng dịch vụ công quốc gia, thường dùng?', options: ['Tài khoản VNeID (định danh điện tử)', 'Mật khẩu Facebook', 'Số thẻ ngân hàng', 'Mã OTP của người khác'], answer: 0, xp: 10, mediaUrl: svgIcon('🏛️', '#E0E7FF') },
      { type: 'dung_sai', prompt: 'Chỉ nên làm thủ tục trên trang chính thức dichvucong.gov.vn, cảnh giác trang giả.', options: ['Đúng', 'Sai'], answer: 0, xp: 10 },
    ],
  },
  cu_tru_dt: {
    lessons: [
      { step: 'recognize', title: 'Nhận diện: Thông tin cư trú điện tử', content: 'Thông tin cư trú (thường trú, tạm trú) nay được quản lý điện tử thay cho sổ hộ khẩu giấy.' },
      { step: 'understand', title: 'Hiểu về: Tra cứu, khai báo', content: 'Tra cứu hoặc khai báo qua VNeID hoặc Cổng dịch vụ công. Có thể đăng ký tạm trú online, không cần đến trụ sở.' },
      { step: 'practice', title: 'Thực hành: Tìm mục cư trú', content: 'Hãy tìm mục thông tin cư trú trong VNeID và chụp lại.' },
    ],
    questions: [
      { type: 'dung_sai', prompt: 'Sổ hộ khẩu giấy nay đã chuyển sang quản lý điện tử.', options: ['Đúng', 'Sai'], answer: 0, xp: 10 },
      { type: 'doan_hinh', prompt: 'Đăng ký tạm trú nay có thể làm bằng cách nào?', options: ['Online qua Cổng dịch vụ công/VNeID', 'Chỉ làm được sau 22 giờ', 'Trả phí cho người lạ qua mạng', 'Nhắn tin cho số lạ'], answer: 0, xp: 10 },
      { type: 'dung_sai', prompt: 'Thông tin cư trú là dữ liệu cá nhân, cần được bảo mật.', options: ['Đúng', 'Sai'], answer: 0, xp: 10 },
    ],
  },
  chu_ky_so: {
    lessons: [
      { step: 'recognize', title: 'Nhận diện: Chữ ký số', content: 'Chữ ký số là chữ ký điện tử có giá trị pháp lý để ký văn bản trực tuyến.' },
      { step: 'understand', title: 'Hiểu về: Cách dùng', content: 'Đăng ký chữ ký số với nhà cung cấp → dùng để ký hợp đồng, hồ sơ điện tử từ xa mà không cần in giấy. Mã PIN chữ ký số phải giữ bí mật tuyệt đối.' },
      { step: 'practice', title: 'Thực hành: Tìm hiểu chữ ký số', content: 'Hãy tìm hiểu chữ ký số là gì và dùng khi nào, rồi ghi lại 1 điều bạn học được.' },
    ],
    questions: [
      { type: 'dung_sai', prompt: 'Chữ ký số dùng để ký văn bản điện tử có giá trị pháp lý.', options: ['Đúng', 'Sai'], answer: 0, xp: 10 },
      { type: 'doan_hinh', prompt: 'Mã PIN/khoá chữ ký số của bạn, nên?', options: ['Giữ bí mật, không cho người khác', 'Dán lên màn hình', 'Gửi cho người lạ qua Zalo', 'Đăng lên mạng xã hội'], answer: 0, xp: 10 },
      { type: 'dung_sai', prompt: 'Chữ ký số giúp ký hợp đồng từ xa mà không cần in giấy.', options: ['Đúng', 'Sai'], answer: 0, xp: 10 },
    ],
  },
  nop_phi_online: {
    lessons: [
      { step: 'recognize', title: 'Nhận diện: Nộp phí online', content: 'Bạn có thể nộp phí, lệ phí thủ tục hành chính qua mạng, không cần đến quầy.' },
      { step: 'understand', title: 'Hiểu về: Cách nộp', content: 'Trên Cổng dịch vụ công → chọn thanh toán → qua ngân hàng hoặc ví → giữ lại biên lai điện tử. Cảnh giác người mạo danh cán bộ yêu cầu chuyển phí vào tài khoản cá nhân.' },
      { step: 'practice', title: 'Thực hành: Xem chức năng nộp phí', content: 'Hãy xem chức năng nộp phí online của một thủ tục và chụp lại.' },
    ],
    questions: [
      { type: 'dung_sai', prompt: 'Có thể nộp phí, lệ phí thủ tục qua mạng.', options: ['Đúng', 'Sai'], answer: 0, xp: 10 },
      { type: 'doan_hinh', prompt: 'Khi nộp phí online, nên?', options: ['Thanh toán trên cổng chính thức và giữ biên lai', 'Chuyển tiền cho số tài khoản lạ ai đó nhắn', 'Đọc OTP cho người gọi điện', 'Trả tiền mặt cho người lạ'], answer: 0, xp: 10 },
      { type: 'dung_sai', prompt: 'Cảnh giác người mạo danh cán bộ yêu cầu chuyển phí vào tài khoản cá nhân.', options: ['Đúng', 'Sai'], answer: 0, xp: 10 },
    ],
  },
  phan_anh: {
    lessons: [
      { step: 'recognize', title: 'Nhận diện: Phản ánh kiến nghị', content: 'Người dân có thể gửi phản ánh, kiến nghị tới cơ quan nhà nước qua app hoặc cổng online.' },
      { step: 'understand', title: 'Hiểu về: Cách gửi', content: 'Chọn mục Phản ánh kiến nghị → mô tả rõ sự việc, kèm ảnh/bằng chứng → gửi. Có thể theo dõi kết quả xử lý trên hệ thống.' },
      { step: 'practice', title: 'Thực hành: Tìm mục phản ánh', content: 'Hãy tìm mục phản ánh kiến nghị trên cổng hoặc app và chụp lại.' },
    ],
    questions: [
      { type: 'dung_sai', prompt: 'Người dân có thể gửi phản ánh, kiến nghị tới cơ quan nhà nước qua mạng.', options: ['Đúng', 'Sai'], answer: 0, xp: 10 },
      { type: 'doan_hinh', prompt: 'Khi gửi phản ánh, nên?', options: ['Mô tả rõ sự việc, kèm ảnh/bằng chứng', 'Bịa đặt thông tin sai', 'Xúc phạm người khác', 'Gửi mật khẩu cá nhân'], answer: 0, xp: 10 },
      { type: 'dung_sai', prompt: 'Có thể theo dõi kết quả xử lý phản ánh trên hệ thống.', options: ['Đúng', 'Sai'], answer: 0, xp: 10 },
    ],
  },
  bao_ve_ttcn: {
    lessons: [
      { step: 'recognize', title: 'Nhận diện: Thông tin cá nhân', content: 'Thông tin cá nhân gồm CCCD, số tài khoản, mật khẩu, mã OTP... đều cần được bảo vệ chặt chẽ.' },
      { step: 'understand', title: 'Hiểu về: Cách bảo vệ', content: 'Không cung cấp thông tin cá nhân cho người lạ. Cẩn thận khi điền thông tin trên mạng. Chỉ chia sẻ ở nơi chính thống, tin cậy.' },
      { step: 'practice', title: 'Thực hành: Rà soát thông tin', content: 'Hãy rà soát những nơi bạn đã chia sẻ thông tin cá nhân và hạn chế bớt.' },
    ],
    questions: [
      { type: 'dung_sai', prompt: 'Không nên cung cấp CCCD, OTP, mật khẩu cho người lạ.', options: ['Đúng', 'Sai'], answer: 0, xp: 10 },
      { type: 'doan_hinh', prompt: 'Người lạ gọi điện xin số CCCD và mã OTP để "cập nhật thông tin", bạn?', options: ['Từ chối, đây là dấu hiệu lừa đảo', 'Đọc hết cho họ', 'Gửi ảnh CCCD qua Zalo', 'Cho cả mật khẩu ngân hàng'], answer: 0, xp: 10, mediaUrl: svgIcon('🛡️', '#DCFCE7') },
      { type: 'chon_nhieu', prompt: 'Thông tin nào cần giữ bí mật?', options: ['Mã OTP', 'Mật khẩu', 'Số thẻ và mã phía sau thẻ ngân hàng', 'Tên gọi thường ngày'], answer: [0, 1, 2], xp: 15 },
    ],
  },
  // ---------------- AI ----------------
  ai_co_ban: {
    lessons: [
      { step: 'recognize', title: 'Nhận diện: AI là gì', content: 'AI (trí tuệ nhân tạo) là công nghệ giúp máy tính hỗ trợ con người: trò chuyện, dịch, gợi ý, trả lời câu hỏi.' },
      { step: 'understand', title: 'Hiểu về: AI quanh ta', content: 'AI có trong trợ lý ảo, gợi ý mua hàng, dịch thuật. AI rất hữu ích nhưng đôi khi trả lời sai, nên cần kiểm chứng thông tin quan trọng.' },
      { step: 'practice', title: 'Thực hành: Hỏi AI một câu', content: 'Hãy thử hỏi một trợ lý AI một câu đơn giản và xem câu trả lời.' },
    ],
    questions: [
      { type: 'dung_sai', prompt: 'AI có thể giúp trả lời câu hỏi, dịch, gợi ý.', options: ['Đúng', 'Sai'], answer: 0, xp: 10 },
      { type: 'doan_hinh', prompt: 'AI có thể giúp việc nào sau đây?', options: ['Giải thích một thủ tục bằng lời dễ hiểu', 'Đảm bảo luôn đúng 100% mọi lúc', 'Giữ hộ mật khẩu ngân hàng', 'Thay con cháu chăm sóc bạn'], answer: 0, xp: 10, mediaUrl: svgIcon('🤖', '#EDE9FE') },
      { type: 'dung_sai', prompt: 'AI có thể trả lời sai, nên kiểm chứng thông tin quan trọng.', options: ['Đúng', 'Sai'], answer: 0, xp: 10 },
    ],
  },
  ai_tim_kiem: {
    lessons: [
      { step: 'recognize', title: 'Nhận diện: Tìm kiếm bằng AI', content: 'Bạn có thể dùng AI để tìm thông tin nhanh, có giải thích dễ hiểu thay vì đọc nhiều trang web.' },
      { step: 'understand', title: 'Hiểu về: Cách hỏi tốt', content: 'Gõ hoặc nói câu hỏi cụ thể → AI trả lời. Hỏi càng rõ càng tốt. Thông tin quan trọng (sức khoẻ, pháp luật) nên kiểm chứng thêm nguồn chính thống.' },
      { step: 'practice', title: 'Thực hành: Hỏi một thông tin', content: 'Hãy hỏi AI một thông tin đời thực (ví dụ lịch tiêm chủng) và xem kết quả.' },
    ],
    questions: [
      { type: 'dung_sai', prompt: 'Hỏi AI càng cụ thể thì câu trả lời càng sát ý.', options: ['Đúng', 'Sai'], answer: 0, xp: 10 },
      { type: 'doan_hinh', prompt: 'Cách hỏi AI tốt nhất?', options: ['Hỏi rõ ràng, cụ thể điều mình cần', 'Hỏi cộc lốc một từ', 'Cung cấp mật khẩu để "AI hiểu hơn"', 'Bắt AI giữ bí mật ngân hàng'], answer: 0, xp: 10 },
      { type: 'dung_sai', prompt: 'Thông tin quan trọng nên kiểm chứng thêm ở nguồn chính thống.', options: ['Đúng', 'Sai'], answer: 0, xp: 10 },
    ],
  },
  ai_giong_noi: {
    lessons: [
      { step: 'recognize', title: 'Nhận diện: Trợ lý giọng nói', content: 'Trợ lý giọng nói cho phép bạn ra lệnh bằng lời nói để gọi điện, nhắn tin, tra cứu mà không cần gõ.' },
      { step: 'understand', title: 'Hiểu về: Cách dùng', content: 'Bật trợ lý (ví dụ nói "Ok Google") → nói yêu cầu rõ ràng → trợ lý thực hiện. Rất tiện cho người mắt kém hoặc ngại gõ chữ.' },
      { step: 'practice', title: 'Thực hành: Ra lệnh bằng lời', content: 'Hãy thử ra lệnh bằng giọng nói, ví dụ "gọi cho con gái", và xem kết quả.' },
    ],
    questions: [
      { type: 'dung_sai', prompt: 'Trợ lý giọng nói giúp ra lệnh bằng lời mà không cần gõ.', options: ['Đúng', 'Sai'], answer: 0, xp: 10 },
      { type: 'doan_hinh', prompt: 'Trợ lý giọng nói đặc biệt tiện cho ai?', options: ['Người mắt kém, ngại gõ chữ', 'Chỉ trẻ em mới dùng được', 'Chỉ dùng khi mất điện', 'Không dùng được tiếng Việt'], answer: 0, xp: 10, mediaUrl: svgIcon('🤖', '#EDE9FE') },
      { type: 'dung_sai', prompt: 'Có thể nói "gọi cho con gái" để trợ lý tự gọi điện.', options: ['Đúng', 'Sai'], answer: 0, xp: 10 },
    ],
  },
  ai_dich: {
    lessons: [
      { step: 'recognize', title: 'Nhận diện: Dịch bằng AI', content: 'AI dịch giúp bạn dịch chữ hoặc giọng nói sang ngôn ngữ khác, thậm chí dịch cả ảnh có chữ.' },
      { step: 'understand', title: 'Hiểu về: Cách dịch', content: 'Mở app dịch → gõ hoặc nói câu → chọn ngôn ngữ đích → nhận bản dịch. Bản dịch đôi khi chưa hoàn hảo, nên dùng câu đơn giản.' },
      { step: 'practice', title: 'Thực hành: Dịch một câu', content: 'Hãy dịch một câu đơn giản sang tiếng Anh và chụp lại kết quả.' },
    ],
    questions: [
      { type: 'dung_sai', prompt: 'AI có thể dịch chữ và cả giọng nói sang ngôn ngữ khác.', options: ['Đúng', 'Sai'], answer: 0, xp: 10 },
      { type: 'doan_hinh', prompt: 'App dịch có thể giúp gì khi gặp người nước ngoài?', options: ['Dịch câu nói để hai bên hiểu nhau', 'Tự động cho tiền', 'Thay bạn đi du lịch', 'Khoá điện thoại'], answer: 0, xp: 10 },
      { type: 'dung_sai', prompt: 'Bản dịch của AI đôi khi chưa hoàn hảo, nên dùng câu đơn giản.', options: ['Đúng', 'Sai'], answer: 0, xp: 10 },
    ],
  },
  ai_hinh_anh: {
    lessons: [
      { step: 'recognize', title: 'Nhận diện: Tạo ảnh bằng AI', content: 'AI có thể vẽ ra hình ảnh dựa trên mô tả bằng lời của bạn.' },
      { step: 'understand', title: 'Hiểu về: Cách tạo ảnh', content: 'Mở app tạo ảnh → gõ mô tả (ví dụ "thiệp chúc Tết có hoa mai") → AI vẽ ra. Có thể tải về, chia sẻ làm thiệp gửi người thân.' },
      { step: 'practice', title: 'Thực hành: Tạo một ảnh', content: 'Hãy thử tạo một ảnh đơn giản bằng AI và chụp lại.' },
    ],
    questions: [
      { type: 'dung_sai', prompt: 'AI có thể vẽ ảnh dựa trên mô tả bằng lời của bạn.', options: ['Đúng', 'Sai'], answer: 0, xp: 10 },
      { type: 'doan_hinh', prompt: 'Để AI tạo ảnh ưng ý, bạn nên?', options: ['Mô tả rõ điều mình muốn (cảnh, màu, dịp)', 'Im lặng không nói gì', 'Gửi mật khẩu cho AI', 'Yêu cầu AI chuyển tiền'], answer: 0, xp: 10, mediaUrl: svgIcon('🤖', '#EDE9FE') },
      { type: 'dung_sai', prompt: 'Ảnh do AI tạo có thể dùng làm thiệp chúc mừng gửi người thân.', options: ['Đúng', 'Sai'], answer: 0, xp: 10 },
    ],
  },
  ai_an_toan: {
    lessons: [
      { step: 'recognize', title: 'Nhận diện: Dùng AI an toàn', content: 'AI rất tiện nhưng cần dùng an toàn và bảo vệ thông tin của bạn.' },
      { step: 'understand', title: 'Hiểu về: Nguyên tắc an toàn', content: 'KHÔNG cung cấp mật khẩu, OTP, số thẻ cho AI. Không tin tuyệt đối, kiểm chứng thông tin quan trọng. Cảnh giác ảnh/giọng nói giả do AI tạo dùng để lừa đảo.' },
      { step: 'practice', title: 'Thực hành: Tự nhắc nguyên tắc', content: 'Hãy tự nhắc 3 điều không bao giờ chia sẻ với AI (mật khẩu, OTP, số thẻ).' },
    ],
    questions: [
      { type: 'dung_sai', prompt: 'Không nên cung cấp mật khẩu, OTP cho bất kỳ AI nào.', options: ['Đúng', 'Sai'], answer: 0, xp: 10 },
      { type: 'doan_hinh', prompt: 'Khi dùng AI, điều nào đúng?', options: ['Kiểm chứng thông tin quan trọng, không chia sẻ bí mật', 'Cho AI mọi mật khẩu để tiện', 'Tin 100% mọi câu trả lời', 'Gửi mã OTP cho AI'], answer: 0, xp: 10, mediaUrl: svgIcon('🛡️', '#DCFCE7') },
      { type: 'chon_nhieu', prompt: 'KHÔNG nên cung cấp cho AI những gì?', options: ['Mật khẩu', 'Mã OTP ngân hàng', 'Số thẻ và mã phía sau thẻ', 'Câu hỏi về cách nấu ăn'], answer: [0, 1, 2], xp: 15 },
    ],
  },
};

// Câu hỏi BỔ SUNG (mỗi kỹ năng template +1 câu) — tăng số lượng + thêm dạng game tương tác
// (kéo-thả cho kỹ năng quy trình, ghép-cặp cho kỹ năng khái niệm).
const EXTRA_MORE: Record<string, QDef[]> = {
  // Cuộc sống
  smartphone: [{ type: 'doan_hinh', prompt: 'Màn hình tối khi không dùng, để bật sáng lại bạn?', options: ['Bấm nút nguồn một lần', 'Tháo pin ra', 'Bắt buộc cắm sạc', 'Gọi thợ sửa'], answer: 0, xp: 10 }],
  wifi: [{ type: 'keo_tha', prompt: 'Sắp đúng thứ tự các bước kết nối Wifi:', options: ['Mở Cài đặt', 'Bật Wifi', 'Chọn tên mạng nhà bạn', 'Nhập mật khẩu và Kết nối'], answer: [0, 1, 2, 3], xp: 15 }],
  bluetooth: [{ type: 'doan_hinh', prompt: 'Tai nghe Bluetooth không kết nối được, nên kiểm tra?', options: ['Đã bật Bluetooth trên cả hai thiết bị chưa', 'Còn tiền trong tài khoản không', 'Đã nạp 4G chưa', 'Trời có mưa không'], answer: 0, xp: 10 }],
  camera: [{ type: 'doan_hinh', prompt: 'Ảnh chụp bị mờ, bạn nên?', options: ['Giữ điện thoại chắc tay rồi chụp lại', 'Lau màn hình bằng xăng', 'Tăng âm lượng', 'Khởi động lại nhà mạng'], answer: 0, xp: 10 }],
  usb: [{ type: 'chon_nhieu', prompt: 'USB dùng để làm gì?', options: ['Lưu ảnh, tài liệu', 'Mang dữ liệu giữa các máy', 'Sao lưu phòng khi mất', 'Gọi điện thoại'], answer: [0, 1, 2], xp: 15 }],
  danh_ba: [{ type: 'doan_hinh', prompt: 'Lưu nhầm số, muốn sửa lại bạn?', options: ['Mở liên hệ đó, chọn Sửa, nhập lại số', 'Xoá toàn bộ danh bạ', 'Mua điện thoại mới', 'Gọi tổng đài'], answer: 0, xp: 10 }],
  tin_nhan: [{ type: 'chon_nhieu', prompt: 'Dấu hiệu một tin nhắn lừa đảo?', options: ['Báo trúng thưởng bất ngờ', 'Kèm link lạ hối thúc bấm', 'Xin OTP/mật khẩu', 'Lời hỏi thăm của con cháu'], answer: [0, 1, 2], xp: 15 }],
  ban_phim: [{ type: 'doan_hinh', prompt: 'Gõ "banj" theo kiểu Telex sẽ ra chữ?', options: ['bạn', 'ban', 'bàn', 'bản'], answer: 0, xp: 10 }],
  mat_khau_manh: [{ type: 'ghep_cap', prompt: 'Ghép mật khẩu với mức độ an toàn:', options: { left: ['Bmt@2026!', '123456'], right: ['Mạnh, khó đoán', 'Yếu, dễ bị đoán'] }, answer: [0, 1], xp: 15 }],
  '2fa': [{ type: 'doan_hinh', prompt: 'Bật xác thực 2 lớp ở đâu?', options: ['Phần Cài đặt bảo mật của tài khoản', 'Phần âm lượng', 'Phần danh bạ', 'Phần máy ảnh'], answer: 0, xp: 10 }],
  ma_doc: [{ type: 'doan_hinh', prompt: 'Máy chạy chậm, hiện quảng cáo lạ liên tục, có thể do?', options: ['Đã lỡ cài phần mềm độc hại', 'Pin đầy', 'Wifi mạnh', 'Màn hình sáng'], answer: 0, xp: 10 }],
  link_gia: [{ type: 'chon_nhieu', prompt: 'Cách kiểm tra một đường link có an toàn không?', options: ['Xem địa chỉ web có đúng chính tả trang thật', 'Hỏi người thân nếu nghi ngờ', 'Không nhập mật khẩu/OTP vào trang lạ', 'Bấm đại cho nhanh'], answer: [0, 1, 2], xp: 15 }],
  // Đi chợ
  vi_dien_tu: [{ type: 'keo_tha', prompt: 'Sắp đúng thứ tự trả tiền bằng ví điện tử:', options: ['Mở ví điện tử', 'Quét mã QR của người bán', 'Kiểm tra số tiền và người nhận', 'Xác nhận thanh toán'], answer: [0, 1, 2, 3], xp: 15 }],
  mua_online: [{ type: 'doan_hinh', prompt: 'Khi đặt hàng nên ưu tiên hình thức thanh toán nào?', options: ['Thanh toán khi nhận hàng (COD)', 'Chuyển hết tiền trước cho shop lạ', 'Cho số thẻ ngân hàng', 'Đọc OTP cho shop'], answer: 0, xp: 10 }],
  so_sanh_gia: [{ type: 'chon_nhieu', prompt: 'Để chọn mua khôn ngoan, nên xem gì?', options: ['Giá ở vài nơi', 'Đánh giá sao và bình luận', 'Uy tín của shop', 'Màu nền của ứng dụng'], answer: [0, 1, 2], xp: 15 }],
  ma_giam_gia: [{ type: 'doan_hinh', prompt: 'Mã giảm giá không dùng được, thường vì?', options: ['Đơn chưa đủ điều kiện hoặc mã đã hết hạn', 'Điện thoại hết pin', 'Trời mưa', 'Wifi yếu'], answer: 0, xp: 10 }],
  giao_hang: [{ type: 'keo_tha', prompt: 'Sắp đúng thứ tự nhận hàng an toàn:', options: ['Xem thông báo đơn đang giao', 'Nhận hàng từ người giao', 'Kiểm tra hàng đúng không', 'Trả tiền khi nhận (COD)'], answer: [0, 1, 2, 3], xp: 15 }],
  hoa_don_dt: [{ type: 'doan_hinh', prompt: 'Cần tìm lại hoá đơn đã mua, bạn xem ở?', options: ['Email hoặc mục Đơn hàng trong app', 'Loa phường', 'Hộp thư báo giấy', 'Tủ lạnh'], answer: 0, xp: 10 }],
  // Ngân hàng
  pos: [{ type: 'keo_tha', prompt: 'Sắp đúng thứ tự quẹt thẻ POS:', options: ['Đưa thẻ quẹt hoặc chạm vào máy', 'Nhập mã PIN và che tay', 'Chờ máy báo thành công', 'Lấy lại thẻ và giữ hoá đơn'], answer: [0, 1, 2, 3], xp: 15 }],
  mobile_banking: [{ type: 'doan_hinh', prompt: 'Nhận tin "app ngân hàng cần nâng cấp, bấm link", bạn?', options: ['Không bấm, chỉ cập nhật qua CH Play/App Store', 'Bấm link và đăng nhập', 'Nhập OTP vào trang đó', 'Gửi mật khẩu cho người gửi'], answer: 0, xp: 10 }],
  chuyen_khoan: [{ type: 'keo_tha', prompt: 'Sắp đúng thứ tự các bước chuyển khoản:', options: ['Chọn Chuyển tiền', 'Nhập số tài khoản và ngân hàng', 'Kiểm tra đúng tên người nhận', 'Nhập số tiền và xác nhận OTP'], answer: [0, 1, 2, 3], xp: 15 }],
  sao_ke: [{ type: 'doan_hinh', prompt: 'Muốn biết tháng này tiêu bao nhiêu, bạn xem?', options: ['Lịch sử giao dịch / sao kê', 'Danh bạ', 'Máy ảnh', 'Cài đặt Wifi'], answer: 0, xp: 10 }],
  khoa_the: [{ type: 'keo_tha', prompt: 'Sắp đúng thứ tự xử lý khi mất thẻ:', options: ['Phát hiện mất thẻ', 'Mở app ngân hàng hoặc gọi tổng đài', 'Chọn Khoá thẻ', 'Báo ngân hàng làm thẻ mới'], answer: [0, 1, 2, 3], xp: 15 }],
  tiet_kiem_online: [{ type: 'doan_hinh', prompt: 'Trước khi gửi tiết kiệm online, nên so sánh?', options: ['Lãi suất các kỳ hạn', 'Màu sắc app', 'Số người dùng app', 'Thời tiết'], answer: 0, xp: 10 }],
  // Bệnh viện
  vssid: [{ type: 'ghep_cap', prompt: 'Ghép mỗi thứ với mô tả đúng:', options: { left: ['VssID', 'Thẻ BHYT điện tử'], right: ['App bảo hiểm xã hội số', 'Dùng khi đi khám bệnh'] }, answer: [0, 1], xp: 15 }],
  dat_lich_kham: [{ type: 'keo_tha', prompt: 'Sắp đúng thứ tự đặt lịch khám online:', options: ['Chọn bệnh viện', 'Chọn khoa, ngày và giờ', 'Điền thông tin cá nhân', 'Xác nhận đặt lịch'], answer: [0, 1, 2, 3], xp: 15 }],
  ho_so_suc_khoe: [{ type: 'doan_hinh', prompt: 'Hồ sơ sức khoẻ điện tử giúp ích khi nào?', options: ['Đi khám, bác sĩ xem được tiền sử bệnh', 'Vay tiền ngân hàng', 'Mở khoá điện thoại', 'Quét QR trả tiền'], answer: 0, xp: 10 }],
  tra_cuu_thuoc: [{ type: 'chon_nhieu', prompt: 'Nguồn tin cậy để tra thông tin thuốc?', options: ['Cơ sở y tế', 'Dược sĩ', 'Trang chính thống của bệnh viện', 'Lời mách của người lạ trên mạng'], answer: [0, 1, 2], xp: 15 }],
  tu_van_tu_xa: [{ type: 'doan_hinh', prompt: 'Trước buổi tư vấn y tế từ xa, nên chuẩn bị?', options: ['Mạng tốt và ghi sẵn triệu chứng', 'Mật khẩu ngân hàng', 'Mã OTP', 'Tiền mặt cho người lạ'], answer: 0, xp: 10 }],
  lay_so_kiosk: [{ type: 'keo_tha', prompt: 'Sắp đúng thứ tự lấy số khám ở kiosk:', options: ['Chạm vào màn hình kiosk', 'Quét thẻ BHYT/CCCD', 'Lấy phiếu số', 'Ngồi chờ gọi số'], answer: [0, 1, 2, 3], xp: 15 }],
  // Dịch vụ công
  dvc_quocgia: [{ type: 'keo_tha', prompt: 'Sắp đúng thứ tự làm thủ tục công online:', options: ['Đăng nhập bằng VNeID', 'Chọn thủ tục cần làm', 'Điền hồ sơ và đính kèm giấy tờ', 'Nộp và theo dõi kết quả'], answer: [0, 1, 2, 3], xp: 15 }],
  cu_tru_dt: [{ type: 'doan_hinh', prompt: 'Đăng ký tạm trú nay làm ở đâu cho tiện?', options: ['Online qua Cổng dịch vụ công/VNeID', 'Phải đến trụ sở lúc nửa đêm', 'Nhắn cho số lạ', 'Đăng lên Facebook'], answer: 0, xp: 10 }],
  chu_ky_so: [{ type: 'doan_hinh', prompt: 'Chữ ký số dùng để làm gì?', options: ['Ký hợp đồng, hồ sơ điện tử có giá trị pháp lý', 'Mở khoá điện thoại', 'Quét QR trả tiền', 'Gọi video'], answer: 0, xp: 10 }],
  nop_phi_online: [{ type: 'keo_tha', prompt: 'Sắp đúng thứ tự nộp phí online:', options: ['Vào Cổng dịch vụ công', 'Chọn thủ tục cần nộp phí', 'Thanh toán qua ngân hàng/ví', 'Giữ biên lai điện tử'], answer: [0, 1, 2, 3], xp: 15 }],
  phan_anh: [{ type: 'doan_hinh', prompt: 'Để phản ánh hiệu quả, nên kèm theo?', options: ['Mô tả rõ và ảnh/bằng chứng', 'Lời lẽ xúc phạm', 'Mật khẩu cá nhân', 'Số thẻ ngân hàng'], answer: 0, xp: 10 }],
  bao_ve_ttcn: [{ type: 'ghep_cap', prompt: 'Ghép thông tin với cách xử lý đúng:', options: { left: ['Mã OTP', 'Tên thường gọi'], right: ['Tuyệt đối giữ bí mật', 'Có thể nói bình thường'] }, answer: [0, 1], xp: 15 }],
  // AI
  ai_co_ban: [{ type: 'ghep_cap', prompt: 'Ghép công cụ AI với công dụng:', options: { left: ['Trợ lý giọng nói', 'App dịch'], right: ['Ra lệnh bằng lời nói', 'Dịch sang ngôn ngữ khác'] }, answer: [0, 1], xp: 15 }],
  ai_tim_kiem: [{ type: 'doan_hinh', prompt: 'Hỏi AI về liều thuốc cho người bệnh, bạn nên?', options: ['Tham khảo nhưng vẫn hỏi bác sĩ cho chắc', 'Tin tuyệt đối rồi tự dùng', 'Bỏ qua lời bác sĩ', 'Chia sẻ đơn cho mọi người'], answer: 0, xp: 10 }],
  ai_giong_noi: [{ type: 'doan_hinh', prompt: 'Để trợ lý giọng nói nghe rõ, bạn nên nói?', options: ['Rõ ràng, ở nơi yên tĩnh', 'Thì thầm thật nhỏ', 'Hét thật to giữa chợ ồn', 'Nói bằng tiếng nước ngoài'], answer: 0, xp: 10 }],
  ai_dich: [{ type: 'doan_hinh', prompt: 'Bản dịch của AI nghe lạ, bạn nên?', options: ['Dùng câu đơn giản, kiểm tra lại ý chính', 'Tin tuyệt đối dù sai', 'Bỏ điện thoại đi', 'Gọi cho ngân hàng'], answer: 0, xp: 10 }],
  ai_hinh_anh: [{ type: 'chon_nhieu', prompt: 'Ảnh do AI tạo có thể dùng để?', options: ['Làm thiệp chúc mừng', 'Trang trí lời chúc gửi người thân', 'Lưu làm kỷ niệm', 'Thay giấy tờ tuỳ thân'], answer: [0, 1, 2], xp: 15 }],
  ai_an_toan: [{ type: 'doan_hinh', prompt: 'Nhận cuộc gọi video giống người thân xin chuyển tiền gấp, bạn?', options: ['Cảnh giác giả mạo bằng AI, gọi lại số quen để xác minh', 'Chuyển tiền ngay', 'Đọc OTP cho họ', 'Làm theo không cần hỏi'], answer: 0, xp: 10 }],
};

// Nội dung VIẾT TAY cho các kỹ năng MỚI (lấp mảng thiếu: mạng xã hội, tin giả/deepfake, lừa đảo mua hàng).
const NEW_CONTENT: Record<string, { lessons: LDef[]; questions: QDef[] }> = {
  zalo_cb: {
    lessons: [
      { step: 'recognize', title: 'Nhận diện: Zalo', content: 'Zalo là ứng dụng nhắn tin, gọi điện và gọi video miễn phí qua mạng, rất phổ biến ở Việt Nam.' },
      { step: 'understand', title: 'Hiểu về: Dùng Zalo', content: 'Kết bạn bằng số điện thoại; nhắn tin, gọi thường hoặc gọi video; gửi ảnh. Cảnh giác tin nhắn từ người lạ và đường link lạ.' },
      { step: 'practice', title: 'Thực hành: Gọi cho người thân', content: 'Hãy nhắn tin hoặc gọi video cho một người thân qua Zalo, rồi chụp lại màn hình.' },
    ],
    questions: [
      { type: 'dung_sai', prompt: 'Zalo cho phép nhắn tin và gọi video miễn phí qua mạng.', options: ['Đúng', 'Sai'], answer: 0, xp: 10 },
      { type: 'doan_hinh', prompt: 'Nick giống người quen nhắn vay tiền gấp qua Zalo, bạn?', options: ['Gọi điện trực tiếp xác minh người quen thật sự', 'Chuyển tiền ngay', 'Cho số tài khoản', 'Bấm link họ gửi'], answer: 0, xp: 10, mediaUrl: svgIcon('🚨', '#FEE2E2') },
      { type: 'chon_nhieu', prompt: 'Trên Zalo cần cảnh giác điều gì?', options: ['Tin nhắn vay tiền bất ngờ', 'Đường link lạ', 'Kết bạn người lạ tùy tiện', 'Gọi video cho con cháu'], answer: [0, 1, 2], xp: 15 },
    ],
  },
  facebook_cb: {
    lessons: [
      { step: 'recognize', title: 'Nhận diện: Facebook', content: 'Facebook là mạng xã hội để kết nối bạn bè, xem tin tức, chia sẻ ảnh và bài viết.' },
      { step: 'understand', title: 'Hiểu về: Dùng an toàn', content: 'Bật xác thực 2 lớp, đặt mật khẩu mạnh. Đặt bài đăng ở mức "Bạn bè" thay vì "Công khai". Cảnh giác tài khoản giả mạo người quen nhắn mượn tiền.' },
      { step: 'practice', title: 'Thực hành: Kiểm tra quyền riêng tư', content: 'Hãy xem một bài đăng đang để chế độ công khai hay bạn bè, rồi chụp lại.' },
    ],
    questions: [
      { type: 'dung_sai', prompt: 'Nên để bài đăng ở mức "Bạn bè" thay vì "Công khai" để bảo vệ thông tin.', options: ['Đúng', 'Sai'], answer: 0, xp: 10 },
      { type: 'doan_hinh', prompt: 'Tài khoản giống hệt người quen nhắn mượn tiền, bạn?', options: ['Gọi điện trực tiếp cho người đó để xác minh', 'Chuyển tiền theo lời nhắn', 'Cho mã OTP', 'Bấm link'], answer: 0, xp: 10 },
      { type: 'chon_nhieu', prompt: 'Bảo vệ tài khoản Facebook nên làm gì?', options: ['Bật xác thực 2 lớp', 'Đặt mật khẩu mạnh', 'Không bấm link lạ trong tin nhắn', 'Công khai số CCCD'], answer: [0, 1, 2], xp: 15 },
    ],
  },
  mxh_an_toan: {
    lessons: [
      { step: 'recognize', title: 'Nhận diện: Rủi ro mạng xã hội', content: 'Trên mạng xã hội có nhiều rủi ro: lừa đảo, tin giả, lộ thông tin cá nhân.' },
      { step: 'understand', title: 'Hiểu về: Tự bảo vệ', content: 'Không công khai CCCD, số tài khoản, lịch trình. Cảnh giác lời mời đầu tư "lãi cao chắc chắn", trúng thưởng, kết bạn người lạ rồi dụ dỗ.' },
      { step: 'practice', title: 'Thực hành: Rà soát trang cá nhân', content: 'Hãy rà soát trang cá nhân, ẩn bớt thông tin nhạy cảm, rồi chụp lại.' },
    ],
    questions: [
      { type: 'dung_sai', prompt: 'Không nên công khai số CCCD, số tài khoản trên mạng xã hội.', options: ['Đúng', 'Sai'], answer: 0, xp: 10 },
      { type: 'doan_hinh', prompt: 'Bài viết hứa "đầu tư lãi 30%/tháng, chắc chắn", bạn?', options: ['Cảnh giác, đây là dấu hiệu lừa đảo', 'Đầu tư ngay kẻo lỡ', 'Vay tiền để đầu tư', 'Rủ người thân cùng góp'], answer: 0, xp: 10, mediaUrl: svgIcon('🚨', '#FEE2E2') },
      { type: 'ghep_cap', prompt: 'Ghép thông tin với cách xử lý đúng:', options: { left: ['Số CCCD, tài khoản', 'Ảnh đời thường'], right: ['Không công khai', 'Có thể chia sẻ bình thường'] }, answer: [0, 1], xp: 15 },
    ],
  },
  tin_gia: {
    lessons: [
      { step: 'recognize', title: 'Nhận diện: Tin giả & deepfake', content: 'Tin giả là thông tin sai sự thật. Deepfake là ảnh/video/giọng nói giả do AI tạo ra để lừa đảo.' },
      { step: 'understand', title: 'Hiểu về: Kiểm chứng', content: 'Kiểm chứng ở nguồn chính thống (báo, cơ quan nhà nước). Nghi ngờ tin giật gân, hối thúc chia sẻ. Cảnh giác video/giọng người quen xin tiền — gọi lại số quen để xác minh.' },
      { step: 'practice', title: 'Thực hành: Kiểm chứng một tin', content: 'Gặp một tin lạ, hãy kiểm tra ở một nguồn báo chính thống trước khi tin hay chia sẻ.' },
    ],
    questions: [
      { type: 'dung_sai', prompt: 'Video hoặc giọng nói có thể bị AI làm giả (deepfake) để lừa đảo.', options: ['Đúng', 'Sai'], answer: 0, xp: 10 },
      { type: 'doan_hinh', prompt: 'Nhận video người thân xin chuyển tiền gấp, bạn?', options: ['Gọi lại số quen để xác minh, cảnh giác deepfake', 'Chuyển tiền ngay', 'Làm theo không hỏi', 'Đọc mã OTP'], answer: 0, xp: 10, mediaUrl: svgIcon('🚨', '#FEE2E2') },
      { type: 'chon_nhieu', prompt: 'Cách kiểm chứng tin trước khi tin/chia sẻ?', options: ['Xem nguồn chính thống (báo, cơ quan)', 'Cảnh giác tin giật gân hối thúc', 'Hỏi người hiểu biết', 'Chia sẻ ngay cho nhanh'], answer: [0, 1, 2], xp: 15 },
    ],
  },
  lua_dao_mua_hang: {
    lessons: [
      { step: 'recognize', title: 'Nhận diện: Lừa đảo mua hàng', content: 'Lừa đảo mua hàng online: shop giả, bắt chuyển khoản trước rồi không giao, hàng không đúng mô tả.' },
      { step: 'understand', title: 'Hiểu về: Mua an toàn', content: 'Ưu tiên thanh toán khi nhận hàng (COD); không chuyển cọc cho shop lạ; cảnh giác giá rẻ bất thường, shop mới không đánh giá; kiểm tra hàng khi nhận.' },
      { step: 'practice', title: 'Thực hành: Chọn mua an toàn', content: 'Trước khi mua, hãy xem đánh giá shop và chọn thanh toán khi nhận (COD), rồi chụp lại.' },
    ],
    questions: [
      { type: 'dung_sai', prompt: 'Nên ưu tiên thanh toán khi nhận hàng (COD) với shop lạ.', options: ['Đúng', 'Sai'], answer: 0, xp: 10 },
      { type: 'doan_hinh', prompt: 'Shop lạ giá rẻ bất ngờ, bắt chuyển khoản 100% trước, bạn?', options: ['Không mua hoặc chọn COD, cảnh giác lừa đảo', 'Chuyển hết tiền ngay', 'Cho số thẻ và mã sau thẻ', 'Đọc mã OTP'], answer: 0, xp: 10 },
      { type: 'keo_tha', prompt: 'Sắp đúng thứ tự mua online an toàn:', options: ['Xem đánh giá shop', 'Chọn thanh toán khi nhận (COD)', 'Nhận hàng và kiểm tra', 'Trả tiền nếu đúng'], answer: [0, 1, 2, 3], xp: 15 },
    ],
  },
};

// "Mẹo nhanh" (A3): 2-3 ý cốt lõi mỗi kỹ năng, hiện thành thẻ ở đầu trang kỹ năng.
const TIPS: Record<string, string[]> = {
  qr: ['Quét xong phải kiểm tra ĐÚNG tên người nhận và số tiền', 'Không quét mã QR lạ dán đè', 'Không ai bắt quét mã để "nhận thưởng"'],
  otp: ['OTP là mã bí mật — KHÔNG đọc cho bất kỳ ai', 'Ngân hàng/công an không bao giờ hỏi OTP', 'OTP chỉ dùng 1 lần, hết hạn sau ít phút'],
  atm: ['Luôn che tay khi nhập mã PIN', 'Lấy lại thẻ và tiền trước khi rời máy', 'Không nhờ người lạ thao tác hộ ở ATM'],
  vneid: ['VNeID mức 2 thay được căn cước khi làm thủ tục', 'Không cho người lạ mượn tài khoản VNeID', 'Giữ bí mật mật khẩu ứng dụng'],
  lua_dao: ['Bình tĩnh, không vội làm theo lời hối thúc', 'Công an/ngân hàng KHÔNG yêu cầu chuyển tiền qua điện thoại', 'Nghi ngờ thì gọi người thân hoặc tổng đài chính thức'],
  ai_chat: ['Hỏi AI cụ thể, rõ ràng', 'KHÔNG cung cấp mật khẩu, OTP, số thẻ cho AI', 'Kiểm chứng lại thông tin quan trọng'],
  smartphone: ['Chạm 1 lần để mở, vuốt để cuộn', 'Nút nguồn bật/tắt màn hình', 'Nút Home đưa về màn hình chính'],
  wifi: ['Cài đặt → Wifi → chọn mạng → nhập mật khẩu', 'Dùng Wifi không tốn 4G', 'Cẩn thận giao dịch ngân hàng trên Wifi công cộng'],
  mat_khau_manh: ['Dài, có chữ hoa, thường, số, ký tự đặc biệt', 'Không dùng ngày sinh hay 123456', 'Mỗi tài khoản quan trọng một mật khẩu riêng'],
  '2fa': ['Bật 2 lớp cho ngân hàng, Facebook, Zalo', 'Lớp 2 thường là mã OTP về điện thoại', 'KHÔNG đọc mã lớp 2 cho người khác'],
  link_gia: ['Xem địa chỉ web có đúng chính tả không', 'Tin "tài khoản bị khoá, bấm ngay" thường là lừa', 'Không nhập mật khẩu/OTP vào trang lạ'],
  ma_doc: ['Chỉ tải app từ CH Play / App Store', 'Không cài file lạ gửi qua tin nhắn', 'Không cấp quyền tuỳ tiện cho ứng dụng'],
  vi_dien_tu: ['Đặt mật khẩu/vân tay để mở ví', 'Kiểm tra số tiền và người nhận trước khi xác nhận', 'Không đưa điện thoại/mật khẩu ví cho người lạ'],
  mua_online: ['Chọn shop uy tín, nhiều đánh giá tốt', 'Ưu tiên thanh toán khi nhận hàng (COD)', 'Kiểm tra hàng khi nhận rồi mới trả tiền'],
  mobile_banking: ['Đăng nhập bằng mật khẩu/vân tay, không cho ai mượn', 'Xác nhận bằng OTP — giữ bí mật', 'Chỉ cập nhật app qua kho chính thức'],
  chuyen_khoan: ['Luôn kiểm tra ĐÚNG TÊN người nhận', 'Kiểm tra số tài khoản kỹ trước khi chuyển', 'Không chuyển theo lời hối thúc của người lạ'],
  khoa_the: ['Mất thẻ: khoá ngay qua app hoặc tổng đài', 'Biết trước số tổng đài ngân hàng', 'Không đăng số thẻ lên mạng'],
  bao_ve_ttcn: ['Không cho người lạ CCCD, OTP, mật khẩu', 'Cẩn thận khi điền thông tin trên mạng', 'Chỉ chia sẻ ở nơi chính thống'],
  zalo_cb: ['Cảnh giác tin nhắn vay tiền bất ngờ', 'Không bấm link lạ trong Zalo', 'Gọi xác minh nếu người quen "nhắn mượn tiền"'],
  facebook_cb: ['Bật xác thực 2 lớp, mật khẩu mạnh', 'Đăng bài ở mức "Bạn bè"', 'Cảnh giác tài khoản giả mạo người quen'],
  mxh_an_toan: ['Không công khai CCCD, số tài khoản, lịch trình', 'Cảnh giác "đầu tư lãi cao chắc chắn"', 'Không tin người lạ tuỳ tiện'],
  tin_gia: ['Kiểm chứng ở nguồn chính thống trước khi tin', 'Cảnh giác tin giật gân, hối thúc chia sẻ', 'Video/giọng nói có thể là deepfake — gọi xác minh'],
  lua_dao_mua_hang: ['Ưu tiên thanh toán khi nhận hàng (COD)', 'Không chuyển cọc cho shop lạ', 'Cảnh giác giá rẻ bất thường, shop không đánh giá'],
};

// Kịch bản tình huống (A1) — câu hỏi dạng "đoán hình" với tình huống đời thực + giải thích (A2).
const SCENARIOS: Record<string, QDef[]> = {
  otp: [{ type: 'doan_hinh', prompt: '📞 Người gọi xưng là nhân viên ngân hàng, nói tài khoản của bác gặp sự cố và xin bác đọc mã OTP vừa nhận để "khoá lại giúp". Bác nên?', options: ['Từ chối, cúp máy — ngân hàng không bao giờ hỏi OTP', 'Đọc mã OTP để họ giúp', 'Nhắn mã OTP qua tin nhắn', 'Gọi lại rồi mới đọc'], answer: 0, xp: 15, explanation: 'OTP là mã bí mật dùng một lần. Ngân hàng và công an KHÔNG bao giờ hỏi OTP — ai hỏi đều là lừa đảo.' }],
  lua_dao: [{ type: 'doan_hinh', prompt: '📞 Người tự xưng công an gọi điện, nói bác liên quan một vụ án và yêu cầu chuyển tiền vào "tài khoản tạm giữ" để chứng minh trong sạch. Bác nên?', options: ['Cúp máy, không chuyển; gọi người thân/công an khu vực để hỏi', 'Chuyển tiền ngay cho an toàn', 'Đọc số tài khoản, mật khẩu cho họ', 'Làm theo mọi yêu cầu vì sợ'], answer: 0, xp: 15, explanation: 'Công an làm việc trực tiếp, không yêu cầu chuyển tiền qua điện thoại. Đây là chiêu lừa phổ biến — hãy bình tĩnh xác minh.' }],
  atm: [{ type: 'doan_hinh', prompt: '🏧 Đang rút tiền ở ATM, một người lạ đứng sát sau nói "để tôi bấm giúp cho nhanh". Bác nên?', options: ['Lịch sự từ chối, che tay nhập PIN, tự thao tác', 'Đưa thẻ và PIN nhờ họ làm', 'Đọc to mã PIN để họ bấm', 'Rời đi để họ rút giúp'], answer: 0, xp: 15, explanation: 'Không để người lạ thấy mã PIN hay cầm thẻ. Luôn tự thao tác và che tay khi nhập PIN.' }],
  qr: [{ type: 'doan_hinh', prompt: '🛒 Ở quầy rau, bác quét mã QR để trả tiền. Trước khi bấm xác nhận, bác nên?', options: ['Kiểm tra đúng tên người nhận và số tiền trên màn hình', 'Bấm xác nhận thật nhanh', 'Đưa điện thoại cho người bán bấm', 'Nhập thêm mã OTP vào ô lạ'], answer: 0, xp: 15, explanation: 'Sau khi quét QR, luôn đối chiếu tên người nhận và số tiền đúng rồi mới xác nhận để tránh chuyển nhầm hoặc bị tráo mã.' }],
  tin_gia: [{ type: 'doan_hinh', prompt: '📱 Bác nhận cuộc gọi video, hình và giọng giống hệt con bác, xin chuyển gấp 20 triệu vì "gặp tai nạn". Bác nên?', options: ['Cúp máy, gọi lại số con thường dùng để xác minh — cảnh giác deepfake', 'Chuyển tiền ngay vì là con mình', 'Làm theo, không hỏi gì', 'Đọc mã OTP ngân hàng cho con'], answer: 0, xp: 15, explanation: 'AI có thể giả hình và giọng người thân (deepfake). Luôn gọi lại số quen thuộc để xác minh trước khi chuyển tiền.' }],
  lua_dao_mua_hang: [{ type: 'doan_hinh', prompt: '🛍️ Một shop lạ bán điện thoại rẻ bất ngờ, yêu cầu chuyển khoản 100% trước mới giao. Bác nên?', options: ['Không mua hoặc chỉ chọn thanh toán khi nhận hàng (COD)', 'Chuyển hết tiền ngay kẻo hết hàng', 'Cho số thẻ và mã sau thẻ', 'Đặt cọc trước một nửa'], answer: 0, xp: 15, explanation: 'Giá rẻ bất thường kèm bắt chuyển khoản trước là dấu hiệu lừa đảo. Ưu tiên COD và shop uy tín có đánh giá.' }],
  mxh_an_toan: [{ type: 'doan_hinh', prompt: '👥 Trên Facebook có người mời bác vào nhóm "đầu tư lãi 30% mỗi tháng, chắc chắn không lỗ". Bác nên?', options: ['Từ chối — đây là dấu hiệu lừa đảo đầu tư', 'Tham gia ngay kẻo lỡ', 'Vay tiền để đầu tư cho nhiều', 'Rủ người thân cùng góp vốn'], answer: 0, xp: 15, explanation: 'Không có đầu tư nào "lãi cao, chắc chắn không lỗ". Lời mời kiểu này gần như luôn là lừa đảo chiếm đoạt tiền.' }],
  mobile_banking: [{ type: 'doan_hinh', prompt: '📱 Tin nhắn báo "Ứng dụng ngân hàng cần nâng cấp, bấm link này cập nhật ngay kẻo bị khoá". Bác nên?', options: ['Không bấm link; chỉ cập nhật qua CH Play/App Store', 'Bấm link và đăng nhập tài khoản', 'Nhập mã OTP vào trang đó', 'Gửi mật khẩu cho người gửi'], answer: 0, xp: 15, explanation: 'Link lạ hối thúc là chiêu lừa lấy tài khoản. Ứng dụng ngân hàng chỉ cập nhật qua kho ứng dụng chính thức.' }],
  vneid: [{ type: 'doan_hinh', prompt: '🪪 Người lạ mượn điện thoại bác "để xem giúp VNeID" rồi định chụp màn hình thông tin. Bác nên?', options: ['Từ chối, không cho người lạ xem/chụp thông tin định danh', 'Đưa máy cho họ xem thoải mái', 'Đọc mật khẩu VNeID cho họ', 'Cho mượn tài khoản dùng thử'], answer: 0, xp: 15, explanation: 'Thông tin định danh là dữ liệu cá nhân quan trọng. Không cho người lạ xem, chụp hay mượn tài khoản VNeID.' }],
  link_gia: [{ type: 'doan_hinh', prompt: '✉️ Tin nhắn báo "Bạn trúng thưởng xe máy! Bấm link để nhận, chỉ cần đóng phí 2 triệu". Bác nên?', options: ['Bỏ qua, không bấm link, không đóng phí — đây là lừa đảo', 'Bấm link và điền thông tin', 'Đóng phí để nhận thưởng', 'Gửi số CCCD để xác minh'], answer: 0, xp: 15, explanation: 'Trúng thưởng mà phải đóng phí trước là lừa đảo. Không bấm link lạ, không chuyển tiền, không cung cấp thông tin.' }],
};

const SKILLS: SkillDef[] = [
  // Cuộc sống hằng ngày
  { code: 'smartphone', name: 'Dùng điện thoại thông minh', world: 'cuoc_song', category: 'cong_nghe', difficulty: 1 },
  { code: 'wifi', name: 'Kết nối Wifi', world: 'cuoc_song', category: 'cong_nghe', difficulty: 1 },
  { code: 'bluetooth', name: 'Dùng Bluetooth', world: 'cuoc_song', category: 'cong_nghe', difficulty: 2 },
  { code: 'camera', name: 'Chụp ảnh & quay video', world: 'cuoc_song', category: 'cong_nghe', difficulty: 1 },
  { code: 'usb', name: 'Dùng USB & thẻ nhớ', world: 'cuoc_song', category: 'cong_nghe', difficulty: 2 },
  { code: 'danh_ba', name: 'Lưu danh bạ & gọi điện', world: 'cuoc_song', category: 'cong_nghe', difficulty: 1 },
  { code: 'tin_nhan', name: 'Gửi tin nhắn', world: 'cuoc_song', category: 'cong_nghe', difficulty: 1 },
  { code: 'ban_phim', name: 'Gõ bàn phím tiếng Việt', world: 'cuoc_song', category: 'cong_nghe', difficulty: 2 },
  { code: 'mat_khau_manh', name: 'Đặt mật khẩu mạnh', world: 'cuoc_song', category: 'an_toan', difficulty: 1 },
  { code: '2fa', name: 'Xác thực 2 lớp', world: 'cuoc_song', category: 'an_toan', difficulty: 2 },
  { code: 'lua_dao', name: 'Nhận diện lừa đảo', world: 'cuoc_song', category: 'an_toan', difficulty: 2 },
  { code: 'ma_doc', name: 'Phòng phần mềm độc hại', world: 'cuoc_song', category: 'an_toan', difficulty: 2 },
  { code: 'link_gia', name: 'Cảnh giác link giả', world: 'cuoc_song', category: 'an_toan', difficulty: 2 },

  // Đi chợ
  { code: 'qr', name: 'Quét mã QR', world: 'di_cho', category: 'thanh_toan', difficulty: 1 },
  { code: 'vi_dien_tu', name: 'Dùng ví điện tử', world: 'di_cho', category: 'thanh_toan', difficulty: 2 },
  { code: 'mua_online', name: 'Mua hàng online an toàn', world: 'di_cho', category: 'thanh_toan', difficulty: 2 },
  { code: 'so_sanh_gia', name: 'So sánh giá & đánh giá', world: 'di_cho', category: 'thanh_toan', difficulty: 2 },
  { code: 'ma_giam_gia', name: 'Dùng mã giảm giá', world: 'di_cho', category: 'thanh_toan', difficulty: 1 },
  { code: 'giao_hang', name: 'Theo dõi đơn giao hàng', world: 'di_cho', category: 'thanh_toan', difficulty: 1 },
  { code: 'hoa_don_dt', name: 'Hóa đơn điện tử', world: 'di_cho', category: 'thanh_toan', difficulty: 2 },

  // Ngân hàng
  { code: 'atm', name: 'Rút tiền ATM', world: 'ngan_hang', category: 'thanh_toan', difficulty: 1 },
  { code: 'pos', name: 'Quẹt thẻ POS', world: 'ngan_hang', category: 'thanh_toan', difficulty: 1 },
  { code: 'mobile_banking', name: 'Mobile Banking', world: 'ngan_hang', category: 'thanh_toan', difficulty: 2 },
  { code: 'chuyen_khoan', name: 'Chuyển khoản ngân hàng', world: 'ngan_hang', category: 'thanh_toan', difficulty: 2 },
  { code: 'otp', name: 'Mã OTP an toàn', world: 'ngan_hang', category: 'an_toan', difficulty: 1 },
  { code: 'sao_ke', name: 'Xem sao kê & số dư', world: 'ngan_hang', category: 'thanh_toan', difficulty: 2 },
  { code: 'khoa_the', name: 'Khóa thẻ khi mất', world: 'ngan_hang', category: 'an_toan', difficulty: 2 },
  { code: 'tiet_kiem_online', name: 'Gửi tiết kiệm online', world: 'ngan_hang', category: 'thanh_toan', difficulty: 3 },

  // Bệnh viện
  { code: 'vssid', name: 'BHYT điện tử (VssID)', world: 'benh_vien', category: 'cong_dan_so', difficulty: 2 },
  { code: 'dat_lich_kham', name: 'Đặt lịch khám online', world: 'benh_vien', category: 'cong_dan_so', difficulty: 2 },
  { code: 'ho_so_suc_khoe', name: 'Hồ sơ sức khỏe điện tử', world: 'benh_vien', category: 'cong_dan_so', difficulty: 2 },
  { code: 'tra_cuu_thuoc', name: 'Tra cứu thông tin thuốc', world: 'benh_vien', category: 'cong_dan_so', difficulty: 2 },
  { code: 'tu_van_tu_xa', name: 'Tư vấn y tế từ xa', world: 'benh_vien', category: 'cong_dan_so', difficulty: 3 },
  { code: 'lay_so_kiosk', name: 'Lấy số khám bằng kiosk', world: 'benh_vien', category: 'cong_nghe', difficulty: 1 },

  // Dịch vụ công
  { code: 'vneid', name: 'Định danh điện tử VNeID', world: 'dich_vu_cong', category: 'cong_dan_so', difficulty: 2 },
  { code: 'dvc_quocgia', name: 'Cổng dịch vụ công quốc gia', world: 'dich_vu_cong', category: 'cong_dan_so', difficulty: 3 },
  { code: 'cu_tru_dt', name: 'Thông tin cư trú điện tử', world: 'dich_vu_cong', category: 'cong_dan_so', difficulty: 2 },
  { code: 'chu_ky_so', name: 'Chữ ký số', world: 'dich_vu_cong', category: 'cong_dan_so', difficulty: 3 },
  { code: 'nop_phi_online', name: 'Nộp phí/lệ phí online', world: 'dich_vu_cong', category: 'cong_dan_so', difficulty: 2 },
  { code: 'phan_anh', name: 'Phản ánh kiến nghị', world: 'dich_vu_cong', category: 'cong_dan_so', difficulty: 2 },
  { code: 'bao_ve_ttcn', name: 'Bảo vệ thông tin cá nhân', world: 'dich_vu_cong', category: 'an_toan', difficulty: 2 },

  // AI
  { code: 'ai_co_ban', name: 'AI là gì', world: 'ai', category: 'ai', difficulty: 1 },
  { code: 'ai_chat', name: 'Trò chuyện với AI', world: 'ai', category: 'ai', difficulty: 2 },
  { code: 'ai_tim_kiem', name: 'Tìm kiếm bằng AI', world: 'ai', category: 'ai', difficulty: 2 },
  { code: 'ai_giong_noi', name: 'Trợ lý giọng nói', world: 'ai', category: 'ai', difficulty: 2 },
  { code: 'ai_dich', name: 'Dịch ngôn ngữ bằng AI', world: 'ai', category: 'ai', difficulty: 2 },
  { code: 'ai_hinh_anh', name: 'Tạo ảnh bằng AI', world: 'ai', category: 'ai', difficulty: 3 },
  { code: 'ai_an_toan', name: 'Dùng AI an toàn', world: 'ai', category: 'ai', difficulty: 2 },

  // Mạng xã hội & Thông tin
  { code: 'zalo_cb', name: 'Dùng Zalo cơ bản', world: 'mang_xa_hoi', category: 'cong_nghe', difficulty: 1 },
  { code: 'facebook_cb', name: 'Dùng Facebook an toàn', world: 'mang_xa_hoi', category: 'cong_nghe', difficulty: 2 },
  { code: 'mxh_an_toan', name: 'An toàn trên mạng xã hội', world: 'mang_xa_hoi', category: 'an_toan', difficulty: 2 },
  { code: 'tin_gia', name: 'Phân biệt tin giả & deepfake', world: 'mang_xa_hoi', category: 'an_toan', difficulty: 3 },

  // Đi chợ (bổ sung)
  { code: 'lua_dao_mua_hang', name: 'Tránh lừa đảo mua hàng online', world: 'di_cho', category: 'thanh_toan', difficulty: 2 },
];

const BADGES = [
  { code: 'first_skill', name: 'Bước đầu tiên', description: 'Hoàn thành kỹ năng đầu tiên', icon: '👣', rarity: 'common', criteria: { type: 'skills_count', count: 1 } },
  { code: 'qr_expert', name: 'Chuyên gia QR', description: 'Thành thạo quét mã QR', icon: '🏅', rarity: 'rare', criteria: { type: 'skill_complete', skillCode: 'qr' } },
  { code: 'otp_guard', name: 'Lá chắn OTP', description: 'Hiểu và bảo vệ mã OTP', icon: '🛡️', rarity: 'rare', criteria: { type: 'skill_complete', skillCode: 'otp' } },
  { code: 'atm_master', name: 'Thành thạo ATM', description: 'Rút tiền ATM tự tin', icon: '💳', rarity: 'rare', criteria: { type: 'skill_complete', skillCode: 'atm' } },
  { code: 'e_citizen', name: 'Công dân điện tử', description: 'Sử dụng VNeID', icon: '🪪', rarity: 'rare', criteria: { type: 'skill_complete', skillCode: 'vneid' } },
  { code: 'scam_buster', name: 'Người gác cổng', description: 'Nhận diện lừa đảo', icon: '🚨', rarity: 'epic', criteria: { type: 'skill_complete', skillCode: 'lua_dao' } },
  { code: 'ai_friend', name: 'Người bạn AI', description: 'Trò chuyện cùng AI', icon: '🤝', rarity: 'rare', criteria: { type: 'skill_complete', skillCode: 'ai_chat' } },
  { code: 'learner_5', name: 'Ham học', description: 'Hoàn thành 5 kỹ năng', icon: '📚', rarity: 'common', criteria: { type: 'skills_count', count: 5 } },
  { code: 'learner_10', name: 'Chăm chỉ', description: 'Hoàn thành 10 kỹ năng', icon: '📖', rarity: 'rare', criteria: { type: 'skills_count', count: 10 } },
  { code: 'learner_20', name: 'Kiên trì', description: 'Hoàn thành 20 kỹ năng', icon: '🎓', rarity: 'epic', criteria: { type: 'skills_count', count: 20 } },
  { code: 'world_cho', name: 'Đi chợ thời số', description: 'Hoàn thành thế giới Đi chợ', icon: '🛒', rarity: 'epic', criteria: { type: 'world_complete', worldCode: 'di_cho' } },
  { code: 'world_nh', name: 'Ngân hàng trong túi', description: 'Hoàn thành thế giới Ngân hàng', icon: '🏦', rarity: 'epic', criteria: { type: 'world_complete', worldCode: 'ngan_hang' } },
  { code: 'world_dvc', name: 'Việc công dễ dàng', description: 'Hoàn thành thế giới Dịch vụ công', icon: '🏛️', rarity: 'epic', criteria: { type: 'world_complete', worldCode: 'dich_vu_cong' } },
  { code: 'world_ai', name: 'Sống cùng AI', description: 'Hoàn thành thế giới AI', icon: '🤖', rarity: 'legendary', criteria: { type: 'world_complete', worldCode: 'ai' } },
  { code: 'streak_3', name: '3 ngày liên tiếp', description: 'Học 3 ngày liền', icon: '🔥', rarity: 'common', criteria: { type: 'streak', days: 3 } },
  { code: 'streak_7', name: 'Tuần lễ vàng', description: 'Học 7 ngày liền', icon: '⭐', rarity: 'rare', criteria: { type: 'streak', days: 7 } },
  { code: 'xp_200', name: 'Hai trăm điểm', description: 'Đạt 200 XP', icon: '✨', rarity: 'common', criteria: { type: 'xp', amount: 200 } },
  { code: 'xp_500', name: 'Năm trăm điểm', description: 'Đạt 500 XP', icon: '🌟', rarity: 'rare', criteria: { type: 'xp', amount: 500 } },
  { code: 'xp_1000', name: 'Nghìn điểm', description: 'Đạt 1000 XP', icon: '💫', rarity: 'legendary', criteria: { type: 'xp', amount: 1000 } },
  { code: 'practice_1', name: 'Thực hành thực tế', description: 'Hoàn thành 1 lần thực hành ngoài đời', icon: '📸', rarity: 'rare', criteria: { type: 'practice_count', count: 1 } },
  { code: 'fact_checker', name: 'Tỉnh táo trước tin giả', description: 'Phân biệt tin giả & deepfake', icon: '🔍', rarity: 'epic', criteria: { type: 'skill_complete', skillCode: 'tin_gia' } },
  { code: 'smart_shopper', name: 'Mua sắm thông thái', description: 'Tránh lừa đảo mua hàng online', icon: '🛍️', rarity: 'rare', criteria: { type: 'skill_complete', skillCode: 'lua_dao_mua_hang' } },
  { code: 'world_mxh', name: 'Công dân mạng', description: 'Hoàn thành thế giới Mạng xã hội & Thông tin', icon: '💬', rarity: 'epic', criteria: { type: 'world_complete', worldCode: 'mang_xa_hoi' } },
];

// ---------------- Sinh nội dung mặc định ----------------
function defaultLessons(s: SkillDef, worldName: string): LDef[] {
  return [
    { step: 'recognize', title: `Nhận diện: ${s.name}`, content: `${s.name} là một kỹ năng số trong "${worldName}". Hãy nhận ra khi nào bạn cần dùng đến kỹ năng này trong cuộc sống.` },
    { step: 'understand', title: `Hiểu về: ${s.name}`, content: `Cùng tìm hiểu ${s.name} qua các bước đơn giản, ưu tiên ví dụ đời thực. Luôn ghi nhớ an toàn: không chia sẻ mật khẩu, OTP và không bấm link lạ.` },
    { step: 'practice', title: `Thực hành: ${s.name}`, content: `Hãy thử ${s.name} ngoài đời thực và chụp ảnh lại để Ong Số xác nhận. Bạn có thể "cho nợ" và thực hành sau nếu chưa tiện.` },
  ];
}

// Câu hỏi theo CHỦ ĐỀ cho kỹ năng chưa biên tập tay — đa dạng hơn (trắc nghiệm + đúng/sai, hướng an toàn).
const CATEGORY_Q: Record<string, QDef[]> = {
  thanh_toan: [
    { type: 'doan_hinh', prompt: 'Khi thanh toán bằng điện thoại, bạn nên làm gì?', options: ['Kiểm tra đúng số tiền và người nhận rồi mới xác nhận', 'Đưa điện thoại cho người lạ làm hộ', 'Bấm xác nhận thật nhanh, không cần xem', 'Dán mật khẩu lên mặt sau điện thoại'], answer: 0, xp: 10 },
    { type: 'dung_sai', prompt: 'Nên đọc mã OTP ngân hàng cho người gọi điện hỏi.', options: ['Đúng', 'Sai'], answer: 1, xp: 10 },
  ],
  an_toan: [
    { type: 'doan_hinh', prompt: 'Nhận tin nhắn lạ báo trúng thưởng kèm đường link, bạn nên?', options: ['Bỏ qua, không bấm vào link', 'Bấm link ngay để nhận quà', 'Gửi số CCCD để xác minh', 'Chuyển trước một khoản phí'], answer: 0, xp: 10 },
    { type: 'dung_sai', prompt: 'Người tự xưng công an gọi điện yêu cầu chuyển tiền "để chứng minh trong sạch" là dấu hiệu lừa đảo.', options: ['Đúng', 'Sai'], answer: 0, xp: 10 },
  ],
  cong_dan_so: [
    { type: 'doan_hinh', prompt: 'Dịch vụ công trực tuyến giúp bạn điều gì?', options: ['Làm thủ tục mà không phải đến tận nơi', 'Bắt buộc phải có máy in ở nhà', 'Chỉ làm được sau 22 giờ', 'Phải trả phí cho người lạ qua mạng'], answer: 0, xp: 10 },
    { type: 'dung_sai', prompt: 'Nên cho người lạ mượn tài khoản định danh VNeID của mình.', options: ['Đúng', 'Sai'], answer: 1, xp: 10 },
  ],
  cong_nghe: [
    { type: 'doan_hinh', prompt: 'Để an toàn, nên tải ứng dụng từ đâu?', options: ['Kho ứng dụng chính thức (CH Play / App Store)', 'Đường link lạ gửi qua tin nhắn', 'Trang web không rõ nguồn gốc', 'File người lạ gửi qua Zalo'], answer: 0, xp: 10 },
    { type: 'dung_sai', prompt: 'Nên dùng Wifi công cộng để thực hiện giao dịch ngân hàng quan trọng.', options: ['Đúng', 'Sai'], answer: 1, xp: 10 },
  ],
  ai: [
    { type: 'doan_hinh', prompt: 'Khi dùng trợ lý AI, bạn KHÔNG nên làm gì?', options: ['Cung cấp mật khẩu, mã OTP, số thẻ ngân hàng', 'Nhờ giải thích một thủ tục', 'Hỏi cách nấu ăn', 'Nhờ soạn giúp tin nhắn'], answer: 0, xp: 10 },
    { type: 'dung_sai', prompt: 'Có thể nhờ AI giải thích một thủ tục bằng tiếng Việt dễ hiểu.', options: ['Đúng', 'Sai'], answer: 0, xp: 10 },
  ],
};

function defaultQuestions(s: SkillDef): QDef[] {
  const general: QDef = {
    type: 'dung_sai',
    prompt: `${s.name} là một kỹ năng số hữu ích cho cuộc sống hằng ngày.`,
    options: ['Đúng', 'Sai'],
    answer: 0,
    xp: 10,
  };
  const byCat = CATEGORY_Q[s.category] ?? [
    { type: 'dung_sai', prompt: `Khi dùng "${s.name}", không nên chia sẻ mật khẩu hay mã OTP cho người lạ.`, options: ['Đúng', 'Sai'], answer: 0, xp: 10 },
  ];
  return [general, ...byCat];
}

async function main() {
  console.log('🌱 Bắt đầu seed dữ liệu...');

  // Levels
  for (const l of LEVELS) {
    await prisma.level.upsert({ where: { code: l.code }, create: l, update: l });
  }
  // Worlds
  const worldMap = new Map<string, number>();
  for (const w of WORLDS) {
    const world = await prisma.world.upsert({ where: { code: w.code }, create: w, update: w });
    worldMap.set(w.code, world.id);
  }
  // Communes
  for (const c of COMMUNES) {
    const exists = await prisma.commune.findFirst({ where: { name: c.name } });
    if (!exists) await prisma.commune.create({ data: c });
  }
  // Dictionary
  for (const d of DICTIONARY) {
    const exists = await prisma.dictionaryEntry.findFirst({ where: { term: d.term } });
    if (!exists) await prisma.dictionaryEntry.create({ data: d });
  }
  // Admin
  const adminUser = process.env.ADMIN_USERNAME || 'Admin';
  const adminPass = process.env.ADMIN_PASSWORD || 'Admin@123';
  const passwordHash = await bcrypt.hash(adminPass, 10);
  await prisma.admin.upsert({
    where: { username: adminUser },
    create: { username: adminUser, passwordHash },
    update: { passwordHash },
  });

  // Skills + lessons + questions
  let order = 0;
  for (const s of SKILLS) {
    const worldId = worldMap.get(s.world)!;
    const worldName = WORLDS.find((w) => w.code === s.world)?.name ?? '';
    const featured = FEATURED[s.code] ?? EXTRA[s.code] ?? NEW_CONTENT[s.code];
    const xpReward = s.xp ?? 20 + s.difficulty * 10;

    const skill = await prisma.skill.upsert({
      where: { code: s.code },
      create: {
        code: s.code,
        name: s.name,
        worldId,
        category: s.category,
        difficulty: s.difficulty,
        xpReward,
        sortOrder: order++,
        tips: (TIPS[s.code] ?? null) as any,
      },
      update: { name: s.name, worldId, category: s.category, difficulty: s.difficulty, xpReward, tips: (TIPS[s.code] ?? null) as any },
    });

    // reset lessons/questions để seed idempotent
    await prisma.lesson.deleteMany({ where: { skillId: skill.id } });
    await prisma.question.deleteMany({ where: { skillId: skill.id } });

    const lessons = featured?.lessons ?? defaultLessons(s, worldName);
    for (let i = 0; i < lessons.length; i++) {
      await prisma.lesson.create({
        data: { skillId: skill.id, step: lessons[i].step, title: lessons[i].title, content: lessons[i].content, sortOrder: i },
      });
    }
    const questions = [
      ...(featured?.questions ?? defaultQuestions(s)),
      ...(EXTRA_MORE[s.code] ?? []),
      ...(SCENARIOS[s.code] ?? []),
    ];
    for (const q of questions) {
      await prisma.question.create({
        data: {
          skillId: skill.id,
          type: q.type,
          prompt: q.prompt,
          options: (q.options ?? undefined) as any,
          answer: q.answer as any,
          mediaUrl: q.mediaUrl ?? null,
          xp: q.xp ?? 10,
          explanation: q.explanation ?? null,
        },
      });
    }
  }

  // Thư viện media (idempotent theo code)
  for (let i = 0; i < MEDIA.length; i++) {
    const m = MEDIA[i];
    const payload = {
      type: m.type,
      title: m.title,
      url: m.url,
      category: m.category,
      tags: m.tags as any,
      alt: m.alt ?? m.title,
      source: m.source ?? null,
      license: m.license ?? null,
      sortOrder: i,
    };
    await prisma.mediaAsset.upsert({
      where: { code: m.code },
      create: { code: m.code, ...payload },
      update: payload,
    });
  }

  // Badges
  for (const b of BADGES) {
    await prisma.badge.upsert({
      where: { code: b.code },
      create: { ...b, criteria: b.criteria as any },
      update: { name: b.name, description: b.description, icon: b.icon, rarity: b.rarity, criteria: b.criteria as any },
    });
  }

  const counts = {
    levels: await prisma.level.count(),
    worlds: await prisma.world.count(),
    communes: await prisma.commune.count(),
    dictionary: await prisma.dictionaryEntry.count(),
    skills: await prisma.skill.count(),
    lessons: await prisma.lesson.count(),
    questions: await prisma.question.count(),
    badges: await prisma.badge.count(),
    media: await prisma.mediaAsset.count(),
  };
  console.log('✅ Seed xong:', counts);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
