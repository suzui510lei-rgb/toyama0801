import React, { useState, useMemo, useEffect, useRef } from "react";
import {
  Menu, Sparkles, Calendar, MapPin, CheckSquare, ShoppingCart,
  ChevronRight, X, Plus, ArrowLeft, Archive, ArchiveRestore,
  Users, Ticket, ExternalLink, Box, Clock
} from "lucide-react";
import { db } from "./firebase";
import { doc, onSnapshot, setDoc } from "firebase/firestore";

/* ============ デザイントークン ============ */
const C = {
  sky: "#7FCBF2", skySoft: "#B4E0F5", skyDeep: "#3FA9E0",
  navy: "#33566E", pink: "#FFB6B9", pinkSoft: "#FFD5D7",
  coral: "#FFB4A2", cream: "#F5FBFD", sand: "#FDF0E9",
  gray: "#BFC9D2", green: "#71C6AC",
};

const CATEGORY_STYLE = {
  移動: { bg: "#FFE3DC", text: "#C25B3E", dot: "#FFB4A2" },
  食事: { bg: "#FFF3D6", text: "#B8862E", dot: "#FFD97D" },
  宿泊: { bg: "#EDE6F9", text: "#6A4FA0", dot: "#B8A6E0" },
  観光: { bg: "#E1F5EC", text: "#3F8F6C", dot: "#7FC8A9" },
  その他: { bg: "#EEF0F2", text: "#6B7280", dot: "#C9CED6" },
};

const EMOJIS = ["✈️","🏖️","⛰️","🗼","🚗","🚄","🏯","🎡","🍜","🏕️","🛳️","🌸"];

const inputStyle = {
  border: "1.5px solid #E4E9ED",
  borderRadius: 12,
  padding: "10px 12px",
  fontSize: 13.5,
  boxSizing: "border-box",
  WebkitAppearance: "none",
  appearance: "none",
  width: "100%",
  fontFamily: "'Zen Kaku Gothic New', sans-serif",
  background: "#fff",
  color: C.navy,
  outline: "none",
};

const btnPrimary = {
  background: "linear-gradient(135deg, #3FA9E0, #5FBEEA)",
  boxShadow: "0 6px 16px rgba(63,169,224,0.3)",
  color: "#fff",
  border: "none",
  borderRadius: 16,
  padding: "13px 18px",
  fontWeight: 700,
  fontSize: 14,
  fontFamily: "'Zen Maru Gothic', sans-serif",
  cursor: "pointer",
  width: "100%",
};

const cardStyle = {
  background: "#fff",
  borderRadius: 16,
  boxShadow: "0 3px 10px rgba(63,169,224,0.07)",
  padding: 14,
};

/* ============ サンプルデータ ============ */
function makeId() { return Math.random().toString(36).slice(2, 9); }

const today = new Date();
function fmt(d) {
  const y = d.getFullYear(), m = String(d.getMonth() + 1).padStart(2, "0"), day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}
function addDays(d, n) { const r = new Date(d); r.setDate(r.getDate() + n); return r; }

const d0 = "2026-08-01";
const d1 = "2026-08-02";
const d2 = "2026-08-03";

const pastStart = fmt(addDays(today, -60));
const pastEnd = fmt(addDays(today, -57));

const initialTrips = [
  {
    id: "t1",
    emoji: "🏯",
    name: "富山旅行",
    destination: "富山県 富山市",
    startDate: d0,
    endDate: d2,
    members: ["みく", "みさと"],
    archived: false,
    days: {
      [d0]: [
        { id: makeId(), time: "12:10", endTime: "", title: "NH1182で富山着", category: "移動", location: "新千歳空港", arrivalLocation: "富山きときと空港", arrivalIsLocalTime: true, memo: "", reservationNumber: "NH1182" },
        { id: makeId(), time: "12:30", endTime: "", title: "ランチ(お寿司)", category: "食事", location: "富山駅付近", arrivalLocation: "", arrivalIsLocalTime: false, memo: "富山駅付近?", reservationNumber: "" },
        { id: makeId(), time: "14:00", endTime: "15:00", title: "スターバックス コーヒー 富山環水公園店", category: "食事", location: "", arrivalLocation: "スターバックス コーヒー 富山環水公園店", arrivalIsLocalTime: true, memo: "", reservationNumber: "" },
        { id: makeId(), time: "15:00", endTime: "17:00", title: "富山市ガラス美術館", category: "観光", location: "", arrivalLocation: "富山市ガラス美術館", arrivalIsLocalTime: true, memo: "", reservationNumber: "" },
        { id: makeId(), time: "17:00", endTime: "19:00", title: "海王丸パーク", category: "観光", location: "", arrivalLocation: "海王丸パーク", arrivalIsLocalTime: true, memo: "", reservationNumber: "" },
        { id: makeId(), time: "19:00", endTime: "", title: "雨晴海岸", category: "観光", location: "", arrivalLocation: "雨晴海岸", arrivalIsLocalTime: true, memo: "", reservationNumber: "" },
        { id: makeId(), time: "19:30", endTime: "", title: "夜ご飯", category: "食事", location: "", arrivalLocation: "", arrivalIsLocalTime: false, memo: "時間未定", reservationNumber: "" },
      ],
      [d1]: [
        { id: makeId(), time: "09:30", endTime: "", title: "富山駅集合", category: "その他", location: "富山駅", arrivalLocation: "", arrivalIsLocalTime: false, memo: "", reservationNumber: "" },
        { id: makeId(), time: "10:30", endTime: "", title: "氷見市芸術文化館(ミニチュア展)", category: "観光", location: "", arrivalLocation: "氷見市芸術文化館", arrivalIsLocalTime: true, memo: "", reservationNumber: "" },
        { id: makeId(), time: "13:20", endTime: "15:30", title: "庄川峡遊覧船", category: "観光", location: "", arrivalLocation: "庄川峡遊覧船 船着場", arrivalIsLocalTime: true, memo: "13:20発(ショートコース)/14:30発(ロングコース)から選択", reservationNumber: "" },
        { id: makeId(), time: "15:30", endTime: "", title: "相倉合掌造り集落", category: "観光", location: "", arrivalLocation: "相倉合掌造り集落", arrivalIsLocalTime: true, memo: "", reservationNumber: "" },
        { id: makeId(), time: "19:00", endTime: "", title: "夜ご飯", category: "食事", location: "", arrivalLocation: "", arrivalIsLocalTime: false, memo: "魚津市か黒部市付近?・時間未定", reservationNumber: "" },
        { id: makeId(), time: "20:00", endTime: "", title: "金太郎温泉", category: "その他", location: "", arrivalLocation: "金太郎温泉", arrivalIsLocalTime: true, memo: "最終入場23時", reservationNumber: "" },
      ],
      [d2]: [
        { id: makeId(), time: "12:45", endTime: "", title: "NH1181で新千歳空港へ", category: "移動", location: "富山きときと空港", arrivalLocation: "新千歳空港", arrivalIsLocalTime: false, memo: "", reservationNumber: "NH1181" },
      ],
    },
    packingList: [
      { id: makeId(), text: "着替え(3日分)", checked: true },
      { id: makeId(), text: "歩きやすい靴", checked: false },
      { id: makeId(), text: "常備薬", checked: false },
      { id: makeId(), text: "モバイルバッテリー", checked: true },
    ],
    shoppingList: [
      { id: makeId(), text: "ますのすし(お土産用)", checked: false },
      { id: makeId(), text: "白えびせんべい", checked: false },
    ],
    todos: {
      pre: [
        { id: makeId(), text: "宿の予約確認", checked: true },
        { id: makeId(), text: "飛行機チケット手配", checked: true },
        { id: makeId(), text: "旅行保険の検討", checked: false },
      ],
      during: [
        { id: makeId(), text: "家の戸締り写真を家族に共有", checked: false },
      ],
      post: [
        { id: makeId(), text: "写真をアルバムにまとめる", checked: false },
      ],
    },
    reservations: [
      { id: makeId(), category: "フライト", name: "", number: "", link: "" },
      { id: makeId(), category: "ホテル", name: "APA Hotel Toyama Ekimae", number: "5314846473", link: "https://www.booking.com/hotel/jp/apa-toyama-ekimae.html" },
    ].filter(r => r.name || r.number || r.link),
  },
];

