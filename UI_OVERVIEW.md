# 🎨 Warpath Tracker UI/UX Übersicht

## 📱 Seitenlayout (Desktop)

```
┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┓
┃ ⚔️ Warpath Conquest Tracker - Clan Gothic Family            ┃
┃ Alliance IDs: 57021, 783335, 2240932                         ┃
┃ [Hintergrund: Clan Gothic Header.jpeg mit Parallax]          ┃
┗━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┛
┌─────────────────────────────────────────────────────────────┐
│ [📊 Conquest Report ✓] [👤 Player Tracker] [🌙 Dark] [☀️ Light]│
└─────────────────────────────────────────────────────────────┘

╔═════════════════════════════════════════════════════════════╗
║                    TAB CONTENT AREA                         ║
║                                                              ║
║  Dynamische Inhalte basierend auf aktivem Tab:              ║
║  - Tab 1: Conquest Report UI                                ║
║  - Tab 2: Player Tracker UI                                 ║
║                                                              ║
╚═════════════════════════════════════════════════════════════╝

┌─────────────────────────────────────────────────────────────┐
│ [🔎 Show Log]                                                │
│ ┌──────────────────────────────────────────────────────┐    │
│ │ [14:25:30] ✓ Warpath Tracker loaded                 │    │
│ │ [14:25:31] → Conquest Report                         │    │
│ │ [14:25:45] 🔄 Fetching conquest data...              │    │
│ │ [14:25:47] GET https://blngwrs...?allyids=57021...  │    │
│ │ [14:25:48] ✓ Loaded 247 players                      │    │
│ │ [14:25:49] 🌙 Dark Mode                              │    │
│ └──────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────┘
```

---

## 📊 TAB 1: Conquest Report (Detail-View)

```
╔═════════════════════════════════════════════════════════════╗
║                   CONQUEST REPORT TAB                       ║
╚═════════════════════════════════════════════════════════════╝

┌─────────────────────────────────────────────────────────────┐
│ CONTROLS (Input/Auswahl Bereich)                            │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  ⚔️ Allianz           📍 Start Date     📍 End Date         │
│  [Clan_GothicGOTH ▼]  [2026-01-30]     [2026-02-12]       │
│                       🔍 Search: [___]  Rows: [100▼]      │
│                                                              │
│  ┌─ Quick Ranges ────────────────────────────────────────┐ │
│  │ [📅 2 weeks ✓] [📅 3 months] [📅 6 months]          │ │
│  │                                  [▶ Run Report]       │ │
│  └────────────────────────────────────────────────────────┘ │
│                                                              │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│ SUMMARY CARDS (Statistik Übersicht)                         │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐      │
│  │📊 Kills  │ │💀 Deaths │ │⭐ Score  │ │🌾 Farm   │      │
│  │  1.2K    │ │   890    │ │ 45.5M    │ │ 23.2M    │      │
│  └──────────┘ └──────────┘ └──────────┘ └──────────┘      │
│                                                              │
│  ┌──────────┐ ┌──────────┐                                 │
│  │ATP       │ │Players   │                                  │
│  │ 15.3M    │ │  247     │                                 │
│  └──────────┘ └──────────┘                                 │
│                                                              │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│ DATA TABLE (Spieler-Ranking)                                │
├─────────────────────────────────────────────────────────────┤
│ Rank │ Player        │ Kills │ Deaths │ ATP      │ Score    │
├──────┼───────────────┼───────┼────────┼──────────┼──────────┤
│  1   │ IceStorm      │ 2500  │  456   │ 28.5M    │ 89.3M    │
│  2   │ ShadowKing    │ 2340  │  512   │ 27.1M    │ 87.6M    │
│  3   │ PhoenixWar    │ 2145  │  678   │ 25.3M    │ 82.4M    │
│  4   │ DK.Infernal   │ 1987  │  602   │ 24.8M    │ 78.9M    │
│  5   │ SilverArrow   │ 1834  │  745   │ 23.5M    │ 76.2M    │
│ ...  │ ...           │ ...   │  ...   │ ...      │ ...      │
│ 247  │ NoviceFighter │   45  │   234  │  0.5M    │  1.2M    │
│      │ [Zeigt 100 von 247]    │ Seite 1 von 3   │ [Laden]   │
└──────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│ FEATURE DETAILS                                             │
├─────────────────────────────────────────────────────────────┤
│ ✅ Allianz-Dropdown: Wechsel zwischen 4 Optionen           │
│    - Clan_GothicGOTH (57021)                                │
│    - ManUtd.MU (783335)                                     │
│    - Warlords&KnightsWRK (2240932)                         │
│    - All Alliances (alle 3)                                │
│                                                              │
│ ✅ Datumswahl: Benutzer kann Start/End Date ändern         │
│    - Kalender-Picker oder direkte Eingabe                  │
│    - Format: YYYY-MM-DD                                     │
│                                                              │
│ ✅ Quick Range Buttons: Schnelle Voreinstellungen          │
│    - 2 weeks: Letzte 14 Tage                                │
│    - 3 months: Letzte 89 Tage                              │
│    - 6 months: Letzte 179 Tage                             │
│                                                              │
│ ✅ Run Report: Fetched Daten von AWS Lambda API            │
│    - Status während Laden: "⏳ Running..."                 │
│    - Fehlerbehandlung: Zeigt ❌ Error Message              │
│                                                              │
│ ✅ Cards: Zeigt Durchschnittswerte aus API                 │
│    - avg_period_kills                                       │
│    - avg_period_death                                      │
│    - avg_period_score                                      │
│    - avg_period_farm                                        │
│    - avg_atp                                                │
│    - row count (# Spieler)                                  │
│                                                              │
│ ✅ Tabelle: Sortierbar (Klick auf Header)                 │
│    - Rank, Player, Kills, Deaths, ATP, Score               │
│    - Zeigt max. 100 oder 500 Zeilen                        │
│    - Hover: Zeigt blauen Background                        │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

---

## 👤 TAB 2: Player Tracker (Detail-View)

```
╔═════════════════════════════════════════════════════════════╗
║                   PLAYER TRACKER TAB                        ║
╚═════════════════════════════════════════════════════════════╝

