/**
 * Router theo nền tảng — điểm chuyển 1 dòng khi convert.
 *
 * - Web: `BrowserRouter` (URL sạch, không có dấu #).
 * - Zalo Mini App: đổi sang `HashRouter` (webview Zalo không có history phía
 *   server). Khi convert chỉ cần sửa đúng dòng export bên dưới.
 */
import { BrowserRouter } from 'react-router-dom';

export const PlatformRouter = BrowserRouter;
