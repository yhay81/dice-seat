import {
  SYSTEMS,
  PLAY_STYLES,
  RECRUIT_ROLES,
  TABLE_TAGS,
  type SystemId,
  type PlayStyleId,
  type RecruitRoleId,
  type TableTagId,
} from "../config/product";

export type ListingInput = {
  title: string;
  recruitRole: RecruitRoleId;
  tags: TableTagId[];
  system: SystemId;
  platform: string;
  seats: number;
  playStyle: PlayStyleId;
  slots: string[];
  note: string;
  contactUrl: string;
  confirmed: true;
};

export type PublicListing = Omit<ListingInput, "confirmed"> & {
  id: string;
  status: "active" | "closed" | "hidden";
  createdAt: string;
  expiresAt: string;
};

export type ListingRow = {
  id: string;
  status: "active" | "closed" | "hidden";
  title: string;
  recruit_role: RecruitRoleId;
  tags_json: string;
  system: SystemId;
  platform: string;
  seats: number;
  play_style: PlayStyleId;
  slots_json: string;
  note: string;
  contact_url: string;
  created_at: string;
  expires_at: string;
};

type ValidationResult = { ok: true; value: ListingInput } | { ok: false; error: string };

const systemIds = new Set(SYSTEMS.map((system) => system.id));
const recruitRoleIds = new Set(RECRUIT_ROLES.map((recruitRole) => recruitRole.id));
const tagIds = new Set(TABLE_TAGS.map((tag) => tag.id));
const playStyleIds = new Set(PLAY_STYLES.map((playStyle) => playStyle.id));
const expectedKeys = [
  "title",
  "recruitRole",
  "tags",
  "system",
  "platform",
  "seats",
  "playStyle",
  "slots",
  "note",
  "contactUrl",
  "confirmed",
].sort();
const contactHosts = new Set([
  "discord.com",
  "www.discord.com",
  "discord.gg",
  "x.com",
  "www.x.com",
  "twitter.com",
  "www.twitter.com",
]);

function compactText(value: unknown, maxLength: number): string | null {
  if (typeof value !== "string") return null;
  const compact = value.normalize("NFKC").replace(/\s+/g, " ").trim();
  if (!compact || compact.length > maxLength || /[<>]/.test(compact)) return null;
  return compact;
}

function containsPrivateData(value: string): boolean {
  return (
    /https?:\/\/|www\./i.test(value) ||
    /[\w.+-]+@[\w.-]+\.[a-z]{2,}/i.test(value) ||
    /〒?\d{3}-?\d{4}/.test(value) ||
    /0\d{1,4}[-ー―\s]?\d{1,4}[-ー―\s]?\d{3,4}/.test(value) ||
    /\d+\s*(?:丁目|番地|番|号)/.test(value)
  );
}

function containsAdultContent(value: string): boolean {
  return /(?:R[\s-]?18|18禁|成人向け|アダルト)/i.test(value);
}

function containsPaymentTerms(value: string): boolean {
  return /(?:参加費|料金|謝礼|有料|振込|送金|PayPay|[¥￥]|\d[\d,]*\s*円)/i.test(value);
}

function validContactUrl(value: unknown): string | null {
  if (typeof value !== "string" || value.length > 240) return null;
  try {
    const url = new URL(value);
    const host = url.hostname.toLowerCase();
    const isDiscordInvite =
      (host === "discord.gg" && url.pathname.split("/").filter(Boolean).length === 1) ||
      ((host === "discord.com" || host === "www.discord.com") &&
        /^\/invite\/[^/]+\/?$/.test(url.pathname));
    const isSocialProfile =
      ["x.com", "www.x.com", "twitter.com", "www.twitter.com"].includes(host) &&
      /^\/[^/]+\/?$/.test(url.pathname);
    if (
      url.protocol !== "https:" ||
      !contactHosts.has(host) ||
      url.username ||
      url.password ||
      (!isDiscordInvite && !isSocialProfile)
    ) {
      return null;
    }
    return url.toString();
  } catch {
    return null;
  }
}

