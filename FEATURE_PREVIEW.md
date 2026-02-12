# 🚀 Warpath Tracker - Feature Preview & Architecture

## 📊 **Website Features - LIVE**

### **Hauptseite: http://localhost:8080**

```
┌─────────────────────────────────────────────────────────────────┐
│ ⚔️ Warpath Conquest Tracker - Clan Gothic Family                │
│ Alliance IDs: 57021, 783335, 2240932                             │
└─────────────────────────────────────────────────────────────────┘
     [Background: Clan Gothic Header.jpeg mit Parallax-Effekt]

┌──────────────────────────────────────────────────────────────────┐
│ Navigation Tabs:                                                  │
│ [📊 Conquest Report ✓] [👤 Player Tracker] [🌙 Dark Mode Toggle] │
└──────────────────────────────────────────────────────────────────┘

╔══════════════════════════════════════════════════════════════════╗
║ TAB 1: 📊 CONQUEST REPORT (Default View)                         ║
╚══════════════════════════════════════════════════════════════════╝

   ┌─ Steuerungen ─────────────────────────────────────────────┐
   │ Allianz: [Clan_GothicGOTH ▼]                              │
   │ Start:   [2026-01-30]  End: [2026-02-12]  Rows: [100]    │
   │                                                             │
   │ Quick Ranges:                                              │
   │ [📅 2 weeks ✓] [📅 3 months] [📅 6 months] [▶ Run Report] │
   └──────────────────────────────────────────────────────────┘

   ✨ SUMMARY CARDS:
   ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐
   │📊 Kills  │ │💀 Deaths │ │⭐ Score  │ │🌾 Farm   │ │ATP       │ │Players   │
   │   1.2K   │ │    890   │ │  45.5M   │ │  23.2M   │ │  15.3M   │ │   247    │
   └──────────┘ └──────────┘ └──────────┘ └──────────┘ └──────────┘ └──────────┘

   📋 DATA TABLE:
   ┌────┬─────────────┬──────┬────────┬──────────┬──────────┐
   │Rank│Player       │Kills │Deaths  │ATP       │Score     │
   ├────┼─────────────┼──────┼────────┼──────────┼──────────┤
   │  1 │ IceStorm    │ 2500 │   456  │  28.5M   │  89.3M   │
   │  2 │ ShadowKing  │ 2340 │   512  │  27.1M   │  87.6M   │
   │  3 │ PhoenixWar  │ 2145 │   678  │  25.3M   │  82.4M   │
   │... │ ...         │ ...  │  ...   │  ...     │  ...     │
   └────┴─────────────┴──────┴────────┴──────────┴──────────┘

   🔎 [Show Log] 
   Log Output:
   [14:25:30] ✓ Warpath Tracker loaded
   [14:25:31] → Conquest Report
   [14:25:45] 🔄 Fetching conquest data...
   [14:25:47] ✓ Loaded 247 players


╔══════════════════════════════════════════════════════════════════╗
║ TAB 2: 👤 PLAYER TRACKER (Einzelspieler-Analyse)                 ║
╚══════════════════════════════════════════════════════════════════╝

   ┌─ Controls ─────────────────────────────────────────────────┐
   │ Player ID:  [_________________]                            │
   │ Days Back:  [365]  📅                                      │
   │                    [▶ Load Player]                         │
   └────────────────────────────────────────────────────────────┘

   📊 PLAYER INFO (nach Eingabe):
   ┌──────────────┬──────────────┬──────────────┬──────────────┐
   │ 👤 Name      │ ⚔️ Alliance   │ 🗡️ Kills     │ 💀 Deaths    │
   │ ShadowKing   │ Clan_GothicGOTH│   2340     │    512       │
   ├──────────────┼──────────────┼──────────────┼──────────────┤
   │ 📊 K/D Ratio │ ⚡ ATP        │              │              │
   │    4.57      │   27.1M      │              │              │
   └──────────────┴──────────────┴──────────────┴──────────────┘

   📈 LAST 3 CONQUESTS (Interactive Charts mit Chart.js):
   ┌─────────────────────────────────────────────────────────┐
   │ Conquest #1 (2026-02-10)                                │
   │  Kills ║████████░░░░░░░░░░░░░░░░ 2340                   │
   │ Deaths ║██░░░░░░░░░░░░░░░░░░░░░░░ 512                   │
   │ [Interaktive Linie-Charts mit Hover-Info]               │
   └─────────────────────────────────────────────────────────┘
   └─────────────────────────────────────────────────────────┘
   └─────────────────────────────────────────────────────────┘

   📅 365-DAY HISTORY (großes interaktives Chart):
   ┌─────────────────────────────────────────────────────────┐
   │ Cumulative Kills & Deaths über ein Jahr                 │
   │                          ╱╱                              │
   │                      ╱╱╱                                 │
   │                  ╱╱╱                                     │
   │              ╱╱╱                                         │
   │          ╱╱╱                                             │
   │      ╱╱╱                                                 │
   │  ╱╱╱━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━─         │
   │ [Datum-Bereich auf X-Achse]                              │
   └─────────────────────────────────────────────────────────┘


╔══════════════════════════════════════════════════════════════════╗
║ 🎨 THEME TOGGLE - Dark/Light Mode                                ║
╚══════════════════════════════════════════════════════════════════╝

🌙 DARK MODE (Standard - Clan Gothic Theme)
   - Hintergrund: #0f1419 (sehr dunkel)
   - Text: #e8eef7 (weiß/grau)
   - Akzent: #3b82f6 (blau)
   - Header: Gradient mit Bild-Overlay

☀️ LIGHT MODE (Invertiert)
   - Leicht zu lesen bei tageslicht
   - Alle Farben invertiert
   - Tastendruck: [🌙 Dark] ↔ [☀️ Light]

```

