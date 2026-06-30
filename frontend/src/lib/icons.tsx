/** Bản đồ icon line (lucide) cho Thế giới / Kỹ năng / Huy hiệu — thay emoji cho giao diện chuyên nghiệp. */
import {
  Home, ShoppingCart, Landmark, Stethoscope, Building2, Bot, MessagesSquare, Compass,
  Smartphone, Wallet, ShieldCheck, BookOpen,
  Footprints, QrCode, CreditCard, ShieldAlert, GraduationCap, Trophy, Flame, Star, Sparkles,
  Camera, Search, ShoppingBag, Award, type LucideIcon,
} from 'lucide-react';

const WORLD: Record<string, LucideIcon> = {
  cuoc_song: Home,
  di_cho: ShoppingCart,
  ngan_hang: Landmark,
  benh_vien: Stethoscope,
  dich_vu_cong: Building2,
  ai: Bot,
  mang_xa_hoi: MessagesSquare,
};
export const worldIcon = (code?: string | null): LucideIcon => WORLD[code ?? ''] ?? Compass;

const SKILL_CAT: Record<string, LucideIcon> = {
  cong_nghe: Smartphone,
  thanh_toan: Wallet,
  an_toan: ShieldCheck,
  cong_dan_so: Landmark,
  ai: Bot,
};
export const skillIcon = (category?: string | null): LucideIcon => SKILL_CAT[category ?? ''] ?? BookOpen;

const BADGE: Record<string, LucideIcon> = {
  first_skill: Footprints,
  qr_expert: QrCode,
  otp_guard: ShieldCheck,
  atm_master: CreditCard,
  e_citizen: Landmark,
  scam_buster: ShieldAlert,
  ai_friend: Bot,
  learner_5: BookOpen,
  learner_10: BookOpen,
  learner_20: GraduationCap,
  world_cho: Trophy,
  world_nh: Trophy,
  world_dvc: Trophy,
  world_ai: Trophy,
  world_mxh: Trophy,
  streak_3: Flame,
  streak_7: Flame,
  xp_200: Star,
  xp_500: Star,
  xp_1000: Sparkles,
  practice_1: Camera,
  fact_checker: Search,
  smart_shopper: ShoppingBag,
};
export const badgeIcon = (code?: string | null): LucideIcon => BADGE[code ?? ''] ?? Award;