/* ============ 共通ユーティリティ ============ */
function parseDate(s) { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); }
function dateRangeLabel(start, end) {
  const s = parseDate(start), e = parseDate(end);
  const f = (d) => `${d.getMonth() + 1}/${d.getDate()}`;
  return `${f(s)} 〜 ${f(e)}`;
}
function dayDiff(a, b) {
  const A = new Date(a.getFullYear(), a.getMonth(), a.getDate());
  const B = new Date(b.getFullYear(), b.getMonth(), b.getDate());
  return Math.round((B - A) / 86400000);
}
function isTripActiveToday(trip) {
  const t = new Date();
  return dayDiff(parseDate(trip.startDate), t) <= 0 && dayDiff(t, parseDate(trip.endDate)) >= 0;
}
function mapsUrl(place) {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place)}`;
}

/* ============ 汎用パーツ ============ */
function SectionHeading({ icon, children }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 10 }}>
      {icon}
      <span style={{ fontFamily: "'Zen Maru Gothic', sans-serif", fontWeight: 700, fontSize: 14.5, color: C.navy }}>{children}</span>
    </div>
  );
}

function EmptyRow({ icon, text }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6, padding: "22px 0", opacity: 0.45 }}>
      {icon}
      <span style={{ fontSize: 12.5, color: C.navy }}>{text}</span>
    </div>
  );
}

function Chip({ label, onRemove }) {
  return (
    <span style={{
      display: "inline-flex", alignItems: "center", gap: 5,
      background: C.skySoft, color: C.navy, borderRadius: 999,
      padding: "5px 10px", fontSize: 12.5, fontWeight: 500,
    }}>
      {label}
      {onRemove && <X size={12} style={{ cursor: "pointer" }} onClick={onRemove} />}
    </span>
  );
}

function CheckItem({ item, onToggle, onDelete }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 2px", borderBottom: "1px solid #F0F3F5" }}>
      <button
        onClick={onToggle}
        style={{
          width: 22, height: 22, borderRadius: "50%", flexShrink: 0, cursor: "pointer",
          border: item.checked ? "none" : `1.8px solid ${C.sky}`,
          background: item.checked ? C.green : "#fff",
          display: "flex", alignItems: "center", justifyContent: "center",
        }}
      >
        {item.checked && <CheckSquare size={12} color="#fff" strokeWidth={3} />}
      </button>
      <span style={{
        flex: 1, fontSize: 13.5, color: item.checked ? "#A9B4BC" : C.navy,
        textDecoration: item.checked ? "line-through" : "none",
      }}>{item.text}</span>
      <X size={14} color="#C9CED6" style={{ cursor: "pointer" }} onClick={onDelete} />
    </div>
  );
}

function AddInline({ placeholder, onAdd }) {
  const [v, setV] = useState("");
  const submit = () => { if (v.trim()) { onAdd(v.trim()); setV(""); } };
  return (
    <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
      <input
        style={inputStyle}
        placeholder={placeholder}
        value={v}
        onChange={(e) => setV(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && submit()}
      />
      <button
        onClick={submit}
        style={{
          background: "linear-gradient(135deg, #5FBEEA, #7FCBF2)", border: "none", borderRadius: 12,
          color: "#fff", width: 42, flexShrink: 0, whiteSpace: "nowrap", cursor: "pointer",
          display: "flex", alignItems: "center", justifyContent: "center",
        }}
      ><Plus size={18} /></button>
    </div>
  );
}

/* ============ ホーム画面 ============ */
function HomeScreen({ trip, onOpenTrip, onOpenMenu }) {
  const upcoming = trip;
  const activeToday = upcoming ? isTripActiveToday(upcoming) : false;
  let countdownText = "";
  if (upcoming) {
    const diff = dayDiff(new Date(), parseDate(upcoming.startDate));
    if (activeToday) countdownText = "旅行中!";
    else if (diff === 0) countdownText = "今日から出発!";
    else countdownText = `あと${diff}日`;
  }

  const todayStr = fmt(new Date());
  const scheduleDayKey = activeToday ? todayStr : (upcoming ? upcoming.startDate : null);
  const scheduleItems = (upcoming && upcoming.days[scheduleDayKey]) || [];
  const scheduleLabel = activeToday ? "今日の予定" : "初日の予定";

  const todoPhase = activeToday ? "during" : "pre";
  const todoItems = upcoming ? upcoming.todos[todoPhase].filter(t => !t.checked) : [];
  const todoLabel = activeToday ? "やることリスト(旅行中)" : "やることリスト(旅行前)";

  const shoppingItems = upcoming ? upcoming.shoppingList.filter(s => !s.checked) : [];

  return (
    <div style={{ paddingBottom: 30 }}>
      <TopBar onOpenMenu={onOpenMenu} />
      <div style={{ padding: "0 16px" }}>
        {upcoming ? (
          <div style={{
            position: "relative", overflow: "hidden", borderRadius: 28, padding: "26px 20px",
            background: "linear-gradient(150deg, #8FD3F4 0%, #B4E4F6 55%, #FFD5D7 100%)",
            marginTop: 14, textAlign: "center",
          }}>
            <div style={{
              position: "absolute", top: -30, right: -20, width: 130, height: 130,
              borderRadius: "50%", background: "rgba(255,255,255,0.25)",
            }} />
            <div style={{ fontSize: 42, position: "relative" }}>{upcoming.emoji}</div>
            <div style={{
              fontFamily: "'Zen Maru Gothic', sans-serif", fontWeight: 900, fontSize: 27,
              color: "#fff", textShadow: "0 2px 6px rgba(63,169,224,0.35)", position: "relative", marginTop: 4,
            }}>{countdownText}</div>
            <div style={{ fontWeight: 700, fontSize: 15, color: C.navy, marginTop: 8, position: "relative" }}>{upcoming.name}</div>
            <div style={{ fontSize: 12, color: C.navy, marginTop: 4, display: "flex", justifyContent: "center", alignItems: "center", gap: 3, position: "relative" }}>
              <MapPin size={12} />{upcoming.destination}
            </div>
            <div style={{ fontSize: 11, color: C.navy, opacity: 0.75, marginTop: 2, position: "relative" }}>
              {dateRangeLabel(upcoming.startDate, upcoming.endDate)}
            </div>
          </div>
        ) : (
          <div style={{
            borderRadius: 28, padding: "34px 20px", textAlign: "center", marginTop: 14,
            background: "linear-gradient(150deg, #8FD3F4 0%, #B4E4F6 55%, #FFD5D7 100%)",
          }}>
            <Sparkles size={30} color="#fff" style={{ marginBottom: 8 }} />
            <div style={{ fontFamily: "'Zen Maru Gothic', sans-serif", fontWeight: 900, fontSize: 18, color: "#fff" }}>次の旅行を計画しよう</div>
            <div style={{ fontSize: 12.5, color: C.navy, marginTop: 6 }}>まだ予定中の旅行がありません</div>
            <button style={{ ...btnPrimary, background: "#fff", color: C.skyDeep, marginTop: 14, width: "auto", padding: "10px 22px" }}>旅行を追加する</button>
          </div>
        )}

        {upcoming && (
          <>
            <div style={{ marginTop: 22 }}>
              <SectionHeading icon={<Calendar size={16} color={C.pink} />}>{scheduleLabel}</SectionHeading>
              {scheduleItems.length === 0 ? (
                <EmptyRow icon={<Calendar size={26} color={C.gray} />} text="予定はまだありません" />
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  {scheduleItems.map(item => {
                    const cs = CATEGORY_STYLE[item.category];
                    const place = item.location || item.arrivalLocation;
                    return (
                      <div key={item.id} style={cardStyle}
                        onClick={() => place && window.open(mapsUrl(place), "_blank")}
                      >
                        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                          <span style={{ width: 8, height: 8, borderRadius: "50%", background: cs.dot, flexShrink: 0 }} />
                          <span style={{ fontWeight: 700, color: C.skyDeep, fontSize: 13 }}>{item.time}</span>
                          {item.endTime && <span style={{ fontSize: 11, color: C.gray }}>→ {item.endTime}</span>}
                        </div>
                        <div style={{ fontSize: 13.5, color: C.navy, marginTop: 4, fontWeight: 500 }}>{item.title}</div>
                        {place && (
                          <div style={{ fontSize: 11.5, color: "#8A97A0", marginTop: 2, display: "flex", alignItems: "center", gap: 3 }}>
                            <MapPin size={11} />{place}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div style={{ marginTop: 22 }}>
              <SectionHeading icon={<CheckSquare size={16} color={C.pink} />}>{todoLabel}</SectionHeading>
              {todoItems.length === 0 ? (
                <EmptyRow icon={<CheckSquare size={24} color={C.gray} />} text="未完了のタスクはありません" />
              ) : (
                <div style={cardStyle}>
                  {todoItems.map(t => (
                    <div key={t.id} style={{ fontSize: 13, color: C.navy, padding: "6px 0" }}>・{t.text}</div>
                  ))}
                </div>
              )}
            </div>

            <div style={{ marginTop: 22 }}>
              <SectionHeading icon={<ShoppingCart size={16} color={C.pink} />}>買うものリスト</SectionHeading>
              {shoppingItems.length === 0 ? (
                <EmptyRow icon={<ShoppingCart size={24} color={C.gray} />} text="買い忘れはなさそうです" />
              ) : (
                <div style={cardStyle}>
                  {shoppingItems.map(s => (
                    <div key={s.id} style={{ fontSize: 13, color: C.navy, padding: "6px 0" }}>・{s.text}</div>
                  ))}
                </div>
              )}
            </div>

            <button style={{ ...btnPrimary, background: "#fff", color: C.skyDeep, boxShadow: "0 3px 10px rgba(63,169,224,0.1)", marginTop: 26 }}
              onClick={() => onOpenTrip(upcoming.id)}>このしおりを開く</button>
          </>
        )}
      </div>
    </div>
  );
}

function TopBar({ onOpenMenu, back, title }) {
  return (
    <div style={{
      display: "flex", alignItems: "center", justifyContent: "space-between",
      padding: "16px 16px 4px",
    }}>
      {back ? (
        <ArrowLeft size={20} color={C.navy} style={{ cursor: "pointer" }} onClick={back} />
      ) : (
        <Menu size={22} color={C.navy} style={{ cursor: "pointer" }} onClick={onOpenMenu} />
      )}
      <span style={{ fontFamily: "'Zen Maru Gothic', sans-serif", fontWeight: 700, fontSize: 16, color: C.navy }}>
        {title || "✈ 旅のしおり"}
      </span>
      <span style={{ width: 22 }} />
    </div>
  );
}

/* ============ 旅行一覧ドロワー ============ */
function TripListDrawer({ trips, onClose, onOpenTrip, onAddTrip, onToggleArchive }) {
  const [showArchived, setShowArchived] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState({ emoji: "✈️", name: "", destination: "", startDate: "", endDate: "", members: [] });
  const [memberInput, setMemberInput] = useState("");

  const upcoming = trips.filter(t => !t.archived && dayDiff(new Date(), parseDate(t.endDate)) >= 0)
    .sort((a, b) => parseDate(a.startDate) - parseDate(b.startDate));
  const past = trips.filter(t => !t.archived && dayDiff(new Date(), parseDate(t.endDate)) < 0)
    .sort((a, b) => parseDate(b.startDate) - parseDate(a.startDate));
  const archived = trips.filter(t => t.archived);

  const canCreate = form.name.trim() && form.destination.trim() && form.startDate && form.endDate && form.endDate >= form.startDate;

  const submit = () => {
    if (!canCreate) return;
    onAddTrip({ ...form, id: makeId(), archived: false, days: {}, packingList: [], shoppingList: [], todos: { pre: [], during: [], post: [] }, reservations: [] });
    setForm({ emoji: "✈️", name: "", destination: "", startDate: "", endDate: "", members: [] });
    setFormOpen(false);
  };

  const TripCard = ({ trip }) => (
    <div style={{ ...cardStyle, display: "flex", alignItems: "center", gap: 10, marginBottom: 8, cursor: "pointer" }}>
      <span style={{ fontSize: 26 }}>{trip.emoji}</span>
      <div style={{ flex: 1 }} onClick={() => onOpenTrip(trip.id)}>
        <div style={{ fontWeight: 700, fontSize: 13.5, color: C.navy }}>{trip.name}</div>
        <div style={{ fontSize: 11, color: "#8A97A0", display: "flex", alignItems: "center", gap: 3 }}><MapPin size={10} />{trip.destination}</div>
        <div style={{ fontSize: 10.5, color: "#A9B4BC", marginTop: 1 }}>{dateRangeLabel(trip.startDate, trip.endDate)}</div>
      </div>
      {trip.archived
        ? <ArchiveRestore size={17} color={C.gray} style={{ cursor: "pointer" }} onClick={() => onToggleArchive(trip.id)} />
        : <Archive size={17} color={C.gray} style={{ cursor: "pointer" }} onClick={() => onToggleArchive(trip.id)} />}
      <ChevronRight size={16} color="rgba(51,86,110,0.3)" onClick={() => onOpenTrip(trip.id)} />
    </div>
  );

  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 40 }}>
      <div style={{ position: "absolute", inset: 0, background: "rgba(51,86,110,0.25)" }} onClick={onClose} />
      <div style={{
        position: "absolute", top: 0, left: 0, bottom: 0, width: "84%", maxWidth: 340,
        background: C.cream, boxShadow: "4px 0 20px rgba(0,0,0,0.1)", overflowY: "auto", padding: 18,
      }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
          <span style={{ fontFamily: "'Zen Maru Gothic', sans-serif", fontWeight: 700, fontSize: 17, color: C.navy }}>旅行一覧</span>
          <X size={20} color={C.navy} style={{ cursor: "pointer" }} onClick={onClose} />
        </div>

        <button style={btnPrimary} onClick={() => setFormOpen(true)}>＋ 旅行を追加</button>

        <div style={{ marginTop: 20, fontWeight: 700, fontSize: 13, color: C.navy, marginBottom: 8 }}>予定中</div>
        {upcoming.length === 0 ? <div style={{ fontSize: 12, color: "#A9B4BC" }}>予定中の旅行はありません</div> : upcoming.map(t => <TripCard key={t.id} trip={t} />)}

        <div style={{ marginTop: 18, fontWeight: 700, fontSize: 13, color: C.navy, marginBottom: 8 }}>終わった旅行</div>
        {past.length === 0 ? <div style={{ fontSize: 12, color: "#A9B4BC" }}>終わった旅行はありません</div> : past.map(t => <TripCard key={t.id} trip={t} />)}

        {archived.length > 0 && (
          <div style={{ marginTop: 18 }}>
            <span style={{ fontSize: 12.5, color: C.skyDeep, textDecoration: "underline", cursor: "pointer" }}
              onClick={() => setShowArchived(v => !v)}>
              {showArchived ? "アーカイブ済みを隠す" : `アーカイブ済みを見る(${archived.length})`}
            </span>
            {showArchived && <div style={{ marginTop: 10 }}>{archived.map(t => <TripCard key={t.id} trip={t} />)}</div>}
          </div>
        )}

        {formOpen && (
          <div style={{ position: "fixed", inset: 0, zIndex: 50 }}>
            <div style={{ position: "absolute", inset: 0, background: "rgba(51,86,110,0.3)" }} onClick={() => setFormOpen(false)} />
            <div style={{
              position: "absolute", left: 0, right: 0, bottom: 0, background: "#fff",
              borderRadius: "24px 24px 0 0", padding: 20, maxHeight: "85vh", overflowY: "auto",
            }}>
              <div style={{ fontWeight: 700, fontSize: 15, color: C.navy, marginBottom: 14 }}>旅行を追加</div>

              <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 14 }}>
                {EMOJIS.map(e => (
                  <button key={e} onClick={() => setForm(f => ({ ...f, emoji: e }))}
                    style={{
                      fontSize: 18, width: 40, height: 40, borderRadius: 12, cursor: "pointer",
                      border: form.emoji === e ? `2px solid ${C.skyDeep}` : "1.5px solid #E4E9ED",
                      background: form.emoji === e ? C.skySoft : "#fff",
                    }}>{e}</button>
                ))}
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                <input style={inputStyle} placeholder="旅行名" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
                <input style={inputStyle} placeholder="行き先" value={form.destination} onChange={e => setForm(f => ({ ...f, destination: e.target.value }))} />
                <div style={{ display: "grid", gridTemplateColumns: "minmax(0,1fr) minmax(0,1fr)", gap: 8 }}>
                  <input type="date" style={inputStyle} value={form.startDate} onChange={e => setForm(f => ({ ...f, startDate: e.target.value }))} />
                  <input type="date" style={inputStyle} value={form.endDate} onChange={e => setForm(f => ({ ...f, endDate: e.target.value }))} />
                </div>
                <div style={{ display: "flex", gap: 8 }}>
                  <input style={inputStyle} placeholder="参加メンバー" value={memberInput} onChange={e => setMemberInput(e.target.value)}
                    onKeyDown={e => { if (e.key === "Enter" && memberInput.trim()) { setForm(f => ({ ...f, members: [...f.members, memberInput.trim()] })); setMemberInput(""); } }} />
                  <button style={{ background: "linear-gradient(135deg, #5FBEEA, #7FCBF2)", border: "none", borderRadius: 12, color: "#fff", width: 42, flexShrink: 0, cursor: "pointer" }}
                    onClick={() => { if (memberInput.trim()) { setForm(f => ({ ...f, members: [...f.members, memberInput.trim()] })); setMemberInput(""); } }}>＋</button>
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                  {form.members.map((m, i) => (
                    <Chip key={i} label={m} onRemove={() => setForm(f => ({ ...f, members: f.members.filter((_, idx) => idx !== i) }))} />
                  ))}
                </div>
              </div>

              <button style={{ ...btnPrimary, marginTop: 18, opacity: canCreate ? 1 : 0.4, cursor: canCreate ? "pointer" : "default" }}
                disabled={!canCreate} onClick={submit}>この内容で作成</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/* ============ 旅行詳細ページ ============ */
const TABS = [
  { key: "schedule", label: "日程", icon: Calendar },
  { key: "packing", label: "持ち物", icon: Box },
  { key: "shopping", label: "買うもの", icon: ShoppingCart },
  { key: "todo", label: "やること", icon: CheckSquare },
  { key: "reservations", label: "予約", icon: Ticket },
];

function TripDetail({ trip, onBack, onOpenMenu, onUpdateTrip, onToggleArchive, onDeleteTrip }) {
  const [tab, setTab] = useState("schedule");
  const dayKeys = Object.keys(trip.days).sort();
  const [activeDay, setActiveDay] = useState(dayKeys[0] || null);
  const [todoPhase, setTodoPhase] = useState("pre");
  const [addFormOpen, setAddFormOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [resForm, setResForm] = useState({ category: "フライト", name: "", number: "", link: "" });

  const update = (patch) => onUpdateTrip({ ...trip, ...patch });

  const currentDay = activeDay || dayKeys[0];
  const items = (trip.days[currentDay] || []).slice().sort((a, b) => a.time.localeCompare(b.time));

  const addScheduleItem = (item) => {
    const list = trip.days[currentDay] ? [...trip.days[currentDay], item] : [item];
    update({ days: { ...trip.days, [currentDay]: list } });
    setAddFormOpen(false);
  };
  const deleteScheduleItem = (id) => {
    update({ days: { ...trip.days, [currentDay]: trip.days[currentDay].filter(i => i.id !== id) } });
  };

  const toggleCheck = (listName, id) => {
    update({ [listName]: trip[listName].map(i => i.id === id ? { ...i, checked: !i.checked } : i) });
  };
  const deleteCheck = (listName, id) => {
    update({ [listName]: trip[listName].filter(i => i.id !== id) });
  };
  const addCheck = (listName, text) => {
    update({ [listName]: [...trip[listName], { id: makeId(), text, checked: false }] });
  };

  const toggleTodo = (phase, id) => {
    update({ todos: { ...trip.todos, [phase]: trip.todos[phase].map(i => i.id === id ? { ...i, checked: !i.checked } : i) } });
  };
  const deleteTodo = (phase, id) => {
    update({ todos: { ...trip.todos, [phase]: trip.todos[phase].filter(i => i.id !== id) } });
  };
  const addTodo = (phase, text) => {
    update({ todos: { ...trip.todos, [phase]: [...trip.todos[phase], { id: makeId(), text, checked: false }] } });
  };

  const addReservation = () => {
    if (!resForm.name && !resForm.number && !resForm.link) return;
    update({ reservations: [...trip.reservations, { ...resForm, id: makeId() }] });
    setResForm({ category: "フライト", name: "", number: "", link: "" });
  };

  return (
    <div style={{ paddingBottom: 40 }}>
      <div style={{ display: "flex", alignItems: "center", padding: "16px 16px 4px", gap: 10 }}>
        <ArrowLeft size={20} color={C.navy} style={{ cursor: "pointer" }} onClick={onBack} />
        <div style={{ flex: 1 }}>
          <div style={{ fontFamily: "'Zen Maru Gothic', sans-serif", fontWeight: 700, fontSize: 15.5, color: C.navy }}>{trip.emoji} {trip.name}</div>
          <div style={{ fontSize: 11, color: "#8A97A0" }}>{trip.destination} ・ {dateRangeLabel(trip.startDate, trip.endDate)}</div>
        </div>
        {trip.archived
          ? <ArchiveRestore size={19} color={C.gray} style={{ cursor: "pointer" }} onClick={() => onToggleArchive(trip.id)} />
          : <Archive size={19} color={C.gray} style={{ cursor: "pointer" }} onClick={() => onToggleArchive(trip.id)} />}
        <Menu size={20} color={C.navy} style={{ cursor: "pointer" }} onClick={onOpenMenu} />
      </div>

      {trip.members.length > 0 && (
        <div style={{ display: "flex", alignItems: "center", gap: 6, padding: "6px 16px 0", flexWrap: "wrap" }}>
          <Users size={13} color={C.navy} />
          {trip.members.map((m, i) => <Chip key={i} label={m} />)}
        </div>
      )}

      <div style={{ display: "flex", gap: 8, overflowX: "auto", padding: "16px", scrollbarWidth: "none" }}>
        {TABS.map(t => {
          const Icon = t.icon;
          const selected = tab === t.key;
          return (
            <div key={t.key} onClick={() => setTab(t.key)} style={{
              flexShrink: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 3,
              padding: "10px 14px", borderRadius: 16, cursor: "pointer",
              background: selected ? "linear-gradient(135deg, #FFC2C4, #FFD5D7)" : "#fff",
              boxShadow: selected ? "0 3px 10px rgba(255,182,185,0.35)" : "0 3px 10px rgba(63,169,224,0.07)",
              opacity: selected ? 1 : 0.55,
            }}>
              <Icon size={17} color={selected ? "#A85A5C" : C.navy} />
              <span style={{ fontSize: 10.5, fontWeight: 600, color: selected ? "#A85A5C" : C.navy }}>{t.label}</span>
            </div>
          );
        })}
      </div>

      <div style={{ padding: "0 16px" }}>
        {tab === "schedule" && (
          <>
            <div style={{ display: "flex", gap: 8, overflowX: "auto", paddingBottom: 10 }}>
              {dayKeys.length === 0 && <span style={{ fontSize: 12, color: "#A9B4BC" }}>日程がまだありません</span>}
              {dayKeys.map((dk, idx) => {
                const selected = currentDay === dk;
                return (
                  <div key={dk} onClick={() => setActiveDay(dk)} style={{
                    flexShrink: 0, padding: "8px 16px", borderRadius: 14, cursor: "pointer", fontSize: 12.5, fontWeight: 700,
                    background: selected ? "linear-gradient(135deg, #3FA9E0, #5FBEEA)" : "#fff",
                    color: selected ? "#fff" : C.navy,
                    boxShadow: "0 3px 10px rgba(63,169,224,0.07)",
                  }}>Day{idx + 1}</div>
                );
              })}
            </div>

            {items.length === 0 ? (
              <EmptyRow icon={<Calendar size={26} color={C.gray} />} text="この日の予定はまだありません" />
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {items.map(item => {
                  const cs = CATEGORY_STYLE[item.category];
                  return (
                    <div key={item.id} style={{ ...cardStyle, display: "flex", gap: 10, position: "relative" }}>
                      <div style={{ minWidth: 44, textAlign: "left" }}>
                        <div style={{ fontWeight: 700, fontSize: 13, color: C.navy }}>{item.time}</div>
                        {item.endTime && <div style={{ fontSize: 10, color: "#A9B4BC", marginTop: 2 }}>↓ {item.endTime}{item.arrivalIsLocalTime ? "(現地)" : ""}</div>}
                      </div>
                      <div style={{ flex: 1 }}>
                        <span style={{ fontSize: 10.5, fontWeight: 700, padding: "2px 8px", borderRadius: 999, background: cs.bg, color: cs.text }}>{item.category}</span>
                        <div style={{ fontSize: 13.5, fontWeight: 600, color: C.navy, marginTop: 5 }}>{item.title}</div>
                        {(item.location || item.arrivalLocation) && (
                          <div style={{ fontSize: 11.5, color: "#8A97A0", marginTop: 3, display: "flex", alignItems: "center", gap: 4, flexWrap: "wrap" }}>
                            {item.location && <a href={mapsUrl(item.location)} target="_blank" rel="noreferrer" style={{ color: "#8A97A0", display: "flex", alignItems: "center", gap: 2 }}>{item.location}<ExternalLink size={10} /></a>}
                            {item.location && item.arrivalLocation && <span>→</span>}
                            {item.arrivalLocation && <a href={mapsUrl(item.arrivalLocation)} target="_blank" rel="noreferrer" style={{ color: "#8A97A0", display: "flex", alignItems: "center", gap: 2 }}>{item.arrivalLocation}<ExternalLink size={10} /></a>}
                          </div>
                        )}
                        {item.reservationNumber && (
                          <div style={{ fontSize: 11, color: "#8A97A0", marginTop: 3, display: "flex", alignItems: "center", gap: 4 }}><Ticket size={11} />{item.reservationNumber}</div>
                        )}
                        {item.memo && <div style={{ fontSize: 11.5, color: "#A9B4BC", marginTop: 3 }}>{item.memo}</div>}
                      </div>
                      <X size={14} color="#D8DEE3" style={{ cursor: "pointer", flexShrink: 0 }} onClick={() => deleteScheduleItem(item.id)} />
                    </div>
                  );
                })}
              </div>
            )}

            {currentDay && (
              <button style={{ ...btnPrimary, marginTop: 12 }} onClick={() => setAddFormOpen(true)}>＋ 予定を追加</button>
            )}

            {addFormOpen && <ScheduleForm onCancel={() => setAddFormOpen(false)} onSubmit={addScheduleItem} />}
          </>
        )}

        {tab === "packing" && (
          <div style={cardStyle}>
            {trip.packingList.length === 0 && <EmptyRow icon={<Box size={24} color={C.gray} />} text="持ち物はまだありません" />}
            {trip.packingList.map(i => <CheckItem key={i.id} item={i} onToggle={() => toggleCheck("packingList", i.id)} onDelete={() => deleteCheck("packingList", i.id)} />)}
            <AddInline placeholder="持ち物を追加" onAdd={(t) => addCheck("packingList", t)} />
          </div>
        )}

        {tab === "shopping" && (
          <div style={cardStyle}>
            {trip.shoppingList.length === 0 && <EmptyRow icon={<ShoppingCart size={24} color={C.gray} />} text="買うものはまだありません" />}
            {trip.shoppingList.map(i => <CheckItem key={i.id} item={i} onToggle={() => toggleCheck("shoppingList", i.id)} onDelete={() => deleteCheck("shoppingList", i.id)} />)}
            <AddInline placeholder="買うものを追加" onAdd={(t) => addCheck("shoppingList", t)} />
          </div>
        )}

        {tab === "todo" && (
          <>
            <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
              {[["pre", "旅行前"], ["during", "旅行中"], ["post", "旅行後"]].map(([k, label]) => {
                const selected = todoPhase === k;
                return (
                  <div key={k} onClick={() => setTodoPhase(k)} style={{
                    flex: 1, textAlign: "center", padding: "9px 0", borderRadius: 14, cursor: "pointer", fontSize: 12.5, fontWeight: 700,
                    background: selected ? "linear-gradient(135deg, #FFC2C4, #FFD5D7)" : "#fff",
                    color: selected ? "#A85A5C" : C.navy,
                    boxShadow: "0 3px 10px rgba(63,169,224,0.07)",
                  }}>{label}</div>
                );
              })}
            </div>
            <div style={cardStyle}>
              {trip.todos[todoPhase].length === 0 && <EmptyRow icon={<CheckSquare size={24} color={C.gray} />} text="タスクはまだありません" />}
              {trip.todos[todoPhase].map(i => <CheckItem key={i.id} item={i} onToggle={() => toggleTodo(todoPhase, i.id)} onDelete={() => deleteTodo(todoPhase, i.id)} />)}
              <AddInline placeholder="やることを追加" onAdd={(t) => addTodo(todoPhase, t)} />
            </div>
          </>
        )}

        {tab === "reservations" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {trip.reservations.length === 0 && <EmptyRow icon={<Ticket size={24} color={C.gray} />} text="予約情報はまだありません" />}
            {trip.reservations.map(r => (
              <div key={r.id} style={cardStyle}>
                <span style={{ fontSize: 10.5, fontWeight: 700, padding: "2px 8px", borderRadius: 999, background: C.skySoft, color: C.skyDeep }}>{r.category}</span>
                <div style={{ fontSize: 13.5, fontWeight: 600, color: C.navy, marginTop: 6 }}>{r.name}</div>
                {r.number && <div style={{ fontSize: 11.5, color: "#8A97A0", marginTop: 2 }}>予約番号: {r.number}</div>}
                {r.link && <a href={r.link} target="_blank" rel="noreferrer" style={{ fontSize: 11.5, color: C.skyDeep, display: "flex", alignItems: "center", gap: 3, marginTop: 3 }}>詳細を見る<ExternalLink size={11} /></a>}
              </div>
            ))}

            <div style={{ ...cardStyle, marginTop: 6 }}>
              <div style={{ fontWeight: 700, fontSize: 13, color: C.navy, marginBottom: 10 }}>予約を追加</div>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                <select style={inputStyle} value={resForm.category} onChange={e => setResForm(f => ({ ...f, category: e.target.value }))}>
                  {["フライト", "ホテル", "レンタカー", "その他"].map(c => <option key={c}>{c}</option>)}
                </select>
                <input style={inputStyle} placeholder="名称" value={resForm.name} onChange={e => setResForm(f => ({ ...f, name: e.target.value }))} />
                <input style={inputStyle} placeholder="予約番号" value={resForm.number} onChange={e => setResForm(f => ({ ...f, number: e.target.value }))} />
                <input style={inputStyle} placeholder="リンク(任意)" value={resForm.link} onChange={e => setResForm(f => ({ ...f, link: e.target.value }))} />
              </div>
              <button style={{ ...btnPrimary, marginTop: 12 }} onClick={addReservation}>追加する</button>
            </div>
          </div>
        )}
      </div>

      <div style={{ textAlign: "center", marginTop: 30 }}>
        {!confirmDelete ? (
          <span style={{ color: "#C25B3E", fontSize: 12.5, textDecoration: "underline", cursor: "pointer" }} onClick={() => setConfirmDelete(true)}>
            この旅行を削除する
          </span>
        ) : (
          <div>
            <div style={{ fontSize: 12.5, color: "#C25B3E", marginBottom: 8 }}>本当に削除しますか?元に戻せません</div>
            <span style={{ color: "#C25B3E", fontSize: 12.5, fontWeight: 700, marginRight: 16, cursor: "pointer" }} onClick={() => onDeleteTrip(trip.id)}>削除する</span>
            <span style={{ color: "#8A97A0", fontSize: 12.5, cursor: "pointer" }} onClick={() => setConfirmDelete(false)}>やめる</span>
          </div>
        )}
      </div>
    </div>
  );
}

function ScheduleForm({ onCancel, onSubmit }) {
  const [f, setF] = useState({ time: "", endTime: "", title: "", category: "移動", location: "", arrivalLocation: "", arrivalIsLocalTime: false, memo: "", reservationNumber: "" });
  const set = (k) => (e) => setF(s => ({ ...s, [k]: e.target.value }));
  const canSubmit = f.time && f.title.trim();
  return (
    <div style={{ ...cardStyle, marginTop: 12, display: "flex", flexDirection: "column", gap: 8 }}>
      <div style={{ display: "grid", gridTemplateColumns: "minmax(0,1fr) minmax(0,1fr)", gap: 8 }}>
        <input type="time" style={inputStyle} value={f.time} onChange={set("time")} />
        <input type="time" style={inputStyle} value={f.endTime} onChange={set("endTime")} placeholder="到着時刻" />
      </div>
      <input style={inputStyle} placeholder="予定名" value={f.title} onChange={set("title")} />
      <select style={inputStyle} value={f.category} onChange={set("category")}>
        {["移動", "食事", "宿泊", "観光", "その他"].map(c => <option key={c}>{c}</option>)}
      </select>
      <input style={inputStyle} placeholder="出発場所(任意)" value={f.location} onChange={set("location")} />
      <input style={inputStyle} placeholder="到着場所(任意)" value={f.arrivalLocation} onChange={set("arrivalLocation")} />
      <input style={inputStyle} placeholder="予約番号(任意)" value={f.reservationNumber} onChange={set("reservationNumber")} />
      <textarea style={{ ...inputStyle, resize: "vertical", minHeight: 50 }} placeholder="メモ(任意)" value={f.memo} onChange={set("memo")} />
      <div style={{ display: "flex", gap: 8, marginTop: 4 }}>
        <button style={{ ...btnPrimary, opacity: canSubmit ? 1 : 0.4 }} disabled={!canSubmit} onClick={() => canSubmit && onSubmit({ ...f, id: makeId() })}>追加する</button>
        <button style={{ ...btnPrimary, background: "#fff", color: "#8A97A0", boxShadow: "none", border: "1.5px solid #E4E9ED" }} onClick={onCancel}>やめる</button>
      </div>
    </div>
  );
}

/* ============ ルート ============ */
export default function TripPlannerApp() {
  const [trips, setTrips] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [saveError, setSaveError] = useState(false);
  const [view, setView] = useState("home");
  const [selectedId, setSelectedId] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const tripsRef = useRef(trips);
  useEffect(() => { tripsRef.current = trips; }, [trips]);

  useEffect(() => {
    const ref = doc(db, "appData", "trips");
    const unsub = onSnapshot(
      ref,
      (snap) => {
        if (snap.exists()) {
          setTrips(snap.data().value || []);
        } else {
          setDoc(ref, { value: initialTrips }).catch(() => setSaveError(true));
          setTrips(initialTrips);
        }
        setLoaded(true);
      },
      (err) => { console.error("Firestoreエラー:", err); setSaveError(true); setLoaded(true); }
    );
    return () => unsub();
  }, []);

  const persist = async (newTrips) => {
    setTrips(newTrips);
    try {
      await setDoc(doc(db, "appData", "trips"), { value: newTrips });
      setSaveError(false);
    } catch (e) {
      setSaveError(true);
    }
  };

  const activeTrip = useMemo(() => {
    const upcoming = trips.filter(t => !t.archived && dayDiff(new Date(), parseDate(t.endDate)) >= 0)
      .sort((a, b) => parseDate(a.startDate) - parseDate(b.startDate));
    return upcoming[0] || null;
  }, [trips]);

  const selectedTrip = trips.find(t => t.id === selectedId);

  const updateTrip = (updated) => persist(tripsRef.current.map(t => t.id === updated.id ? updated : t));
  const addTrip = (t) => persist([...tripsRef.current, t]);
  const toggleArchive = (id) => persist(tripsRef.current.map(t => t.id === id ? { ...t, archived: !t.archived } : t));
  const deleteTrip = (id) => { persist(tripsRef.current.filter(t => t.id !== id)); setView("home"); };

  if (!loaded) {
    return (
      <div style={{
        fontFamily: "'Zen Kaku Gothic New', sans-serif", minHeight: "100vh",
        display: "flex", alignItems: "center", justifyContent: "center",
        background: "linear-gradient(180deg, #EDF8FC 0%, #F5FBFD 30%, #FDF6F1 100%)",
        color: "#33566E", fontSize: 13,
      }}>読み込み中...</div>
    );
  }

  return (
    <div style={{
      fontFamily: "'Zen Kaku Gothic New', sans-serif",
      background: "linear-gradient(180deg, #EDF8FC 0%, #F5FBFD 30%, #FDF6F1 100%)",
      backgroundAttachment: "fixed",
      minHeight: "100vh",
      maxWidth: 420,
      margin: "0 auto",
      position: "relative",
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Zen+Maru+Gothic:wght@500;700;900&family=Zen+Kaku+Gothic+New:wght@400;500;700&display=swap');
        * { -webkit-tap-highlight-color: transparent; }
        input::placeholder, textarea::placeholder { color: #BFC9D2; }
      `}</style>

      {saveError && (
        <div style={{
          position: "sticky", top: 0, zIndex: 60, background: "#FFE3DC", color: "#C25B3E",
          fontSize: 11.5, textAlign: "center", padding: "6px 10px",
        }}>保存できませんでした。通信環境をご確認ください</div>
      )}

      {view === "home" && (
        <HomeScreen trip={activeTrip} onOpenTrip={(id) => { setSelectedId(id); setView("detail"); }} onOpenMenu={() => setMenuOpen(true)} />
      )}

      {view === "detail" && selectedTrip && (
        <TripDetail
          trip={selectedTrip}
          onBack={() => setView("home")}
          onOpenMenu={() => setMenuOpen(true)}
          onUpdateTrip={updateTrip}
          onToggleArchive={toggleArchive}
          onDeleteTrip={deleteTrip}
        />
      )}

      {menuOpen && (
        <TripListDrawer
          trips={trips}
          onClose={() => setMenuOpen(false)}
          onOpenTrip={(id) => { setSelectedId(id); setView("detail"); setMenuOpen(false); }}
          onAddTrip={addTrip}
          onToggleArchive={toggleArchive}
        />
      )}
    </div>
  );
}