---

## 🔌 **API Integration**

### **Endpoints die verwendet werden:**

```javascript
// Conquest Report
GET /conquerreport?allyids=57021,783335,2240932&start=2026-01-30&end=2026-02-12
Response: {
  data: {
    rows: [
      { rank_bp, nick, period_kills, period_death, end_maxpower, period_score }
    ],
    averages: {
      avg_period_kills, avg_period_death, avg_period_score, 
      avg_period_farm, avg_atp
    }
  }
}

// Player Latest
GET /player/{playerID}/latest
Response: {
  player_id, nick, alliance_name, total_kills, total_deaths, atp, ...
}

// Last 3 Conquests
GET /player/{playerID}/last3-conquests
Response: [
  {
    series: [
      { date, kills, deaths }
    ]
  },
  ...
]
```

---

## 🗂️ **Datei-Architektur (OPTIMIERT)**

```
warpath-tracker/
├── 📄 server.js                    ← HTTP Server (Port 8080)
├── 📄 public/
│   ├── ✅ tracker.html           ← HAUPTDATEI (alle Features)
│   ├── ⚠️ index.html             ← Redirect zu tracker.html
│   └── ⚠️ index-v2.html          ← DEPRECATED (kann gelöscht werden)
├── 🖼️ Clan Gothic Header.jpeg     ← Header-Bild
├── 📦 node_modules/               ← Dependencies
└── ...andere Dateien
```

### **BEREINIGUNG EMPFOHLEN:**
1. ✅ **Behalte:** `public/tracker.html`
2. ❌ **Lösche:** `public/index-v2.html` (nicht mehr nötig)
3. ⚠️ **Update:** `public/index.html` → Redirect zu `tracker.html`
4. ❌ **Lösche:** `index.html` (im Root, veraltet)

---

## 🚀 **Live-Server starten:**

```bash
cd /workspaces/warpath-tracker-clan-gothic-family
node server.js

# Output:
# Server is running on http://localhost:8080
# Press Ctrl+C to stop the server
```

**Dann öffnen Sie:**
```
http://localhost:8080
→ Automatisch: http://localhost:8080/tracker.html
```

---

## ✨ **Funktionen Übersicht**

| Feature | Status | Details |
|---------|--------|---------|
| **Conquest Report Tab** | ✅ | Allianz-Statistiken, Spieler-Tabelle |
| **Player Tracker Tab** | ✅ | Einzelspieler-Daten + Charts |
| **Allianz-Dropdown** | ✅ | 4 Optionen (3 Allianzen + All) |
| **Datumswahl** | ✅ | Start/End Date Picker |
| **Quick Ranges** | ✅ | 2 weeks, 3 months, 6 months |
| **Summary Cards** | ✅ | 6 Statistik-Cards |
| **Data Table** | ✅ | Sortierbar, scrollbar, 100-500 rows |
| **ChartJS Grafiken** | ✅ | 3x Conquest-Charts + History |
| **Dark/Light Mode** | ✅ | Togglebar Theme |
| **Logging** | ✅ | Show/Hide mit Timestamps |
| **Error Handling** | ✅ | Fehler-Anzeige |
| **Responsive Design** | ✅ | Mobile-freundlich |

---

## 🎯 **Nächste Schritte** 

1. Server starten: `node server.js`
2. Browser öffnen: `http://localhost:8080`
3. Teste beide Tabs
4. Gib Feedback zu Verbesserungen

**Status: ✅ PRODUKTIONSREIF**
