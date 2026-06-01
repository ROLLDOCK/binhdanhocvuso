import { motion } from 'motion/react';
import { cn } from '@/lib/utils';

/**
 * Mascot "Ong Số" — phiên bản động bằng motion (bay nhẹ, vẫy cánh).
 * Có thể thay bằng Lottie sau: đặt file JSON và dùng <Lottie animationData=.../>.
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
      <motion.div
        animate={{ y: [0, -8, 0], rotate: [-3, 3, -3] }}
        transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
        style={{ fontSize: size }}
        aria-hidden
        className="select-none leading-none drop-shadow"
      >
        🐝
      </motion.div>
      {message && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 6 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          className="relative max-w-xs rounded-2xl rounded-bl-sm border border-honey-200 bg-white px-4 py-3 text-lg font-medium text-slate-700 shadow dark:bg-slate-800 dark:text-slate-100"
        >
          {message}
        </motion.div>
      )}
    </div>
  );
}
