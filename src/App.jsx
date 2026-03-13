import { useState, useEffect, useReducer, useRef } from "react";

const C = {
  bg: "#0d0b14", bgCard: "#13101d", accent: "#fa1e4e",
  accentGlow: "rgba(250,30,78,0.35)", accentSoft: "rgba(250,30,78,0.12)",
  accentBorder: "rgba(250,30,78,0.3)", textMuted: "rgba(255,255,255,0.5)",
  textDim: "rgba(255,255,255,0.25)", border: "rgba(255,255,255,0.07)"
};

const iSt = { width: "100%", padding: "12px 14px", background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 8, color: "#fff", fontSize: 13, marginBottom: 12, outline: "none", boxSizing: "border-box" };
const bAcc = { padding: "10px 24px", background: C.accentSoft, border: "1px solid " + C.accentBorder, color: C.accent, borderRadius: 8, cursor: "pointer", fontSize: 13, fontWeight: 700 };
const bGh = { padding: "10px 22px", background: "transparent", border: "1px solid " + C.border, color: C.textMuted, borderRadius: 8, cursor: "pointer", fontSize: 13, fontWeight: 600 };
const bDn = { background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)", color: "#ef4444", padding: "5px 14px", borderRadius: 6, cursor: "pointer", fontSize: 11, fontWeight: 600 };
const lkB = { background: "none", border: "none", color: C.textDim, marginTop: 8, cursor: "pointer", fontSize: 12, display: "block", width: "100%", textAlign: "center" };
const auB = { background: "rgba(255,255,255,0.02)", border: "1px solid " + C.accentBorder, borderRadius: 16, padding: 28, backdropFilter: "blur(10px)", boxShadow: "0 0 40px " + C.accentSoft, maxWidth: 440, width: "100%", textAlign: "left" };

const f2d = (f) => new Promise((r) => { const fr = new FileReader(); fr.onload = (e) => r(e.target.result); fr.readAsDataURL(f); });
const f2o = (f) => URL.createObjectURL(f);

function Logo({ url, size }) {
  const s = size || 80;
  if (url) return <img src={url} alt="" style={{ width: s, height: s, objectFit: "contain", display: "block", margin: "0 auto" }} />;
  return (
    <div style={{ width: s, height: s, borderRadius: "50%", border: "2px solid " + C.accentBorder, display: "flex", alignItems: "center", justifyContent: "center", background: C.accentSoft, margin: "0 auto" }}>
      <span style={{ fontSize: s * 0.35, fontWeight: 900, color: C.accent }}>GX</span>
    </div>
  );
}

function StatusBadge({ status }) {
  const m = {
    pending_review: { l: "⏳ Pending", c: "#f59e0b", b: "rgba(245,158,11,0.1)" },
    active: { l: "● Active", c: "#22c55e", b: "rgba(34,197,94,0.1)" },
    inactive: { l: "● Inactive", c: "#ef4444", b: "rgba(239,68,68,0.1)" }
  };
  const s = m[status] || m.pending_review;
  return <span style={{ fontSize: 10, fontWeight: 700, color: s.c, background: s.b, padding: "3px 10px", borderRadius: 4, textTransform: "uppercase", letterSpacing: 1 }}>{s.l}</span>;
}

function useToast() {
  const [msg, setMsg] = useState(null);
  const show = (t) => { setMsg(t); setTimeout(() => setMsg(null), 2000); };
  const Toast = () => {
    if (!msg) return null;
    return (
      <div style={{ position: "fixed", bottom: 32, right: 32, zIndex: 999, background: "rgba(34,197,94,0.15)", border: "1px solid rgba(34,197,94,0.4)", borderRadius: 10, padding: "12px 24px", color: "#22c55e", fontSize: 13, fontWeight: 700, backdropFilter: "blur(12px)", display: "flex", alignItems: "center", gap: 8, animation: "toastIn .3s ease" }}>
        <span>✓</span> {msg}
        <style>{`@keyframes toastIn{from{opacity:0;transform:translateY(20px)}to{opacity:1;transform:translateY(0)}}`}</style>
      </div>
    );
  };
  return { show, Toast };
}

function ImageUploadBtn({ onUpload, label }) {
  const ref = useRef();
  return (
    <span>
      <input type="file" ref={ref} accept="image/*,video/*" onChange={async (e) => { const f = e.target.files?.[0]; if (f) { onUpload(await f2d(f)); ref.current.value = ""; } }} style={{ display: "none" }} />
      <button onClick={() => ref.current?.click()} style={{ ...bAcc, fontSize: 12, padding: "6px 14px" }}>{label || "Upload"}</button>
    </span>
  );
}

function RichText({ text, style }) {
  const parts = text.split(/(https?:\/\/[^\s]+)/g);
  return (
    <p style={style}>
      {parts.map((p, i) => {
        if (/^https?:\/\//.test(p)) return <a key={i} href={p} target="_blank" rel="noopener noreferrer" style={{ color: "#60a5fa", textDecoration: "underline", wordBreak: "break-all" }}>{p}</a>;
        return <span key={i}>{p}</span>;
      })}
    </p>
  );
}

function MiniCountdown({ targetDate, onComplete }) {
  const [now, setNow] = useState(Date.now());
  const [done, setDone] = useState(false);
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, []);
  const diff = Math.max(0, targetDate - now);
  useEffect(() => { if (diff === 0 && !done) { setDone(true); if (onComplete) setTimeout(onComplete, 300); } }, [diff, done]);
  if (diff === 0) return <span style={{ color: "#22c55e", fontWeight: 700, fontSize: 13 }}>Available now!</span>;
  const d = Math.floor(diff / 864e5), h = Math.floor((diff % 864e5) / 36e5), m = Math.floor((diff % 36e5) / 6e4), s = Math.floor((diff % 6e4) / 1e3);
  const pad = (n) => String(n).padStart(2, "0");
  const urg = diff < 10000;
  return (
    <div style={{ display: "flex", gap: 8 }}>
      {[{ v: pad(d), l: "D" }, { v: pad(h), l: "H" }, { v: pad(m), l: "M" }, { v: pad(s), l: "S" }].map((u, i) => (
        <div key={i} style={{ textAlign: "center", animation: urg ? "urgP .5s ease-in-out infinite alternate" : "none" }}>
          <div style={{ fontSize: 22, fontWeight: 800, fontFamily: "'Courier New',monospace", color: urg ? C.accent : "#fff", textShadow: "0 0 15px " + C.accentGlow, lineHeight: 1 }}>{u.v}</div>
          <div style={{ fontSize: 8, letterSpacing: 2, color: C.textDim, marginTop: 2 }}>{u.l}</div>
        </div>
      ))}
      <style>{`@keyframes urgP{from{transform:scale(1)}to{transform:scale(1.08)}}`}</style>
    </div>
  );
}

function QuestRevealAnimation({ onFinish }) {
  const [ph, setPh] = useState(0);
  useEffect(() => {
    const t = [setTimeout(() => setPh(1), 100), setTimeout(() => setPh(2), 1200), setTimeout(() => setPh(3), 2400), setTimeout(onFinish, 4000)];
    return () => t.forEach(clearTimeout);
  }, []);
  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 500, display: "flex", alignItems: "center", justifyContent: "center", pointerEvents: "none" }}>
      <div style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.7)", opacity: ph >= 1 ? 1 : 0, transition: "opacity .5s", backdropFilter: "blur(4px)" }} />
      <div style={{ position: "absolute", left: 0, right: 0, height: 2, top: ph >= 1 ? "50%" : "-5%", background: "linear-gradient(90deg,transparent," + C.accent + ",#fff," + C.accent + ",transparent)", boxShadow: "0 0 30px " + C.accent, transition: "top .8s cubic-bezier(.22,1,.36,1)", opacity: ph >= 3 ? 0 : 1 }} />
      {ph >= 2 && [...Array(20)].map((_, i) => {
        const a = (i / 20) * 360, dist = 80 + Math.random() * 300, sz = 2 + Math.random() * 3;
        return <div key={i} style={{ position: "absolute", top: "50%", left: "50%", width: sz, height: sz, borderRadius: "50%", background: i % 2 === 0 ? C.accent : "#a78bfa", transform: ph >= 3 ? "translate(" + Math.cos(a * Math.PI / 180) * dist + "px," + Math.sin(a * Math.PI / 180) * dist + "px)" : "translate(0,0)", opacity: ph >= 3 ? 0 : 0.8, transition: "all " + (0.8 + Math.random() * 0.8) + "s cubic-bezier(.25,.46,.45,.94) " + Math.random() * 0.3 + "s", boxShadow: "0 0 " + sz * 4 + "px " + (i % 2 === 0 ? C.accent : "#a78bfa") }} />;
      })}
      <div style={{ position: "relative", zIndex: 2, textAlign: "center", opacity: ph >= 2 ? 1 : 0, transform: ph >= 2 ? "scale(1)" : "scale(.5)", transition: "all .6s cubic-bezier(.34,1.56,.64,1)" }}>
        <div style={{ fontSize: 14, fontWeight: 800, letterSpacing: 8, textTransform: "uppercase", color: C.accent, textShadow: "0 0 30px " + C.accentGlow, marginBottom: 8 }}>⚡ NEW QUEST UNLOCKED ⚡</div>
        <div style={{ fontSize: 32, fontWeight: 900, color: "#fff", textShadow: "0 0 40px rgba(255,255,255,.3)" }}>MISSION AVAILABLE</div>
      </div>
    </div>
  );
}

