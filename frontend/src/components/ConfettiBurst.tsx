import confetti from 'canvas-confetti';

/** Bắn pháo giấy ăn mừng (khi nhận huy hiệu / lên cấp / hoàn thành kỹ năng). */
export function fireConfetti() {
  const colors = ['#f59e0b', '#fbbf24', '#2563eb', '#22c55e'];
  confetti({ particleCount: 80, spread: 70, origin: { y: 0.7 }, colors });
  setTimeout(() => confetti({ particleCount: 60, angle: 60, spread: 60, origin: { x: 0 }, colors }), 150);
  setTimeout(() => confetti({ particleCount: 60, angle: 120, spread: 60, origin: { x: 1 }, colors }), 300);
}
