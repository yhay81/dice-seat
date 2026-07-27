import { SYSTEMS, PLAY_STYLES, RECRUIT_ROLES, TABLE_TAGS, PRODUCT } from "../config/product";
import type { PublicListing } from "../data/listing";
import { Footer, Header, Layout } from "./layout";

const systemLabel = new Map(SYSTEMS.map((item) => [item.id, item.label]));
const recruitRoleLabel = new Map(RECRUIT_ROLES.map((item) => [item.id, item.label]));
const tagLabel = new Map(TABLE_TAGS.map((item) => [item.id, item.label]));
const playStyleLabel = new Map(PLAY_STYLES.map((item) => [item.id, item.label]));

function DiceTable() {
  return (
    <div class="table-stage" aria-hidden="true">
      <span class="gm-screen"></span>
      <span class="die-face">20</span>
      <span class="seat-token seat-one"></span>
      <span class="seat-token seat-two"></span>
      <span class="seat-token seat-three"></span>
      <span class="seat-token seat-four"></span>
      <span class="sheet-stack"></span>
    </div>
  );
}

export function HomePage() {
  return (
    <Layout appScript page="home">
      <Header />
      <main class="shell board-page">
        <section class="board-toolbar" aria-labelledby="board-title">
          <div class="toolbar-mark">
            <span class="die-mark" aria-hidden="true">
              20
            </span>
            <div>
              <h2 id="board-title">オンライン卓の空席</h2>
              <output id="listing-count" aria-live="polite">
                読み込み中
              </output>
            </div>
          </div>
          <label class="search-box">
            <span aria-hidden="true">⌕</span>
            <span hidden>シナリオ名や環境で検索</span>
            <input id="listing-search" type="search" placeholder="卓名・環境" autocomplete="off" />
          </label>
          <div class="filter-strip" id="system-filter" aria-label="システムで絞る">
            <button type="button" data-value="all" aria-pressed="true">
              すべて
            </button>
            {SYSTEMS.map((system) => (
              <button type="button" data-value={system.id} aria-pressed="false">
                {system.label}
              </button>
            ))}
          </div>
          <div class="filter-strip tag-filter" id="tag-filter" aria-label="卓の特徴で絞る">
            <button type="button" data-value="all" aria-pressed="true">
              全タイプ
            </button>
            {TABLE_TAGS.slice(0, 4).map((tag) => (
              <button type="button" data-value={tag.id} aria-pressed="false">
                {tag.label}
              </button>
            ))}
          </div>
          <label class="free-toggle">
            <input id="beginner-filter" type="checkbox" />
            <span>初心者歓迎のみ</span>
          </label>
        </section>

        <div class="board-layout">
          <aside class="table-rail">
            <DiceTable />
            <a class="rail-create" href="/create">
              <span class="ticket-plus" aria-hidden="true">
                +
              </span>
              <span>卓札を置く</span>
            </a>
            <div class="safety-slip">
              <span aria-hidden="true">✓</span>
              <p>R18・オフライン住所・参加費の募集は掲載しない</p>
            </div>
          </aside>

          <section class="calls-panel" aria-label="募集中のカード">
            <div class="call-grid" id="call-grid"></div>
            <div class="board-empty" id="board-empty" hidden>
              <span class="empty-seat" aria-hidden="true"></span>
              <p>条件に合う空席はまだありません</p>
              <a href="/create">最初の卓札を置く</a>
            </div>
          </section>
        </div>
      </main>
      <Footer />
    </Layout>
  );
}

