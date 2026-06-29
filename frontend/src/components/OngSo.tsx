import { motion } from 'motion/react';
import { cn } from '@/lib/utils';

/**
 * Mascot "Ong Số". Tĩnh (không bay/xoay vô hạn) cho cảm giác chuyên nghiệp, đỡ phân tán;
 * chỉ bong bóng lời thoại fade-in nhẹ khi xuất hiện.
 */
export function OngSo({
  size = 96,
  message,
  className,
}: {
  size?: number;
  message?: string;
  className?: string;
}) {
  return (
    <div className={cn('flex items-end gap-3', className)}>
      <span
        style={{ fontSize: size }}
        aria-hidden
        className="select-none leading-none drop-shadow-sm"
      >
        🐝
      </span>
      {message && (
        <motion.div
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="relative max-w-xs rounded-2xl rounded-bl-sm border border-slate-200 bg-white px-4 py-3 text-lg font-medium text-slate-700 shadow-sm dark:bg-slate-800 dark:text-slate-100"
        >
          {message}
        </motion.div>
      )}
    </div>
  );
}