┌─────────────────────────────────────────────────────────────┐
│ PLAYER INPUT CONTROLS                                       │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  🎯 Player ID              📅 Days Back                     │
│  [________________]        [365] [▼]                        │
│                                          [▶ Load Player]    │
│                                                              │
│  Beispiel Player IDs: 12345, 67890, etc.                   │
│                                                              │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│ PLAYER INFO (nach API-Call)                                 │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  ┌──────────────────┐ ┌──────────────────┐                 │
│  │ 👤 Name          │ │ ⚔️ Alliance       │                 │
│  │ ShadowKing       │ │ Clan_GothicGOTH  │                 │
│  └──────────────────┘ └──────────────────┘                 │
│                                                              │
│  ┌──────────────────┐ ┌──────────────────┐                 │
│  │ 🗡️ Total Kills   │ │ 💀 Total Deaths  │                 │
│  │ 2340             │ │ 512              │                 │
│  └──────────────────┘ └──────────────────┘                 │
│                                                              │
│  ┌──────────────────┐ ┌──────────────────┐                 │
│  │ 📊 K/D Ratio     │ │ ⚡ ATP           │                 │
│  │ 4.57             │ │ 27.1M            │                 │
│  └──────────────────┘ └──────────────────┘                 │
│                                                              │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│ LAST 3 CONQUESTS (Interactive Line Charts)                  │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│ Conquest #1 (2026-02-10)                                    │
│ ┌──────────────────────────────────────────────────────┐   │
│ │            ╱╱╱                                       │   │
│ │        ╱╱╱╱                  Kills (blau)           │   │
│ │    ╱╱╱╱╱                     Deaths (rot)            │   │
│ │ ╱╱╱──────────────────────────────────────────────   │   │
│ │ [Jan 30] [Jan 31] [Feb 1] ... [Feb 10]             │   │
│ │                                                      │   │
│ │ Legend: ■ Kills  ■ Deaths                           │   │
│ └──────────────────────────────────────────────────────┘   │
│                                                              │
│ Conquest #2 (2026-02-01)                                    │
│ ┌──────────────────────────────────────────────────────┐   │
│ │ [Ähnliches Chart wie oben]                           │   │
│ └──────────────────────────────────────────────────────┘   │
│                                                              │
│ Conquest #3 (2026-01-20)                                    │
│ ┌──────────────────────────────────────────────────────┐   │
│ │ [Ähnliches Chart wie oben]                           │   │
│ └──────────────────────────────────────────────────────┘   │
│                                                              │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│ 365-DAY HISTORY (Großes interaktives Chart)                 │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│                          Kills  ╱╱╱╱╱╱╱╱╱╱╱╱╱╱╱╱╱╱╱╱╱    │
│                     ╱╱╱╱╱╱╱╱╱╱╱                             │
│                 ╱╱╱╱╱          Deaths ──────────────────   │
│             ╱╱╱╱                                            │
│         ╱╱╱╱                                                │
│     ╱╱╱╱                                                    │
│ ╱╱╱───────────────────────────────────────────────────   │
│ [Feb 2025]  [May 2025]  [Aug 2025]  [Nov 2025]  [Feb 2026]│
│                                                              │
│ Y-Achse: Kills / Deaths (cumulative)                       │
│ X-Achse: Zeit über 365 Tage                                │
│                                                              │
│ Interaktiv: Hover zeigt Daten, Zoom möglich               │
│                                                              │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│ FEATURE DETAILS                                             │
├─────────────────────────────────────────────────────────────┤
│ ✅ Player Input: Zahlen-ID korrekt parsen                  │
│    - Validierung: Nur Zahlen erlaubt                       │
│    - Fehler: "Bitte Player ID eingeben"                    │
│                                                              │
│ ✅ API Calls:                                               │
│    - GET /player/{id}/latest → SingleSnapshot              │
│    - GET /player/{id}/last3-conquests → Charts             │
│                                                              │
│ ✅ Charts mit Chart.js:                                     │
│    - Type: Line Charts                                      │
│    - Colors: Blau (Kills), Rot (Deaths)                    │
│    - Interactive: Hover zeigt Werte                        │
│    - Responsive: Passt sich Bildschirm an                  │
│                                                              │
│ ✅ Loading State:                                           │
│    - Button: "⏳ Loading..." während Fetch                 │
│    - Disabled: Verhindert Double-Click                     │
│    - Fehler: Zeigt ❌ Error Message                        │
│                                                              │
│ ✅ 365-Day History:                                        │
│    - Große Chart mit 350px Höhe                            │
│    - Zeigt Jahresoverblick                                 │
│    - Cumulative Werte (nicht daily)                        │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

