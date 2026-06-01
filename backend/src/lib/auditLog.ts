/** Audit log đơn giản (theo doanthanhnien) — ghi ra console, dễ thay bằng bảng DB sau. */
export function logSecurityEvent(event: string, detail: Record<string, unknown> = {}): void {
  const time = new Date().toISOString();
  console.log(`[SECURITY] ${time} ${event}`, JSON.stringify(detail));
}

export function logInfo(scope: string, message: string, detail: Record<string, unknown> = {}): void {
  console.log(`[${scope}] ${message}`, Object.keys(detail).length ? JSON.stringify(detail) : '');
}
