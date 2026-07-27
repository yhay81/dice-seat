export const PRODUCT = {
  dataRetentionDays: 35,
  description: "オンラインTRPGの卓、空席、候補日時を一枚の募集札に。",
  listingLifetimeDays: 14,
  name: "Dice Seat",
  origin: "https://dice-seat.yusuke8h.workers.dev",
  repository: "https://github.com/yhay81/dice-seat",
} as const;

export const SYSTEMS = [
  { id: "coc7", label: "CoC 7版" },
  { id: "sw25", label: "SW2.5" },
  { id: "emoklore", label: "エモクロア" },
  { id: "shinobigami", label: "シノビガミ" },
  { id: "insane", label: "インセイン" },
  { id: "dnd5e", label: "D&D 5e" },
  { id: "other", label: "その他" },
] as const;

export const RECRUIT_ROLES = [
  { id: "pl", label: "PL募集" },
  { id: "gm", label: "GM / KP募集" },
] as const;

export const TABLE_TAGS = [
  { id: "beginner", label: "初心者歓迎" },
  { id: "oneshot", label: "単発" },
  { id: "campaign", label: "キャンペーン" },
  { id: "urgent", label: "急募" },
  { id: "recording", label: "配信・録画あり" },
] as const;

export const PLAY_STYLES = [
  { id: "voice", label: "ボイス" },
  { id: "text", label: "テキスト" },
  { id: "mixed", label: "半テキスト" },
  { id: "either", label: "相談して決定" },
] as const;

export const EVENT_NAMES = [
  "visited",
  "listing_created",
  "message_copied",
  "contact_opened",
  "returned",
] as const;

export const REPORT_REASONS = [
  "unsafe_link",
  "inaccurate",
  "expired",
  "personal_data",
  "adult_content",
] as const;

export type SystemId = (typeof SYSTEMS)[number]["id"];
export type RecruitRoleId = (typeof RECRUIT_ROLES)[number]["id"];
export type TableTagId = (typeof TABLE_TAGS)[number]["id"];
export type PlayStyleId = (typeof PLAY_STYLES)[number]["id"];
export type EventName = (typeof EVENT_NAMES)[number];
export type ReportReason = (typeof REPORT_REASONS)[number];
