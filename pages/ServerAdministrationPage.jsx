// frontend/src/pages/ServerAdministrationPage.jsx
import React, { useEffect, useRef, useState } from "react";

/* ====================================================================
   =====================  SHARED: API base resolver  ===================
   ==================================================================== */
function resolveApiBase() {
  let base = (process.env.REACT_APP_API_BASE || "").trim();
  if (!base) {
    try {
      const awsExports = require("../aws-exports"); // eslint-disable-line global-require
      const ep = (awsExports.aws_cloud_logic_custom || []).find(
        (a) => a.name === "warpathAPI"
      )?.endpoint;
      if (ep) base = ep;
    } catch {}
  }
  if (!base) base = `${window.location.origin}/dev`;
  return base.replace(/\/+$/, "");
}
const API_BASE = resolveApiBase();

/* ====================================================================
   ========  ROSTER TAB: tiny fetch helpers (STABLE — DO NOT EDIT)  ====
   ======================  [START ROSTER_HELPERS]  =====================
   ==================================================================== */
const ok = (res) => {
  if (!res.ok) throw new Error(`${res.status}`);
  return res.json();
};
const getServerSummary = () =>
  fetch(`${API_BASE}/admin/server-stats?mode=summary`, {
    method: "GET",
    cache: "no-store",
  }).then(ok);
const getServerDates = (limit = 10) =>
  fetch(
    `${API_BASE}/admin/server-stats?mode=dates&limit=${encodeURIComponent(
      limit
    )}`,
    { method: "GET", cache: "no-store" }
  ).then(ok);
const runRosterSeedGET = ({ wid, pages, day, dryRun }) => {
  const qs = new URLSearchParams({
    wid: String(wid),
    pages: String(pages),
    day: String(day),
    ...(dryRun ? { dry_run: "1" } : {}),
    _: String(Math.random()).slice(2),
  });
  return fetch(`${API_BASE}/admin/roster-seed?${qs}`, {
    method: "GET",
    cache: "no-store",
    credentials: "omit",
  }).then(ok);
};
const ymdToIso = (yyyymmdd) =>
  /^\d{8}$/.test(yyyymmdd)
    ? `${yyyymmdd.slice(0, 4)}-${yyyymmdd.slice(4, 6)}-${yyyymmdd.slice(6, 8)}`
    : "";
/* ====================================================================
   =======================  [END ROSTER_HELPERS]  ======================
   ==================================================================== */

/* ====================================================================
   ==============  CONQUEST TAB: component + helpers (EDITABLE)  =======
   ===================  [START CONQUEST_COMPONENT]  ====================
   ==================================================================== */