export function CreatePage() {
  return (
    <Layout
      appScript
      page="create"
      title="卓札をつくる"
      path="/create"
      description="オンライン卓の条件、空席、候補日時を一枚の卓札へまとめる。"
    >
      <Header />
      <main class="shell create-layout">
        <section class="builder-panel" aria-labelledby="create-title">
          <header class="builder-head">
            <span class="step-no">01</span>
            <div>
              <h2 id="create-title">卓札をつくる</h2>
              <p>公開期間は最大14日。応募者情報は受け取りません。</p>
            </div>
          </header>
          <form id="call-form" class="call-form">
            <fieldset>
              <legend>募集する役割</legend>
              <div class="choice-row">
                {RECRUIT_ROLES.map((recruitRole, index) => (
                  <label>
                    <input
                      type="radio"
                      name="recruitRole"
                      value={recruitRole.id}
                      checked={index === 0}
                    />
                    <span>{recruitRole.label}</span>
                  </label>
                ))}
              </div>
            </fieldset>

            <fieldset>
              <legend>
                卓の特徴 <small>3つまで</small>
              </legend>
              <div class="tool-tray" id="tag-choices">
                {TABLE_TAGS.map((tag, index) => (
                  <label data-tag={tag.id}>
                    <input type="checkbox" name="tags" value={tag.id} checked={index === 0} />
                    <span class="tool-icon" aria-hidden="true"></span>
                    <span>{tag.label}</span>
                  </label>
                ))}
              </div>
            </fieldset>

            <div class="form-grid">
              <label>
                <span>シナリオ・卓名</span>
                <input
                  name="title"
                  maxlength={60}
                  placeholder="例: 夜の図書館 / 初回し卓"
                  required
                />
              </label>
              <label>
                <span>システム</span>
                <select name="system" required>
                  {SYSTEMS.map((system) => (
                    <option value={system.id}>{system.label}</option>
                  ))}
                </select>
              </label>
              <label>
                <span>
                  使用環境 <small>個人IDは書かない</small>
                </span>
                <input
                  name="platform"
                  maxlength={40}
                  placeholder="例: Discord + ココフォリア"
                  required
                />
              </label>
              <label>
                <span>空席</span>
                <span class="seats-input">
                  <input name="seats" type="number" min={1} max={6} step={1} value={2} required />
                  <span>席</span>
                </span>
              </label>
              <label>
                <span>進行形式</span>
                <select name="playStyle">
                  {PLAY_STYLES.map((playStyle) => (
                    <option value={playStyle.id}>{playStyle.label}</option>
                  ))}
                </select>
              </label>
              <label>
                <span>連絡先URL</span>
                <input
                  name="contactUrl"
                  type="url"
                  maxlength={240}
                  placeholder="Discord招待 / Xプロフィール"
                  required
                />
              </label>
            </div>

            <fieldset class="slot-fieldset">
              <legend>
                候補日時 <small>1〜5件</small>
              </legend>
              <div class="slot-inputs" id="slot-inputs">
                {[0, 1, 2, 3, 4].map((index) => (
                  <label hidden={index > 1}>
                    <span>{String(index + 1).padStart(2, "0")}</span>
                    <input type="datetime-local" name="slots" />
                  </label>
                ))}
              </div>
              <button type="button" class="add-slot" id="add-slot">
                候補日時を追加
              </button>
            </fieldset>

            <label class="note-field">
              <span>
                ルール・持ち物・補足 <small>160文字まで</small>
              </span>
              <textarea
                name="note"
                maxlength={160}
                rows={3}
                placeholder="例: ルールブック未所持でも可。事前にキャラクター作成会を行います。"
              ></textarea>
            </label>

            <label class="confirm-check">
              <input type="checkbox" name="confirmed" required />
              <span>
                自分が管理するオンライン卓です。R18、住所、電話、メール、個人連絡ID、参加費は掲載しません。
              </span>
            </label>
            <p class="form-error" id="form-error" role="alert" hidden></p>
            <button class="publish-call" type="submit">
              卓札を公開
            </button>
          </form>
        </section>

        <aside class="preview-panel" aria-labelledby="preview-title">
          <header>
            <span class="step-no">02</span>
            <h2 id="preview-title">カード見本</h2>
          </header>
          <DiceTable />
          <article class="call-card preview-card">
            <div class="card-topline">
              <span id="preview-recruitRole">PL募集</span>
              <span>14日</span>
            </div>
            <h3 id="preview-card-title">シナリオ・卓名</h3>
            <p class="card-platform" id="preview-platform">
              CoC 7版 · 使用環境
            </p>
            <div class="card-tags" id="preview-tags">
              <span>初心者歓迎</span>
            </div>
            <div class="card-seats" id="preview-seats">
              2席
            </div>
            <div class="slot-rail" id="preview-slots">
              <span>開始候補がここに並びます</span>
            </div>
          </article>
        </aside>
      </main>
      <Footer />
    </Layout>
  );
}

