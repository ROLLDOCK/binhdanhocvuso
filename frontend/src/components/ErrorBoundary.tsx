import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}
interface State {
  hasError: boolean;
}

/**
 * Bắt lỗi render của cả nhánh con để 1 trang lỗi (hoặc chunk lazy tải hỏng) KHÔNG làm
 * trắng cả app. Fallback thân thiện người lớn tuổi: chữ to, Ong Số, nút "Thử lại" rõ ràng.
 * Phải là class component (React yêu cầu cho error boundary).
 */
export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    // Ghi log để gỡ lỗi; không lộ chi tiết kỹ thuật cho người dùng.
    console.error('Lỗi giao diện:', error, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen flex-col items-center justify-center gap-5 bg-honey-50 px-6 text-center dark:bg-slate-950">
          <div className="text-6xl">🐝</div>
          <h1 className="text-2xl font-extrabold text-slate-800 dark:text-slate-100">Có lỗi nhỏ rồi!</h1>
          <p className="max-w-xs text-lg text-slate-600 dark:text-slate-300">
            Đừng lo nhé. Bạn bấm nút bên dưới để thử lại.
          </p>
          <button
            onClick={() => window.location.reload()}
            className="h-16 rounded-2xl bg-honey-500 px-8 text-xl font-bold text-white shadow-md transition active:scale-95"
          >
            🔄 Thử lại
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
