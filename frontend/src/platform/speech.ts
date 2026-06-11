/**
 * Khả năng giọng nói theo nền tảng (gom 1 chỗ cho `useSpeech`).
 *
 * - Web: Web Speech API (TTS + STT).
 * - Zalo Mini App: webview thường KHÔNG có giọng tiếng Việt → đọc bị câm.
 *   Khi convert: thay TTS bằng audio thu sẵn / TTS server và để `ttsSupported`
 *   phản ánh đúng (UI tự ẩn nút "Nghe" khi không dùng được).
 */
export const ttsSupported = typeof window !== 'undefined' && 'speechSynthesis' in window;

export const sttSupported =
  typeof window !== 'undefined' &&
  !!((window as any).SpeechRecognition || (window as any).webkitSpeechRecognition);

/** Giọng tiếng Việt đầu tiên tìm được (nếu có). */
export function getViVoice(): SpeechSynthesisVoice | undefined {
  if (!ttsSupported) return undefined;
  return window.speechSynthesis.getVoices().find((v) => v.lang?.startsWith('vi'));
}