function WidgetSection({ userLink, hasWidget, widgetDemoVideo }) {
  const [show, setShow] = useState(false);
  return (
    <div style={{ background: "rgba(255,255,255,0.02)", border: "1px solid " + C.border, borderRadius: 14, padding: 22, marginBottom: 24, position: "relative", overflow: "hidden" }}>
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 2, background: "linear-gradient(90deg,transparent,rgba(139,92,246,.5),transparent)", opacity: 0.5 }} />
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
        <h3 style={{ fontSize: 14, fontWeight: 700, color: "#a78bfa" }}>Your Personal Widget</h3>
        <button onClick={() => setShow(!show)} style={{ width: 22, height: 22, borderRadius: "50%", background: show ? "rgba(139,92,246,.3)" : "rgba(139,92,246,.12)", border: "1px solid rgba(139,92,246,.4)", color: "#a78bfa", fontSize: 12, fontWeight: 800, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", padding: 0 }}>?</button>
      </div>
      {show && (
        <div style={{ background: "rgba(139,92,246,.08)", border: "1px solid rgba(139,92,246,.2)", borderRadius: 10, padding: 16, marginBottom: 16 }}>
          <p style={{ fontSize: 13, color: "#c4b5fd", lineHeight: 1.7, marginBottom: 10 }}><strong style={{ color: "#a78bfa" }}>The widget lets you track your results live!</strong> It updates every time a new user is detected.</p>
          <p style={{ fontSize: 12, color: "#f59e0b", lineHeight: 1.6, background: "rgba(245,158,11,.08)", borderRadius: 6, padding: "8px 12px", border: "1px solid rgba(245,158,11,.15)", marginBottom: 0 }}>⚠️ <strong>Important:</strong> The widget tracks new <em>users</em>, not just downloads.</p>
          {widgetDemoVideo && (
            <div style={{ borderRadius: 8, overflow: "hidden", marginTop: 12 }}>
              <video key={widgetDemoVideo} src={widgetDemoVideo} autoPlay loop muted playsInline style={{ width: "100%", borderRadius: 8, maxHeight: 250, objectFit: "cover", display: "block" }} />
            </div>
          )}
        </div>
      )}
      {hasWidget ? (
        <div>
          <div style={{ background: "rgba(0,0,0,.4)", padding: 14, borderRadius: 8, fontFamily: "monospace", fontSize: 12, color: "#fff", wordBreak: "break-all", border: "1px solid " + C.border, whiteSpace: "pre-wrap", maxHeight: 120, overflow: "auto" }}>{userLink.widgetCode}</div>
          <p style={{ fontSize: 11, color: C.textDim, marginTop: 8 }}>Copy and paste this widget as a browser source on your Streamlabs/OBS.</p>
        </div>
      ) : (
        <div style={{ background: "rgba(245,158,11,.08)", border: "1px solid rgba(245,158,11,.2)", borderRadius: 8, padding: 16, textAlign: "center" }}>
          <div style={{ fontSize: 13, color: "#f59e0b", fontWeight: 600, marginBottom: 4 }}>⏳ Pending creation</div>
          <div style={{ fontSize: 12, color: C.textDim }}>Your personal widget is being created by the team.</div>
        </div>
      )}
    </div>
  );
}

function getCurMonth() {
  const d = new Date();
  return ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"][d.getMonth()] + " " + d.getFullYear();
}

const INIT = {
  targetDate: new Date("2027-02-14T00:00:00").getTime(), isOpen: false, logoUrl: "", logoSize: 110, logoOffsetX: 0, logoOffsetY: 0,
  widgetDemoVideo: "", comingSoonEnabled: true, comingSoonDate: Date.now() + 3 * 864e5, comingSoonTitle: "New quest dropping soon...",
  comingSoonQuest: { title: "", description: "", reward: "", type: "social", mediaUrl: "", mediaType: "none" },
  campaignMonths: [getCurMonth()],
  currentUser: null, users: [], isAdmin: false, adminPassword: "admin2026",
  quests: [
    { id: 1, title: "Share Opera GX on Twitter/X", description: "Post about Opera GX on your Twitter/X with your tracking link.", reward: "5€ per 100 sign-ups", type: "social", mediaUrl: "", mediaType: "none", active: true },
    { id: 2, title: "YouTube Integration Video", description: "Create a 60s+ YouTube video showcasing Opera GX features.", reward: "20€ per 500 sign-ups", type: "video", mediaUrl: "", mediaType: "none", active: true },
    { id: 3, title: "Instagram Story Campaign", description: "Post 3 Instagram stories featuring Opera GX.", reward: "3€ per 50 sign-ups", type: "social", mediaUrl: "", mediaType: "none", active: true }
  ],
  submissions: [], assets: [
    { id: 1, name: "Opera GX Logo Pack", type: "zip", url: "#", description: "Official logos" },
    { id: 2, name: "Banner Templates", type: "zip", url: "#", description: "Social banners" }
  ],
  userLinks: {}, activeTab: "quests", showAdminPanel: false, notification: null
};

function reducer(st, a) {
  switch (a.type) {
    case "SET_TAB": return { ...st, activeTab: a.payload };
    case "TOGGLE_OPEN": return { ...st, isOpen: !st.isOpen };
    case "SET_TARGET_DATE": return { ...st, targetDate: a.payload };
    case "SET_LOGO": return { ...st, logoUrl: a.payload };
    case "SET_LOGO_STYLE": return { ...st, ...a.payload };
    case "SET_WIDGET_VIDEO": return { ...st, widgetDemoVideo: a.payload };
    case "SET_COMING_SOON": return { ...st, ...a.payload };
    case "SET_COMING_SOON_QUEST": return { ...st, comingSoonQuest: { ...st.comingSoonQuest, ...a.payload } };
    case "REVEAL_COMING_SOON_QUEST": {
      const q = st.comingSoonQuest; if (!q.title) return st;
      return { ...st, quests: [{ ...q, id: Date.now(), active: true }, ...st.quests] };
    }
    case "ADD_CAMPAIGN_MONTH": return st.campaignMonths.includes(a.payload) ? st : { ...st, campaignMonths: [...st.campaignMonths, a.payload] };
    case "REMOVE_CAMPAIGN_MONTH": return { ...st, campaignMonths: st.campaignMonths.filter(m => m !== a.payload) };
    case "REGISTER": {
      const em = a.payload.email.trim().toLowerCase();
      if (st.users.find(u => u.email.trim().toLowerCase() === em)) return { ...st, notification: "Email already registered" };
      const u = { ...a.payload, id: Date.now(), acceptedQuests: [], trackingId: "OGX-" + Math.random().toString(36).substr(2, 8).toUpperCase(), status: "pending_review", registeredAt: new Date().toISOString(), campaignMonth: "" };
      return { ...st, users: [...st.users, u], notification: "account_created" };
    }
    case "LOGIN": {
      const em = a.payload.email.trim().toLowerCase();
      const u = st.users.find(u => u.email.trim().toLowerCase() === em && u.password === a.payload.password);
      if (!u) { const ex = st.users.find(u => u.email.trim().toLowerCase() === em); return { ...st, notification: ex ? "Wrong password" : "No account found" }; }
      if (u.status === "pending_review") return { ...st, notification: "pending_review" };
      return { ...st, currentUser: u, notification: null };
    }
    case "RESET_PASSWORD": {
      const em = a.payload.email.trim().toLowerCase();
      const u = st.users.find(u => u.email.trim().toLowerCase() === em);
      if (!u) return { ...st, notification: "No account found" };
      return { ...st, users: st.users.map(x => x.id === u.id ? { ...x, password: a.payload.newPassword } : x), notification: "password_reset_success" };
    }
    case "LOGOUT": return { ...st, currentUser: null, isAdmin: false, showAdminPanel: false };
    case "ADMIN_LOGIN": return a.payload === st.adminPassword ? { ...st, isAdmin: true, showAdminPanel: true, notification: null } : { ...st, notification: "Wrong admin password" };
    case "SET_USER_STATUS": {
      const up = st.users.map(u => u.id === a.payload.id ? { ...u, status: a.payload.status } : u);
      const cu = st.currentUser && st.currentUser.id === a.payload.id ? { ...st.currentUser, status: a.payload.status } : st.currentUser;
      return { ...st, users: up, currentUser: cu };
    }
    case "APPROVE_USER": return { ...st, users: st.users.map(u => u.id === a.payload.id ? { ...u, status: "active", campaignMonth: a.payload.campaignMonth } : u) };
    case "DELETE_USER": return { ...st, users: st.users.filter(u => u.id !== a.payload), submissions: st.submissions.filter(s => s.userId !== a.payload) };
    case "ADD_QUEST": return { ...st, quests: [...st.quests, { ...a.payload, id: Date.now(), active: true }] };
    case "DELETE_QUEST": return { ...st, quests: st.quests.filter(q => q.id !== a.payload) };
    case "ACCEPT_QUEST": {
      if (st.currentUser?.status !== "active") return st;
      const cu = { ...st.currentUser, acceptedQuests: [...st.currentUser.acceptedQuests, a.payload] };
      return { ...st, currentUser: cu, users: st.users.map(u => u.id === cu.id ? cu : u) };
    }
    case "SUBMIT_LINK": {
      if (st.currentUser?.status !== "active") return st;
      return { ...st, submissions: [...st.submissions, { id: Date.now(), questId: a.payload.questId, userId: st.currentUser.id, userName: st.currentUser.username, link: a.payload.link, date: new Date().toISOString(), status: "pending" }] };
    }
    case "UPDATE_SUBMISSION": return { ...st, submissions: st.submissions.map(s => s.id === a.payload.id ? { ...s, status: a.payload.status } : s) };
    case "ADD_ASSET": return { ...st, assets: [...st.assets, { ...a.payload, id: Date.now() }] };
    case "DELETE_ASSET": return { ...st, assets: st.assets.filter(x => x.id !== a.payload) };
    case "SET_USER_LINK": return { ...st, userLinks: { ...st.userLinks, [a.payload.userId]: { ...(st.userLinks[a.payload.userId] || {}), trackingLink: a.payload.trackingLink } } };
    case "SET_USER_WIDGET": return { ...st, userLinks: { ...st.userLinks, [a.payload.userId]: { ...(st.userLinks[a.payload.userId] || {}), widgetCode: a.payload.widgetCode } } };
    case "NOTIFY": return { ...st, notification: a.payload };
    case "CLEAR_NOTIFY": return { ...st, notification: null };
    default: return st;
  }
}