function validSlot(value: unknown, now: Date): value is string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value)) {
    return false;
  }
  const time = Date.parse(`${value}:00+09:00`);
  return (
    Number.isFinite(time) &&
    time >= now.getTime() - 60 * 60 * 1000 &&
    time <= now.getTime() + 14 * 24 * 60 * 60 * 1000
  );
}

export function validateListingInput(value: unknown, now = new Date()): ValidationResult {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return { ok: false, error: "invalid_listing" };
  }
  const input = value as Record<string, unknown>;
  if (JSON.stringify(Object.keys(input).sort()) !== JSON.stringify(expectedKeys)) {
    return { ok: false, error: "invalid_fields" };
  }

  const title = compactText(input.title, 60);
  const platform = compactText(input.platform, 40);
  const note =
    typeof input.note === "string"
      ? input.note.normalize("NFKC").replace(/\s+/g, " ").trim()
      : null;
  const contactUrl = validContactUrl(input.contactUrl);

  if (!title || !platform || note === null || note.length > 160 || /[<>]/.test(note)) {
    return { ok: false, error: "invalid_text" };
  }
  if (containsPrivateData(title) || containsPrivateData(platform) || containsPrivateData(note)) {
    return { ok: false, error: "personal_data" };
  }
  if (containsAdultContent(title) || containsAdultContent(platform) || containsAdultContent(note)) {
    return { ok: false, error: "adult_content" };
  }
  if (containsPaymentTerms(title) || containsPaymentTerms(platform) || containsPaymentTerms(note)) {
    return { ok: false, error: "payment_terms" };
  }
  if (!contactUrl) return { ok: false, error: "invalid_contact" };
  if (
    typeof input.recruitRole !== "string" ||
    !recruitRoleIds.has(input.recruitRole as RecruitRoleId)
  ) {
    return { ok: false, error: "invalid_role" };
  }
  if (typeof input.system !== "string" || !systemIds.has(input.system as SystemId)) {
    return { ok: false, error: "invalid_system" };
  }
  if (typeof input.playStyle !== "string" || !playStyleIds.has(input.playStyle as PlayStyleId)) {
    return { ok: false, error: "invalid_style" };
  }
  if (
    !Array.isArray(input.tags) ||
    input.tags.length < 1 ||
    input.tags.length > 3 ||
    new Set(input.tags).size !== input.tags.length ||
    !input.tags.every((tag) => typeof tag === "string" && tagIds.has(tag as TableTagId))
  ) {
    return { ok: false, error: "invalid_tags" };
  }
  if (
    !Array.isArray(input.slots) ||
    input.slots.length < 1 ||
    input.slots.length > 5 ||
    new Set(input.slots).size !== input.slots.length ||
    !input.slots.every((slot) => validSlot(slot, now))
  ) {
    return { ok: false, error: "invalid_slots" };
  }
  if (!Number.isInteger(input.seats) || Number(input.seats) < 1 || Number(input.seats) > 6) {
    return { ok: false, error: "invalid_seats" };
  }
  if (input.confirmed !== true) return { ok: false, error: "confirmation_required" };

  return {
    ok: true,
    value: {
      title,
      recruitRole: input.recruitRole as RecruitRoleId,
      tags: input.tags as TableTagId[],
      system: input.system as SystemId,
      platform,
      seats: Number(input.seats),
      playStyle: input.playStyle as PlayStyleId,
      slots: [...(input.slots as string[])].sort(),
      note,
      contactUrl,
      confirmed: true,
    },
  };
}

export function publicListingFromRow(row: ListingRow): PublicListing {
  return {
    id: row.id,
    status: row.status,
    title: row.title,
    recruitRole: row.recruit_role,
    tags: JSON.parse(row.tags_json) as TableTagId[],
    system: row.system,
    platform: row.platform,
    seats: row.seats,
    playStyle: row.play_style,
    slots: JSON.parse(row.slots_json) as string[],
    note: row.note,
    contactUrl: row.contact_url,
    createdAt: row.created_at,
    expiresAt: row.expires_at,
  };
}

export function isAllowedContactUrl(value: string): boolean {
  return validContactUrl(value) !== null;
}