function formattedSlot(slot: string): string {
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

export function CallPage({ listing }: { listing: PublicListing }) {
  const seats = `${listing.seats}席`;
  return (
    <Layout
      appScript
      page="call"
      title={`${listing.title}の${recruitRoleLabel.get(listing.recruitRole)}`}
      path={`/calls/${listing.id}`}
      description={`${systemLabel.get(listing.system)}のオンライン卓で${recruitRoleLabel.get(listing.recruitRole)}。`}
    >
      <Header />
      <main class="shell detail-layout" data-listing-id={listing.id}>
        <section class="detail-table">
          <DiceTable />
          <div class="detail-label">
            <span>{recruitRoleLabel.get(listing.recruitRole)}</span>
            <strong>{seats}</strong>
          </div>
        </section>
        <article
          class="detail-ticket"
          data-contact-url={listing.contactUrl}
          data-table-title={listing.title}
        >
          <header>
            <span>{systemLabel.get(listing.system)}</span>
            <span>{listing.platform}</span>
          </header>
          <h2>{listing.title}</h2>
          <div class="detail-tags">
            {listing.tags.map((tag) => (
              <span>{tagLabel.get(tag)}</span>
            ))}
          </div>
          <dl class="condition-grid">
            <div>
              <dt>空席</dt>
              <dd>{seats}</dd>
            </div>
            <div>
              <dt>進行</dt>
              <dd>{playStyleLabel.get(listing.playStyle)}</dd>
            </div>
          </dl>
          {listing.note ? <p class="detail-note">{listing.note}</p> : null}
          <fieldset class="slot-picker" id="slot-picker">
            <legend>連絡する候補日時を選ぶ</legend>
            {listing.slots.map((slot, index) => (
              <label>
                <input type="radio" name="chosen-slot" value={slot} checked={index === 0} />
                <span>{formattedSlot(slot)}</span>
              </label>
            ))}
          </fieldset>
          <div class="application-slip">
            <span>応募文</span>
            <fieldset class="experience-picker" id="experience-picker">
              <legend>TRPG経験</legend>
              <label>
                <input type="radio" name="experience" value="はじめて" checked />
                <span>はじめて</span>
              </label>
              <label>
                <input type="radio" name="experience" value="数回遊んだ" />
                <span>数回</span>
              </label>
              <label>
                <input type="radio" name="experience" value="継続して遊んでいる" />
                <span>継続中</span>
              </label>
            </fieldset>
            <p id="application-message"></p>
            <button type="button" id="copy-message">
              応募文をコピー
            </button>
            <a
              id="open-contact"
              href={listing.contactUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              連絡先を開く
            </a>
          </div>
          <p class="contact-warning">
            連絡前に使用システム、必要なルールブック、所要時間、配信・録画の有無を確認してください。金銭や本人確認書類は送らないでください。
          </p>
          <details class="report-box">
            <summary>この募集を報告</summary>
            <div id="report-actions">
              <button type="button" data-reason="unsafe_link">
                危険なリンク
              </button>
              <button type="button" data-reason="inaccurate">
                内容が不正確
              </button>
              <button type="button" data-reason="expired">
                募集終了
              </button>
              <button type="button" data-reason="personal_data">
                個人情報
              </button>
              <button type="button" data-reason="adult_content">
                R18内容
              </button>
            </div>
            <p id="report-status" role="status"></p>
          </details>
        </article>
      </main>
      <Footer />
    </Layout>
  );
}

export function ManagePage({ id }: { id: string }) {
  return (
    <Layout appScript page="manage" title="募集カード管理" path={`/manage/${id}`} noIndex>
      <Header />
      <main class="shell manage-layout" data-listing-id={id}>
        <section class="manage-ticket">
          <span class="manage-key" aria-hidden="true"></span>
          <div>
            <h2>募集カード管理</h2>
            <p id="manage-status">管理鍵を確認しています</p>
          </div>
          <div class="manage-actions" id="manage-actions" hidden>
            <button type="button" id="copy-call-url">
              公開URLをコピー
            </button>
            <a id="view-call" href={`/calls/${id}`}>
              公開カードを見る
            </a>
            <button type="button" class="close-call" id="close-call">
              募集を終了
            </button>
          </div>
        </section>
        <aside class="manage-note">
          <DiceTable />
          <p>
            このページのURLに管理鍵が入っています。公開せず、同じ端末のブックマークへ保存してください。
          </p>
        </aside>
      </main>
      <Footer />
    </Layout>
  );
}

export function GuidePage() {
  return (
    <Layout title="使い方" path="/guide">
      <Header />
      <main class="legal-page">
        <h2>使い方</h2>
        <ol>
          <li>GM/KPが、システム、進行形式、空席、候補日時を一枚の卓札にします。</li>
          <li>PLが一覧で条件を絞り、卓札上で希望日時と経験量を選びます。</li>
          <li>端末内で作った応募文をコピーし、掲載者のDiscordまたはXへ進みます。</li>
        </ol>
        <h3>掲載できないもの</h3>
        <p>
          R18、オフライン会場、自宅住所、電話番号、メールアドレス、個人連絡ID、金銭（参加費・謝礼・送金）、許可していない外部URLは掲載できません。参加者の情報とメッセージはDice
          Seatへ送信されません。
        </p>
        <h3>安全に使う</h3>
        <p>
          参加前にシステム、所要時間、使用環境、必要なルールブック、配信・録画の有無、コミュニティルールを確認してください。
        </p>
      </main>
      <Footer />
    </Layout>
  );
}

export function PrivacyPage() {
  return (
    <Layout title="プライバシー" path="/privacy">
      <Header />
      <main class="legal-page">
        <h2>プライバシー</h2>
        <h3>公開して保存するもの</h3>
        <p>
          掲載者が入力した卓名、システム、進行形式、空席、使用環境、候補日時、卓の条件、外部連絡URLを公開します。募集は最大14日で終了し、終了から30日後に削除します。
        </p>
        <h3>保存しないもの</h3>
        <p>
          正確な住所、電話番号、メール、個人連絡ID、応募者プロフィール、選んだ日時、TRPG経験量、応募文、外部サービスでのやり取り、決済情報は保存しません。応募文は端末内だけで組み立てます。
        </p>
        <h3>集計するもの</h3>
        <p>
          訪問、掲載、応募文コピー、外部連絡先を開いた回数、別日再訪だけを集計します。ランダムな端末IDは受信時にSHA-256でハッシュ化し、35日後に削除します。
        </p>
        <h3>連絡先</h3>
        <p>
          <a href={`${PRODUCT.repository}/issues`}>GitHub Issues</a>
        </p>
      </main>
      <Footer />
    </Layout>
  );
}

export function NotFoundPage({
  message = "この募集カードは見つかりません。",
}: {
  message?: string;
}) {
  return (
    <Layout title="ページが見つかりません" noIndex>
      <Header />
      <main class="not-found shell">
        <span class="empty-seat" aria-hidden="true"></span>
        <h2>404</h2>
        <p>{message}</p>
        <a href="/">募集ボードへ戻る</a>
      </main>
      <Footer />
    </Layout>
  );
}
