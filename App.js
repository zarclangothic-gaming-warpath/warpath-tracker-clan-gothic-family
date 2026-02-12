import React, { useCallback, useEffect, useMemo, useState } from "react";
import ServerAdministrationPage from "./pages/ServerAdministrationPage";

import {
  Chart as ChartJS,
  LineElement,
  PointElement,
  LinearScale,
  CategoryScale,
  Tooltip,
  Legend,
} from "chart.js";
import { Line } from "react-chartjs-2";

ChartJS.register(LineElement, PointElement, LinearScale, CategoryScale, Tooltip, Legend);



/* ============================================================================
   GLOBAL: Endpoint, shared styles & helpers (used by both tabs)
   ============================================================================ */

// ---- API base (Amplify override if available) ----
let API_BASE = "https://blngwrs244.execute-api.us-east-1.amazonaws.com/dev";
try {
  // eslint-disable-next-line global-require, import/no-unresolved
  const awsExports = require("./aws-exports");
  const ep = (awsExports.aws_cloud_logic_custom || []).find((a) => a.name === "warpathAPI")?.endpoint;
  if (ep) API_BASE = ep;
} catch (_) {}

// ---- Modern Dark mode theme provider ----
const getTheme = (isDarkMode) => ({
  isDark: isDarkMode,
  bgPrimary: isDarkMode ? "#0f1419" : "#f8f9fa",
  bgSecondary: isDarkMode ? "#1a1f26" : "#ffffff",
  bgTertiary: isDarkMode ? "#252d36" : "#f5f7fa",
  textPrimary: isDarkMode ? "#e8eef7" : "#0a0e27",
  textSecondary: isDarkMode ? "#8b92a8" : "#6b7280",
  borderColor: isDarkMode ? "#2d3748" : "#e5e7eb",
  borderColorLight: isDarkMode ? "#374151" : "#f0f2f5",
  accentColor: isDarkMode ? "#3b82f6" : "#2563eb",
  accentHover: isDarkMode ? "#60a5fa" : "#1d4ed8",
  successColor: "#10b981",
  dangerColor: "#ef4444",
  warningColor: "#f59e0b",
});

// ---- table cell styles & helpers ----
const getCell = (theme) => ({ ...getTheme(theme.isDark), padding: "6px 8px", borderBottom: `1px solid ${getTheme(theme.isDark).borderColor}`, whiteSpace: "nowrap", color: getTheme(theme.isDark).textPrimary, background: "transparent" });
const getThBase = (theme) => {
  const t = getTheme(theme.isDark);
  return { ...getCell(theme), fontWeight: 600, background: t.bgSecondary, position: "sticky", top: 0, zIndex: 1, color: t.textPrimary };
};
const thClickable = { cursor: "pointer", userSelect: "none" };

// ---- Modern input style helper ----
const getInputStyle = (theme) => ({
  padding: "10px 12px",
  width: "100%",
  backgroundColor: theme.bgSecondary,
  color: theme.textPrimary,
  border: `1.5px solid ${theme.borderColor}`,
  borderRadius: 6,
  fontSize: 14,
  transition: "all 0.2s ease",
  fontFamily: "inherit",
  outline: "none"
});

const getSelectStyle = (theme) => ({
  ...getInputStyle(theme),
  cursor: "pointer"
});

// ---- numeric formatters ----
const num = (v) => (v == null || Number.isNaN(Number(v)) ? null : Number(v));
const fmtM = (v) => {
  const n = num(v);
  if (n == null) return "—";
  return `${(n / 1_000_000).toLocaleString(undefined, { maximumFractionDigits: 2, minimumFractionDigits: 0 })} M`;
};
const fmtInt = (v) => { const n = num(v); return n == null ? "—" : n.toLocaleString(); };
const fmt2 = (v) => { const n = num(v); return n == null ? "—" : n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }); };

// ---- heat color helper for cells ----
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const heatCell = (value, avg, { higherIsBetter = true } = {}) => {
  const v = num(value), a = num(avg);
  if (v == null || a == null) return "transparent";
  const rel = (v - a) / (Math.abs(a) || 1);
  const signed = higherIsBetter ? rel : -rel;
  const mag = clamp(Math.abs(signed) / 1.5, 0, 1);
  const alpha = 0.10 + mag * 0.35;
  if (signed >= 0) return `rgba(46, 204, 113, ${alpha})`;
  const hue = 50 - 45 * mag;
  return `hsla(${hue}, 85%, 60%, ${alpha})`;
};
const fmtBPATP = (raw) => { const n = num(raw); if (n == null) return "—"; return fmt2(n * 1000); };
const kdColor = (v) => { const n = num(v); if (n == null) return undefined; if (n < 1) return "#e74c3c"; if (n >= 1) return "#27ae60"; return undefined; };

