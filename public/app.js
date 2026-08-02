const CLIENT_KEY = "dice-seat:client:v1";
const VISIT_KEY = "dice-seat:last-visit:v1";
const MANAGED_KEY = "dice-seat:managed:v1";

const labels = {
  systems: {
    coc7: "CoC 7版",
    sw25: "SW2.5",
    emoklore: "エモクロア",
    shinobigami: "シノビガミ",
    insane: "インセイン",
    dnd5e: "D&D 5e",
    other: "その他",
  },
  roles: {
    pl: "PL募集",
    gm: "GM / KP募集",
  },
  tags: {
    beginner: "初心者歓迎",
    oneshot: "単発",
    campaign: "キャンペーン",
    urgent: "急募",
    recording: "配信・録画あり",
  },
  playStyle: {
    voice: "ボイス",
    text: "テキスト",
    mixed: "半テキスト",
    either: "相談して決定",
  },
};

function getClientId() {
  let id = localStorage.getItem(CLIENT_KEY);
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem(CLIENT_KEY, id);
  }
  return id;
}

const qaMode = navigator.webdriver || new URLSearchParams(location.search).has("qa");

function apiHeaders(extra = {}) {
  return {
    "Content-Type": "application/json",
    "X-Dice-Client": getClientId(),
    "X-Dice-QA": qaMode ? "1" : "0",
    ...extra,
  };
}

function record(event) {
  void fetch("/api/events", {
    method: "POST",
    headers: apiHeaders(),
    body: JSON.stringify({ event }),
    keepalive: true,
  }).catch(() => {});
}

function noteVisit() {
  const lastVisit = localStorage.getItem(VISIT_KEY);
  if (lastVisit && Date.now() - Number(lastVisit) > 20 * 60 * 60 * 1000) {
    record("returned");
  }
  localStorage.setItem(VISIT_KEY, String(Date.now()));
  record("visited");
}

function formatSeats(seats) {
  return `${Number(seats)}席`;
}

function formatSlot(slot) {
  const date = new Date(`${slot}:00+09:00`);
  return new Intl.DateTimeFormat("ja-JP", {
    month: "numeric",
    day: "numeric",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "Asia/Tokyo",
  }).format(date);
}

