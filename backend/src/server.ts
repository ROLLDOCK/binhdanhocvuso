import 'dotenv/config';
import { createServer } from 'http';
import path from 'path';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';

import routes from './routes/index.js';
import { errorHandler, notFound } from './middleware/errorHandler.js';
import { requireXhrHeader } from './middleware/csrf.js';
import { globalLimiter } from './middleware/rateLimit.js';
import { initSocket } from './lib/socket.js';
import { startJobs } from './jobs/index.js';
import { UPLOAD_DIR } from './middleware/upload.js';

const app = express();
const PORT = Number(process.env.PORT) || 5000;
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:5173';

app.set('trust proxy', 1);
// Bảo mật header; cho phép tài nguyên (ảnh /uploads) dùng cross-origin từ frontend.
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' }, contentSecurityPolicy: false }));
app.use(cors({ origin: FRONTEND_URL, credentials: true }));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(globalLimiter);
app.use(requireXhrHeader);

// Serve ảnh đã upload
app.use('/uploads', express.static(path.resolve(process.cwd(), 'uploads')));

app.get('/api/health', (_req, res) =>
  res.json({ success: true, service: 'binhdanhocvuso', time: new Date().toISOString() }),
);

app.use('/api', routes);

app.use(notFound);
app.use(errorHandler);

const httpServer = createServer(app);
initSocket(httpServer);
startJobs();

httpServer.listen(PORT, () => {
  console.log(`🐝 Bình Dân Học Vụ Số API chạy tại http://localhost:${PORT}`);
  console.log(`   Uploads: ${UPLOAD_DIR}`);
  console.log(`   CORS/Frontend: ${FRONTEND_URL}`);
});