function Countdown({ targetDate, onComplete }) {
  const [now, setNow] = useState(Date.now());
  const [jc, setJc] = useState(false);
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, []);
  const diff = Math.max(0, targetDate - now);
  useEffect(() => { if (diff === 0 && !jc && onComplete) { setJc(true); setTimeout(onComplete, 500); } }, [diff, jc]);
  const mo = Math.floor(diff / (1e3 * 60 * 60 * 24 * 30)), d = Math.floor((diff % (1e3 * 60 * 60 * 24 * 30)) / 864e5),
    h = Math.floor((diff % 864e5) / 36e5), mi = Math.floor((diff % 36e5) / 6e4), s = Math.floor((diff % 6e4) / 1e3);
  const pad = (n) => String(n).padStart(2, "0");
  const units = [{ v: pad(mo), l: "MONTHS" }, { v: pad(d), l: "DAYS" }, { v: pad(h), l: "HOURS" }, { v: pad(mi), l: "MINUTES" }, { v: pad(s), l: "SECONDS" }];
  return (
    <div style={{ display: "flex", gap: 16, justifyContent: "center", flexWrap: "wrap" }}>
      {units.map((u, i) => (
        <div key={i} style={{ textAlign: "center", position: "relative" }}>
          <div style={{ fontSize: 60, fontWeight: 800, fontFamily: "'Courier New',monospace", color: "#fff", textShadow: "0 0 30px " + C.accentGlow, lineHeight: 1 }}>{u.v}</div>
          <div style={{ fontSize: 10, letterSpacing: 4, color: C.textMuted, marginTop: 8 }}>{u.l}</div>
          {i < 4 && <div style={{ position: "absolute", right: -12, top: 10, fontSize: 40, color: C.accent, opacity: 0.4, fontWeight: 300 }}>:</div>}
        </div>
      ))}
    </div>
  );
}

function ParticleBG() {
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none" }}>
      <div style={{ position: "absolute", top: "20%", left: "50%", transform: "translateX(-50%)", width: 600, height: 600, background: "radial-gradient(circle,rgba(250,30,78,.08),transparent 70%)", borderRadius: "50%" }} />
      <div style={{ position: "absolute", top: "60%", left: "30%", width: 400, height: 400, background: "radial-gradient(circle,rgba(37,31,51,.5),transparent 70%)", borderRadius: "50%" }} />
    </div>
  );
}

function GateAnimation({ logoUrl, logoSize, onFinish }) {
  const [ph, setPh] = useState(0);
  useEffect(() => {
    const t = [setTimeout(() => setPh(1), 800), setTimeout(() => setPh(2), 2200), setTimeout(() => setPh(3), 3800), setTimeout(onFinish, 5500)];
    return () => t.forEach(clearTimeout);
  }, []);
  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 1000, background: C.bg, overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, background: ph >= 1 ? "transparent" : C.accent, opacity: ph >= 1 ? 0 : 0.8, transition: "all .8s" }} />
      <div style={{ position: "absolute", top: 0, bottom: 0, left: 0, width: ph >= 1 ? "0%" : "50%", background: "linear-gradient(90deg,#0a0814,#13101d)", transition: "width 1.2s cubic-bezier(.77,0,.175,1)", zIndex: 10 }} />
      <div style={{ position: "absolute", top: 0, bottom: 0, right: 0, width: ph >= 1 ? "0%" : "50%", background: "linear-gradient(270deg,#0a0814,#13101d)", transition: "width 1.2s cubic-bezier(.77,0,.175,1)", zIndex: 10 }} />
      {ph < 1 && <div style={{ position: "absolute", top: 0, bottom: 0, left: "50%", transform: "translateX(-50%)", width: 4, background: C.accent, boxShadow: "0 0 30px " + C.accent + ",0 0 60px " + C.accent, zIndex: 11 }} />}
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", zIndex: 4, opacity: ph >= 2 ? 1 : 0, transform: ph >= 2 ? "scale(1)" : "scale(.8)", transition: "all .8s cubic-bezier(.34,1.56,.64,1)" }}>
        <div style={{ marginBottom: 24 }}><Logo url={logoUrl} size={logoSize || 120} /></div>
        <h1 style={{ fontSize: 48, fontWeight: 900, letterSpacing: 10, textTransform: "uppercase", background: "linear-gradient(135deg,#fff," + C.accent + ",#a78bfa)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", textAlign: "center" }}>THE GATE IS OPEN</h1>
        <p style={{ color: C.textMuted, fontSize: 14, marginTop: 12, letterSpacing: 4, textTransform: "uppercase", opacity: ph >= 3 ? 1 : 0, transition: "opacity .8s" }}>Welcome, creator.</p>
      </div>
    </div>
  );
}

// ====== AUTH ======
function AuthForm({ dispatch, notification }) {
  const [mode, setMode] = useState("login");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [twitchUrl, setTwitchUrl] = useState("");
  const [newPw, setNewPw] = useState("");
  const [confirmPw, setConfirmPw] = useState("");
  const [showTw, setShowTw] = useState(false);
  const [twLoad, setTwLoad] = useState(false);
  const [twName, setTwName] = useState("");

  const doLogin = () => dispatch({ type: "LOGIN", payload: { email, password } });
  const doReg = () => {
    if (!username || !email || !password || !twitchUrl) { dispatch({ type: "NOTIFY", payload: "All fields required" }); return; }
    if (password.length < 6) { dispatch({ type: "NOTIFY", payload: "Min 6 characters" }); return; }
    if (!twitchUrl.includes("twitch.tv/")) { dispatch({ type: "NOTIFY", payload: "Invalid Twitch URL" }); return; }
    dispatch({ type: "REGISTER", payload: { username, email, password, twitchUrl } });
  };
  const doReset = () => {
    if (!email || !newPw) { dispatch({ type: "NOTIFY", payload: "All fields required" }); return; }
    if (newPw !== confirmPw) { dispatch({ type: "NOTIFY", payload: "Passwords don't match" }); return; }
    dispatch({ type: "RESET_PASSWORD", payload: { email, newPassword: newPw } });
  };
  const doTw = () => {
    if (!twName.trim()) return;
    setTwLoad(true);
    setTimeout(() => {
      const em = twName.trim().toLowerCase() + "@twitch.tv";
      const tw = "https://twitch.tv/" + twName.trim().toLowerCase();
      if (mode === "login") dispatch({ type: "LOGIN", payload: { email: em, password: "twitch_oauth_" + twName.trim().toLowerCase() } });
      else dispatch({ type: "REGISTER", payload: { username: twName.trim(), email: em, password: "twitch_oauth_" + twName.trim().toLowerCase(), twitchUrl: tw } });
      setTwLoad(false); setShowTw(false);
    }, 1500);
  };

  const notif = () => {
    if (!notification) return null;
    if (notification === "account_created") return <div style={{ background: "rgba(34,197,94,.1)", border: "1px solid rgba(34,197,94,.3)", borderRadius: 10, padding: 16, marginTop: 16 }}><div style={{ fontSize: 14, fontWeight: 700, color: "#22c55e", marginBottom: 4 }}>Account created!</div><div style={{ fontSize: 12, color: C.textMuted }}>Sent for review.</div></div>;
    if (notification === "pending_review") return <div style={{ background: "rgba(245,158,11,.1)", border: "1px solid rgba(245,158,11,.3)", borderRadius: 10, padding: 16, marginTop: 16 }}><div style={{ fontSize: 14, fontWeight: 700, color: "#f59e0b" }}>Under review</div></div>;
    if (notification === "password_reset_success") return <p style={{ color: "#22c55e", fontSize: 12, marginTop: 8 }}>Password reset!</p>;
    return <p style={{ color: C.accent, fontSize: 12, marginTop: 8 }}>{notification}</p>;
  };

  const twPopup = showTw ? (
    <div onClick={() => !twLoad && setShowTw(false)} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,.85)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 200, backdropFilter: "blur(8px)" }}>
      <div onClick={(e) => e.stopPropagation()} style={{ background: "#18152a", border: "1px solid rgba(145,70,255,.4)", borderRadius: 16, padding: 32, width: 400, maxWidth: "90vw", textAlign: "center" }}>
        <div style={{ background: "linear-gradient(135deg,#9146FF,#772CE8)", borderRadius: 10, padding: "20px 24px", marginBottom: 20 }}>
          <div style={{ color: "#fff", fontSize: 16, fontWeight: 700 }}>{mode === "login" ? "Sign in" : "Register"} with Twitch</div>
        </div>
        {twLoad ? (
          <div style={{ padding: "20px 0" }}>
            <div style={{ width: 32, height: 32, border: "3px solid rgba(145,70,255,.2)", borderTop: "3px solid #9146FF", borderRadius: "50%", margin: "0 auto 12px", animation: "spin .8s linear infinite" }} />
            <p style={{ color: "#bf94ff", fontSize: 13 }}>Connecting...</p>
            <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
          </div>
        ) : (
          <div style={{ textAlign: "left" }}>
            <div style={{ display: "flex", alignItems: "center", marginBottom: 12 }}>
              <div style={{ background: "rgba(145,70,255,.15)", border: "1px solid rgba(145,70,255,.3)", borderRight: "none", borderRadius: "8px 0 0 8px", padding: "12px", color: "#bf94ff", fontSize: 13, fontWeight: 600 }}>twitch.tv/</div>
              <input autoFocus placeholder="your_channel" value={twName} onChange={(e) => setTwName(e.target.value.replace(/[^a-zA-Z0-9_]/g, ""))} onKeyDown={(e) => e.key === "Enter" && doTw()} style={{ ...iSt, marginBottom: 0, borderRadius: "0 8px 8px 0", borderLeft: "none" }} />
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <button onClick={doTw} style={{ flex: 1, padding: "12px", background: "rgba(145,70,255,.2)", border: "1px solid rgba(145,70,255,.4)", borderRadius: 8, cursor: "pointer", color: "#bf94ff", fontSize: 13, fontWeight: 700 }}>{mode === "login" ? "Sign in" : "Register"}</button>
              <button onClick={() => setShowTw(false)} style={bGh}>Cancel</button>
            </div>
          </div>
        )}
      </div>
    </div>
  ) : null;

  if (mode === "reset") {
    return (
      <div style={auB}>
        <h3 style={{ color: "#fff", fontSize: 16, marginBottom: 16 }}>Reset Password</h3>
        <input placeholder="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} style={iSt} />
        <input placeholder="New password" type="password" value={newPw} onChange={(e) => setNewPw(e.target.value)} style={iSt} />
        <input placeholder="Confirm" type="password" value={confirmPw} onChange={(e) => setConfirmPw(e.target.value)} style={iSt} onKeyDown={(e) => e.key === "Enter" && doReset()} />
        {notif()}
        <button onClick={doReset} style={{ ...bAcc, width: "100%", marginTop: 16 }}>Reset</button>
        <button onClick={() => { setMode("login"); dispatch({ type: "CLEAR_NOTIFY" }); }} style={lkB}>Back to Sign In</button>
      </div>
    );
  }

  return (
    <div style={auB}>
      <div style={{ display: "flex", marginBottom: 20 }}>
        <button onClick={() => { setMode("login"); dispatch({ type: "CLEAR_NOTIFY" }); }} style={{ flex: 1, padding: "10px", background: mode === "login" ? C.accentSoft : "transparent", border: "1px solid " + C.accentBorder, color: "#fff", cursor: "pointer", fontSize: 13, fontWeight: 600, borderRadius: "8px 0 0 8px" }}>Sign In</button>
        <button onClick={() => { setMode("register"); dispatch({ type: "CLEAR_NOTIFY" }); }} style={{ flex: 1, padding: "10px", background: mode === "register" ? C.accentSoft : "transparent", border: "1px solid " + C.accentBorder, color: "#fff", cursor: "pointer", fontSize: 13, fontWeight: 600, borderRadius: "0 8px 8px 0" }}>Register</button>
      </div>

      <button onClick={() => setShowTw(true)} style={{ width: "100%", padding: "12px 20px", background: "rgba(145,70,255,.12)", border: "1px solid rgba(145,70,255,.35)", borderRadius: 8, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 10, color: "#bf94ff", fontSize: 13, fontWeight: 700 }}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M11.571 4.714h1.715v5.143H11.57zm4.715 0H18v5.143h-1.714zM6 0L1.714 4.286v15.428h5.143V24l4.286-4.286h3.428L22.286 12V0zm14.571 11.143l-3.428 3.428h-3.429l-3 3v-3H6.857V1.714h13.714z" fill="#bf94ff" /></svg>
        {mode === "login" ? "Sign in with Twitch" : "Register with Twitch"}
      </button>

      <div style={{ display: "flex", alignItems: "center", gap: 12, margin: "16px 0" }}>
        <div style={{ flex: 1, height: 1, background: C.border }} />
        <span style={{ fontSize: 11, color: C.textDim }}>or use email</span>
        <div style={{ flex: 1, height: 1, background: C.border }} />
      </div>

      {mode === "register" && <input placeholder="Username" value={username} onChange={(e) => setUsername(e.target.value)} style={iSt} />}
      <input placeholder="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} style={iSt} />
      <input placeholder={mode === "login" ? "Password" : "Password (min 6)"} type="password" value={password} onChange={(e) => setPassword(e.target.value)} style={iSt} onKeyDown={(e) => { if (e.key === "Enter") { mode === "login" ? doLogin() : doReg(); } }} />
      {mode === "register" && (
        <div>
          <label style={{ fontSize: 12, color: "#a78bfa", fontWeight: 600, marginBottom: 4, display: "block" }}>Twitch Channel URL *</label>
          <input placeholder="https://twitch.tv/yourchannel" value={twitchUrl} onChange={(e) => setTwitchUrl(e.target.value)} style={{ ...iSt, borderColor: "rgba(139,92,246,.3)" }} />
        </div>
      )}
      {notif()}
      <button onClick={mode === "login" ? doLogin : doReg} style={{ ...bAcc, width: "100%", marginTop: 16 }}>{mode === "login" ? "Sign In" : "Create Account"}</button>
      {mode === "login" && <button onClick={() => { setMode("reset"); dispatch({ type: "CLEAR_NOTIFY" }); }} style={{ ...lkB, color: C.accent, textDecoration: "underline" }}>Forgot password?</button>}
      {twPopup}
    </div>
  );
}