function createElement(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function createCallCard(listing) {
  const article = createElement("article", "call-card");
  article.dataset.system = listing.system;
  article.dataset.tags = listing.tags.join(" ");
  article.dataset.seats = String(listing.seats);
  article.dataset.search = `${listing.title} ${listing.platform}`.toLocaleLowerCase("ja");

  const link = createElement("a");
  link.href = `/calls/${listing.id}`;
  const top = createElement("div", "card-topline");
  top.append(
    createElement("span", "", labels.roles[listing.recruitRole] ?? listing.recruitRole),
    createElement("span", "", `${listing.slots.length}枠`),
  );
  const title = createElement("h3", "", listing.title);
  const platform = createElement(
    "p",
    "card-platform",
    `${labels.systems[listing.system] ?? listing.system} · ${listing.platform}`,
  );
  const tags = createElement("div", "card-tags");
  for (const tag of listing.tags) {
    tags.append(createElement("span", "", labels.tags[tag] ?? tag));
  }
  const seats = createElement("strong", "card-seats", formatSeats(listing.seats));
  const playStyle = createElement(
    "span",
    "card-playStyle",
    labels.playStyle[listing.playStyle] ?? listing.playStyle,
  );
  const slots = createElement("div", "slot-rail");
  for (const slot of listing.slots.slice(0, 3)) {
    slots.append(createElement("span", "", formatSlot(slot)));
  }
  link.append(top, title, platform, tags, seats, playStyle, slots);
  article.append(link);
  return article;
}

async function setupHome() {
  const grid = document.querySelector("#call-grid");
  const empty = document.querySelector("#board-empty");
  const count = document.querySelector("#listing-count");
  const search = document.querySelector("#listing-search");
  const beginner = document.querySelector("#beginner-filter");
  const systemButtons = [...document.querySelectorAll("#system-filter button")];
  const tagButtons = [...document.querySelectorAll("#tag-filter button")];
  if (!grid || !empty || !count || !search || !beginner) return;

  let system = "all";
  let tag = "all";
  let listings = [];

  function selectButton(buttons, selected) {
    for (const button of buttons) {
      button.setAttribute("aria-pressed", String(button.dataset.value === selected));
    }
  }

  function render() {
    const needle = search.value.normalize("NFKC").trim().toLocaleLowerCase("ja");
    const visible = listings.filter(
      (listing) =>
        (system === "all" || listing.system === system) &&
        (tag === "all" || listing.tags.includes(tag)) &&
        (!beginner.checked || listing.tags.includes("beginner")) &&
        (!needle ||
          `${listing.title} ${listing.platform}`.toLocaleLowerCase("ja").includes(needle)),
    );
    grid.replaceChildren(...visible.map(createCallCard));
    count.textContent = `${visible.length}件`;
    empty.hidden = visible.length > 0;
  }

  for (const button of systemButtons) {
    button.addEventListener("click", () => {
      system = button.dataset.value ?? "all";
      selectButton(systemButtons, system);
      render();
    });
  }
  for (const button of tagButtons) {
    button.addEventListener("click", () => {
      tag = button.dataset.value ?? "all";
      selectButton(tagButtons, tag);
      render();
    });
  }
  search.addEventListener("input", render);
  beginner.addEventListener("change", render);

  try {
    const response = await fetch("/api/listings", { headers: { Accept: "application/json" } });
    if (!response.ok) throw new Error("load_failed");
    const payload = await response.json();
    listings = Array.isArray(payload.listings) ? payload.listings : [];
  } catch {
    count.textContent = "読込エラー";
    empty.querySelector("p").textContent = "募集を読み込めませんでした";
  }
  render();
}

function japanDateTimeInput(date) {
  const parts = new Intl.DateTimeFormat("sv-SE", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "Asia/Tokyo",
  }).formatToParts(date);
  const values = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  return `${values.year}-${values.month}-${values.day}T${values.hour}:${values.minute}`;
}

function formValues(form) {
  const data = new FormData(form);
  return {
    title: String(data.get("title") ?? ""),
    recruitRole: String(data.get("recruitRole") ?? "pl"),
    tags: data.getAll("tags").map(String),
    system: String(data.get("system") ?? "coc7"),
    platform: String(data.get("platform") ?? ""),
    seats: Number(data.get("seats") ?? 2),
    playStyle: String(data.get("playStyle") ?? "voice"),
    slots: data.getAll("slots").map(String).filter(Boolean),
    note: String(data.get("note") ?? ""),
    contactUrl: String(data.get("contactUrl") ?? ""),
    confirmed: data.get("confirmed") === "on",
  };
}

function saveManagedListing(id, token) {
  let items = [];
  try {
    const saved = JSON.parse(localStorage.getItem(MANAGED_KEY) ?? "[]");
    if (Array.isArray(saved)) items = saved;
  } catch {
    items = [];
  }
  const next = [{ id, token }, ...items.filter((item) => item?.id !== id)].slice(0, 12);
  localStorage.setItem(MANAGED_KEY, JSON.stringify(next));
}

