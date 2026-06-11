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
type QDef = { type: string; prompt: string; options?: unknown; answer: unknown; xp?: number; mediaUrl?: string };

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
    const featured = FEATURED[s.code];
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
      },
      update: { name: s.name, worldId, category: s.category, difficulty: s.difficulty, xpReward },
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
    const questions = featured?.questions ?? defaultQuestions(s);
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