function AdminModal({ show, onClose, dispatch, notification }) {
  const [pw, setPw] = useState("");
  if (!show) return null;
  return (
    <div onClick={onClose} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,.85)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 100, backdropFilter: "blur(8px)" }}>
      <div onClick={(e) => e.stopPropagation()} style={{ background: C.bgCard, border: "1px solid " + C.accentBorder, borderRadius: 16, padding: 32, width: 360 }}>
        <h3 style={{ color: "#fff", marginBottom: 16, fontSize: 18 }}>Admin Access</h3>
        <input autoFocus type="password" placeholder="Password" value={pw} onChange={(e) => setPw(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") dispatch({ type: "ADMIN_LOGIN", payload: pw }); }} style={iSt} />
        {notification && !["account_created", "pending_review", "password_reset_success"].includes(notification) && <p style={{ color: C.accent, fontSize: 12 }}>{notification}</p>}
        <div style={{ display: "flex", gap: 8, marginTop: 16 }}>
          <button onClick={() => dispatch({ type: "ADMIN_LOGIN", payload: pw })} style={bAcc}>Enter</button>
          <button onClick={onClose} style={bGh}>Cancel</button>
        </div>
      </div>
    </div>
  );
}

// ====== LANDING ======
function Landing({ state, dispatch }) {
  const [showAuth, setShowAuth] = useState(false);
  const [showAdmin, setShowAdmin] = useState(false);
  const [showGate, setShowGate] = useState(false);

  if (showGate) return <GateAnimation logoUrl={state.logoUrl} logoSize={state.logoSize} onFinish={() => { setShowGate(false); dispatch({ type: "TOGGLE_OPEN" }); }} />;

  if (!state.isOpen) {
    return (
      <div style={{ minHeight: "100vh", background: C.bg, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", position: "relative", overflow: "hidden" }}>
        <ParticleBG />
        <div style={{ position: "relative", zIndex: 1, textAlign: "center", padding: 40 }}>
          <div style={{ margin: "0 auto 40px", filter: "drop-shadow(0 0 30px " + C.accentGlow + ")", transform: "translate(" + state.logoOffsetX + "px," + state.logoOffsetY + "px)" }}><Logo url={state.logoUrl} size={state.logoSize} /></div>
          <h1 style={{ fontSize: 44, fontWeight: 900, color: "#fff", letterSpacing: 8, marginBottom: 16, textTransform: "uppercase", textShadow: "0 0 60px " + C.accentGlow }}>CREATORS, GET READY</h1>
          <div style={{ width: 60, height: 2, background: "linear-gradient(90deg,transparent," + C.accent + ",transparent)", margin: "0 auto 48px" }} />
          <Countdown targetDate={state.targetDate} onComplete={() => setShowGate(true)} />
          <p style={{ color: C.textDim, marginTop: 56, fontSize: 12, letterSpacing: 4, textTransform: "uppercase" }}>Prepare yourself. Something massive is about to drop.</p>
        </div>
        <button onClick={() => setShowAdmin(true)} style={{ position: "absolute", bottom: 20, right: 20, background: "none", border: "1px solid " + C.border, color: C.textDim, padding: "6px 14px", borderRadius: 4, cursor: "pointer", fontSize: 11 }}>Admin</button>
        <AdminModal show={showAdmin} onClose={() => { setShowAdmin(false); dispatch({ type: "CLEAR_NOTIFY" }); }} dispatch={dispatch} notification={state.notification} />
      </div>
    );
  }

  return (
    <div style={{ minHeight: "100vh", background: C.bg, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", position: "relative", overflow: "hidden" }}>
      <ParticleBG />
      <div style={{ position: "relative", zIndex: 1, textAlign: "center", padding: 40, maxWidth: 480, width: "100%" }}>
        <div style={{ margin: "0 auto 32px", filter: "drop-shadow(0 0 20px " + C.accentGlow + ")" }}><Logo url={state.logoUrl} size={Math.round(state.logoSize * 0.65)} /></div>
        <h1 style={{ fontSize: 32, fontWeight: 900, color: "#fff", letterSpacing: 5, marginBottom: 8, textShadow: "0 0 40px " + C.accentGlow }}>THE GATE IS OPEN</h1>
        <p style={{ color: C.textMuted, marginBottom: 36, fontSize: 14 }}>Join the creator program. Complete quests. Earn rewards.</p>
        {!showAuth ? (
          <div style={{ display: "flex", gap: 12, justifyContent: "center" }}>
            <button onClick={() => { setShowAuth(true); dispatch({ type: "CLEAR_NOTIFY" }); }} style={bAcc}>Join Now</button>
            <button onClick={() => { setShowAuth(true); dispatch({ type: "CLEAR_NOTIFY" }); }} style={bGh}>Sign In</button>
          </div>
        ) : (
          <div>
            <AuthForm dispatch={dispatch} notification={state.notification} />
            <button onClick={() => { setShowAuth(false); dispatch({ type: "CLEAR_NOTIFY" }); }} style={{ ...lkB, marginTop: 12 }}>Cancel</button>
          </div>
        )}
      </div>
      <button onClick={() => setShowAdmin(true)} style={{ position: "absolute", bottom: 20, right: 20, background: "none", border: "1px solid " + C.border, color: C.textDim, padding: "6px 14px", borderRadius: 4, cursor: "pointer", fontSize: 11 }}>Admin</button>
      <AdminModal show={showAdmin} onClose={() => { setShowAdmin(false); dispatch({ type: "CLEAR_NOTIFY" }); }} dispatch={dispatch} notification={state.notification} />
    </div>
  );
}

// ====== QUEST CARD ======
function QuestCard({ q, can, acc, subs, subId, setSubId, link, setLink, dispatch, highlight }) {
  const isAcc = acc.includes(q.id);
  const sub = subs.find((s) => s.questId === q.id);
  return (
    <div style={{ background: C.bgCard, border: "1px solid " + (highlight ? "#22c55e" : C.border), borderRadius: 14, padding: 24, position: "relative", overflow: "hidden", opacity: can ? 1 : 0.7 }}>
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 2, background: highlight ? "linear-gradient(90deg,transparent,#22c55e,#a78bfa,transparent)" : "linear-gradient(90deg,transparent," + C.accent + ",transparent)", opacity: highlight ? 1 : 0.3 }} />
      {highlight && <div style={{ marginBottom: 12 }}><span style={{ fontSize: 10, padding: "3px 10px", borderRadius: 4, background: "rgba(34,197,94,.15)", color: "#22c55e", fontWeight: 600, textTransform: "uppercase", letterSpacing: 1 }}>🔓 JUST UNLOCKED</span></div>}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
        <div>
          <span style={{ fontSize: 10, padding: "3px 10px", borderRadius: 4, background: q.type === "video" ? "rgba(139,92,246,.15)" : C.accentSoft, color: q.type === "video" ? "#a78bfa" : C.accent, fontWeight: 600, textTransform: "uppercase", letterSpacing: 1 }}>{q.type}</span>
          <h3 style={{ fontSize: 17, fontWeight: 700, marginTop: 8 }}>{q.title}</h3>
        </div>
        <div style={{ background: C.accentSoft, padding: "6px 14px", borderRadius: 8, fontSize: 12, color: C.accent, fontWeight: 700, whiteSpace: "nowrap", border: "1px solid " + C.accentBorder }}>{q.reward}</div>
      </div>
      <RichText text={q.description} style={{ color: C.textMuted, fontSize: 13, lineHeight: 1.6, marginBottom: 16 }} />
      {q.mediaUrl && q.mediaType === "image" && <img src={q.mediaUrl} style={{ maxWidth: "100%", borderRadius: 8, marginBottom: 16 }} alt="" />}
      {q.mediaUrl && q.mediaType === "video" && <video src={q.mediaUrl} controls style={{ maxWidth: "100%", borderRadius: 8, marginBottom: 16 }} />}
      {!can ? <span style={{ fontSize: 12, color: C.textDim, fontStyle: "italic" }}>You need an active account to participate.</span>
        : !isAcc ? <button onClick={() => dispatch({ type: "ACCEPT_QUEST", payload: q.id })} style={bAcc}>Accept Quest</button>
        : !sub ? (subId === q.id ? (
          <div style={{ display: "flex", gap: 8 }}>
            <input autoFocus placeholder="Paste proof link..." value={link} onChange={(e) => setLink(e.target.value)} style={{ ...iSt, flex: 1, marginBottom: 0 }} onKeyDown={(e) => { if (e.key === "Enter" && link) { dispatch({ type: "SUBMIT_LINK", payload: { questId: q.id, link } }); setLink(""); setSubId(null); } }} />
            <button onClick={() => { if (link) { dispatch({ type: "SUBMIT_LINK", payload: { questId: q.id, link } }); setLink(""); setSubId(null); } }} style={bAcc}>Submit</button>
            <button onClick={() => setSubId(null)} style={bGh}>Cancel</button>
          </div>
        ) : (
          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <span style={{ fontSize: 11, color: C.accent, fontWeight: 600 }}>✓ ACCEPTED</span>
            <button onClick={() => setSubId(q.id)} style={{ ...bGh, fontSize: 12, padding: "6px 14px" }}>Submit Proof Link</button>
          </div>
        ))
        : (
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ fontSize: 11, color: sub.status === "pending" ? "#f59e0b" : sub.status === "approved" ? "#22c55e" : "#ef4444", fontWeight: 600, textTransform: "uppercase" }}>{sub.status === "pending" ? "⏳ Pending" : sub.status === "approved" ? "✓ Approved" : "✗ Rejected"}</span>
            <span style={{ fontSize: 11, color: C.textDim }}>— {sub.link}</span>
          </div>
        )}
    </div>
  );
}