function setupCreate() {
  const form = document.querySelector("#call-form");
  const addSlot = document.querySelector("#add-slot");
  const slotLabels = [...document.querySelectorAll("#slot-inputs label")];
  const tagInputs = [...document.querySelectorAll('input[name="tags"]')];
  const error = document.querySelector("#form-error");
  if (!form || !addSlot || !error) return;

  const minimum = japanDateTimeInput(new Date(Date.now() + 30 * 60 * 1000));
  const maximum = japanDateTimeInput(new Date(Date.now() + 14 * 24 * 60 * 60 * 1000));
  for (const input of form.querySelectorAll('input[type="datetime-local"]')) {
    input.min = minimum;
    input.max = maximum;
  }

  addSlot.addEventListener("click", () => {
    const next = slotLabels.find((label) => label.hidden);
    if (next) next.hidden = false;
    addSlot.hidden = !slotLabels.some((label) => label.hidden);
  });

  for (const input of tagInputs) {
    input.addEventListener("change", () => {
      const selected = tagInputs.filter((choice) => choice.checked);
      if (selected.length > 3) {
        input.checked = false;
        error.textContent = "卓の特徴は3つまで選べます";
        error.hidden = false;
      } else {
        error.hidden = true;
      }
      updatePreview();
    });
  }

  function updatePreview() {
    const values = formValues(form);
    document.querySelector("#preview-recruitRole").textContent =
      labels.roles[values.recruitRole] ?? "PL募集";
    document.querySelector("#preview-card-title").textContent = values.title || "シナリオ・卓名";
    document.querySelector("#preview-platform").textContent =
      `${labels.systems[values.system] ?? "CoC 7版"} · ${values.platform || "使用環境"}`;
    document.querySelector("#preview-seats").textContent = formatSeats(values.seats);
    const tags = document.querySelector("#preview-tags");
    tags.replaceChildren(
      ...(values.tags.length ? values.tags : ["beginner"]).map((tag) =>
        createElement("span", "", labels.tags[tag] ?? tag),
      ),
    );
    const slots = document.querySelector("#preview-slots");
    slots.replaceChildren(
      ...(values.slots.length
        ? values.slots.slice(0, 3).map((slot) => createElement("span", "", formatSlot(slot)))
        : [createElement("span", "", "開始候補がここに並びます")]),
    );
  }

  form.addEventListener("input", updatePreview);
  form.addEventListener("change", updatePreview);
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    error.hidden = true;
    const submit = form.querySelector('button[type="submit"]');
    submit.disabled = true;
    submit.textContent = "公開しています";
    try {
      const response = await fetch("/api/listings", {
        method: "POST",
        headers: apiHeaders(),
        body: JSON.stringify(formValues(form)),
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error ?? "publish_failed");
      saveManagedListing(payload.id, payload.manageToken);
      location.assign(payload.manageUrl);
    } catch (caught) {
      const code = caught instanceof Error ? caught.message : "publish_failed";
      const messages = {
        invalid_fields: "入力項目を確認してください",
        invalid_text: "卓名、使用環境、補足を確認してください",
        personal_data: "住所、電話、メール、URLは連絡先欄以外へ書けません",
        adult_content: "R18・成人向けの募集は掲載できません",
        payment_terms: "参加費・謝礼・送金を伴う募集は掲載できません",
        invalid_contact: "Discord招待またはXプロフィールのHTTPS URLを入力してください",
        invalid_role: "募集する役割を選んでください",
        invalid_system: "TRPGシステムを選んでください",
        invalid_style: "進行形式を選んでください",
        invalid_seats: "空席は1〜6席で入力してください",
        invalid_tags: "卓の特徴を1〜3つ選んでください",
        invalid_slots: "14日以内の候補日時を1〜5件入力してください",
        confirmation_required: "掲載条件を確認してください",
        rate_limited: "少し時間を置いてからお試しください",
      };
      error.textContent = messages[code] ?? "卓札を公開できませんでした";
      error.hidden = false;
      submit.disabled = false;
      submit.textContent = "卓札を公開";
    }
  });
  updatePreview();
}

function managedTokenFor(id) {
  const fragment = new URLSearchParams(location.hash.slice(1)).get("token");
  if (fragment && /^[0-9a-f]{64}$/.test(fragment)) {
    saveManagedListing(id, fragment);
    return fragment;
  }
  try {
    const items = JSON.parse(localStorage.getItem(MANAGED_KEY) ?? "[]");
    const item = Array.isArray(items) ? items.find((entry) => entry?.id === id) : null;
    return item && /^[0-9a-f]{64}$/.test(item.token) ? item.token : "";
  } catch {
    return "";
  }
}