function ConquestAdminTab({ apiBase }) {
  /* ----- Local robust JSON fetch with friendly errors ----- */
  async function jsonFetch(url, opts = {}) {
    try {
      const res = await fetch(url, {
        cache: "no-store",
        credentials: "omit",
        headers: { "Content-Type": "application/json", ...(opts.headers || {}) },
        ...opts,
      });
      const text = await res.text();
      let data = null;
      try {
        data = text ? JSON.parse(text) : null;
      } catch {}
      if (!res.ok) {
        const msg = data?.error || data?.message || `HTTP ${res.status}`;
        throw new Error(msg);
      }
      return data;
    } catch (e) {
      console.error("fetch error:", url, e);
      throw new Error(e?.message || "Failed to fetch");
    }
  }

  /* ----- API helpers (maps & conquests) ----- */
  const api = (p, o) => jsonFetch(`${apiBase}${p}`, o);

  // MAPS
  const listMaps = (page = 1, pageSize = 50) =>
    api(`/admin/maps?page=${page}&page_size=${pageSize}`, { method: "GET" });
  const createMap = (map_name) =>
    api(`/admin/maps`, { method: "POST", body: JSON.stringify({ map_name }) });
  const updateMap = (id, map_name) =>
    api(`/admin/maps/${encodeURIComponent(id)}`, {
      method: "PUT",
      body: JSON.stringify({ map_name }),
    });
  const deleteMap = (id) =>
    api(`/admin/maps/${encodeURIComponent(id)}`, { method: "DELETE" });

  // CONQUESTS
  const listConquests = (page = 1, pageSize = 12) =>
    api(`/admin/conquests?page=${page}&page_size=${pageSize}`, {
      method: "GET",
    });
  const createConquest = (payload) =>
    api(`/admin/conquests`, { method: "POST", body: JSON.stringify(payload) });
  const updateConquest = (id, patch) =>
    api(`/admin/conquests/${encodeURIComponent(id)}`, {
      method: "PUT",
      body: JSON.stringify(patch),
    });
  const deleteConquest = (id) =>
    api(`/admin/conquests/${encodeURIComponent(id)}`, { method: "DELETE" });

  /* ----- State: maps ----- */
  const [maps, setMaps] = useState([]);
  const [mapsPage, setMapsPage] = useState(1);
  const [mapsTotal, setMapsTotal] = useState(0);
  const mapsPageSize = 50;
  const [mapsError, setMapsError] = useState("");
  const [newMapName, setNewMapName] = useState("");
  const [editMapId, setEditMapId] = useState(null);
  const [editMapName, setEditMapName] = useState("");

  /* ----- State: conquests ----- */
  const [conq, setConq] = useState([]);
  const [conqPage, setConqPage] = useState(1);
  const [conqTotal, setConqTotal] = useState(0);
  const conqPageSize = 12;
  const [cqError, setCqError] = useState("");

  // add row form
  const [cqName, setCqName] = useState("");
  const [cqMapId, setCqMapId] = useState("");
  const [cqType, setCqType] = useState("competitive");
  const [cqStart, setCqStart] = useState("");
  const [cqEnd, setCqEnd] = useState("");

  // edit row
  const [editCqId, setEditCqId] = useState(null);
  const [editCqName, setEditCqName] = useState("");
  const [editCqMapId, setEditCqMapId] = useState("");
  const [editCqType, setEditCqType] = useState("competitive");
  const [editCqStart, setEditCqStart] = useState("");
  const [editCqEnd, setEditCqEnd] = useState("");

  /* ----- Loaders ----- */
  const fetchMaps = async (page = 1) => {
    setMapsError("");
    try {
      const d = await listMaps(page, mapsPageSize);
      setMaps(d?.items || []);
      setMapsTotal(d?.total || 0);
      setMapsPage(d?.page || page);
    } catch (e) {
      setMapsError(e.message);
    }
  };

  const fetchConquests = async (page = 1) => {
    setCqError("");
    try {
      const d = await listConquests(page, conqPageSize);
      setConq(d?.items || []);
      setConqTotal(d?.total || 0);
      setConqPage(d?.page || page);
    } catch (e) {
      setCqError(e.message);
    }
  };

  /* ----- Mount ----- */
  useEffect(() => {
    fetchMaps(1);
    fetchConquests(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* ----- Maps actions (inline) ----- */
  const onAddMap = async () => {
    if (!newMapName.trim()) return;
    setMapsError("");
    try {
      await createMap(newMapName.trim());
      setNewMapName("");
      await fetchMaps(1);
    } catch (e) {
      setMapsError(e.message);
    }
  };

  const onSaveMap = async () => {
    if (!editMapId) return;
    setMapsError("");
    try {
      await updateMap(editMapId, editMapName.trim());
      setEditMapId(null);
      setEditMapName("");
      await fetchMaps(mapsPage);
    } catch (e) {
      setMapsError(e.message);
    }
  };

  const onDeleteMap = async (id) => {
    setMapsError("");
    if (!window.confirm("Delete this map?")) return;
    try {
      await deleteMap(id);
      await fetchMaps(mapsPage);
    } catch (e) {
      setMapsError(e.message);
    }
  };

  /* ----- Conquest actions (inline) ----- */
  const onAddConquest = async () => {
    const payload = {
      name: cqName.trim(),
      map_id: Number(cqMapId || 0),
      type: cqType,
      start_date: cqStart,
      end_date: cqEnd,
    };
    if (!payload.name || !payload.map_id || !payload.start_date || !payload.end_date) {
      setCqError("Fill all conquest fields.");
      return;
    }
    setCqError("");
    try {
      await createConquest(payload);
      setCqName("");
      setCqMapId("");
      setCqType("competitive");
      setCqStart("");
      setCqEnd("");
      await fetchConquests(1);
    } catch (e) {
      setCqError(e.message);
    }
  };

  const beginEditCq = (row) => {
    setEditCqId(row.conquest_id);
    setEditCqName(row.name || "");
    setEditCqMapId(String(row.map_id || ""));
    setEditCqType(row.type || "competitive");
    setEditCqStart(row.start_date || "");
    setEditCqEnd(row.end_date || "");
  };
  const cancelEditCq = () => {
    setEditCqId(null);
    setEditCqName("");
    setEditCqMapId("");
    setEditCqType("competitive");
    setEditCqStart("");
    setEditCqEnd("");
  };
  const saveEditCq = async () => {
    if (!editCqId) return;
    setCqError("");
    try {
      const patch = {};
      if (editCqName !== "") patch.name = editCqName;
      if (editCqMapId !== "") patch.map_id = Number(editCqMapId);
      if (editCqType) patch.type = editCqType;
      if (editCqStart) patch.start_date = editCqStart;
      if (editCqEnd) patch.end_date = editCqEnd;
      await updateConquest(editCqId, patch);
      cancelEditCq();
      await fetchConquests(conqPage);
    } catch (e) {
      setCqError(e.message);
    }
  };
  const onDeleteConquest = async (id) => {
    setCqError("");
    if (!window.confirm("Delete this conquest?")) return;
    try {
      await deleteConquest(id);
      await fetchConquests(conqPage);
    } catch (e) {
      setCqError(e.message);
    }
  };

  /* ----- UI ----- */
  return (
    <div>
      <h2 style={{ marginTop: 0 }}>Conquest Admin</h2>

      <p style={{ margin: "6px 0 12px", color: "#333" }}>
        This section allows the creation and maintenance for both the{" "}
        <b>Theater of Conquest</b> with its type, map, date range and the{" "}
        <b>Maps</b> that are added to the game that are assigned to the conquests.
      </p>

      {/* Conquests card */}
      <div
        style={{
          border: "1px solid #e5e7eb",
          borderRadius: 8,
          padding: 12,
          marginBottom: 18,
        }}
      >
        <div
          style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}
        >
          <h3 style={{ margin: 0 }}>Conquests (latest first)</h3>
          <button onClick={() => fetchConquests(conqPage)} style={{ padding: "6px 10px" }}>
            Refresh
          </button>
        </div>

        {/* Add row */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "220px 180px 180px 180px 180px 90px",
            gap: 8,
            marginTop: 10,
          }}
        >
          <input placeholder="Name" value={cqName} onChange={(e) => setCqName(e.target.value)} />
          <select value={cqMapId} onChange={(e) => setCqMapId(e.target.value)}>
            <option value="">Map…</option>
            {maps.map((m) => (
              <option key={m.map_id} value={String(m.map_id)}>
                {m.map_name}
              </option>
            ))}
          </select>
          <select value={cqType} onChange={(e) => setCqType(e.target.value)}>
            <option value="competitive">competitive</option>
            <option value="non-competitive">non-competitive</option>
          </select>
          <input type="date" value={cqStart} onChange={(e) => setCqStart(e.target.value)} />
          <input type="date" value={cqEnd} onChange={(e) => setCqEnd(e.target.value)} />
          <button onClick={onAddConquest}>Add</button>
        </div>

        {/* Table */}
        <table
          cellPadding="6"
          style={{
            borderCollapse: "collapse",
            width: "100%",
            border: "1px solid #e8ebef",
            marginTop: 10,
          }}
        >
          <thead style={{ background: "#f6f7f9" }}>
            <tr>
              <th style={{ textAlign: "left" }}>Name</th>
              <th style={{ textAlign: "left" }}>Map</th>
              <th style={{ textAlign: "left" }}>Type</th>
              <th style={{ textAlign: "left" }}>Start</th>
              <th style={{ textAlign: "left" }}>End</th>
              <th style={{ textAlign: "left", width: 200 }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {(conq || []).map((row) => {
              const editing = editCqId === row.conquest_id;
              return (
                <tr key={row.conquest_id}>
                  <td>
                    {editing ? (
                      <input
                        value={editCqName}
                        onChange={(e) => setEditCqName(e.target.value)}
                      />
                    ) : (
                      row.name
                    )}
                  </td>
                  <td>
                    {editing ? (
                      <select
                        value={editCqMapId}
                        onChange={(e) => setEditCqMapId(e.target.value)}
                      >
                        <option value="">Map…</option>
                        {maps.map((m) => (
                          <option key={m.map_id} value={String(m.map_id)}>
                            {m.map_name}
                          </option>
                        ))}
                      </select>
                    ) : (
                      row.map_name
                    )}
                  </td>
                  <td>
                    {editing ? (
                      <select
                        value={editCqType}
                        onChange={(e) => setEditCqType(e.target.value)}
                      >
                        <option value="competitive">competitive</option>
                        <option value="non-competitive">non-competitive</option>
                      </select>
                    ) : (
                      row.type
                    )}
                  </td>
                  <td>
                    {editing ? (
                      <input
                        type="date"
                        value={editCqStart}
                        onChange={(e) => setEditCqStart(e.target.value)}
                      />
                    ) : (
                      row.start_date
                    )}
                  </td>
                  <td>
                    {editing ? (
                      <input
                        type="date"
                        value={editCqEnd}
                        onChange={(e) => setEditCqEnd(e.target.value)}
                      />
                    ) : (
                      row.end_date
                    )}
                  </td>
                  <td style={{ display: "flex", gap: 6 }}>
                    {!editing ? (
                      <>
                        <button onClick={() => beginEditCq(row)}>Edit</button>
                        <button
                          style={{ background: "#e11d48", color: "#fff" }}
                          onClick={() => onDeleteConquest(row.conquest_id)}
                        >
                          Delete
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          onClick={saveEditCq}
                          style={{ background: "#0ea5e9", color: "#fff" }}
                        >
                          Save
                        </button>
                        <button onClick={cancelEditCq}>Cancel</button>
                      </>
                    )}
                  </td>
                </tr>
              );
            })}
            {!conq?.length && (
              <tr>
                <td colSpan={6} style={{ color: "#777" }}>
                  No conquests
                </td>
              </tr>
            )}
          </tbody>
        </table>

        {cqError && (
          <div style={{ color: "crimson", marginTop: 8, fontSize: 13 }}>{cqError}</div>
        )}

        {/* simple pager stub (hook up later if needed) */}
        <div style={{ marginTop: 8, display: "flex", gap: 6, alignItems: "center" }}>
          <button disabled>Prev</button>
          <span style={{ fontSize: 12, color: "#666" }}>Page {conqPage} / 1</span>
          <button disabled>Next</button>
        </div>
      </div>

      {/* Maps card */}
      <div style={{ border: "1px solid #e5e7eb", borderRadius: 8, padding: 12 }}>
        <div
          style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}
        >
          <h3 style={{ margin: 0 }}>Maps</h3>
          <button onClick={() => fetchMaps(mapsPage)} style={{ padding: "6px 10px" }}>
            Refresh
          </button>
        </div>

        {/* Add map */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 90px",
            gap: 8,
            marginTop: 10,
          }}
        >
          <input
            placeholder="New map name"
            value={newMapName}
            onChange={(e) => setNewMapName(e.target.value)}
          />
          <button onClick={onAddMap}>Add</button>
        </div>

        <table
          cellPadding="6"
          style={{
            borderCollapse: "collapse",
            width: "100%",
            border: "1px solid #e8ebef",
            marginTop: 10,
          }}
        >
          <thead style={{ background: "#f6f7f9" }}>
            <tr>
              <th style={{ textAlign: "left", width: 60 }}>ID</th>
              <th style={{ textAlign: "left" }}>Name</th>
              <th style={{ textAlign: "left", width: 70 }}>In Use</th>
              <th style={{ textAlign: "left", width: 200 }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {(maps || []).map((m) => {
              const editing = editMapId === m.map_id;
              return (
                <tr key={m.map_id}>
                  <td>{m.map_id}</td>
                  <td>
                    {editing ? (
                      <input
                        value={editMapName}
                        onChange={(e) => setEditMapName(e.target.value)}
                      />
                    ) : (
                      m.map_name
                    )}
                  </td>
                  <td>{m.in_use || 0}</td>
                  <td style={{ display: "flex", gap: 6 }}>
                    {!editing ? (
                      <>
                        <button
                          onClick={() => {
                            setEditMapId(m.map_id);
                            setEditMapName(m.map_name);
                          }}
                        >
                          Edit
                        </button>
                        <button
                          style={{ background: "#e11d48", color: "#fff" }}
                          onClick={() => onDeleteMap(m.map_id)}
                        >
                          Delete
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          onClick={onSaveMap}
                          style={{ background: "#0ea5e9", color: "#fff" }}
                        >
                          Save
                        </button>
                        <button
                          onClick={() => {
                            setEditMapId(null);
                            setEditMapName("");
                          }}
                        >
                          Cancel
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              );
            })}
            {!maps?.length && (
              <tr>
                <td colSpan={4} style={{ color: "#777" }}>
                  No maps
                </td>
              </tr>
            )}
          </tbody>
        </table>

        {mapsError && (
          <div style={{ color: "crimson", marginTop: 8, fontSize: 13 }}>{mapsError}</div>
        )}

        {/* simple pager stub (hook up later if needed) */}
        <div style={{ marginTop: 8, display: "flex", gap: 6, alignItems: "center" }}>
          <button disabled>Prev</button>
          <span style={{ fontSize: 12, color: "#666" }}>Page {mapsPage} / 1</span>
          <button disabled>Next</button>
        </div>
      </div>
    </div>
  );
}
/* ====================================================================
   ====================  [END CONQUEST_COMPONENT]  =====================
   ==================================================================== */

/* ====================================================================
   ======  ALLIANCE TRACKING TAB: component + helpers (EDITABLE)  ======
   ==================  [START ALLIANCE_COMPONENT]  =====================
   ==================================================================== */
function AllianceTrackingTab({ apiBase }) {
  // ----- shared JSON fetch -----
  async function jsonFetch(url, opts = {}) {
    try {
      const res = await fetch(url, {
        cache: "no-store",
        credentials: "omit",
        headers: { "Content-Type": "application/json", ...(opts.headers || {}) },
        ...opts,
      });
      const text = await res.text();
      let data = null;
      try { data = text ? JSON.parse(text) : null; } catch {}
      if (!res.ok) {
        const msg = data?.error || data?.message || `HTTP ${res.status}`;
        throw new Error(msg);
      }
      return data;
    } catch (e) {
      console.error("fetch error:", url, e);
      throw new Error(e?.message || "Failed to fetch");
    }
  }
  const api = (p, o) => jsonFetch(`${apiBase}${p}`, o);

  // ----- API helpers -----
  const listAlliances = ({ serverId, search = "", page = 1, pageSize = 50 }) =>
    api(`/admin/alliances?server_id=${encodeURIComponent(serverId)}&search=${encodeURIComponent(search)}&page=${page}&page_size=${pageSize}`, { method: "GET" });

  const listConquestsForSelect = () =>
    api(`/admin/conquests?page=1&page_size=200`, { method: "GET" });

  const listTracked = ({ activeOnly = false, page = 1, pageSize = 50 }) =>
    api(`/admin/tracked-alliances?${activeOnly ? "active=1&" : ""}page=${page}&page_size=${pageSize}`, { method: "GET" });

  const addTracked = (payload) =>
    api(`/admin/tracked-alliances`, { method: "POST", body: JSON.stringify(payload) });

  const updateTracked = (track_id, patch) =>
    api(`/admin/tracked-alliances/${encodeURIComponent(track_id)}`, { method: "PUT", body: JSON.stringify(patch) });

  // ----- State -----
  // Filters / selectors
  const [serverId, setServerId] = useState("42"); // default
  const [serverOptions, setServerOptions] = useState([]); // derived from alliances list (distinct server_id)
  const [allianceSearch, setAllianceSearch] = useState("");
  const [allianceOptions, setAllianceOptions] = useState([]); // {alliance_id, alliance_name, server_id}
  const [selectedAllianceIds, setSelectedAllianceIds] = useState([]); // multi-select

  // Popover for alliance multi-select
  const [alliancesOpen, setAlliancesOpen] = useState(false);
  const alliancesBoxRef = useRef(null);

  // Popover for conquest multi-select
  const [conquestsOpen, setConquestsOpen] = useState(false);
  const conquestsBoxRef = useRef(null);

  // Search text for each popover
  const [conquestSearch, setConquestSearch] = useState("");

  // Close dropdowns on outside click
  useEffect(() => {
    function onDocClick(e) {
      const t = e.target;
      const outsideAlliances = !(alliancesBoxRef.current && alliancesBoxRef.current.contains(t));
      const outsideConquests = !(conquestsBoxRef.current && conquestsBoxRef.current.contains(t));
      if (outsideAlliances) setAlliancesOpen(false);
      if (outsideConquests) setConquestsOpen(false);
    }
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);


  const [conquests, setConquests] = useState([]); // {id, name, start}
  const [selectedConquestIds, setSelectedConquestIds] = useState([]); // [] => permanent


  // Tracked lists
  const [activeTracked, setActiveTracked] = useState([]);
  const [pastTracked, setPastTracked] = useState([]);

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // ----- Loaders -----
  const refreshAlliances = async () => {
    try {
      const d = await listAlliances({ serverId, search: allianceSearch, page: 1, pageSize: 50 });
      setAllianceOptions(d?.items || []);
      // derive server dropdown if needed
      const distinctServers = Array.from(new Set((d?.items || []).map(x => x.server_id).filter(Boolean))).sort((a,b)=>a-b);
      setServerOptions(prev => {
        const union = Array.from(new Set([...(prev || []), ...distinctServers]));
        return union.sort((a,b)=>a-b);
      });
    } catch (e) {
      setError(e.message);
    }
  };

  const refreshConquests = async () => {
    try {
      const d = await listConquestsForSelect();
      const items = (d?.items || [])
        .slice()
        .sort((a, b) => (a.start_date < b.start_date ? 1 : -1)); // DESC
      setConquests(items.map(x => ({ id: x.conquest_id, name: x.name, start: x.start_date })));
    } catch (e) {
      setError(e.message);
    }
  };


  const refreshTracked = async () => {
    try {
      const [act, hist] = await Promise.all([
        listTracked({ activeOnly: true, page: 1, pageSize: 50 }),
        listTracked({ activeOnly: false, page: 1, pageSize: 50 }),
      ]);
      setActiveTracked(act?.items || []);
      // past = all minus active
      const actIds = new Set((act?.items || []).map(x => x.track_id));
      setPastTracked((hist?.items || []).filter(x => !actIds.has(x.track_id)));
    } catch (e) {
      setError(e.message);
    }
  };

  // mount
  useEffect(() => {
    setError("");
    refreshConquests();
  }, []);
  useEffect(() => {
    setError("");
    refreshAlliances();
  }, [serverId, allianceSearch]);

  useEffect(() => {
    refreshTracked();
  }, []);

  // ----- Actions -----
  const onToggleTracked = async (row) => {
    try {
      await updateTracked(row.track_id, { track_status: !row.track_status });
      await refreshTracked();
    } catch (e) {
      setError(e.message);
    }
  };

  const onAddTracked = async () => {
    if (!selectedAllianceIds.length) {
      setError("Select at least one alliance.");
      return;
    }
    setError("");
    setLoading(true);
    try {
      const targetConquestIds = selectedConquestIds.length ? selectedConquestIds : [null]; // null ⇒ Permanent
      for (const aid of selectedAllianceIds) {
        for (const cid of targetConquestIds) {
          await addTracked({
            alliance_id: Number(aid),
            conquest_id: cid === null ? null : Number(cid),
            track_status: true,
          });
        }
      }
      setSelectedAllianceIds([]);
      setSelectedConquestIds([]);
      await refreshTracked();
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };


  // ----- simple multi-select UI (search + checkboxes) -----
  const toggleAllianceId = (aid) => {
    setSelectedAllianceIds((prev) =>
      prev.includes(aid) ? prev.filter((x) => x !== aid) : [...prev, aid]
    );
  };

  const toggleConquestId = (cid) => {
  setSelectedConquestIds((prev) =>
    prev.includes(cid) ? prev.filter((x) => x !== cid) : [...prev, cid]
  );
};

  // ----- UI -----
  return (
    <div>
      <h2 style={{ marginTop: 0 }}>Alliance Tracking</h2>

      <p style={{ margin: "6px 0 12px", color: "#333" }}>
        <b>Select which alliances that are to be tracked.</b> An alliance can be tracked for a
        specific conquest for specific purposes, or an alliance can be tracked <b>permanently</b> until said otherwise.
        Tracked alliances can be untracked by removing them from the tracking table.
      </p>

      {/* Selector card */}
      <div style={{ border: "1px solid #e5e7eb", borderRadius: 8, padding: 12, marginBottom: 18 }}>
        <h3 style={{ marginTop: 0 }}>Add Tracking</h3>

        <div style={{ display: "grid", gridTemplateColumns: "200px 1fr 220px 120px", gap: 10, alignItems: "end" }}>
          {/* Server dropdown (values discovered from alliances list; default 42) */}
          <label style={{ display: "grid", rowGap: 6 }}>
            <span style={{ fontSize: 12, color: "#666" }}>Server</span>
            <select value={serverId} onChange={(e) => setServerId(e.target.value)}>
              {[...new Set([42, ...serverOptions])].sort((a,b)=>a-b).map((sid) => (
                <option key={sid} value={String(sid)}>{sid}</option>
              ))}
            </select>
          </label>

          {/* Alliance searchable multi-select (dropdown) */}
          <label style={{ position: "relative", display: "grid", rowGap: 6 }} ref={alliancesBoxRef}>
            <span style={{ fontSize: 12, color: "#666" }}>Alliances (search + multi)</span>

            {/* clickable input-lookalike to open dropdown */}
            <div
              onClick={() => setAlliancesOpen((v) => !v)}
              style={{
                padding: "6px 8px",
                border: "1px solid #ddd",
                borderRadius: 6,
                background: "#fff",
                cursor: "pointer",
                userSelect: "none",
              }}
              title="Click to select alliances"
            >
              {selectedAllianceIds.length
                ? `${selectedAllianceIds.length} selected`
                : "Select alliances…"}
            </div>

            {/* dropdown popover */}
            {alliancesOpen && (
              <div
                style={{
                  position: "absolute",
                  zIndex: 10,
                  top: "100%",
                  left: 0,
                  marginTop: 4,
                  width: 480,
                  maxWidth: "calc(100vw - 48px)",
                  background: "#fff",
                  border: "1px solid #e5e7eb",
                  borderRadius: 8,
                  boxShadow: "0 10px 24px rgba(0,0,0,.08)",
                  padding: 10,
                }}
              >
                <input
                  placeholder="Type to search alliances…"
                  value={allianceSearch}
                  onChange={(e) => setAllianceSearch(e.target.value)}
                  style={{ width: "100%", padding: 8, border: "1px solid #ddd", borderRadius: 6 }}
                />
                <div style={{ maxHeight: 220, overflow: "auto", marginTop: 8 }}>
                  {allianceOptions.length ? (
                    allianceOptions.map((a) => (
                      <label key={a.alliance_id} style={{ display: "flex", alignItems: "center", gap: 8, padding: "4px 2px" }}>
                        <input
                          type="checkbox"
                          checked={selectedAllianceIds.includes(a.alliance_id)}
                          onChange={() => toggleAllianceId(a.alliance_id)}
                        />
                        <span>{a.alliance_name}</span>
                        <span style={{ color: "#888", fontSize: 12 }}> (S{a.server_id ?? "-"})</span>
                      </label>
                    ))
                  ) : (
                    <div style={{ color: "#666", padding: 6 }}>
                      No alliances found for this server/search.
                    </div>
                  )}
                </div>

                <div style={{ display: "flex", justifyContent: "space-between", marginTop: 8 }}>
                  <button onClick={() => setSelectedAllianceIds([])}>Clear</button>
                  <button onClick={() => setAlliancesOpen(false)}>Done</button>
                </div>
              </div>
            )}
          </label>


          {/* Conquests (search + multi; leave empty ⇒ Permanent) */}
          <label style={{ position: "relative", display: "grid", rowGap: 6 }} ref={conquestsBoxRef}>
            <span style={{ fontSize: 12, color: "#666" }}>Conquest (multi)</span>

            {/* clickable input-lookalike to open dropdown */}
            <div
              onClick={() => setConquestsOpen((v) => !v)}
              style={{
                padding: "6px 8px",
                border: "1px solid #ddd",
                borderRadius: 6,
                background: "#fff",
                cursor: "pointer",
                userSelect: "none",
              }}
              title="Click to select conquests"
            >
              {selectedConquestIds.length
                ? `${selectedConquestIds.length} selected`
                : "Select conquests… (optional)"}
            </div>

            {/* dropdown popover */}
            {conquestsOpen && (
              <div
                style={{
                  position: "absolute",
                  zIndex: 10,
                  top: "100%",
                  left: 0,
                  marginTop: 4,
                  width: 360,
                  maxWidth: "calc(100vw - 48px)",
                  background: "#fff",
                  border: "1px solid #e5e7eb",
                  borderRadius: 8,
                  boxShadow: "0 10px 24px rgba(0,0,0,.08)",
                  padding: 10,
                }}
              >
                <input
                  placeholder="Search conquests…"
                  value={conquestSearch}
                  onChange={(e) => setConquestSearch(e.target.value)}
                  style={{ width: "100%", padding: 8, border: "1px solid #ddd", borderRadius: 6 }}
                />

                <div style={{ maxHeight: 220, overflow: "auto", marginTop: 8 }}>
                  {conquests
                    .filter(c => !conquestSearch.trim()
                      || c.name.toLowerCase().includes(conquestSearch.toLowerCase()))
                    .map((c) => (
                      <label key={c.id} style={{ display: "flex", alignItems: "center", gap: 8, padding: "4px 2px" }}>
                        <input
                          type="checkbox"
                          checked={selectedConquestIds.includes(c.id)}
                          onChange={() => toggleConquestId(c.id)}
                        />
                        <span>{c.name}</span>
                        {/* optional: show date */}
                        {/* <span style={{ color:"#888", fontSize:12, marginLeft:6 }}>{c.start}</span> */}
                      </label>
                    ))}
                  {!conquests.length && (
                    <div style={{ color: "#666", padding: 6 }}>No conquests.</div>
                  )}
                </div>

                <div style={{ display: "flex", justifyContent: "space-between", marginTop: 8 }}>
                  <button onClick={() => setSelectedConquestIds([])}>Clear</button>
                  <button onClick={() => setConquestsOpen(false)}>Done</button>
                </div>

                <div style={{ fontSize: 12, color: "#666", marginTop: 6 }}>
                  Leave empty for <b>Permanent</b> tracking.
                </div>
              </div>
            )}
          </label>


          <button onClick={onAddTracked} disabled={loading}>
            {loading ? "Adding…" : "Add"}
          </button>
        </div>
      </div>

      {/* Active tracked table */}
      <div style={{ border: "1px solid #e5e7eb", borderRadius: 8, padding: 12, marginBottom: 18 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <h3 style={{ margin: 0 }}>Currently Tracked</h3>
          <button onClick={refreshTracked} style={{ padding: "6px 10px" }}>Refresh</button>
        </div>

        <table cellPadding="6" style={{ borderCollapse: "collapse", width: "100%", border: "1px solid #e8ebef", marginTop: 8 }}>
          <thead style={{ background: "#f6f7f9" }}>
            <tr>
              <th style={{ textAlign: "left" }}>Alliance</th>
              <th style={{ textAlign: "left" }}>Server</th>
              <th style={{ textAlign: "left" }}>Conquest</th>
              <th style={{ textAlign: "left" }}>Status</th>
              <th style={{ textAlign: "left", width: 180 }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {activeTracked.length ? activeTracked.map((r) => (
              <tr key={r.track_id}>
                <td>{r.alliance_name || r.alliance_id}</td>
                <td>{r.server_id ?? "-"}</td>
                <td>{r.conquest_name || "Permanent"}</td>
                <td>{r.track_status ? "Tracked" : "Off"}</td>
                <td style={{ display: "flex", gap: 6 }}>
                  <button
                    onClick={() => onToggleTracked(r)}
                    style={{ background: "#e11d48", color: "#fff" }}
                  >
                    Untrack
                  </button>
                </td>
              </tr>
            )) : (
              <tr><td colSpan={5} style={{ color: "#666" }}>No active tracked alliances.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Historically tracked (now off) */}
      <div style={{ border: "1px solid #e5e7eb", borderRadius: 8, padding: 12 }}>
        <h3 style={{ marginTop: 0 }}>Previously Tracked (Inactive)</h3>
        <table cellPadding="6" style={{ borderCollapse: "collapse", width: "100%", border: "1px solid #e8ebef", marginTop: 8 }}>
          <thead style={{ background: "#f6f7f9" }}>
            <tr>
              <th style={{ textAlign: "left" }}>Alliance</th>
              <th style={{ textAlign: "left" }}>Server</th>
              <th style={{ textAlign: "left" }}>Conquest</th>
              <th style={{ textAlign: "left" }}>Status</th>
              <th style={{ textAlign: "left", width: 180 }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {pastTracked.length ? pastTracked.map((r) => (
              <tr key={r.track_id}>
                <td>{r.alliance_name || r.alliance_id}</td>
                <td>{r.server_id ?? "-"}</td>
                <td>{r.conquest_name || "Permanent"}</td>
                <td>{r.track_status ? "Tracked" : "Off"}</td>
                <td style={{ display: "flex", gap: 6 }}>
                  <button
                    onClick={() => onToggleTracked(r)}
                    style={{ background: "#0ea5e9", color: "#fff" }}
                  >
                    Re-activate
                  </button>
                </td>
              </tr>
            )) : (
              <tr><td colSpan={5} style={{ color: "#666" }}>No inactive tracked alliances.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {error && <div style={{ color: "crimson", marginTop: 10 }}>{error}</div>}
    </div>
  );
}
/* ====================================================================
   =================  [END ALLIANCE_TRACKING_COMPONENT]  ===============
   ==================================================================== */

/* ====================================================================
   ======================  MAIN PAGE COMPONENT  ========================
   ==================================================================== */
export default function ServerAdministrationPage() {
  // tabs
  const [tab, setTab] = useState("roster");

  /* ==================================================================
     ==============  ROSTER TAB: state (STABLE — DO NOT EDIT)  =========
     =====================  [START ROSTER_STATE]  ======================
     ================================================================== */
  const [summary, setSummary] = useState(null);
  const [dates, setDates] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // controls
  const [runServer, setRunServer] = useState("42");
  const [runPages, setRunPages] = useState(2);
  const [runDayRaw, setRunDayRaw] = useState("");
  const [runDayCal, setRunDayCal] = useState("");
  const [dryRun, setDryRun] = useState(false);

  // activity log
  const [log, setLog] = useState([]);
  const [showLog, setShowLog] = useState(false);
  const logRef = useRef(null);
  const prevLogLenRef = useRef(0);
  const pushLog = (line) => {
    setLog((prev) => {
      const next = [...prev, `[${new Date().toLocaleTimeString()}] ${String(line)}`];
      return next.slice(-120);
    });
  };
  /* ==================================================================
     ======================  [END ROSTER_STATE]  =======================
     ================================================================== */

  /* Roster: keep log scroller behavior */
  useEffect(() => {
    if (prevLogLenRef.current === 0 && log.length > 0) setShowLog(true);
    if (logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight;
    prevLogLenRef.current = log.length;
  }, [log]);

  /* Roster preload */
  const refresh = async () => {
    setLoading(true);
    setError(null);
    try {
      const [s, d] = await Promise.all([getServerSummary(), getServerDates(10)]);
      setSummary(s);
      setDates(d);
    } catch (e) {
      setError(e.message || "Failed to load admin data");
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    refresh();
  }, []);

  /* Roster date sync */
  const onRawChange = (val) => {
    const v = String(val).replace(/[^\d]/g, "").slice(0, 8);
    setRunDayRaw(v);
    setRunDayCal(ymdToIso(v));
  };
  const onCalendarChange = (val) => {
    setRunDayCal(val);
    if (/^\d{4}-\d{2}-\d{2}$/.test(val)) {
      const [Y, M, D] = val.split("-");
      setRunDayRaw(`${Y}${M}${D}`);
    } else {
      setRunDayRaw("");
    }
  };

  /* Roster run */
  const rosterUrlPreview = (() => {
    const wid = Number(String(runServer).trim());
    const pages = Number(String(runPages || 50).trim()) || 50;
    const day = runDayRaw;
    if (!wid || !/^\d{8}$/.test(day)) return "";
    const qs = new URLSearchParams({
      wid: String(wid),
      pages: String(pages),
      day: String(day),
      ...(dryRun ? { dry_run: "1" } : {}),
    });
    return `${API_BASE}/admin/roster-seed?${qs}`;
  })();

  const pollForCompletion = async (
    serverId,
    isoDay,
    { tries = 60, intervalMs = 5000 } = {}
  ) => {
    pushLog(`Polling for completion (server ${serverId}, day ${isoDay})…`);
    for (let i = 0; i < tries; i++) {
      await new Promise((r) => setTimeout(r, intervalMs));
      try {
        const d = await getServerDates(10);
        setDates(d);
        const rows = d?.byServer?.[String(serverId)] || [];
        if (rows.some((r) => r.date === isoDay)) {
          pushLog(`Detected snapshot ${isoDay} for server ${serverId}.`);
          return true;
        }
      } catch (e) {
        pushLog(`Poll warn: ${e.message || e}`);
      }
    }
    pushLog(
      `Polling finished; snapshot ${isoDay} not found (may still be processing).`
    );
    return false;
  };

  const onRun = async (e) => {
    e.preventDefault();
    setError(null);
    setLog([]);
    const wid = Number(String(runServer).trim());
    const pages = Number(String(runPages || 50).trim()) || 50;
    const day = runDayRaw;

    if (!wid || !Number.isFinite(wid))
      return setError("Please provide a valid Server ID.");
    if (!/^\d{8}$/.test(day))
      return setError("Date must be YYYYMMDD (or pick from calendar).");

    try {
      pushLog(
        `Triggering roster seed (GET)… wid=${wid} pages=${pages} day=${day} dry_run=${dryRun ? 1 : 0}`
      );
      const ack = await runRosterSeedGET({ wid, pages, day, dryRun });
      pushLog(`Ack: ${JSON.stringify(ack)}`);
      if (!dryRun) await pollForCompletion(wid, ymdToIso(day));
      await refresh();
    } catch (err) {
      setError(err.message || "Roster seed failed");
      pushLog(`Error: ${err.message || err}`);
    }
  };

  return (
    <div style={{ padding: 24, maxWidth: 1100, margin: "0 auto" }}>
      <h1 style={{ marginBottom: 8 }}>Server Administration Page</h1>
      <p style={{ color: "#444", marginTop: 0 }}>
        This page is used as the admin center of servers to track which players
        belong to which alliance. It <b>does not</b> track individual
        performance; it seeds data that later powers player statistics.
      </p>

      {/* Tabs */}
      <div style={{ margin: "8px 0 16px", display: "flex", gap: 8 }}>
        <button
          onClick={() => setTab("roster")}
          style={{
            padding: "8px 12px",
            borderRadius: 6,
            border: "1px solid #ddd",
            background: tab === "roster" ? "#eef2ff" : "#fff",
            cursor: "pointer",
          }}
        >
          Roster_Seed
        </button>
        <button
          onClick={() => setTab("conquest")}
          style={{
            padding: "8px 12px",
            borderRadius: 6,
            border: "1px solid #ddd",
            background: tab === "conquest" ? "#eef2ff" : "#fff",
            cursor: "pointer",
          }}
        >
          Conquest_Admin
        </button>
        {/* ================================================================
            ===============  ALLIANCE TAB SELECTOR (NEW)  ================
            ====================  [START ALLIANCE_TAB]  ================== */}
        <button
          onClick={() => setTab("alliance")}
          style={{
            padding: "8px 12px",
            borderRadius: 6,
            border: "1px solid #ddd",
            background: tab === "alliance" ? "#eef2ff" : "#fff",
            cursor: "pointer",
          }}
        >
          Alliance_Tracking
        </button>
        {/* =====================  [END ALLIANCE_TAB]  ==================== */}
      </div>

      {/* =================================================================
          ==========  ROSTER TAB RENDER (STABLE — DO NOT EDIT)  ==========
          ====================  [START ROSTER_UI]  ======================
          ================================================================= */}
      {tab === "roster" && (
        <>
          <h2 style={{ marginTop: 12 }}>Run Roster Seed</h2>

          <p style={{ margin: "4px 0 12px", color: "#333" }}>
            <b>Use cases:</b> (1) Track existing servers and player counts
            currently loaded, including counts by the latest date tracked. (2)
            Execute a new data load by server, specifying pages (100
            players/page, default 50) and the target date.
          </p>
          <p style={{ marginTop: 0, color: "#333" }}>
            <b>Considerations:</b> Alliances and players are locked during
            Conquest, so daily refresh is unnecessary. Run once per Conquest.
            Only the latest date per player is stored in the main tables.
          </p>

          <form
            onSubmit={onRun}
            style={{
              display: "grid",
              gridTemplateColumns:
                "minmax(160px, 1fr) minmax(140px, 1fr) minmax(240px, 1.2fr) minmax(240px, 1.2fr) minmax(120px, .7fr) 160px",
              columnGap: 24,
              rowGap: 10,
              alignItems: "end",
              maxWidth: 1100,
            }}
          >
            <label style={{ display: "grid", rowGap: 6 }}>
              <span style={{ fontSize: 12, color: "#666" }}>Server</span>
              <input
                type="text"
                inputMode="numeric"
                placeholder="e.g. 42"
                value={runServer}
                onChange={(e) => setRunServer(e.target.value)}
                style={{ padding: 8, width: "100%" }}
              />
            </label>

            <label style={{ display: "grid", rowGap: 6 }}>
              <span style={{ fontSize: 12, color: "#666" }}>Pages</span>
              <input
                type="number"
                min={1}
                step={1}
                placeholder="50"
                value={runPages}
                onChange={(e) => setRunPages(e.target.value)}
                style={{ padding: 8, width: "100%" }}
              />
            </label>

            <label style={{ display: "grid", rowGap: 6 }}>
              <span style={{ fontSize: 12, color: "#666" }}>Date (calendar)</span>
              <input
                type="date"
                value={runDayCal}
                onChange={(e) => onCalendarChange(e.target.value)}
                style={{ padding: 8, width: "100%" }}
              />
            </label>

            <label style={{ display: "grid", rowGap: 6 }}>
              <span style={{ fontSize: 12, color: "#666" }}>
                Or type (YYYYMMDD)
              </span>
              <input
                type="text"
                placeholder="20251009"
                value={runDayRaw}
                onChange={(e) => onRawChange(e.target.value)}
                maxLength={8}
                style={{ padding: 8, width: "100%" }}
              />
            </label>

            <label style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <input
                type="checkbox"
                checked={dryRun}
                onChange={(e) => setDryRun(e.target.checked)}
              />
              <span style={{ fontSize: 12, color: "#666" }}>Dry run</span>
            </label>

            <button
              type="submit"
              style={{
                height: 40,
                background: "#222",
                color: "#fff",
                border: 0,
                borderRadius: 6,
                padding: "0 16px",
              }}
            >
              Run
            </button>
          </form>

          {rosterUrlPreview && (
            <div style={{ marginTop: 6, fontSize: 12 }}>
              Will call: <code>{rosterUrlPreview}</code>
            </div>
          )}

          <div style={{ marginTop: 10 }}>
            <button
              onClick={() => setShowLog((v) => !v)}
              style={{
                padding: "6px 10px",
                border: "1px solid #ddd",
                borderRadius: 6,
                background: "#fff",
                cursor: "pointer",
              }}
            >
              {showLog ? "Hide activity log" : "Show activity log"}
            </button>
          </div>

          {showLog && (
            <div
              ref={logRef}
              style={{
                marginTop: 8,
                fontFamily:
                  "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace",
                background: "#0b1020",
                color: "#dbe8ff",
                borderRadius: 6,
                padding: 8,
                maxHeight: 100,
                overflow: "auto",
                whiteSpace: "pre-wrap",
                lineHeight: 1.25,
                boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.06)",
              }}
            >
              {log.length ? log.join("\n") : "—"}
            </div>
          )}

          {error && <p style={{ color: "crimson", marginTop: 10 }}>{error}</p>}

          <h2 style={{ marginTop: 16 }}>Server Summary</h2>
          {loading ? (
            <p>Loading…</p>
          ) : (
            <table
              cellPadding="6"
              style={{
                borderCollapse: "collapse",
                width: "100%",
                border: "1px solid #e8ebef",
              }}
            >
              <thead style={{ background: "#f6f7f9" }}>
                <tr>
                  <th style={{ textAlign: "left" }}>Server</th>
                  <th style={{ textAlign: "left" }}>Total Players (latest)</th>
                  <th style={{ textAlign: "left" }}>Total Alliances (latest)</th>
                </tr>
              </thead>
              <tbody>
                {summary?.servers?.length ? (
                  summary.servers.map((row) => (
                    <tr key={row.serverId}>
                      <td>{row.serverId}</td>
                      <td>{row.players}</td>
                      <td>{row.alliances}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="3">No data</td>
                  </tr>
                )}
              </tbody>
            </table>
          )}

          <h2 style={{ marginTop: 16 }}>Players by Latest Date (per server)</h2>
          {loading ? (
            <p>Loading…</p>
          ) : dates?.byServer ? (
            Object.entries(dates.byServer).map(([sid, rows]) => (
              <div key={sid} style={{ marginBottom: 12 }}>
                <h3>Server {sid}</h3>
                <table
                  cellPadding="6"
                  style={{
                    borderCollapse: "collapse",
                    width: "100%",
                    border: "1px solid #e8ebef",
                  }}
                >
                  <thead style={{ background: "#f6f7f9" }}>
                    <tr>
                      <th style={{ textAlign: "left" }}>Date</th>
                      <th style={{ textAlign: "left" }}>Players (latest)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.slice(0, 10).map((r) => (
                      <tr key={`${sid}-${r.date}`}>
                        <td>{r.date}</td>
                        <td>{r.players}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ))
          ) : (
            <p>No data</p>
          )}
        </>
      )}
      {/* =================================================================
          =====================  [END ROSTER_UI]  =======================
          ================================================================= */}

      {/* =================================================================
          ==============  CONQUEST TAB RENDER (EDITABLE)  ================
          =================  [START CONQUEST_UI]  =======================
          ================================================================= */}
      {tab === "conquest" && <ConquestAdminTab apiBase={API_BASE} />}
      {/* =================================================================
          ====================  [END CONQUEST_UI]  =======================
          ================================================================= */}

      {/* =================================================================
          ============  ALLIANCE TAB RENDER (EDITABLE / NEW)  ============
          =================  [START ALLIANCE_UI]  =======================
          ================================================================= */}
      {tab === "alliance" && <AllianceTrackingTab apiBase={API_BASE} />}
      {/* =================================================================
          ====================  [END ALLIANCE_UI]  =======================
          ================================================================= */}
    </div>
  );
}