// ====== DASHBOARD ======
function Dashboard({ state, dispatch }) {
  const ina = state.currentUser?.status === "inactive";
  return (
    <div style={{ minHeight: "100vh", background: C.bg, color: "#fff" }}>
      {ina && <div style={{ background: "rgba(239,68,68,.1)", borderBottom: "1px solid rgba(239,68,68,.3)", padding: "10px 24px", textAlign: "center", fontSize: 13, color: "#ef4444", fontWeight: 600 }}>Your account is currently inactive.</div>}
      <nav style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "14px 24px", borderBottom: "1px solid " + C.border, background: "rgba(13,11,20,.9)", backdropFilter: "blur(12px)", position: "sticky", top: ina ? 37 : 0, zIndex: 50 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}><Logo url={state.logoUrl} size={26} /><span style={{ fontWeight: 700, letterSpacing: 2, fontSize: 13 }}>DOOMSDAY</span></div>
        <div style={{ display: "flex", gap: 4 }}>
          {["quests", "assets"].map((t) => <button key={t} onClick={() => dispatch({ type: "SET_TAB", payload: t })} style={{ padding: "8px 18px", background: state.activeTab === t ? C.accentSoft : "transparent", border: "1px solid " + (state.activeTab === t ? C.accentBorder : "transparent"), color: state.activeTab === t ? C.accent : C.textMuted, borderRadius: 6, cursor: "pointer", fontSize: 12, fontWeight: 600, textTransform: "uppercase", letterSpacing: 1 }}>{t}</button>)}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <span style={{ fontSize: 12, color: C.textMuted }}>{state.currentUser?.username}</span>
          <StatusBadge status={state.currentUser?.status} />
          <button onClick={() => dispatch({ type: "LOGOUT" })} style={{ background: "none", border: "1px solid " + C.border, color: C.textMuted, padding: "6px 14px", borderRadius: 6, cursor: "pointer", fontSize: 11 }}>Logout</button>
        </div>
      </nav>
      <div style={{ maxWidth: 900, margin: "0 auto", padding: 24 }}>
        {state.activeTab === "quests" && <QuestsTab state={state} dispatch={dispatch} />}
        {state.activeTab === "assets" && <AssetsTab state={state} />}
      </div>
    </div>
  );
}