// ---- date helpers (UTC) ----
const ymd = (d) => (d instanceof Date ? d.toISOString().slice(0, 10) : String(d ?? ""));
const addDays = (dStr, n) => { const d = new Date(dStr + "T00:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return ymd(d); };
const todayUTC = () => ymd(new Date());

/* ============================================================================
   APP ROOT (Tab switcher + route to the correct tab content)
   ============================================================================ */

   export default function App() {
  const [tab, setTab] = useState("conquest"); // "conquest" | "player"
  const [darkMode, setDarkMode] = useState(true); // Default to dark mode
  const theme = getTheme(darkMode);

  // Allow the admin page to short-circuit
  const isAdminPage = window.location.pathname.toLowerCase().includes("/admin");
  if (isAdminPage) return <ServerAdministrationPage apiBase={API_BASE} />;

  return (
    <div style={{ 
      background: theme.bgPrimary, 
      color: theme.textPrimary, 
      minHeight: "100vh", 
      transition: "all 0.3s ease",
      fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif"
    }}>
      {/* Modern Header */}
      <div style={{ 
        background: `linear-gradient(135deg, ${theme.bgSecondary} 0%, ${theme.bgTertiary} 100%)`,
        borderBottom: `1px solid ${theme.borderColor}`,
        padding: "20px 0",
        boxShadow: "0 1px 3px rgba(0,0,0,0.1)"
      }}>
        <div style={{ padding: "0 20px", maxWidth: 1700, margin: "0 auto" }}>
          <div style={{ display: "flex", gap: 20, justifyContent: "space-between", alignItems: "center" }}>
            <div>
              <h1 style={{ margin: 0, fontSize: 28, fontWeight: 700, color: theme.textPrimary }}>
                ⚔️ Warpath Conquest Tracker
              </h1>
              <p style={{ margin: "4px 0 0 0", fontSize: 14, color: theme.textSecondary }}>
                GOTH Family Alliance Management
              </p>
            </div>
            <button
              onClick={() => setDarkMode(!darkMode)}
              style={{
                padding: "10px 16px",
                borderRadius: 8,
                border: `1px solid ${theme.borderColor}`,
                background: theme.bgSecondary,
                color: theme.textPrimary,
                cursor: "pointer",
                fontSize: 14,
                fontWeight: 500,
                transition: "all 0.2s ease",
                display: "flex",
                alignItems: "center",
                gap: 8
              }}
              onMouseOver={(e) => { e.currentTarget.style.background = theme.bgTertiary; }}
              onMouseOut={(e) => { e.currentTarget.style.background = theme.bgSecondary; }}
            >
              {darkMode ? "☀️ Light Mode" : "🌙 Dark Mode"}
            </button>
          </div>
        </div>
      </div>

      <div style={{ padding: "20px", maxWidth: 1700, margin: "0 auto" }}>
        {/* Modern Tab Navigation */}
        <div className="no-print" style={{ 
          display: "flex", 
          gap: 12, 
          marginBottom: 24,
          borderBottom: `2px solid ${theme.borderColor}`,
          paddingBottom: 16
        }}>
          <button
            onClick={() => setTab("conquest")}
            style={{
              padding: "10px 20px",
              borderRadius: 8,
              border: "none",
              background: tab === "conquest" ? theme.accentColor : "transparent",
              color: tab === "conquest" ? "#fff" : theme.textSecondary,
              cursor: "pointer",
              fontSize: 15,
              fontWeight: 600,
              transition: "all 0.2s ease",
              position: "relative",
              overflow: "hidden"
            }}
            onMouseOver={(e) => {
              if (tab !== "conquest") {
                e.currentTarget.style.color = theme.textPrimary;
                e.currentTarget.style.background = theme.bgTertiary;
              }
            }}
            onMouseOut={(e) => {
              if (tab !== "conquest") {
                e.currentTarget.style.color = theme.textSecondary;
                e.currentTarget.style.background = "transparent";
              }
            }}
          >
            📊 Conquest Tracker
          </button>
          <button
            onClick={() => setTab("player")}
            style={{
              padding: "10px 20px",
              borderRadius: 8,
              border: "none",
              background: tab === "player" ? theme.accentColor : "transparent",
              color: tab === "player" ? "#fff" : theme.textSecondary,
              cursor: "pointer",
              fontSize: 15,
              fontWeight: 600,
              transition: "all 0.2s ease"
            }}
            onMouseOver={(e) => {
              if (tab !== "player") {
                e.currentTarget.style.color = theme.textPrimary;
                e.currentTarget.style.background = theme.bgTertiary;
              }
            }}
            onMouseOut={(e) => {
              if (tab !== "player") {
                e.currentTarget.style.color = theme.textSecondary;
                e.currentTarget.style.background = "transparent";
              }
            }}
          >
            👤 Player Tracker
          </button>
        </div>

        {tab === "conquest" ? <ConquestTab theme={theme} /> : <PlayerTab theme={theme} />}
      </div>
    </div>
  );
}

/* ============================================================================
   CONQUEST TAB
   Blocks:
     C.1  State
     C.2  Logging & Print helpers
     C.3  Helpers (conquest defaults, apply dates)
     C.4  Data fetchers (conquests, tracked alliances, report)
     C.5  Derived data (decorate, sorting)
     C.6  UI (controls, quick ranges, print/export, table, log)
   ============================================================================ */
function ConquestTab({ theme }) {
  /* ===== C.1 — STATE (all state specific to Conquest tab) ===== */
  // core
  const [loading, setLoading] = useState(false);         // used by Run button
  const [conquests, setConquests] = useState([]);
  const [selectedConqId, setSelectedConqId] = useState(null);
  const [battleTime, setBattleTime] = useState(true);    // true = end-2 days
  const [quickRange, setQuickRange] = useState("");

  // alliance selection with three allies
  const [alliances, setAlliances] = useState([
    { id: 57021, name: "Clan_GothicGOTH" },
    { id: 783335, name: "ManUtd.MU" },
    { id: 2240932, name: "Warlords&KnightsWRK" }
  ]);
  const [alliId, setAlliId] = useState(57021);

  // date selectors
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [deltaEnd, setDeltaEnd] = useState("");          // optional

  // paging + search
  const [limit, setLimit] = useState(200);
  const [q, setQ] = useState("");

  // data payload
  const [rows, setRows] = useState([]);
  const [avg, setAvg] = useState(null);
  const [resolved, setResolved] = useState({ start: "", end: "", prev: "" });

  // sorting
  const [sortKey, setSortKey] = useState(null);
  const [sortDir, setSortDir] = useState("desc");

  // log window
  const [logOpen, setLogOpen] = useState(false);
  const [logs, setLogs] = useState([]);
  const log = useCallback((msg) => setLogs((L) => [`${new Date().toLocaleString()}: ${msg}`, ...L].slice(0, 200)), []);

  // Add this near the other derived values in ConquestTab
  const selectedConquestObj = useMemo(
    () => conquests.find((c) => c.conquest_id === selectedConqId) || null,
    [conquests, selectedConqId]
  );


  /* ===== C.2 — PRINT (unchanged behavior) ===== */
  const triggerPrint = (mode, { fit = false, orientation = "portrait" } = {}) => {
    const classes = ["printing"];
    classes.push(mode === "public" ? "print-public" : "print-admin");
    if (fit) classes.push("print-fit");
    if (orientation === "landscape") classes.push("print-landscape");
    document.body.classList.add(...classes);
    const cleanup = () => {
      document.body.classList.remove("printing", "print-public", "print-admin", "print-fit", "print-landscape");
      window.removeEventListener("afterprint", cleanup);
    };
    window.addEventListener("afterprint", cleanup);
    setTimeout(() => window.print(), 0);
  };

  /* ===== C.3 — HELPERS (default conquest selection + apply dates) ===== */
  const pickDefaultConquestId = useCallback((list) => {
    if (!list?.length) return null;
    const t = todayUTC();
    // prefer latest that has already started (or just finished)
    const nonFuture = list.filter((c) => c.start_date <= t);
    if (nonFuture.length) {
      nonFuture.sort((a, b) => (a.start_date < b.start_date ? 1 : -1));
      return nonFuture[0].conquest_id;
    }
    // otherwise earliest upcoming (should be rare)
    const sorted = [...list].sort((a, b) => (a.start_date > b.start_date ? 1 : -1));
    return sorted[0].conquest_id;
  }, []);

  const applyConquestDates = useCallback((c, useBattle) => {
    if (!c) return;
    const s = c.start_date;
    const e = useBattle ? addDays(c.end_date, -2) : c.end_date; // battle time = end-2
    setStart(s);
    setEnd(e);
    setDeltaEnd("");
    setQuickRange("");
  }, []);

  /* ===== C.4 — FETCHERS (conquests, tracked alliances, report) ===== */

  // C.4.a — Conquests list (no fallback to "last X days")
  const fetchConquests = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE}/admin/conquests`, { headers: { Accept: "application/json" } });
      const data = await res.json();
      const list = Array.isArray(data?.items || data) ? (data.items || data) : [];

      const norm = list
        .map((c) => ({ ...c, start_date: ymd(c.start_date), end_date: ymd(c.end_date) }))
        .sort((a, b) => (a.start_date < b.start_date ? 1 : -1));

      setConquests(norm);

      const defId = pickDefaultConquestId(norm);
      if (defId != null) {
        setSelectedConqId(defId);
        const c = norm.find((x) => x.conquest_id === defId);
        if (c) applyConquestDates(c, battleTime);
      }
    } catch (e) {
      log(`Error fetching conquests: ${e?.message || e}`);
    }
  }, [applyConquestDates, battleTime, log, pickDefaultConquestId]);

  // C.4.b — Tracked alliances (active + conquest-specific overrides)
  const fetchTrackedAlliances = useCallback(async (conqId) => {
    try {
      const url = `${API_BASE}/admin/tracked-alliances?active=1&page_size=200`;
      const res = await fetch(url, { headers: { Accept: "application/json" } });
      const data = await res.json();
      const items = Array.isArray(data?.items || data) ? (data.items || data) : [];

      const relevant = items.filter((r) => r.track_status === true && (r.conquest_id == null || r.conquest_id === conqId));

      const map = new Map();
      for (const r of relevant) {
        const id = Number(r.alliance_id);
        const existing = map.get(id);
        if (!existing || (existing.conquest_id == null && r.conquest_id != null)) map.set(id, r);
      }
      // Ensure the three default allies are in the list
      const defaultAllies = [
        { alliance_id: 57021, alliance_name: "Clan_GothicGOTH", conquest_id: null, track_status: true },
        { alliance_id: 783335, alliance_name: "ManUtd.MU", conquest_id: null, track_status: true },
        { alliance_id: 2240932, alliance_name: "Warlords&KnightsWRK", conquest_id: null, track_status: true }
      ];
      for (const defaultAlly of defaultAllies) {
        if (!map.has(defaultAlly.alliance_id)) map.set(defaultAlly.alliance_id, defaultAlly);
      }

      const opts = Array.from(map.values())
        .map((r) => ({ id: Number(r.alliance_id), name: r.alliance_name || String(r.alliance_id) }))
        .sort((a, b) => (a.name > b.name ? 1 : -1));

      setAlliances(opts);
      if (!opts.find((a) => a.id === alliId)) setAlliId(57021);
    } catch (e) {
      log(`Error fetching tracked alliances: ${e?.message || e}`);
      setAlliances((prev) => (prev?.length ? prev : [
        { id: 57021, name: "Clan_GothicGOTH" },
        { id: 783335, name: "ManUtd.MU" },
        { id: 2240932, name: "Warlords&KnightsWRK" }
      ]));
    }
  }, [alliId, log]);

  // C.4.c — Report (End clamped; prefer keeping End if it has data; grace Start forward first; then End back + Start forward)
  // - If user didn't set delta, we keep delta = end-1 for each attempt.
  // - Header shows the EFFECTIVE dates that produced data.
  // C.4.c — Report (fast probes: step-back for END, binary search for START)
  // C.4.c — Report (simple, two-stage: fix END, then fix START; no end re-probes)
  const fetchRange = useCallback(async () => {
    // ---- helpers ----
    const probe = async (s, e, dlt, limit1 = true) => {
      const params = new URLSearchParams({
        mode: "progress",
        alliances: String(alliId),
        page: "1",
        limit: limit1 ? "1" : String(limit),
      });
      if (s) params.set("start", s);
      if (e) params.set("end", e);
      if (dlt) params.set("delta_end", dlt);
      if (q) params.set("q", q);

      const url = `${API_BASE}/reports/generateReport?${params.toString()}`;
      const res = await fetch(url, { headers: { Accept: "application/json" } });
      let data = null;
      try { data = res.ok ? await res.json() : null; } catch (_) {}
      const count = Array.isArray(data?.items) ? data.items.length : 0;
      log(`Fetched report: ${url} • items=${count}`);
      return { ok: res.ok, data, count };
    };

    try {
      setLoading(true);

      // Desired window
      const today = todayUTC();
      const desiredStart = start || today;
      const desiredEndRaw = end || today;
      let desiredEnd = desiredEndRaw > today ? today : desiredEndRaw;

      // Decide delta (fixed for the whole run)
      const fixedDelta = (deltaEnd && deltaEnd.trim()) ? deltaEnd.trim() : addDays(desiredEnd, -1);

      // ---------- Stage 1: lock END (walk back only) ----------
      // Try end = desiredEnd, desiredEnd-1, -2, ... up to 14 days (stop at first hit).
      let endFound = null;
      for (let step = 0; step <= 14; step += 1) {
        const tryEnd = addDays(desiredEnd, -step);
        if (tryEnd < "1970-01-01") break;
        const r = await probe(tryEnd, tryEnd, addDays(tryEnd, -1)); // single-day to confirm data on end
        if (r.ok && r.count > 0) { endFound = tryEnd; break; }
        // Guard: if we crossed below desiredStart, we still keep going up to 14 days total; if nothing, we’ll bail later.
      }

      // If no END found at all, there’s nothing near the requested window
      if (!endFound) {
        setRows([]); setAvg(null);
        setResolved({ start: desiredStart, end: desiredEnd, prev: fixedDelta });
        return;
      }

      // Fix delta: user value or endFound-1 if user didn't set it
      const effectiveDelta = (deltaEnd && deltaEnd.trim()) ? fixedDelta : addDays(endFound, -1);

      // ---------- Stage 2: fix START (keep END fixed; no more end changes) ----------
      // First try with user's desired start (cheap 1-row probe for existence)
      let startFound = desiredStart;
      {
        const r = await probe(desiredStart, endFound, effectiveDelta, true);
        if (!(r.ok && r.count > 0)) {
          // Walk start backward in a few jumps to avoid dozens of calls
          // Jumps chosen to be quick but not too coarse.
          const jumps = [1, 3, 7, 14, 21, 28];
          let hit = false;
          for (const j of jumps) {
            const tryStart = addDays(desiredStart, -j);
            if (tryStart < "1970-01-01") break;
            const r2 = await probe(tryStart, endFound, effectiveDelta, true);
            if (r2.ok && r2.count > 0) {
              startFound = tryStart;
              hit = true;
              break;
            }
          }
          if (!hit) {
            // Nothing with these jumps. As a last resort, try a larger backoff window once.
            const tryStart = addDays(desiredStart, -60);
            const r3 = await probe(tryStart, endFound, effectiveDelta, true);
            if (r3.ok && r3.count > 0) startFound = tryStart;
            else {
              setRows([]); setAvg(null);
              setResolved({ start: desiredStart, end: endFound, prev: effectiveDelta });
              return;
            }
          }
        }
      }

      // ---------- Final full fetch (with rows) ----------
      const final = await probe(startFound, endFound, effectiveDelta, false);
      if (!(final.ok)) {
        setRows([]); setAvg(null);
        setResolved({ start: startFound, end: endFound, prev: effectiveDelta });
        return;
      }
      setResolved({
        start: final.data?.resolved_start || startFound,
        end:   final.data?.resolved_end   || endFound,
        prev:  final.data?.resolved_prev_end || effectiveDelta,
      });
      setRows(Array.isArray(final.data?.items) ? final.data.items : []);
      setAvg(final.data?.averages || null);
    } catch (e) {
      log(`Error fetching report: ${e?.message || e}`);
      setRows([]); setAvg(null);
    } finally {
      setLoading(false);
    }
  }, [alliId, deltaEnd, end, limit, log, q, start]);


  // C.4.d — Effects: bootstrap + auto-run once when dates are ready
  useEffect(() => { fetchConquests(); }, [fetchConquests]);
  useEffect(() => { fetchTrackedAlliances(selectedConqId); }, [fetchTrackedAlliances, selectedConqId]);

  const [didInitialRun, setDidInitialRun] = useState(false);
  useEffect(() => {
    if (!didInitialRun && start && end && alliId) {
      setDidInitialRun(true);
      fetchRange();
    }
  }, [didInitialRun, start, end, alliId, fetchRange]);

  /* ===== C.5 — DERIVED DATA (decorate, sorting) ===== */
  const decorated = useMemo(() => {
    if (!rows.length) return [];
    const norm = rows.map((r) => {
      const bpRank = num(r.bp_ranking ?? r.rank_bp ?? r.bp_rank_period);
      const bpChange = num(r.bp_ranking_change ?? r.ranking_change ?? r.rank_bp_delta);
      let computedChange = null;
      if (r.bp_rank_period != null && r.bp_rank_delta != null) {
        const prev = num(r.bp_rank_delta), curr = num(r.bp_rank_period);
        if (prev != null && curr != null) computedChange = prev - curr;
      }
      const finalChange = computedChange != null ? computedChange : bpChange;
      const bpForRank = num(r.bp_per_power ?? r.bp_per_atp ?? r.bp_atp);
      return { ...r, rank_bp: bpRank, rank_bp_delta: finalChange, __bpForRank: bpForRank };
    });
    const haveServerRank = norm.some((r) => r.rank_bp != null);
    if (haveServerRank) return norm;
    const sorted = [...norm].map((r, i) => ({ ...r, __idx: i })).sort((a, b) => (b.__bpForRank ?? -Infinity) - (a.__bpForRank ?? -Infinity));
    const rankMap = new Map(); sorted.forEach((r, idx) => rankMap.set(r.__idx, idx + 1));
    return norm.map((r, i) => ({ ...r, rank_bp: rankMap.get(i) ?? null, rank_bp_delta: null }));
  }, [rows]);

  const allianceLabel = useMemo(() => {
    const found = alliances.find((a) => a.id === Number(alliId));
    return found ? `${found.name} (${found.id})` : String(alliId);
  }, [alliances, alliId]);

  const withDerived = useMemo(() => decorated.map((r) => {
    const deltaKD = r?.delta_death_per_day && r.delta_death_per_day !== 0
      ? (num(r.delta_kills_per_day) || 0) / num(r.delta_death_per_day)
      : null;
    return { ...r, __deltaKD: deltaKD };
  }), [decorated]);

  const getSortValue = (row, key) => {
    switch (key) {
      case "rank_bp": return num(row.rank_bp);
      case "rank_bp_delta": return num(row.rank_bp_delta);
      case "rank_kills": return num(row.rank_kills ?? row.rank_kills_period ?? row.rank_kills_current);
      case "rank_delta": return num(row.rank_delta);
      case "nick": return (row.nick || "").toLowerCase();
      case "player_id": return num(row.player_id);
      case "end_maxpower": return num(row.end_maxpower);
      case "bp_metric": return num(row.bp_per_power ?? row.bp_per_atp ?? row.bp_atp);
      case "period_kills": return num(row.period_kills);
      case "period_death": return num(row.period_death);
      case "kd_ratio": return num(row.kd_ratio);
      case "delta_kills_per_day": return num(row.delta_kills_per_day);
      case "delta_death_per_day": return num(row.delta_death_per_day);
      case "delta_kd": return num(row.__deltaKD);
      case "period_score": return num(row.period_score);
      case "period_farm": return num(row.period_farm);
      case "delta_farm_per_day": return num(row.delta_farm_per_day ?? row.delta_farmed);
      case "power_increment": return num(row.period_growth ?? row.power_increment);
      default: return null;
    }
  };

  const sortedRows = useMemo(() => {
    const data = [...withDerived];
    if (!sortKey) return data;
    const dir = sortDir === "asc" ? 1 : -1;
    data.sort((a, b) => {
      const va = getSortValue(a, sortKey), vb = getSortValue(b, sortKey);
      if (typeof va === "string" || typeof vb === "string") {
        const sa = (va ?? "").toString(), sb = (vb ?? "").toString();
        if (sa === sb) return 0; return sa > sb ? dir : -dir;
      }
      const na = num(va), nb = num(vb);
      if (na == null && nb == null) return 0;
      if (na == null) return 1;
      if (nb == null) return -1;
      if (na === nb) return 0;
      return na > nb ? dir : -dir;
    });
    return data;
  }, [withDerived, sortKey, sortDir]);

  const makeSorter = (key) => () => { if (sortKey === key) setSortDir((d) => (d === "asc" ? "desc" : "asc")); else { setSortKey(key); setSortDir("desc"); } };
  const sortIndicator = (key) => (sortKey === key ? (sortDir === "asc" ? "▲" : "▼") : "");

  /* ===== C.6 — UI RENDER (controls, actions, summaries, table, log) ===== */

  return (
    <>
      {/* Dynamic Dark Mode CSS with Modern Styles */}
      <style>{`
        * { box-sizing: border-box; }
        :root {
          --bg-primary: ${theme.bgPrimary};
          --bg-secondary: ${theme.bgSecondary};
          --bg-tertiary: ${theme.bgTertiary};
          --text-primary: ${theme.textPrimary};
          --text-secondary: ${theme.textSecondary};
          --border-color: ${theme.borderColor};
          --border-color-light: ${theme.borderColorLight};
          --accent-color: ${theme.accentColor};
        }
        body { 
          background-color: var(--bg-primary); 
          color: var(--text-primary);
          margin: 0;
          padding: 0;
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
        }
        table { background-color: var(--bg-primary); }
        table tbody tr:nth-child(even) { background-color: ${theme.isDark ? "#1a1f26" : "#f9fafb"}; }
        table tbody tr:hover { background-color: ${theme.isDark ? "#252d36" : "#f3f4f6"}; }
        input, select, textarea { 
          background-color: var(--bg-secondary); 
          color: var(--text-primary); 
          border-color: var(--border-color);
          transition: all 0.2s ease;
        }
        input:focus, select:focus, textarea:focus {
          border-color: var(--accent-color);
          box-shadow: 0 0 0 3px ${theme.isDark ? "rgba(59, 130, 246, 0.1)" : "rgba(37, 99, 235, 0.1)"};
          outline: none;
        }
        button:not(:disabled) {
          transition: all 0.2s ease;
        }
        button:not(:disabled):hover {
          transform: translateY(-1px);
        }
        @media print {
          body { -webkit-print-color-adjust: exact; print-color-adjust: exact; background-color: white; }
          .no-print { display: none !important; }
          .table-wrap { border: 0 !important; }
          table { font-size: 11px !important; background-color: white; }
          thead th { position: static !important; background-color: #f3f4f6; }
          tr, td, th { color: black !important; background-color: white !important; }
          body.print-public .col-deaths,
          body.print-public .col-delta-deaths,
          body.print-public .col-kd,
          body.print-public .col-delta-kd { display:none !important; }
          body.print-fit .table-wrap { overflow: visible !important; }
          body.print-fit td, body.print-fit th { white-space: normal !important; word-break: break-word !important; }
          body.print-fit table { font-size: 10px !important; }
          body.print-fit .scale-on-fit { transform: scale(0.85); transform-origin: top left; width: calc(100% / 0.85); }
          @page { margin: 10mm; }
          body.print-landscape @page { size: A4 landscape; }
        }
      `}</style>

      {/* PRINT CSS (scoped) */}
      <style>{`
        @media print {
          body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
          .no-print { display: none !important; }
          .table-wrap { border: 0 !important; }
          table { font-size: 11px !important; }
          thead th { position: static !important; }
          body.print-public .col-deaths,
          body.print-public .col-delta-deaths,
          body.print-public .col-kd,
          body.print-public .col-delta-kd { display:none !important; }
          body.print-fit .table-wrap { overflow: visible !important; }
          body.print-fit td, body.print-fit th { white-space: normal !important; word-break: break-word !important; }
          body.print-fit table { font-size: 10px !important; }
          body.print-fit .scale-on-fit { transform: scale(0.85); transform-origin: top left; width: calc(100% / 0.85); }
          @page { margin: 10mm; }
          body.print-landscape @page { size: A4 landscape; }
        }
      `}</style>

      {/* Heading + resolved range */}
      <h2 style={{ textAlign: "center", marginBottom: 8, marginTop: 0, color: theme.textPrimary, fontSize: 24, fontWeight: 700 }}>
        📈 Alliance Conquest Report
      </h2>
      <div style={{ textAlign: "center", color: theme.textSecondary, marginBottom: 8, fontSize: 14 }}>
        Date Range: <span style={{ color: theme.textPrimary, fontWeight: 600 }}>{resolved.start || "—"}</span> → <span style={{ color: theme.textPrimary, fontWeight: 600 }}>{resolved.end || "—"}</span>
      </div>
      <div style={{ textAlign: "center", color: theme.textSecondary, marginBottom: 16, fontSize: 13 }}>
        <em>Comparing each player to the alliance average for the selected period</em>
      </div>

      {/* Controls Row */}
      <div
        className="no-print"
        style={{
          display: "grid",
          gridTemplateColumns: "260px 220px 150px 150px 150px 1fr 110px auto",
          columnGap: 12,
          rowGap: 10,
          alignItems: "end",
          marginBottom: 6
        }}
      >
        {/* Conquest select */}
        <div>
          <div style={{ fontSize: 13, fontWeight: 500, color: theme.textSecondary, marginBottom: 6 }}>📅 Conquest</div>
          <select
            value={selectedConqId ?? ""}
            onChange={(e) => {
              const id = e.target.value ? Number(e.target.value) : null;
              setSelectedConqId(id);
              if (id) {
                const c = conquests.find((x) => x.conquest_id === id);
                if (c) applyConquestDates(c, battleTime);
              }
            }}
            style={getSelectStyle(theme)}
          >
            <option value="">— manual dates —</option>
            {conquests.map((c) => (
              <option key={c.conquest_id} value={c.conquest_id}>{c.name}</option>
            ))}
          </select>
        </div>

        {/* Alliance select */}
        <div>
          <div style={{ fontSize: 13, fontWeight: 500, color: theme.textSecondary, marginBottom: 6 }}>Alliance</div>
          <select value={alliId} onChange={(e) => setAlliId(Number(e.target.value))} style={getSelectStyle(theme)} title={allianceLabel}>
            {alliances.map((a) => <option key={a.id} value={a.id}>{a.name} ({a.id})</option>)}
          </select>
        </div>

        {/* Start / End / Delta */}
        <div>
          <div style={{ fontSize: 13, fontWeight: 500, color: theme.textSecondary, marginBottom: 6 }}>Start Date</div>
          <input type="date" value={start} onChange={(e) => { setStart(e.target.value); setQuickRange(""); }} style={getInputStyle(theme)} />
        </div>
        <div>
          <div style={{ fontSize: 13, fontWeight: 500, color: theme.textSecondary, marginBottom: 6 }}>End Date</div>
          <input type="date" value={end} onChange={(e) => { setEnd(e.target.value); setQuickRange(""); }} style={getInputStyle(theme)} />
        </div>
        <div>
          <div style={{ fontSize: 13, fontWeight: 500, color: theme.textSecondary, marginBottom: 6 }}>Delta Date</div>
          <input type="date" value={deltaEnd} onChange={(e) => setDeltaEnd(e.target.value)} style={getInputStyle(theme)} />
        </div>

        {/* Search + page size */}
        <div>
          <div style={{ fontSize: 13, fontWeight: 500, color: theme.textSecondary, marginBottom: 6 }}>🔍 Search (nick or id)</div>
          <input type="text" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by player name or ID…" style={getInputStyle(theme)} />
        </div>
        <div>
          <div style={{ fontSize: 13, fontWeight: 500, color: theme.textSecondary, marginBottom: 6 }}>Page Size</div>
          <select value={limit} onChange={(e) => setLimit(Number(e.target.value))} style={getSelectStyle(theme)}>
            {[50, 100, 200, 300, 500].map((n) => <option key={n} value={n}>{n} rows</option>)}
          </select>
        </div>

        {/* ===== C.6 — Run / actions row (clicky button) ===== */}
        <div style={{ display: "flex", justifyContent: "flex-end" }}>
          <button
            onClick={fetchRange}
            disabled={loading}
            aria-busy={loading ? "true" : "false"}
            style={{
              padding: "12px 24px",
              borderRadius: 8,
              border: 0,
              minWidth: 110,
              background: loading ? `linear-gradient(135deg, #60a5fa 0%, #3b82f6 100%)` : `linear-gradient(135deg, ${theme.accentColor} 0%, ${theme.accentHover} 100%)`,
              color: "#fff",
              fontWeight: 600,
              fontSize: 14,
              boxShadow: loading ? "0 4px 12px rgba(59, 130, 246, 0.4)" : "0 2px 8px rgba(59, 130, 246, 0.25)",
              cursor: loading ? "progress" : "pointer",
              transition: "all 0.2s ease",
              textShadow: "0 1px 2px rgba(0,0,0,0.1)"
            }}
            onMouseEnter={(e) => {
              if (!loading) {
                e.currentTarget.style.boxShadow = "0 8px 16px rgba(59, 130, 246, 0.4)";
                e.currentTarget.style.transform = "translateY(-2px)";
              }
            }}
            onMouseLeave={(e) => {
              if (!loading) {
                e.currentTarget.style.boxShadow = "0 2px 8px rgba(59, 130, 246, 0.25)";
                e.currentTarget.style.transform = "translateY(0)";
              }
            }}
            onMouseDown={(e) => { if (!loading) e.currentTarget.style.transform = "translateY(0)"; }}
            onMouseUp={(e) => { if (!loading) e.currentTarget.style.transform = "translateY(-2px)"; }}
          >
            {loading ? "⏳ Running…" : "▶ Run Report"}
          </button>
        </div>
      </div>

      {/* Quick ranges + battle/full toggle (single row) */}
      <div className="no-print" style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center", marginBottom: 20, paddingTop: 16 }}>
        <div style={{ fontSize: 13, fontWeight: 600, color: theme.textSecondary }}>Quick Ranges:</div>
        <button onClick={() => { const t = todayUTC(); setStart(addDays(t, -13)); setEnd(t); setQuickRange("2w"); setSelectedConqId(null); }}
                style={{ padding: "8px 14px", borderRadius: 6, border: `1.5px solid ${quickRange === "2w" ? theme.accentColor : theme.borderColor}`, background: quickRange === "2w" ? theme.accentColor : "transparent", color: quickRange === "2w" ? "#fff" : theme.textSecondary, fontWeight: 500, cursor: "pointer", transition: "all 0.2s ease" }}>
          📅 2 weeks
        </button>
        <button onClick={() => { const t = todayUTC(); setStart(addDays(t, -89)); setEnd(t); setQuickRange("3m"); setSelectedConqId(null); }}
                style={{ padding: "8px 14px", borderRadius: 6, border: `1.5px solid ${quickRange === "3m" ? theme.accentColor : theme.borderColor}`, background: quickRange === "3m" ? theme.accentColor : "transparent", color: quickRange === "3m" ? "#fff" : theme.textSecondary, fontWeight: 500, cursor: "pointer", transition: "all 0.2s ease" }}>
          📅 3 months
        </button>
        <button onClick={() => { const t = todayUTC(); setStart(addDays(t, -179)); setEnd(t); setQuickRange("6m"); setSelectedConqId(null); }}
                style={{ padding: "8px 14px", borderRadius: 6, border: `1.5px solid ${quickRange === "6m" ? theme.accentColor : theme.borderColor}`, background: quickRange === "6m" ? theme.accentColor : "transparent", color: quickRange === "6m" ? "#fff" : theme.textSecondary, fontWeight: 500, cursor: "pointer", transition: "all 0.2s ease" }}>
          📅 6 months
        </button>

        <div style={{ width: 2, height: 24, background: theme.borderColor, margin: "0 8px" }} />

        <div style={{ fontSize: 13, fontWeight: 600, color: theme.textSecondary }}>Time Mode:</div>
        <button onClick={() => { setBattleTime(true); if (selectedConquestObj) applyConquestDates(selectedConquestObj, true); }}
                style={{ padding: "8px 14px", borderRadius: 6, border: `1.5px solid ${battleTime ? theme.accentColor : theme.borderColor}`, background: battleTime ? theme.accentColor : "transparent", color: battleTime ? "#fff" : theme.textSecondary, fontWeight: 500, cursor: "pointer", transition: "all 0.2s ease" }}>
          ⚔️ Battle Time
        </button>
        <button onClick={() => { setBattleTime(false); if (selectedConquestObj) applyConquestDates(selectedConquestObj, false); }}
                style={{ padding: "8px 14px", borderRadius: 6, border: `1.5px solid ${!battleTime ? theme.accentColor : theme.borderColor}`, background: !battleTime ? theme.accentColor : "transparent", color: !battleTime ? "#fff" : theme.textSecondary, fontWeight: 500, cursor: "pointer", transition: "all 0.2s ease" }}>
          📊 Full Time
        </button>
      </div>

      {/* Print / Export row */}
      <div className="no-print" style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginBottom: 20 }}>
        <button onClick={() => triggerPrint("admin", { fit: true })} style={{ padding: "10px 16px", background: theme.successColor, color: "#fff", border: 0, borderRadius: 6, fontWeight: 600, cursor: "pointer", transition: "all 0.2s ease" }} title="Full table for Admin/R4 (auto fit)">
          🖨️ Print (Admin)
        </button>
        <button onClick={() => triggerPrint("public")} style={{ padding: "10px 16px", background: theme.accentColor, color: "#fff", border: 0, borderRadius: 6, fontWeight: 600, cursor: "pointer", transition: "all 0.2s ease" }} title="Hides Deaths, Δ Deaths, K/D, Δ K/D">
          🖨️ Print (Public)
        </button>
        <ExportCSVButton rows={sortedRows} start={start} end={end} theme={theme} />
      </div>

      {/* Conquest name (only when dates match that conquest window) */}
      {useMemo(() => {
        const sc = selectedConquestObj;
        if (!sc) return null;
        const refStart = sc.start_date;
        const refEnd = battleTime ? addDays(sc.end_date, -2) : sc.end_date;
        const match = start === refStart && end === refEnd && !quickRange;
        return match ? (
          <div className="no-print" style={{ textAlign: "center", marginBottom: 8, color: theme.textSecondary }}>
            Conquest: <b>{sc.name}</b>
          </div>
        ) : null;
      }, [selectedConquestObj, battleTime, start, end, quickRange])}


      {/* Legend */}
      <div className="no-print" style={{ fontSize: 12, color: theme.textSecondary, margin: "6px 0 10px" }}>
        <b>Legend:</b>&nbsp; <b>Start</b> = beginning of the report window,&nbsp;
        <b>End</b> = end of the report window,&nbsp;
        <b>Delta date</b> = comparison window end (optional; defaults internally).
      </div>

      {/* Summary Cards - Modern Design */}
      <div style={{ display: "grid", gridTemplateColumns: "160px repeat(4, 1fr) 300px", gap: 12, alignItems: "stretch", marginBottom: 20 }}>
        <div style={{ border: `1.5px solid ${theme.borderColor}`, borderRadius: 8, overflow: "hidden", backgroundColor: theme.bgSecondary, boxShadow: "0 2px 8px rgba(0,0,0,0.1)" }}>
          <div style={{ background: `linear-gradient(135deg, ${theme.accentColor} 0%, ${theme.accentHover} 100%)`, padding: "10px 12px", color: "#fff", fontWeight: 700, fontSize: 13 }}>📊 Averages</div>
          <div style={{ padding: "10px 12px", borderTop: `1px solid ${theme.borderColor}`, color: theme.textSecondary, fontSize: 12, fontWeight: 500 }}>Period Avg:</div>
          <div style={{ padding: "10px 12px", borderTop: `1px solid ${theme.borderColor}`, color: theme.textSecondary, fontSize: 12, fontWeight: 500 }}>Delta Avg:</div>
        </div>
        <div style={{ border: `1.5px solid ${theme.borderColor}`, borderRadius: 8, overflow: "hidden", backgroundColor: theme.bgSecondary, boxShadow: "0 2px 8px rgba(0,0,0,0.1)" }}>
          <div style={{ background: `linear-gradient(135deg, ${theme.accentColor} 0%, ${theme.accentHover} 100%)`, padding: "10px 12px", color: "#fff", fontWeight: 700, fontSize: 13 }}>⚔️ Kills</div>
          <div style={{ padding: "10px 12px", borderTop: `1px solid ${theme.borderColor}`, color: theme.textPrimary, fontWeight: 600, textAlign: "center" }}>{fmtInt(avg?.avg_period_kills)}</div>
          <div style={{ padding: "10px 12px", borderTop: `1px solid ${theme.borderColor}`, color: theme.accentColor, fontWeight: 600, textAlign: "center" }}>+{fmtInt(avg?.avg_delta_perday_kills)}</div>
        </div>
        <div style={{ border: `1.5px solid ${theme.borderColor}`, borderRadius: 8, overflow: "hidden", backgroundColor: theme.bgSecondary, boxShadow: "0 2px 8px rgba(0,0,0,0.1)" }}>
          <div style={{ background: `linear-gradient(135deg, #ef4444 0%, #f87171 100%)`, padding: "10px 12px", color: "#fff", fontWeight: 700, fontSize: 13 }}>💀 Deaths</div>
          <div style={{ padding: "10px 12px", borderTop: `1px solid ${theme.borderColor}`, color: theme.textPrimary, fontWeight: 600, textAlign: "center" }}>{fmtInt(avg?.avg_period_death)}</div>
          <div style={{ padding: "10px 12px", borderTop: `1px solid ${theme.borderColor}`, color: "#ef4444", fontWeight: 600, textAlign: "center" }}>+{fmtInt(avg?.avg_delta_perday_death)}</div>
        </div>
        <div style={{ border: `1.5px solid ${theme.borderColor}`, borderRadius: 8, overflow: "hidden", backgroundColor: theme.bgSecondary, boxShadow: "0 2px 8px rgba(0,0,0,0.1)" }}>
          <div style={{ background: `linear-gradient(135deg, #f59e0b 0%, #fbbf24 100%)`, padding: "10px 12px", color: "#fff", fontWeight: 700, fontSize: 13 }}>⭐ Score</div>
          <div style={{ padding: "10px 12px", borderTop: `1px solid ${theme.borderColor}`, color: theme.textPrimary, fontWeight: 600, textAlign: "center" }}>{fmtM(avg?.avg_period_score)}</div>
          <div style={{ padding: "10px 12px", borderTop: `1px solid ${theme.borderColor}`, color: "#f59e0b", fontWeight: 600, textAlign: "center" }}>+{fmtM(avg?.avg_delta_perday_score)}</div>
        </div>
        <div style={{ border: `1.5px solid ${theme.borderColor}`, borderRadius: 8, overflow: "hidden", backgroundColor: theme.bgSecondary, boxShadow: "0 2px 8px rgba(0,0,0,0.1)" }}>
          <div style={{ background: `linear-gradient(135deg, #10b981 0%, #34d399 100%)`, padding: "10px 12px", color: "#fff", fontWeight: 700, fontSize: 13 }}>🌾 Farm</div>
          <div style={{ padding: "10px 12px", borderTop: `1px solid ${theme.borderColor}`, color: theme.textPrimary, fontWeight: 600, textAlign: "center" }}>{fmtM(avg?.avg_period_farm)}</div>
          <div style={{ padding: "10px 12px", borderTop: `1px solid ${theme.borderColor}`, color: "#10b981", fontWeight: 600, textAlign: "center" }}>+{fmtM(avg?.avg_delta_perday_farm)}</div>
        </div>
        <div style={{ border: `1.5px solid ${theme.borderColor}`, borderRadius: 8, overflow: "hidden", backgroundColor: theme.bgSecondary, boxShadow: "0 2px 8px rgba(0,0,0,0.1)" }}>
          <div style={{ background: `linear-gradient(135deg, #8b5cf6 0%, #a78bfa 100%)`, padding: "10px 12px", color: "#fff", fontWeight: 700, fontSize: 13 }}>🏛️ Alliance Stats</div>
          <div style={{ padding: "10px 12px", borderTop: `1px solid ${theme.borderColor}`, color: theme.textSecondary, fontSize: 12 }}><b>Avg ATP:</b><br/><span style={{ color: theme.textPrimary, fontWeight: 600 }}>{fmtM(avg?.avg_atp)}</span></div>
          <div style={{ padding: "10px 12px", borderTop: `1px solid ${theme.borderColor}`, color: theme.textSecondary, fontSize: 12 }}><b>BP/ATP:</b><br/><span style={{ color: theme.textPrimary, fontWeight: 600 }}>{fmt2((avg?.avg_bp_per_power ?? null) * 1000)}</span></div>
        </div>
      </div>

      {/* Data Table - Modern Style */}
      <div className="table-wrap" style={{ overflowX: "auto", border: `1.5px solid ${theme.borderColor}`, borderRadius: 8, backgroundColor: theme.bgPrimary, boxShadow: "0 4px 12px rgba(0,0,0,0.1)" }}>
        <div className="scale-on-fit">
          <table style={{ width: "100%", borderCollapse: "separate", borderSpacing: 0, fontSize: 13, backgroundColor: theme.bgPrimary, color: theme.textPrimary }}>
            <thead>
              <tr>
                <th style={{ ...getThBase({isDark: theme.isDark}), ...thClickable, background: `linear-gradient(135deg, ${theme.accentColor}22 0%, ${theme.accentColor}11 100%)`, fontWeight: 700 }} onClick={makeSorter("rank_bp")}>BP Rank {sortIndicator("rank_bp")}</th>
                <th style={{ ...getThBase({isDark: theme.isDark}), ...thClickable, background: `linear-gradient(135deg, ${theme.accentColor}22 0%, ${theme.accentColor}11 100%)`, fontWeight: 700 }} onClick={makeSorter("rank_bp_delta")}>Δ BP {sortIndicator("rank_bp_delta")}</th>
                <th style={{ ...getThBase({isDark: theme.isDark}), ...thClickable, background: `linear-gradient(135deg, ${theme.accentColor}22 0%, ${theme.accentColor}11 100%)`, fontWeight: 700 }} onClick={makeSorter("rank_kills")}>Kills Rank {sortIndicator("rank_kills")}</th>
                <th style={{ ...getThBase({isDark: theme.isDark}), ...thClickable, background: `linear-gradient(135deg, ${theme.accentColor}22 0%, ${theme.accentColor}11 100%)`, fontWeight: 700 }} onClick={makeSorter("rank_delta")}>Δ KR {sortIndicator("rank_delta")}</th>
                <th style={{ ...getThBase({isDark: theme.isDark}), ...thClickable, background: `linear-gradient(135deg, ${theme.accentColor}22 0%, ${theme.accentColor}11 100%)`, fontWeight: 700 }} onClick={makeSorter("nick")}>Player {sortIndicator("nick")}</th>
                <th style={{ ...getThBase({isDark: theme.isDark}), ...thClickable, background: `linear-gradient(135deg, ${theme.accentColor}22 0%, ${theme.accentColor}11 100%)`, fontWeight: 700 }} onClick={makeSorter("player_id")}>Player Id {sortIndicator("player_id")}</th>
                <th style={{ ...getThBase({isDark: theme.isDark}), ...thClickable, background: `linear-gradient(135deg, ${theme.accentColor}22 0%, ${theme.accentColor}11 100%)`, fontWeight: 700 }} onClick={makeSorter("end_maxpower")}>ATP {sortIndicator("end_maxpower")}</th>
                <th style={{ ...getThBase({isDark: theme.isDark}), ...thClickable, background: `linear-gradient(135deg, ${theme.accentColor}22 0%, ${theme.accentColor}11 100%)`, fontWeight: 700 }} onClick={makeSorter("bp_metric")}>BP/ATP {sortIndicator("bp_metric")}</th>
                <th style={{ ...getThBase({isDark: theme.isDark}), ...thClickable, background: `linear-gradient(135deg, ${theme.accentColor}22 0%, ${theme.accentColor}11 100%)`, fontWeight: 700 }} onClick={makeSorter("period_kills")}>Kills {sortIndicator("period_kills")}</th>
                <th className="col-deaths" style={{ ...getThBase({isDark: theme.isDark}), ...thClickable, background: `linear-gradient(135deg, ${theme.accentColor}22 0%, ${theme.accentColor}11 100%)`, fontWeight: 700 }} onClick={makeSorter("period_death")}>Deaths {sortIndicator("period_death")}</th>
                <th className="col-kd" style={{ ...getThBase({isDark: theme.isDark}), ...thClickable, background: `linear-gradient(135deg, ${theme.accentColor}22 0%, ${theme.accentColor}11 100%)`, fontWeight: 700 }} onClick={makeSorter("kd_ratio")}>K/D {sortIndicator("kd_ratio")}</th>
                <th style={{ ...getThBase({isDark: theme.isDark}), ...thClickable, background: `linear-gradient(135deg, ${theme.accentColor}22 0%, ${theme.accentColor}11 100%)`, fontWeight: 700 }} onClick={makeSorter("delta_kills_per_day")}>Δ Kills {sortIndicator("delta_kills_per_day")}</th>
                <th className="col-delta-deaths" style={{ ...getThBase({isDark: theme.isDark}), ...thClickable, background: `linear-gradient(135deg, ${theme.accentColor}22 0%, ${theme.accentColor}11 100%)`, fontWeight: 700 }} onClick={makeSorter("delta_death_per_day")}>Δ Deaths {sortIndicator("delta_death_per_day")}</th>
                <th className="col-delta-kd" style={{ ...getThBase({isDark: theme.isDark}), ...thClickable, background: `linear-gradient(135deg, ${theme.accentColor}22 0%, ${theme.accentColor}11 100%)`, fontWeight: 700 }} onClick={makeSorter("delta_kd")}>Δ K/D {sortIndicator("delta_kd")}</th>
                <th style={{ ...getThBase({isDark: theme.isDark}), ...thClickable, background: `linear-gradient(135deg, ${theme.accentColor}22 0%, ${theme.accentColor}11 100%)`, fontWeight: 700 }} onClick={makeSorter("period_score")}>Score {sortIndicator("period_score")}</th>
                <th style={{ ...getThBase({isDark: theme.isDark}), ...thClickable, background: `linear-gradient(135deg, ${theme.accentColor}22 0%, ${theme.accentColor}11 100%)`, fontWeight: 700 }} onClick={makeSorter("period_farm")}>Farmed {sortIndicator("period_farm")}</th>
                <th style={{ ...getThBase({isDark: theme.isDark}), ...thClickable, background: `linear-gradient(135deg, ${theme.accentColor}22 0%, ${theme.accentColor}11 100%)`, fontWeight: 700 }} onClick={makeSorter("delta_farm_per_day")}>Δ Farmed {sortIndicator("delta_farm_per_day")}</th>
                <th style={{ ...getThBase({isDark: theme.isDark}), ...thClickable, background: `linear-gradient(135deg, ${theme.accentColor}22 0%, ${theme.accentColor}11 100%)`, fontWeight: 700 }} onClick={makeSorter("power_increment")}>Growth (ATP) {sortIndicator("power_increment")}</th>
              </tr>
            </thead>
            <tbody>
              {sortedRows.map((r, idx) => {
                const kd = num(r.kd_ratio);
                return (
                  <tr key={r.player_id} style={{ 
                    backgroundColor: idx % 2 === 0 ? theme.bgPrimary : theme.bgSecondary,
                    transition: "all 0.2s ease",
                    borderTop: `1px solid ${theme.borderColor}`
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = theme.accentColor + "15";
                    e.currentTarget.style.boxShadow = "inset 0 0 0 1px " + theme.borderColor;
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = idx % 2 === 0 ? theme.bgPrimary : theme.bgSecondary;
                    e.currentTarget.style.boxShadow = "none";
                  }}>
                    <td style={{...getCell({isDark: theme.isDark})}}>{r.rank_bp ?? "—"}</td>
                    <td style={{ ...getCell({isDark: theme.isDark}), color: (r.rank_bp_delta ?? 0) < 0 ? "#ef4444" : "#10b981", fontWeight: 600 }}>
                      {r.rank_bp_delta == null || r.rank_bp_delta === 0 ? "—" : r.rank_bp_delta > 0 ? `+${r.rank_bp_delta}` : r.rank_bp_delta}
                    </td>
                    <td style={{...getCell({isDark: theme.isDark})}}>{r.rank_kills ?? "—"}</td>
                    <td style={{ ...getCell({isDark: theme.isDark}), color: (r.rank_delta ?? 0) < 0 ? "#ef4444" : "#10b981", fontWeight: 600 }}>
                      {r.rank_delta == null || r.rank_delta === 0 ? "—" : r.rank_delta > 0 ? `+${r.rank_delta}` : r.rank_delta}
                    </td>
                    <td style={{...getCell({isDark: theme.isDark}), fontWeight: 600 }}>{r.nick || "—"}</td>
                    <td style={{...getCell({isDark: theme.isDark})}}>{r.player_id ?? "—"}</td>
                    <td style={{...getCell({isDark: theme.isDark})}}>{fmtM(r.end_maxpower)}</td>
                    <td style={{...getCell({isDark: theme.isDark})}}>{fmtBPATP(r.bp_per_power ?? r.bp_per_atp ?? r.bp_atp)}</td>
                    <td style={{ ...getCell({isDark: theme.isDark}), background: heatCell(r.period_kills, avg?.avg_period_kills, { higherIsBetter: true }) }}>{fmtInt(r.period_kills)}</td>
                    <td className="col-deaths" style={{ ...getCell({isDark: theme.isDark}), background: heatCell(r.period_death, avg?.avg_period_death, { higherIsBetter: false }) }}>{fmtInt(r.period_death)}</td>
                    <td className="col-kd" style={{ ...getCell({isDark: theme.isDark}), color: kdColor(kd), fontWeight: 600 }}>{fmt2(kd)}</td>
                    <td style={{ ...getCell({isDark: theme.isDark}), background: heatCell(r.delta_kills_per_day, avg?.avg_delta_perday_kills, { higherIsBetter: true }) }}>{fmtInt(r.delta_kills_per_day)}</td>
                    <td className="col-delta-deaths" style={{ ...getCell({isDark: theme.isDark}), background: heatCell(r.delta_death_per_day, avg?.avg_delta_perday_death, { higherIsBetter: false }) }}>{fmtInt(r.delta_death_per_day)}</td>
                    <td className="col-delta-kd" style={{ ...getCell({isDark: theme.isDark}), color: kdColor(r.__deltaKD), fontWeight: 600 }}>{fmt2(r.__deltaKD)}</td>
                    <td style={{...getCell({isDark: theme.isDark})}}>{fmtM(r.period_score)}</td>
                    <td style={{...getCell({isDark: theme.isDark})}}>{fmtM(r.period_farm)}</td>
                    <td style={{...getCell({isDark: theme.isDark})}}>{fmtM(r.delta_farm_per_day ?? r.delta_farmed)}</td>
                    <td style={{...getCell({isDark: theme.isDark})}}>{fmtM(r.period_growth ?? r.power_increment)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Log window */}
      <div className="no-print" style={{ marginTop: 20 }}>
        <button onClick={() => setLogOpen((v) => !v)} style={{ padding: "8px 14px", borderRadius: 6, border: 0, background: logOpen ? theme.accentColor : theme.bgSecondary, color: logOpen ? "#fff" : theme.textPrimary, fontWeight: 600, cursor: "pointer", transition: "all 0.2s ease", boxShadow: "0 2px 6px rgba(0,0,0,0.1)" }}>
          {logOpen ? "🔽 Hide Log" : "🔎 Show Log"}
        </button>
        {logOpen && (
          <div style={{ marginTop: 12, border: `1.5px solid ${theme.borderColor}`, borderRadius: 8, padding: 12, maxHeight: 180, overflow: "auto", fontSize: 12, color: theme.textSecondary, backgroundColor: theme.bgSecondary, boxShadow: "inset 0 1px 3px rgba(0,0,0,0.1)" }}>
            {logs.length === 0 ? <div style={{ color: theme.textSecondary, fontStyle: "italic" }}>No messages.</div> : logs.map((l, i) => <div key={i} style={{ padding: "4px 0", borderBottom: i < logs.length - 1 ? `1px solid ${theme.borderColor}` : "none" }}>{l}</div>)}
          </div>
        )}
      </div>
    </>
  );
}

/* Small, dedicated CSV component (keeps C.6 tidy) */
function ExportCSVButton({ rows, start, end, theme }) {
  const onExport = useCallback(() => {
    const headers = [
      "rank_bp","rank_bp_delta","rank_kills","rank_delta","nick","player_id","end_maxpower","bp_metric",
      "period_kills","period_death","kd_ratio","delta_kills_per_day","delta_death_per_day","delta_kd",
      "period_score","period_farm","delta_farm_per_day","power_increment"
    ];
    const lines = [headers.join(",")];
    rows.forEach((r) => {
      const row = [
        r.rank_bp ?? "", r.rank_bp_delta ?? "",
        r.rank_kills ?? r.rank_kills_period ?? r.rank_kills_current ?? "",
        r.rank_delta ?? "",
        `"${(r.nick || "").replace(/"/g, '""')}"`,
        r.player_id ?? "",
        r.end_maxpower ?? "",
        r.bp_per_power ?? r.bp_per_atp ?? r.bp_atp ?? "",
        r.period_kills ?? "",
        r.period_death ?? "",
        r.kd_ratio ?? "",
        r.delta_kills_per_day ?? "",
        r.delta_death_per_day ?? "",
        r.__deltaKD ?? "",
        r.period_score ?? "",
        r.period_farm ?? "",
        r.delta_farm_per_day ?? r.delta_farmed ?? "",
        r.period_growth ?? r.power_increment ?? "",
      ];
      lines.push(row.join(","));
    });
    const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `conquest_report_${start || "start"}_${end || "end"}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }, [rows, start, end]);

  return (
    <button onClick={onExport} style={{ padding: "6px 10px", background: theme?.accentColor || "#185abc", color: "#fff", border: 0, borderRadius: 4 }} title="Export current table as CSV">
      Export CSV
    </button>
  );
}

/* ============================================================================
   PLAYER TAB — Latest snapshot, last 3 Conquests (cumulative trends),
   and 365-day history. Only selector: Player ID.
   ----------------------------------------------------------------------------
   Expected fast endpoints (use any names you prefer; adapt in fetchers):
     1) GET  ${API_BASE}/player/{pid}/latest
        -> { player_id, nick, server_id, alliance_name, atp, total_kills, kills_by_level:{1..}, total_deaths, total_score, bp_per_atp, ... }
     2) GET  ${API_BASE}/player/{pid}/last3-conquests
        -> [{ conquest_id, name, start_date: "YYYY-MM-DD", end_date: "YYYY-MM-DD" }, ...]
     3) GET  ${API_BASE}/player/{pid}/conquests/{conqId}/cumulative
        -> {
             series: [{ date:"YYYY-MM-DD", kills: <cum>, deaths: <cum> }, ... (skip missing days)],
             totals: { kills, deaths, atp_growth, kills_by_level:{1..} }
           }
     4) GET  ${API_BASE}/player/{pid}/history?days=365
        -> [{ date:"YYYY-MM-DD", nick, atp, total_kills, alliance_name, server_id }, ...]  (DESC or ASC; we’ll sort)
   ============================================================================ */
/* ============================================================================
   PLAYER TAB — Latest snapshot, last 3 Conquests (cumulative trends that
   start at 0), and N-day history (default 365). Charts on the RIGHT (smaller),
   full daily table on the LEFT. Load button sits next to the "rows back" input.
   ============================================================================ */
function PlayerTab({ theme }) {
  // ----- P.1 State -----
  const [playerId, setPlayerId] = useState("");
  const [daysBack, setDaysBack] = useState(365);
  const [loading, setLoading] = useState(false);
  const [logs, setLogs] = useState([]);
  const [error, setError] = useState("");

  // snapshot (latest single row)
  const [snapshot, setSnapshot] = useState(null);

  // last 3 conquests (each with {meta, series, totals})
  const [conqBlocks, setConqBlocks] = useState([]);

  // history table
  const [history, setHistory] = useState([]);

  const log = useCallback((msg) => {
    setLogs((L) => [`${new Date().toLocaleString()}: ${msg}`, ...L].slice(0, 300));
  }, []);

  // ----- P.2 Helpers -----
  const fmtSmallInt = (v) => (v == null ? "—" : Number(v).toLocaleString());
  const fmtMillions = (v) => {
    const n = Number.isFinite(+v) ? +v : null;
    if (n == null) return "—";
    return `${(n / 1_000_000).toLocaleString(undefined, { maximumFractionDigits: 2, minimumFractionDigits: 0 })} M`;
  };

  // Normalize a conquest series to cumulative that starts at 0
  // Accepts either daily ({day_kills, day_deaths}) or cumulative ({kills, deaths}) input.
  const normalizeConqSeries = (seriesIn = []) => {
    const series = [...seriesIn].sort((a, b) => (a.date > b.date ? 1 : -1));
    if (!series.length) return [];

    const hasDaily = series.some((p) => p.day_kills != null || p.day_deaths != null);
    if (hasDaily) {
      let rk = 0, rd = 0;
      return series.map((p) => {
        rk += Number(p.day_kills || 0);
        rd += Number(p.day_deaths || 0);
        return { date: p.date, kills: rk, deaths: rd };
      });
    }

    // Treat as cumulative; rebase to start at 0
    const k0 = Number(series[0].kills || 0);
    const d0 = Number(series[0].deaths || 0);
    return series.map((p) => ({
      date: p.date,
      kills: Math.max(0, Number(p.kills || 0) - k0),
      deaths: Math.max(0, Number(p.deaths || 0) - d0),
    }));
  };

  const buildLineDataset = (seriesRaw) => {
    const series = normalizeConqSeries(seriesRaw);
    const labels = series.map((d) => d.date);
    const kills = series.map((d) => Number(d.kills || 0));
    const deaths = series.map((d) => Number(d.deaths || 0));
    return {
      labels,
      datasets: [
        {
          label: "Kills",
          data: kills,
          borderWidth: 2,
          fill: false,
          tension: 0.2,
          pointRadius: 1.5,
          borderColor: "#1f77b4",   // BLUE
        },
        {
          label: "Deaths",
          data: deaths,
          borderWidth: 2,
          fill: false,
          tension: 0.2,
          pointRadius: 1.5,
          borderColor: "#d62728",   // RED
        },
      ],
    };
  };

  const chartOpts = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: "index", intersect: false },
    scales: {
      x: { ticks: { maxRotation: 0, autoSkip: true, maxTicksLimit: 8 } },
      y: { beginAtZero: true },
    },
    plugins: {
      legend: { position: "top" },
      tooltip: { mode: "index", intersect: false },
    },
  };

  // ----- P.3 Fast fetchers -----
  const fetchSnapshot = useCallback(async (pid) => {
    try {
      const res = await fetch(`${API_BASE}/player/${pid}/latest`, { headers: { Accept: "application/json" } });
      if (res.ok) {
        const data = await res.json();
        log(`Loaded latest snapshot for ${pid}`);
        return data || null;
      }
    } catch (e) {
      log(`latest endpoint error: ${e?.message || e}`);
    }
    return null;
  }, [log]);

  const fetchLast3Conquests = useCallback(async (pid) => {
    try {
      const res = await fetch(`${API_BASE}/player/${pid}/last3-conquests`, { headers: { Accept: "application/json" } });
      if (res.ok) {
        const data = await res.json();
        log(`Loaded last 3 conquests meta for ${pid}`);
        return Array.isArray(data) ? data.slice(0, 3) : [];
      }
    } catch (e) {
      log(`last3-conquests endpoint error: ${e?.message || e}`);
    }
    return [];
  }, [log]);

  // ----- P.3.c History (days back) -----
  const fetchHistory = useCallback(async (pid, days = 365) => {
    try {
      const res = await fetch(`${API_BASE}/player/${pid}/history?days=${encodeURIComponent(days)}`, {
        headers: { Accept: "application/json" },
      });
      if (res.ok) {
        const data = await res.json();
        log(`Loaded ${Array.isArray(data) ? data.length : 0} history rows (days=${days})`);
        return Array.isArray(data) ? data : [];
      }
    } catch (e) {
      log(`history endpoint error: ${e?.message || e}`);
    }
    return [];
  }, [log]);


  const fetchConquestSeries = useCallback(async (pid, conq) => {
    try {
      const url = `${API_BASE}/player/${pid}/conquests/${conq.conquest_id}/cumulative`;
      const res = await fetch(url, { headers: { Accept: "application/json" } });
      if (res.ok) {
        const data = await res.json();
        const series = Array.isArray(data?.series) ? data.series : [];
        const totals = data?.totals || {};
        return { meta: conq, series, totals };
      }
    } catch (e) {
      log(`conquest cumulative endpoint error: ${e?.message || e}`);
    }
    return { meta: conq, series: [], totals: {} };
  }, [log]);

  // Ensures at least N rows exist for this player; server backfills if short
  const ensureRows = useCallback(async (pid, rows) => {
    try {
      const res = await fetch(`${API_BASE}/player/${pid}/ensure?rows=${encodeURIComponent(rows)}`, {
        headers: { Accept: "application/json" },
      });
      if (res.ok) {
        const data = await res.json();
        log(
          `Ensure: status=${data.status} had=${data.had ?? "?"} inserted=${data.inserted ?? 0} now=${data.now ?? "?"}${
            data.error ? " error=" + data.error : ""
          }`
        );
        return data;
      }
      throw new Error(`HTTP ${res.status}`);
    } catch (e) {
      log(`ensure endpoint error: ${e?.message || e}`);
      throw e;
    }
  }, [log]);


  // ----- P.4 Orchestrator -----
  const run = useCallback(async () => {
    setError("");
    setSnapshot(null);
    setConqBlocks([]);
    setHistory([]);

    const pid = String(playerId || "").trim();
    if (!pid || !/^\d+$/.test(pid)) {
      setError("Enter a valid numeric Player ID.");
      return;
    }
    const days = Number(daysBack) || 365;

    try {
      setLoading(true);

      // 1) Guarantee data is present/backfilled before reading anything
      await ensureRows(pid, days);

      // 2) Now load the usual reads
      const snap = await fetchSnapshot(pid);
      setSnapshot(snap);

      const last3 = await fetchLast3Conquests(pid);
      const blocks = [];
      for (const c of last3) blocks.push(await fetchConquestSeries(pid, c));
      setConqBlocks(blocks);

      const hist = await fetchHistory(pid, days);
      hist.sort((a, b) => (a.date < b.date ? 1 : -1));
      setHistory(hist);
    } catch (e) {
      setError(e?.message || String(e));
    } finally {
      setLoading(false);
    }

  }, [playerId, daysBack, fetchSnapshot, fetchLast3Conquests, fetchConquestSeries, fetchHistory]);

  // ----- P.5 Render -----
  // Left-aligned headers for the history table only
  const thLeft = { ...thBase, textAlign: "left" };

  return (
    <div>
      {/* Heading */}
      <h1 style={{ textAlign: "center", marginBottom: 6 }}>Player Details</h1>
      <div style={{ textAlign: "center", color: "#666", marginBottom: 12 }}>
        Shows the player’s latest snapshot, last 3 Conquests trends (rebased to 0), and custom N-day history.
      </div>

      {/* Controls: Player ID | Rows back | Load button next to rows input */}
      <div
        className="no-print"
        style={{ display: "grid", gridTemplateColumns: "220px 220px 120px", gap: 12, alignItems: "end", marginBottom: 10 }}
      >
        <div>
          <div style={{ fontSize: 12, color: "#666", marginBottom: 4 }}>Player ID</div>
          <input
            type="text"
            value={playerId}
            onChange={(e) => setPlayerId(e.target.value)}
            style={{ padding: 6, width: "100%" }}
            placeholder="e.g., 11302800"
          />
        </div>

        <div>
          <div style={{ fontSize: 12, color: "#666", marginBottom: 4 }}>Rows back (days)</div>
          <div style={{ display: "flex", gap: 8 }}>
            <input
              type="number"
              min={1}
              max={3650}
              value={daysBack}
              onChange={(e) =>
                setDaysBack(e.target.value === "" ? "" : Math.max(1, Math.min(3650, Number(e.target.value))))
              }
              style={{ padding: 6, width: "100%" }}
              placeholder="365"
            />
            <button
              onClick={run}
              disabled={loading || !playerId}
              aria-busy={loading ? "true" : "false"}
              style={{
                padding: "8px 12px",
                borderRadius: 4,
                border: 0,
                minWidth: 100,
                background: loading ? "#0d6efd" : "#161a23",
                color: "#fff",
                cursor: loading ? "progress" : "pointer",
              }}
            >
              {loading ? "Loading…" : "Load"}
            </button>
          </div>
        </div>

        {/* spacer for grid balance */}
        <div />
      </div>

      {/* Error */}
      {error && (
        <div
          className="no-print"
          style={{
            marginBottom: 10,
            padding: 10,
            border: "1px solid #f3c2c2",
            background: "#fff5f5",
            color: "#b85c5c",
            borderRadius: 6,
          }}
        >
          {error}
        </div>
      )}

      {/* Snapshot (SQL-aligned fields; mirrors the provided SQL exactly) */}
      {/* Snapshot (compact column layout, 2 dense rows) */}
      <div style={{ border: "1px solid #e8ebef", borderRadius: 8, overflow: "hidden", marginBottom: 14 }}>
        <div style={{ ...thBase, position: "static", fontSize: 15 }}>Summary (latest)</div>

        {/* Helper to render values nicely */}
        {(() => {
          const safeInt = (v) => (v == null ? "—" : Number(v).toLocaleString());
          const safeM   = (v) => fmtMillions(v);

          const s = snapshot || {};
          const items = [
            { label: "Player Name",           value: s.nick },
            { label: "Player ID",             value: (s.player_id ?? playerId) },
            { label: "Alliance",              value: s.alliance_name },
            { label: "Server",                value: s.server_id },
            { label: "ATP",                   value: safeM(s.atp) },
            { label: "Total Kills",           value: safeInt(s.total_kills) },
            { label: "Total Deaths",          value: safeInt(s.total_deaths) },
            { label: "Total Score",           value: safeM(s.total_score) },
            { label: "Resources Collected",   value: safeM(s.resources_collected) },
            { label: "Tech Power",            value: safeM(s.tech_power) },
            { label: "Tech Contribution",     value: safeInt(s.tech_contribution) },
            { label: "Building Power",        value: safeM(s.building_power) },
            { label: "Officer Power",         value: safeM(s.officer_power) },
          ];

          const card = {
            border: "1px solid #eef1f5",
            borderRadius: 6,
            padding: "6px 8px",
            background: "#fff",
            minWidth: 120, // tighter so 8 columns fit; use 110 if you want it even denser
          };

          const labelCss = { fontSize: 12, color: "#667085", marginBottom: 4 };
          const valueCss = { fontWeight: 600 };

          return (
            <>
              {/* Two dense rows of “chips”: 8 columns wide; items will wrap to second row */}
              <div style={{
                display: "grid",
                gridTemplateColumns: "repeat(8, minmax(140px, 1fr))",
                gap: 8,
                padding: 8
              }}>
                {items.map((it, i) => (
                  <div key={i} style={card}>
                    <div style={labelCss}>{it.label}</div>
                    <div style={valueCss}>{it.value ?? "—"}</div>
                  </div>
                ))}
              </div>

              {/* Kills by Level — compact 5×3 grid */}
              <div style={{ padding: "8px 8px 12px" }}>
                <div style={{ fontWeight: 700, margin: "4px 0 6px" }}>Kills by Level</div>
                <div style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(8, minmax(110px, 1fr))",
                  gap: 8
                }}>

                  {Array.from({ length: 15 }).map((_, idx) => {
                    const lvl = idx + 1;
                    const v =
                      (s.kills_by_level && s.kills_by_level[String(lvl)]) ??
                      s[`Kills_Lvl_${lvl}`] ?? s[`Kills_${lvl}`] ?? s[`kills_${lvl}`];
                     return (
                      <div key={lvl} style={{
                        ...card,
                        padding: "4px 6px",
                        fontSize: 12,              // ⬅️ smaller font
                        lineHeight: "1.1em",       // tighter spacing
                      }}>
                        <div style={{ ...labelCss, fontSize: 11 }}>{`L${lvl}`}</div>
                        <div style={{ ...valueCss, fontSize: 13 }}>
                          {v == null ? "—" : Number(v).toLocaleString()}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </>
          );
        })()}
      </div>



      {/* TWO-COLUMN AREA: LEFT (history table) | RIGHT (smaller charts) */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
        {/* LEFT: Daily history table */}
        <div>
          <div style={{ margin: "8px 0 6px", fontSize: 16, fontWeight: 700 }}>
            Last {daysBack || 365} Days — Daily Snapshot
          </div>
          <div className="table-wrap" style={{ overflowX: "auto", border: "1px solid #e8ebef", borderRadius: 6 }}>
            <table style={{ width: "100%", borderCollapse: "separate", borderSpacing: 0, fontSize: 13 }}>
              <thead>
                <tr>
                  <th style={thLeft}>Day</th>
                  <th style={thLeft}>Player Name</th>
                  <th style={thLeft}>Alliance</th>
                  <th style={thLeft}>Server</th>
                  <th style={thLeft}>Player ATP</th>
                  <th style={thLeft}>Player Total Kills</th>
                </tr>
              </thead>
              <tbody>
                {history.map((r, idx) => (
                  <tr key={`${r.date}-${idx}`}>
                    <td style={cell}>{r.date}</td>
                    <td style={cell}>{r.nick ?? snapshot?.Player_Name ?? snapshot?.nick ?? "—"}</td>
                    <td style={cell}>{r.alliance_name ?? snapshot?.Alliance_Name ?? snapshot?.gnick ?? "—"}</td>
                    <td style={cell}>{r.server_id ?? snapshot?.Server_id ?? snapshot?.wid ?? snapshot?.server_id ?? "—"}</td>
                    <td style={cell}>{fmtMillions(r.atp)}</td>
                    <td style={cell}>{fmtSmallInt(r.total_kills)}</td>
                  </tr>
                ))}
                {history.length === 0 && (
                  <tr>
                    <td style={{ ...cell, color: "#777" }} colSpan={6}>
                      No history found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* RIGHT: Smaller charts stacked */}
        <div>
          <div style={{ marginBottom: 6, fontSize: 16, fontWeight: 700 }}>
            Last 3 Conquests — Cumulative Kills &amp; Deaths
          </div>
          {conqBlocks.length === 0 && (
            <div style={{ color: "#666", marginBottom: 12 }}>No conquest trend data.</div>
          )}
          <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: 12 }}>
            {conqBlocks.map((blk) => {
              const ds = buildLineDataset(blk.series || []);
              const totals = blk.totals || {};
              /*const lvl = totals.kills_by_level || {};*/
              return (
                <div key={blk.meta.conquest_id} style={{ border: "1px solid #e8ebef", borderRadius: 8, padding: 10 }}>
                  <div style={{ fontWeight: 700, margin: "2px 0 8px" }}>
                    {blk.meta.name}{" "}
                    <span style={{ color: "#888", fontWeight: 400 }}>
                      ({blk.meta.start_date} → {blk.meta.end_date})
                    </span>
                  </div>
                  <div style={{ height: 200, marginBottom: 8 }}>
                    <Line data={ds} options={chartOpts} />
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8 }}>
                    <div style={{ ...cell, background: "#fafbfc" }}>
                      <b>Total Kills:</b> {fmtSmallInt(totals.kills)}
                    </div>
                    <div style={{ ...cell, background: "#fafbfc" }}>
                      <b>Total Deaths:</b> {fmtSmallInt(totals.deaths)}
                    </div>
                    <div style={{ ...cell, background: "#fafbfc" }}>
                      <b>ATP Growth:</b> {fmtMillions(totals.atp_growth)}
                    </div>
                  </div>

                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Logs */}
      <div className="no-print" style={{ marginTop: 12 }}>
        <details>
          <summary style={{ cursor: "pointer", color: "#555" }}>Logs</summary>
          <div
            style={{
              marginTop: 8,
              border: "1px solid #eee",
              borderRadius: 6,
              padding: 8,
              maxHeight: 200,
              overflow: "auto",
              fontSize: 12,
              color: "#444",
            }}
          >
            {logs.length === 0 ? (
              <div style={{ color: "#888" }}>No messages.</div>
            ) : (
              logs.map((l, i) => (
                <div key={i} style={{ padding: "2px 0" }}>
                  {l}
                </div>
              ))
            )}
          </div>
        </details>
      </div>
    </div>
  );
}
