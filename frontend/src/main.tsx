import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { PlatformRouter } from './platform/router';
import './index.css';
import App from './App';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { SocketProvider } from './context/SocketContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { initFontScale } from './lib/fontScale';
import { initContrast } from './lib/contrast';

initFontScale(); // áp cỡ chữ người dùng đã chọn trước khi render
initContrast(); // áp chế độ siêu tương phản nếu đã bật

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <PlatformRouter>
      <ThemeProvider>
        <AuthProvider>
          <SocketProvider>
            <ErrorBoundary>
              <App />
            </ErrorBoundary>
          </SocketProvider>
        </AuthProvider>
      </ThemeProvider>
    </PlatformRouter>
  </StrictMode>,
);