function QuestsTab({ state, dispatch }) {
  const [subId, setSubId] = useState(null);
  const [link, setLink] = useState("");
  const [showReveal, setShowReveal] = useState(false);
  const [csEnded, setCsEnded] = useState(false);
  const acc = state.currentUser?.acceptedQuests || [];
  const subs = state.submissions.filter((s) => s.userId === state.currentUser?.id);
  const can = state.currentUser?.status === "active";
  const csQt = state.comingSoonQuest?.title;

  const handleCs = () => {
    setShowReveal(true);
    dispatch({ type: "REVEAL_COMING_SOON_QUEST" });
    setTimeout(() => { setShowReveal(false); setCsEnded(true); }, 4200);
  };

  return (
    <div>
      {showReveal && <QuestRevealAnimation onFinish={() => setShowReveal(false)} />}
      <h2 style={{ fontSize: 22, fontWeight: 700, marginBottom: 6 }}>Available Quests</h2>
      <p style={{ color: C.textMuted, fontSize: 13, marginBottom: 24 }}>Complete quests to earn rewards.</p>
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        {state.comingSoonEnabled && !csEnded && (
          <div style={{ background: C.bgCard, border: "1px dashed " + C.accentBorder, borderRadius: 14, padding: 24 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <span style={{ fontSize: 10, padding: "3px 10px", borderRadius: 4, background: "rgba(245,158,11,.15)", color: "#f59e0b", fontWeight: 600, textTransform: "uppercase", letterSpacing: 1 }}>COMING SOON</span>
                <h3 style={{ fontSize: 17, fontWeight: 700, marginTop: 8, color: C.textMuted }}>{state.comingSoonTitle}</h3>
                <p style={{ fontSize: 12, color: C.textDim, marginTop: 6 }}>Stay tuned — new opportunities are on the way.</p>
              </div>
              <div style={{ flexShrink: 0, marginLeft: 24 }}><MiniCountdown targetDate={state.comingSoonDate} onComplete={handleCs} /></div>
            </div>
          </div>
        )}
        {csEnded && state.comingSoonEnabled && (
          <div style={{ animation: "qca .8s cubic-bezier(.34,1.56,.64,1) both" }}>
            {state.quests.filter((q) => q.title === csQt && q.active).slice(0, 1).map((q) => (
              <QuestCard key={q.id} q={q} can={can} acc={acc} subs={subs} subId={subId} setSubId={setSubId} link={link} setLink={setLink} dispatch={dispatch} highlight={true} />
            ))}
            <style>{`@keyframes qca{from{transform:translateY(20px) scale(.95);opacity:0}to{transform:translateY(0) scale(1);opacity:1}}`}</style>
          </div>
        )}
        {state.quests.filter((q) => q.active).filter((q) => !(csEnded && csQt && q.title === csQt)).map((q) => (
          <QuestCard key={q.id} q={q} can={can} acc={acc} subs={subs} subId={subId} setSubId={setSubId} link={link} setLink={setLink} dispatch={dispatch} />
        ))}
      </div>
    </div>
  );
}

function AssetsTab({ state }) {
  const uid = state.currentUser?.id;
  const ul = state.userLinks[uid];
  const hasLink = ul && ul.trackingLink;
  const hasWidget = ul && ul.widgetCode;
  return (
    <div>
      <h2 style={{ fontSize: 22, fontWeight: 700, marginBottom: 6 }}>Assets & Tracking</h2>
      <p style={{ color: C.textMuted, fontSize: 13, marginBottom: 24 }}>Your tracking link, widget, and assets.</p>
      <div style={{ background: C.accentSoft, border: "1px solid " + C.accentBorder, borderRadius: 14, padding: 22, marginBottom: 16, position: "relative" }}>
        <h3 style={{ fontSize: 14, fontWeight: 700, color: C.accent, marginBottom: 10 }}>Your Personal Tracking Link</h3>
        {hasLink ? (
          <div>
            <div style={{ background: "rgba(0,0,0,.4)", padding: 14, borderRadius: 8, fontFamily: "monospace", fontSize: 13, color: "#fff", wordBreak: "break-all", border: "1px solid " + C.border }}>{ul.trackingLink}</div>
            <p style={{ fontSize: 11, color: C.textDim, marginTop: 8 }}>Use this link in all your content.</p>
          </div>
        ) : (
          <div style={{ background: "rgba(245,158,11,.08)", border: "1px solid rgba(245,158,11,.2)", borderRadius: 8, padding: 16, textAlign: "center" }}>
            <div style={{ fontSize: 13, color: "#f59e0b", fontWeight: 600, marginBottom: 4 }}>⏳ Pending creation</div>
            <div style={{ fontSize: 12, color: C.textDim }}>Your tracking link is being set up.</div>
          </div>
        )}
      </div>
      <WidgetSection userLink={ul} hasWidget={hasWidget} widgetDemoVideo={state.widgetDemoVideo} />
      <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 14 }}>Downloadable Assets</h3>
      {state.assets.length === 0 ? <p style={{ color: C.textDim }}>No assets yet.</p> : (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          {state.assets.map((a) => (
            <div key={a.id} style={{ background: C.bgCard, border: "1px solid " + C.border, borderRadius: 12, padding: 18 }}>
              <div style={{ fontSize: 14, fontWeight: 600 }}>{a.name}</div>
              <div style={{ fontSize: 11, color: C.textDim, marginTop: 2, textTransform: "uppercase" }}>{a.type}</div>
              {a.description && <div style={{ fontSize: 11, color: C.textMuted, marginTop: 6 }}>{a.description}</div>}
              <a href={a.url} target="_blank" rel="noopener" style={{ display: "inline-block", marginTop: 10, ...bGh, fontSize: 11, padding: "6px 12px", textDecoration: "none" }}>Download</a>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ====== ADMIN (simplified for space — all features intact) ======
function AdminPanel({ state, dispatch }) {
  const [tab, setTab] = useState("users");
  const toast = useToast();
  const [nq, setNq] = useState({ title: "", description: "", reward: "", type: "social", mediaUrl: "", mediaType: "none" });
  const [na, setNa] = useState({ name: "", type: "zip", url: "", description: "" });
  const [dateStr, setDateStr] = useState("");
  const [logoInput, setLogoInput] = useState(state.logoUrl);
  const [wvInput, setWvInput] = useState(state.widgetDemoVideo);
  const [userFilter, setUserFilter] = useState("all");
  const [campFilter, setCampFilter] = useState("all");
  const [csTitle, setCsTitle] = useState(state.comingSoonTitle);
  const [csDateStr, setCsDateStr] = useState("");
  const [csQ, setCsQ] = useState(state.comingSoonQuest);
  const [editUser, setEditUser] = useState(null);
  const [editLink, setEditLink] = useState("");
  const [editWidget, setEditWidget] = useState("");
  const [appUser, setAppUser] = useState(null);
  const [appCamp, setAppCamp] = useState(state.campaignMonths[0] || "");
  const [newCamp, setNewCamp] = useState("");
  const logoRef = useRef();
  const wvRef = useRef();
  const pc = state.users.filter((u) => u.status === "pending_review").length;
  const fu = state.users.filter((u) => {
    if (userFilter !== "all" && u.status !== userFilter) return false;
    if (campFilter !== "all" && (u.campaignMonth || "") !== campFilter) return false;
    return true;
  });

  return (
    <div style={{ minHeight: "100vh", background: C.bg, color: "#fff" }}>
      <nav style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "14px 24px", borderBottom: "1px solid rgba(250,30,78,.15)", background: "rgba(20,10,15,.9)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}><Logo url={state.logoUrl} size={26} /><span style={{ fontWeight: 700, letterSpacing: 2, fontSize: 13, color: C.accent }}>ADMIN</span></div>
        <button onClick={() => dispatch({ type: "LOGOUT" })} style={{ background: "none", border: "1px solid " + C.border, color: C.textMuted, padding: "6px 14px", borderRadius: 6, cursor: "pointer", fontSize: 11 }}>Exit</button>
      </nav>
      <div style={{ display: "flex", maxWidth: 1100, margin: "0 auto" }}>
        <div style={{ width: 180, borderRight: "1px solid " + C.border, padding: "24px 12px", display: "flex", flexDirection: "column", gap: 4 }}>
          {[{ k: "users", l: "Users", b: pc }, { k: "quests", l: "Quests" }, { k: "assets", l: "Assets" }, { k: "submissions", l: "Submissions" }, { k: "config", l: "Config" }].map((t) => (
            <button key={t.k} onClick={() => setTab(t.k)} style={{ padding: "10px 14px", background: tab === t.k ? C.accentSoft : "transparent", border: "none", color: tab === t.k ? C.accent : C.textMuted, borderRadius: 8, cursor: "pointer", fontSize: 12, fontWeight: 600, textAlign: "left", display: "flex", justifyContent: "space-between" }}>
              {t.l}{t.b > 0 && <span style={{ background: "#f59e0b", color: "#000", fontSize: 10, fontWeight: 800, padding: "2px 7px", borderRadius: 10 }}>{t.b}</span>}
            </button>
          ))}
        </div>
        <div style={{ flex: 1, padding: 28, minHeight: "80vh" }}>

          {tab === "users" && (
            <div>
              <div style={{ background: C.bgCard, borderRadius: 12, padding: 16, border: "1px solid " + C.border, marginBottom: 20 }}>
                <h4 style={{ fontSize: 13, fontWeight: 700, marginBottom: 8 }}>Campaign Months</h4>
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 8 }}>
                  {state.campaignMonths.map((m) => <div key={m} style={{ display: "flex", alignItems: "center", gap: 4, background: "rgba(255,255,255,.05)", borderRadius: 6, padding: "4px 10px" }}><span style={{ fontSize: 11, color: C.textMuted }}>{m}</span><button onClick={() => dispatch({ type: "REMOVE_CAMPAIGN_MONTH", payload: m })} style={{ background: "none", border: "none", color: "#ef4444", cursor: "pointer", fontSize: 14, padding: 0 }}>×</button></div>)}
                </div>
                <div style={{ display: "flex", gap: 8 }}>
                  <input placeholder="e.g. April 2026" value={newCamp} onChange={(e) => setNewCamp(e.target.value)} style={{ ...iSt, flex: 1, marginBottom: 0, fontSize: 12 }} />
                  <button onClick={() => { if (newCamp.trim()) { dispatch({ type: "ADD_CAMPAIGN_MONTH", payload: newCamp.trim() }); setNewCamp(""); } }} style={{ ...bAcc, fontSize: 11, padding: "6px 14px" }}>Add</button>
                </div>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16, flexWrap: "wrap", gap: 8 }}>
                <h2 style={{ fontSize: 20, fontWeight: 700 }}>Users ({fu.length})</h2>
                <div style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
                  {["all", "pending_review", "active", "inactive"].map((f) => <button key={f} onClick={() => setUserFilter(f)} style={{ padding: "5px 10px", borderRadius: 6, border: "none", cursor: "pointer", fontSize: 10, fontWeight: 600, background: userFilter === f ? C.accentSoft : "transparent", color: userFilter === f ? C.accent : C.textMuted }}>{f === "all" ? "All" : f === "pending_review" ? "Pending" : f.charAt(0).toUpperCase() + f.slice(1)}</button>)}
                  <select value={campFilter} onChange={(e) => setCampFilter(e.target.value)} style={{ background: "rgba(255,255,255,.04)", border: "1px solid " + C.border, borderRadius: 6, color: C.textMuted, fontSize: 10, padding: "4px 8px" }}>
                    <option value="all">All campaigns</option><option value="">No campaign</option>
                    {state.campaignMonths.map((m) => <option key={m} value={m}>{m}</option>)}
                  </select>
                </div>
              </div>
              {fu.length === 0 ? <p style={{ color: C.textDim }}>No users.</p> : fu.map((u) => (
                <div key={u.id} style={{ background: C.bgCard, borderRadius: 12, padding: 18, border: "1px solid " + (u.status === "pending_review" ? "rgba(245,158,11,.3)" : C.border), marginBottom: 10 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12 }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", marginBottom: 4 }}>
                        <span style={{ fontSize: 15, fontWeight: 700 }}>{u.username}</span>
                        <StatusBadge status={u.status} />
                        {u.campaignMonth && <span style={{ fontSize: 9, padding: "2px 8px", borderRadius: 4, background: "rgba(59,130,246,.15)", color: "#60a5fa", fontWeight: 600 }}>{u.campaignMonth}</span>}
                      </div>
                      <div style={{ fontSize: 12, color: C.textDim }}>{u.email}</div>
                      {u.twitchUrl && <a href={u.twitchUrl} target="_blank" rel="noopener" style={{ fontSize: 11, color: "#a78bfa", textDecoration: "underline", display: "block", marginTop: 4 }}>{u.twitchUrl}</a>}
                    </div>
                    <div style={{ display: "flex", gap: 6, flexShrink: 0, flexWrap: "wrap" }}>
                      <button onClick={() => { setEditUser(u); const ul = state.userLinks[u.id] || {}; setEditLink(ul.trackingLink || ""); setEditWidget(ul.widgetCode || ""); }} style={{ ...bAcc, fontSize: 10, padding: "5px 10px" }}>Link/Widget</button>
                      {u.status === "pending_review" && <button onClick={() => { setAppUser(u); setAppCamp(state.campaignMonths[0] || ""); }} style={{ background: "rgba(34,197,94,.1)", border: "1px solid rgba(34,197,94,.3)", color: "#22c55e", padding: "5px 10px", borderRadius: 6, cursor: "pointer", fontSize: 10, fontWeight: 700 }}>Approve</button>}
                      {u.status === "active" && <button onClick={() => dispatch({ type: "SET_USER_STATUS", payload: { id: u.id, status: "inactive" } })} style={{ ...bDn, padding: "5px 10px", fontSize: 10 }}>Deactivate</button>}
                      {u.status === "inactive" && <button onClick={() => dispatch({ type: "SET_USER_STATUS", payload: { id: u.id, status: "active" } })} style={{ background: "rgba(34,197,94,.1)", border: "1px solid rgba(34,197,94,.3)", color: "#22c55e", padding: "5px 10px", borderRadius: 6, cursor: "pointer", fontSize: 10, fontWeight: 700 }}>Reactivate</button>}
                    </div>
                  </div>
                </div>
              ))}
              {appUser && (
                <div onClick={() => setAppUser(null)} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,.85)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 100, backdropFilter: "blur(8px)" }}>
                  <div onClick={(e) => e.stopPropagation()} style={{ background: C.bgCard, border: "1px solid rgba(34,197,94,.3)", borderRadius: 16, padding: 32, width: 420 }}>
                    <h3 style={{ color: "#fff", fontSize: 18, marginBottom: 16 }}>Approve {appUser.username}</h3>
                    <label style={{ fontSize: 12, color: C.textMuted, display: "block", marginBottom: 6 }}>Campaign Month *</label>
                    <select value={appCamp} onChange={(e) => setAppCamp(e.target.value)} style={{ ...iSt, fontSize: 14 }}><option value="">— Select —</option>{state.campaignMonths.map((m) => <option key={m} value={m}>{m}</option>)}</select>
                    <div style={{ display: "flex", gap: 8, marginTop: 16 }}>
                      <button onClick={() => { if (!appCamp) { alert("Select a campaign"); return; } dispatch({ type: "APPROVE_USER", payload: { id: appUser.id, campaignMonth: appCamp } }); setAppUser(null); toast.show("Approved"); }} style={{ background: "rgba(34,197,94,.15)", border: "1px solid rgba(34,197,94,.4)", color: "#22c55e", padding: "10px 24px", borderRadius: 8, cursor: "pointer", fontSize: 13, fontWeight: 700 }}>Approve</button>
                      <button onClick={() => setAppUser(null)} style={bGh}>Cancel</button>
                    </div>
                  </div>
                </div>
              )}
              {editUser && (
                <div onClick={() => setEditUser(null)} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,.85)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 100, backdropFilter: "blur(8px)" }}>
                  <div onClick={(e) => e.stopPropagation()} style={{ background: C.bgCard, border: "1px solid " + C.accentBorder, borderRadius: 16, padding: 32, width: 480 }}>
                    <h3 style={{ color: "#fff", fontSize: 18, marginBottom: 20 }}>Edit — {editUser.username}</h3>
                    <label style={{ fontSize: 12, color: C.textMuted, display: "block", marginBottom: 4 }}>Tracking Link</label>
                    <input value={editLink} onChange={(e) => setEditLink(e.target.value)} style={iSt} />
                    <label style={{ fontSize: 12, color: C.textMuted, display: "block", marginBottom: 4 }}>Widget Code</label>
                    <textarea value={editWidget} onChange={(e) => setEditWidget(e.target.value)} style={{ ...iSt, minHeight: 100, resize: "vertical", fontFamily: "monospace", fontSize: 11 }} />
                    <div style={{ display: "flex", gap: 8, marginTop: 16 }}>
                      <button onClick={() => { if (editLink) dispatch({ type: "SET_USER_LINK", payload: { userId: editUser.id, trackingLink: editLink } }); if (editWidget) dispatch({ type: "SET_USER_WIDGET", payload: { userId: editUser.id, widgetCode: editWidget } }); setEditUser(null); toast.show("Saved"); }} style={bAcc}>Save</button>
                      <button onClick={() => setEditUser(null)} style={bGh}>Cancel</button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {tab === "quests" && (
            <div>
              <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 20 }}>Manage Quests</h2>
              <div style={{ background: C.bgCard, borderRadius: 14, padding: 24, border: "1px dashed rgba(245,158,11,.3)", marginBottom: 24 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                  <h3 style={{ fontSize: 14, color: "#f59e0b" }}>Coming Soon + Hidden Quest</h3>
                  <button onClick={() => dispatch({ type: "SET_COMING_SOON", payload: { comingSoonEnabled: !state.comingSoonEnabled } })} style={state.comingSoonEnabled ? { ...bDn, padding: "6px 14px" } : { ...bAcc, fontSize: 11, padding: "6px 14px" }}>{state.comingSoonEnabled ? "Disable" : "Enable"}</button>
                </div>
                {state.comingSoonEnabled && (
                  <div>
                    <input placeholder="Teaser title" value={csTitle} onChange={(e) => setCsTitle(e.target.value)} style={iSt} />
                    <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
                      <input type="datetime-local" value={csDateStr} onChange={(e) => setCsDateStr(e.target.value)} style={{ ...iSt, flex: 1, marginBottom: 0, colorScheme: "dark" }} />
                      <button onClick={() => { dispatch({ type: "SET_COMING_SOON", payload: { comingSoonTitle: csTitle, comingSoonDate: csDateStr ? new Date(csDateStr).getTime() : state.comingSoonDate } }); toast.show("Updated"); }} style={bAcc}>Update</button>
                    </div>
                    <div style={{ borderTop: "1px solid " + C.border, paddingTop: 16 }}>
                      <h4 style={{ fontSize: 13, fontWeight: 700, color: "#22c55e", marginBottom: 12 }}>Quest to reveal</h4>
                      <input placeholder="Quest title" value={csQ.title} onChange={(e) => setCsQ({ ...csQ, title: e.target.value })} style={iSt} />
                      <textarea placeholder="Description" value={csQ.description} onChange={(e) => setCsQ({ ...csQ, description: e.target.value })} style={{ ...iSt, minHeight: 70, resize: "vertical" }} />
                      <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
                        <input placeholder="Reward" value={csQ.reward} onChange={(e) => setCsQ({ ...csQ, reward: e.target.value })} style={{ ...iSt, flex: 1, marginBottom: 0 }} />
                        <select value={csQ.type} onChange={(e) => setCsQ({ ...csQ, type: e.target.value })} style={{ ...iSt, width: 120, marginBottom: 0 }}><option value="social">Social</option><option value="video">Video</option><option value="blog">Blog</option><option value="other">Other</option></select>
                      </div>
                      <button onClick={() => { dispatch({ type: "SET_COMING_SOON_QUEST", payload: csQ }); toast.show("Hidden quest saved"); }} style={{ background: "rgba(34,197,94,.12)", border: "1px solid rgba(34,197,94,.3)", color: "#22c55e", padding: "10px 24px", borderRadius: 8, cursor: "pointer", fontSize: 13, fontWeight: 700 }}>Save Hidden Quest</button>
                      {state.comingSoonQuest.title && <p style={{ fontSize: 11, color: "#22c55e", marginTop: 8 }}>✓ Ready: "{state.comingSoonQuest.title}"</p>}
                    </div>
                  </div>
                )}
              </div>
              <div style={{ background: C.bgCard, borderRadius: 14, padding: 24, border: "1px solid " + C.border, marginBottom: 24 }}>
                <h3 style={{ fontSize: 14, marginBottom: 12 }}>Add Quest</h3>
                <input placeholder="Title" value={nq.title} onChange={(e) => setNq({ ...nq, title: e.target.value })} style={iSt} />
                <textarea placeholder="Description" value={nq.description} onChange={(e) => setNq({ ...nq, description: e.target.value })} style={{ ...iSt, minHeight: 80, resize: "vertical" }} />
                <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
                  <input placeholder="Reward" value={nq.reward} onChange={(e) => setNq({ ...nq, reward: e.target.value })} style={{ ...iSt, flex: 1, marginBottom: 0 }} />
                  <select value={nq.type} onChange={(e) => setNq({ ...nq, type: e.target.value })} style={{ ...iSt, width: 120, marginBottom: 0 }}><option value="social">Social</option><option value="video">Video</option><option value="blog">Blog</option><option value="other">Other</option></select>
                </div>
                <button onClick={() => { if (nq.title && nq.description) { dispatch({ type: "ADD_QUEST", payload: nq }); setNq({ title: "", description: "", reward: "", type: "social", mediaUrl: "", mediaType: "none" }); toast.show("Quest added"); } }} style={bAcc}>Add Quest</button>
              </div>
              {state.quests.map((q) => (
                <div key={q.id} style={{ background: C.bgCard, borderRadius: 12, padding: 16, border: "1px solid " + C.border, display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                  <div><span style={{ fontSize: 10, color: C.textDim, textTransform: "uppercase" }}>{q.type}</span><div style={{ fontSize: 14, fontWeight: 600 }}>{q.title}</div><div style={{ fontSize: 11, color: C.accent }}>{q.reward}</div></div>
                  <button onClick={() => dispatch({ type: "DELETE_QUEST", payload: q.id })} style={bDn}>Delete</button>
                </div>
              ))}
            </div>
          )}

          {tab === "assets" && (
            <div>
              <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 20 }}>Assets</h2>
              <div style={{ background: C.bgCard, borderRadius: 14, padding: 24, border: "1px solid " + C.border, marginBottom: 24 }}>
                <input placeholder="Name" value={na.name} onChange={(e) => setNa({ ...na, name: e.target.value })} style={iSt} />
                <input placeholder="Description" value={na.description} onChange={(e) => setNa({ ...na, description: e.target.value })} style={iSt} />
                <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
                  <input placeholder="URL" value={na.url} onChange={(e) => setNa({ ...na, url: e.target.value })} style={{ ...iSt, flex: 1, marginBottom: 0 }} />
                  <select value={na.type} onChange={(e) => setNa({ ...na, type: e.target.value })} style={{ ...iSt, width: 100, marginBottom: 0 }}>{["zip", "pdf", "png", "mp4"].map((t) => <option key={t} value={t}>{t}</option>)}</select>
                </div>
                <button onClick={() => { if (na.name && na.url) { dispatch({ type: "ADD_ASSET", payload: na }); setNa({ name: "", type: "zip", url: "", description: "" }); toast.show("Added"); } }} style={bAcc}>Add</button>
              </div>
              {state.assets.map((a) => (
                <div key={a.id} style={{ background: C.bgCard, borderRadius: 12, padding: 18, border: "1px solid " + C.border, display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                  <div><span style={{ fontSize: 14, fontWeight: 600 }}>{a.name}</span> <span style={{ fontSize: 10, color: C.textDim }}>{a.type}</span></div>
                  <button onClick={() => dispatch({ type: "DELETE_ASSET", payload: a.id })} style={bDn}>Delete</button>
                </div>
              ))}
            </div>
          )}

          {tab === "submissions" && (
            <div>
              <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 20 }}>Submissions</h2>
              {state.submissions.length === 0 ? <p style={{ color: C.textDim }}>None yet.</p> : state.submissions.map((s) => {
                const q = state.quests.find((x) => x.id === s.questId);
                return (
                  <div key={s.id} style={{ background: C.bgCard, borderRadius: 12, padding: 18, border: "1px solid " + C.border, marginBottom: 10 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                      <span style={{ fontWeight: 700 }}>{s.userName} <span style={{ fontWeight: 400, color: C.textDim }}>→ {q?.title}</span></span>
                      <span style={{ fontSize: 10, color: s.status === "pending" ? "#f59e0b" : s.status === "approved" ? "#22c55e" : "#ef4444", fontWeight: 700, textTransform: "uppercase" }}>{s.status}</span>
                    </div>
                    <a href={s.link} target="_blank" rel="noopener" style={{ fontSize: 12, color: "#60a5fa", wordBreak: "break-all" }}>{s.link}</a>
                    {s.status === "pending" && (
                      <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
                        <button onClick={() => { dispatch({ type: "UPDATE_SUBMISSION", payload: { id: s.id, status: "approved" } }); toast.show("Approved"); }} style={{ background: "rgba(34,197,94,.1)", border: "1px solid rgba(34,197,94,.3)", color: "#22c55e", padding: "5px 14px", borderRadius: 6, cursor: "pointer", fontSize: 11, fontWeight: 600 }}>Approve</button>
                        <button onClick={() => { dispatch({ type: "UPDATE_SUBMISSION", payload: { id: s.id, status: "rejected" } }); toast.show("Rejected"); }} style={bDn}>Reject</button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {tab === "config" && (
            <div>
              <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 20 }}>Config</h2>
              <div style={{ background: C.bgCard, borderRadius: 14, padding: 24, border: "1px solid " + C.border, marginBottom: 16 }}>
                <h3 style={{ fontSize: 14, marginBottom: 12 }}>Platform Status</h3>
                <button onClick={() => dispatch({ type: "TOGGLE_OPEN" })} style={state.isOpen ? { ...bGh, borderColor: C.accentBorder, color: C.accent } : bAcc}>{state.isOpen ? "Close" : "Open"} Platform</button>
                <span style={{ marginLeft: 12, fontSize: 12, color: state.isOpen ? "#22c55e" : C.accent, fontWeight: 600 }}>{state.isOpen ? "● LIVE" : "● CLOSED"}</span>
              </div>
              <div style={{ background: C.bgCard, borderRadius: 14, padding: 24, border: "1px solid " + C.border, marginBottom: 16 }}>
                <h3 style={{ fontSize: 14, marginBottom: 12 }}>Countdown</h3>
                <div style={{ display: "flex", gap: 8 }}>
                  <input type="datetime-local" value={dateStr} onChange={(e) => setDateStr(e.target.value)} style={{ ...iSt, flex: 1, marginBottom: 0, colorScheme: "dark" }} />
                  <button onClick={() => { if (dateStr) { dispatch({ type: "SET_TARGET_DATE", payload: new Date(dateStr).getTime() }); toast.show("Updated"); } }} style={bAcc}>Update</button>
                </div>
              </div>
              <div style={{ background: C.bgCard, borderRadius: 14, padding: 24, border: "1px solid " + C.border, marginBottom: 16 }}>
                <h3 style={{ fontSize: 14, marginBottom: 12 }}>Logo</h3>
                <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 16 }}>
                  <div style={{ width: 80, height: 80, border: "2px dashed " + C.border, borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(0,0,0,.2)" }}><Logo url={state.logoUrl} size={56} /></div>
                  <div>
                    <input type="file" ref={logoRef} accept="image/*" onChange={async (e) => { const f = e.target.files?.[0]; if (f) { const d = await f2d(f); setLogoInput(d); dispatch({ type: "SET_LOGO", payload: d }); toast.show("Uploaded"); } }} style={{ display: "none" }} />
                    <button onClick={() => logoRef.current?.click()} style={bAcc}>Upload</button>
                  </div>
                </div>
                <div style={{ display: "flex", gap: 8 }}>
                  <input placeholder="Or URL..." value={logoInput.startsWith("data:") ? "" : logoInput} onChange={(e) => setLogoInput(e.target.value)} style={{ ...iSt, flex: 1, marginBottom: 0 }} />
                  <button onClick={() => { dispatch({ type: "SET_LOGO", payload: logoInput }); toast.show("Applied"); }} style={bAcc}>Apply</button>
                  {state.logoUrl && <button onClick={() => { dispatch({ type: "SET_LOGO", payload: "" }); setLogoInput(""); toast.show("Removed"); }} style={bDn}>Remove</button>}
                </div>
                <div style={{ marginTop: 16, padding: 16, background: "rgba(255,255,255,.02)", borderRadius: 10, border: "1px solid " + C.border }}>
                  <h4 style={{ fontSize: 12, color: C.textMuted, marginBottom: 12 }}>Size & Position</h4>
                  {[{ l: "Size", k: "logoSize", mn: 40, mx: 250 }, { l: "Horizontal", k: "logoOffsetX", mn: -200, mx: 200 }, { l: "Vertical", k: "logoOffsetY", mn: -200, mx: 200 }].map((s) => (
                    <div key={s.k} style={{ marginBottom: 10 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}><span style={{ fontSize: 11, color: C.textDim }}>{s.l}</span><span style={{ fontSize: 11, color: C.accent, fontFamily: "monospace" }}>{state[s.k]}px</span></div>
                      <input type="range" min={s.mn} max={s.mx} value={state[s.k]} onChange={(e) => dispatch({ type: "SET_LOGO_STYLE", payload: { [s.k]: Number(e.target.value) } })} style={{ width: "100%", accentColor: C.accent }} />
                    </div>
                  ))}
                  <button onClick={() => { dispatch({ type: "SET_LOGO_STYLE", payload: { logoSize: 110, logoOffsetX: 0, logoOffsetY: 0 } }); toast.show("Reset"); }} style={{ ...bGh, fontSize: 11, padding: "5px 12px" }}>Reset</button>
                </div>
              </div>
              <div style={{ background: C.bgCard, borderRadius: 14, padding: 24, border: "1px solid " + C.border }}>
                <h3 style={{ fontSize: 14, marginBottom: 12 }}>Widget Demo Video</h3>
                <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 16 }}>
                  {state.widgetDemoVideo ? <video key={state.widgetDemoVideo} src={state.widgetDemoVideo} autoPlay loop muted playsInline style={{ width: 120, height: 80, objectFit: "cover", borderRadius: 8 }} /> : <div style={{ width: 120, height: 80, borderRadius: 8, border: "2px dashed " + C.border, display: "flex", alignItems: "center", justifyContent: "center" }}><span style={{ fontSize: 11, color: C.textDim }}>No video</span></div>}
                  <div>
                    <input type="file" ref={wvRef} accept="video/*" onChange={(e) => { const f = e.target.files?.[0]; if (f) { const url = f2o(f); setWvInput(url); dispatch({ type: "SET_WIDGET_VIDEO", payload: url }); toast.show("Uploaded"); } }} style={{ display: "none" }} />
                    <button onClick={() => wvRef.current?.click()} style={bAcc}>Upload</button>
                  </div>
                </div>
                <div style={{ display: "flex", gap: 8 }}>
                  <input placeholder="Or URL..." value={wvInput.startsWith("blob:") ? "(uploaded)" : wvInput} onChange={(e) => setWvInput(e.target.value)} style={{ ...iSt, flex: 1, marginBottom: 0 }} />
                  <button onClick={() => { dispatch({ type: "SET_WIDGET_VIDEO", payload: wvInput }); toast.show("Applied"); }} style={bAcc}>Apply</button>
                  {state.widgetDemoVideo && <button onClick={() => { dispatch({ type: "SET_WIDGET_VIDEO", payload: "" }); setWvInput(""); toast.show("Removed"); }} style={bDn}>Remove</button>}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
      <toast.Toast />
    </div>
  );
}

export default function App() {
  const [state, dispatch] = useReducer(reducer, INIT);
  if (state.isAdmin && state.showAdminPanel) return <AdminPanel state={state} dispatch={dispatch} />;
  if (state.currentUser) return <Dashboard state={state} dispatch={dispatch} />;
  return <Landing state={state} dispatch={dispatch} />;
}