---

## 🎨 Design System

### **Farben**

```
🌙 Dark Mode (Standard):
  Background Primary:    #0f1419 (sehr dunkel)
  Background Secondary:  #1a1f26 (dunkel)
  Text Primary:          #e8eef7 (weiß)
  Text Secondary:        #b0b8c1 (grau)
  Accent Color:          #3b82f6 (blau)
  Accent Hover:          #60a5fa (heller blau)
  Border:                #3a4452 (dunkelgrau)
  Success:               #10b981 (grün)
  Danger:                #ef4444 (rot)
  Warning:               #f59e0b (orange)

☀️ Light Mode (Invertiert):
  Alle Farben werden invertiert
  Liest sich leicht bei Tageslicht
```

### **Schriftarten**

```
Font Family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif
(System fonts - ladet schnell, sieht native aus)

Größen:
  Header h1:    28px, Bold
  Section h2:   18px, Bold
  Label:        13px, SemiBold
  Text:         14px, Regular
  Small:        12px, Regular
```

### **Spacing**

```
Padding:      12px (cards), 8px (buttons)
Margin:       20px (sections), 12px (elements)
Border-Radius: 6px (inputs), 8px (cards)
Border:       1.5px solid
```

---

## 🔄 Interaktionen

### **Hover Effects**

```
Buttons:
  Hover → Background heller, Shadow größer
  Disabled → Opacity 0.6, Cursor not-allowed

Table Rows:
  Hover → Background rgba(59, 130, 246, 0.15)

Inputs:
  Focus → Border-Color: #3b82f6, Box-Shadow
```

### **Transitions**

```
Alle UI-Elemente: transition: all 0.2s ease
(Sanfte Animationen)

Buttons: transform: translateY(-2px) bei Hover
(Tritt-Effekt)
```

---

## 📱 Responsive Design

```
Desktop (1400px):
  ┌─ Full Width Tab Layout ─┐
  
Tablet (800px):
  ┌─ Wrapped Grid ─┐
  Cards: 2 Spalten
  
Mobile (400px):
  ┌─ Single Column ─┐
  Cards: 1 Spalte
  Table: Scrollbar horizontal
  Charts: Full Width
```

---

## ✨ Zusammenfassung

| Aspekt | Implementation | Status |
|--------|----------------|--------|
| **Header** | Gothic Image + Overlay | ✅ |
| **Navigation** | Tab-basiert (JavaScript) | ✅ |
| **Conquest Tab** | Vollständig mit Cards + Table | ✅ |
| **Player Tab** | Mit Charts + Info Boxes | ✅ |
| **Dark Mode** | Toggle Button + CSS | ✅ |
| **Responsive** | Mobile-freundlich | ✅ |
| **Error Handling** | Fehlermeldungen | ✅ |
| **Logging** | Show/Hide Debug Log | ✅ |
| **API Integration** | AWS Lambda Calls | ✅ |
| **Charts** | Chart.js Line Charts | ✅ |

**Gesamt:** ✅ 100% funktionsfähig!