async function setupManage() {
  const main = document.querySelector("[data-listing-id]");
  const status = document.querySelector("#manage-status");
  const actions = document.querySelector("#manage-actions");
  if (!main || !status || !actions) return;
  const id = main.dataset.listingId ?? "";
  const token = managedTokenFor(id);
  if (!token) {
    status.textContent = "この端末に管理鍵がありません。作成時の管理URLを開いてください。";
    return;
  }
  const response = await fetch(`/api/listings/${id}`, { headers: { Accept: "application/json" } });
  if (!response.ok) {
    status.textContent = "この募集は終了したか、公開されていません。";
    return;
  }
  const payload = await response.json();
  status.textContent = `${payload.listing.title} · ${payload.listing.platform}`;
  actions.hidden = false;

  document.querySelector("#copy-call-url").addEventListener("click", async () => {
    const button = document.querySelector("#copy-call-url");
    if (!button) return;
    await navigator.clipboard.writeText(`${location.origin}/calls/${id}`);
    button.textContent = "コピー済み";
  });
  document.querySelector("#close-call").addEventListener("click", async (event) => {
    const button = event.currentTarget;
    button.disabled = true;
    const closeResponse = await fetch(`/api/listings/${id}/close`, {
      method: "POST",
      headers: apiHeaders({ "X-Dice-Manage": token }),
    });
    if (closeResponse.ok) {
      status.textContent = "募集を終了しました";
      actions.hidden = true;
    } else {
      button.disabled = false;
      status.textContent = "募集を終了できませんでした";
    }
  });
}

function setupCall() {
  const ticket = document.querySelector(".detail-ticket");
  const picker = document.querySelector("#slot-picker");
  const message = document.querySelector("#application-message");
  const copy = document.querySelector("#copy-message");
  const contact = document.querySelector("#open-contact");
  const main = document.querySelector("[data-listing-id]");
  if (!ticket || !picker || !message || !copy || !contact || !main) return;

  function updateMessage() {
    const chosen = picker.querySelector('input[name="chosen-slot"]:checked');
    const slot = chosen ? formatSlot(chosen.value) : "候補日時";
    const experience =
      document.querySelector('input[name="experience"]:checked')?.value ?? "はじめて";
    const title = ticket.dataset.tableTitle ?? "卓";
    message.textContent = `こんにちは。Dice Seatで「${title}」の募集を見ました。${slot}を希望します。TRPG経験は「${experience}」です。まだ参加できますか？`;
  }
  picker.addEventListener("change", updateMessage);
  document.querySelector("#experience-picker")?.addEventListener("change", updateMessage);
  copy.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(message.textContent);
      copy.textContent = "コピー済み";
      record("message_copied");
    } catch {
      copy.textContent = "コピーできませんでした";
    }
  });
  contact.addEventListener("click", () => record("contact_opened"));

  for (const button of document.querySelectorAll("#report-actions button")) {
    button.addEventListener("click", async () => {
      const response = await fetch(`/api/listings/${main.dataset.listingId}/report`, {
        method: "POST",
        headers: apiHeaders(),
        body: JSON.stringify({ reason: button.dataset.reason }),
      });
      document.querySelector("#report-status").textContent = response.ok
        ? "報告を受け付けました"
        : "報告を受け付けられませんでした";
    });
  }
  updateMessage();
}

noteVisit();
const page = document.body.dataset.page;
if (page === "home") void setupHome();
if (page === "create") setupCreate();
if (page === "manage") void setupManage();
if (page === "call") setupCall();

if ("serviceWorker" in navigator) {
  void navigator.serviceWorker.register("/sw.js").catch(() => {});
}
