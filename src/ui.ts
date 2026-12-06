export function renderAppHtml(): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="dark">
<title>EdgeGuard — Solana Quant Risk, Kelly Sizing &amp; CLMM Stress-Tester</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600;700&display=swap" rel="stylesheet">
<style>
:root {
  color-scheme: dark;
  --bg: #090D12;
  --sidebar-bg: #0B1016;
  --surface: #0F161F;
  --surface-2: #141D29;
  --surface-3: #1C2736;
  --border: rgba(255, 255, 255, 0.06);
  --border-strong: rgba(255, 255, 255, 0.13);
  --text: #F1F5F9;
  --text-2: #CBD5E1;
  --muted: #7C8B9E;
  --lime: #C7F284;
  --green: #2CEAA3;
  --green-bg: rgba(44, 234, 163, 0.10);
  --purple: #8B5CF6;
  --purple-bg: rgba(139, 92, 246, 0.14);
  --amber: #F59E0B;
  --amber-bg: rgba(245, 158, 11, 0.12);
  --red: #F43F5E;
  --red-bg: rgba(244, 63, 94, 0.12);
  --blue: #38BDF8;
  accent-color: var(--green);
  scrollbar-color: #253346 #090d12;
}
html {
  scroll-behavior: smooth;
}
@media (prefers-reduced-motion: reduce) {
  html { scroll-behavior: auto; }
  *, *::before, *::after {
    transition-duration: 0.01ms !important;
    animation-duration: 0.01ms !important;
  }
}
* { box-sizing: border-box; }
html, body {
  margin: 0;
  padding: 0;
  background: var(--bg);
  color: var(--text);
  font-family: 'Inter', ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, sans-serif;
  font-size: 13.5px;
  line-height: 1.45;
  -webkit-font-smoothing: antialiased;
}
.mono, .num {
  font-family: 'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-variant-numeric: tabular-nums;
}

/* App Shell: Fixed Sidebar + Fluid Workspace */
.app-shell {
  display: grid;
  grid-template-columns: 236px 1fr;
  min-height: 100vh;
  transition: grid-template-columns 200ms cubic-bezier(0.22, 1, 0.36, 1);
}
.app-shell.collapsed {
  grid-template-columns: 68px 1fr;
}

/* Left Sidebar */
.sidebar {
  position: sticky;
  top: 0;
  height: 100vh;
  background: var(--sidebar-bg);
  border-right: 1px solid var(--border);
  padding: 14px 12px;
  display: flex;
  flex-direction: column;
  gap: 18px;
  overflow-y: auto;
  overflow-x: hidden;
  z-index: 30;
}
.sidebar-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  min-height: 34px;
  padding: 0 2px;
}
.brand-group {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}
.logo {
  width: 30px;
  height: 30px;
  border-radius: 9px;
  flex-shrink: 0;
  border: 1px solid rgba(199, 242, 132, 0.45);
  background: radial-gradient(circle at 25% 25%, rgba(199, 242, 132, 0.28), rgba(44, 234, 163, 0.14));
  display: grid;
  place-items: center;
  font-weight: 700;
  font-family: 'JetBrains Mono', monospace;
  color: var(--lime);
  font-size: 12px;
  letter-spacing: -0.02em;
}
.brand-copy {
  display: flex;
  flex-direction: column;
  min-width: 0;
}
.brand-title {
  font-weight: 700;
  font-size: 15px;
  letter-spacing: -0.02em;
  white-space: nowrap;
}
.brand-sub {
  font-size: 10px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: var(--green);
  white-space: nowrap;
}
.icon-btn {
  appearance: none;
  border: 1px solid transparent;
  background: transparent;
  color: var(--muted);
  border-radius: 8px;
  width: 30px;
  height: 30px;
  display: grid;
  place-items: center;
  cursor: pointer;
  flex-shrink: 0;
  transition: background 160ms ease, color 160ms ease, border-color 160ms ease;
}
.icon-btn:hover {
  background: var(--surface-2);
  color: var(--text);
  border-color: var(--border);
}

.side-section-label {
  font-size: 10px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--muted);
  padding: 0 10px;
  margin-bottom: 6px;
  white-space: nowrap;
}

.tablist {
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.nav-item {
  position: relative;
  appearance: none;
  width: 100%;
  border: 1px solid transparent;
  background: transparent;
  color: var(--muted);
  font-family: inherit;
  border-radius: 10px;
  padding: 9px 10px;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 10px;
  text-align: left;
  white-space: nowrap;
  transition: background 160ms ease, color 160ms ease, border-color 160ms ease;
}
.nav-item svg {
  width: 16px;
  height: 16px;
  flex-shrink: 0;
  opacity: 0.85;
}
.nav-item:hover {
  background: rgba(255, 255, 255, 0.04);
  color: var(--text);
}
.nav-item[aria-selected="true"] {
  background: #131E2B;
  color: var(--lime);
  font-weight: 600;
  border-color: rgba(199, 242, 132, 0.16);
}
.nav-item[aria-selected="true"] svg {
  color: var(--lime);
  opacity: 1;
}
.nav-label {
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
}
.nav-pill {
  font-family: 'JetBrains Mono', monospace;
  font-size: 10.5px;
  font-weight: 600;
  padding: 1px 7px;
  border-radius: 999px;
  background: var(--surface-3);
  color: var(--text-2);
}
.nav-item[aria-selected="true"] .nav-pill {
  background: rgba(199, 242, 132, 0.18);
  color: var(--lime);
}

.watchlist-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 6px;
}
.watch-chip {
  appearance: none;
  border: 1px solid var(--border);
  background: var(--surface);
  color: var(--text-2);
  font-family: 'JetBrains Mono', monospace;
  border-radius: 9px;
  padding: 7px 8px;
  font-size: 11.5px;
  font-weight: 600;
  cursor: pointer;
  white-space: nowrap;
  text-align: center;
  transition: background 160ms ease, border-color 160ms ease, color 160ms ease;
}
.watch-chip:hover {
  border-color: var(--border-strong);
  color: var(--text);
  background: var(--surface-2);
}
.watch-chip.active {
  border-color: rgba(44, 234, 163, 0.5);
  background: var(--green-bg);
  color: var(--green);
}

.sidebar-footer {
  margin-top: auto;
  padding-top: 12px;
  border-top: 1px solid var(--border);
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.cluster-btn {
  appearance: none;
  width: 100%;
  border: 1px solid var(--border);
  background: var(--surface);
  color: var(--text-2);
  border-radius: 10px;
  padding: 8px 10px;
  font-size: 12px;
  font-weight: 500;
  font-family: inherit;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 8px;
  white-space: nowrap;
  transition: border-color 160ms ease, color 160ms ease;
}
.cluster-btn:hover {
  border-color: var(--border-strong);
  color: var(--text);
}
.dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--green);
  flex-shrink: 0;
}
.cg-credit {
  font-size: 11px;
  color: var(--muted);
  text-decoration: none;
  padding: 2px 6px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  white-space: nowrap;
  transition: color 160ms ease;
}
.cg-credit:hover { color: var(--green); }

/* Collapsed Sidebar State */
.app-shell.collapsed .brand-copy,
.app-shell.collapsed .side-section-label,
.app-shell.collapsed .nav-label,
.app-shell.collapsed .nav-pill,
.app-shell.collapsed .watchlist-section,
.app-shell.collapsed #clusterLabel,
.app-shell.collapsed .cg-credit {
  display: none;
}
.app-shell.collapsed .sidebar-head {
  justify-content: center;
  flex-direction: column;
  gap: 8px;
}
.app-shell.collapsed .nav-item,
.app-shell.collapsed .cluster-btn {
  justify-content: center;
  padding: 10px;
}

/* Main Content Area + Edge-to-Edge Topbar */
.main-shell {
  min-width: 0;
  display: flex;
  flex-direction: column;
  background: radial-gradient(ellipse 75% 42% at 50% -10%, rgba(44, 234, 163, 0.08), transparent 70%);
}
.topbar {
  position: sticky;
  top: 0;
  z-index: 20;
  height: 60px;
  padding: 0 24px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  background: rgba(9, 13, 18, 0.82);
  backdrop-filter: blur(14px);
  border-bottom: 1px solid var(--border);
}
.mint-form {
  display: flex;
  align-items: center;
  gap: 8px;
  flex: 1;
  max-width: 480px;
  background: var(--surface);
  border: 1px solid var(--border-strong);
  border-radius: 999px;
  padding: 4px 6px 4px 14px;
  transition: border-color 160ms ease;
}
.mint-form:focus-within {
  border-color: rgba(199, 242, 132, 0.5);
}
.search-ico {
  width: 15px;
  height: 15px;
  color: var(--muted);
  flex-shrink: 0;
}
.mint-input {
  width: 100%;
  min-width: 0;
  background: transparent;
  border: none;
  outline: none;
  color: var(--text);
  font-family: 'JetBrains Mono', monospace;
  font-size: 12px;
}
.mint-input::placeholder {
  color: var(--muted);
  font-family: 'Inter', sans-serif;
}
.kbd-hint {
  font-family: 'JetBrains Mono', monospace;
  font-size: 10.5px;
  color: var(--muted);
  border: 1px solid var(--border-strong);
  border-radius: 6px;
  padding: 1px 6px;
  flex-shrink: 0;
}
.mint-submit {
  appearance: none;
  border: none;
  background: var(--surface-3);
  color: var(--text);
  border-radius: 999px;
  padding: 6px 13px;
  font-size: 12px;
  font-weight: 600;
  font-family: inherit;
  cursor: pointer;
  white-space: nowrap;
  flex-shrink: 0;
  transition: background 160ms ease, color 160ms ease;
}
.mint-submit:hover {
  background: var(--green);
  color: #06110C;
}
.topbar-right {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-shrink: 0;
}
.hygiene-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 5px 11px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 500;
  background: var(--green-bg);
  color: var(--green);
  border: 1px solid rgba(44, 234, 163, 0.26);
  white-space: nowrap;
}
.hygiene-pill.warn {
  background: var(--amber-bg);
  color: var(--amber);
  border-color: rgba(245, 158, 11, 0.35);
}
.connect-pill {
  appearance: none;
  border: none;
  background: var(--lime);
  color: #07120B;
  border-radius: 999px;
  padding: 8px 18px;
  font-size: 12.5px;
  font-weight: 700;
  font-family: inherit;
  cursor: pointer;
  white-space: nowrap;
  flex-shrink: 0;
  transition: transform 140ms ease, opacity 140ms ease;
}
.connect-pill:hover { opacity: 0.92; transform: translateY(-1px); }

/* Workspace */
.workspace {
  width: 100%;
  max-width: 1520px;
  margin: 0 auto;
  padding: 18px 26px 40px;
}
.sub-strip {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  margin-bottom: 14px;
}
.sub-title-group {
  display: flex;
  align-items: baseline;
  gap: 10px;
  flex-wrap: wrap;
}
.sub-title {
  font-size: 17px;
  font-weight: 700;
  letter-spacing: -0.02em;
  margin: 0;
}
.sub-desc {
  font-size: 12px;
  color: var(--muted);
}

.kpi-grid {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 12px;
  margin-bottom: 16px;
}
@media (max-width: 1180px) {
  .kpi-grid { grid-template-columns: repeat(auto-fit, minmax(175px, 1fr)); }
}
.kpi-card {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 14px;
  padding: 13px 15px;
  transition: border-color 180ms ease;
}
.kpi-card:hover { border-color: var(--border-strong); }
.kpi-label {
  font-size: 10.5px;
  font-weight: 600;
  color: var(--muted);
  text-transform: uppercase;
  letter-spacing: 0.06em;
}
.kpi-val {
  font-family: 'JetBrains Mono', monospace;
  font-size: 20px;
  font-weight: 600;
  margin-top: 5px;
  letter-spacing: -0.02em;
}
.kpi-sub {
  font-size: 11px;
  color: var(--muted);
  margin-top: 3px;
}

@keyframes panelFade {
  from { opacity: 0; transform: translateY(4px); }
  to { opacity: 1; transform: translateY(0); }
}
[role="tabpanel"]:not([hidden]) {
  animation: panelFade 180ms ease-out;
}

.two-col {
  display: grid;
  grid-template-columns: minmax(320px, 405px) 1fr;
  gap: 16px;
  align-items: start;
}
.bottom-split {
  display: grid;
  grid-template-columns: 1.45fr 1fr;
  gap: 16px;
  margin-top: 16px;
  align-items: stretch;
}
@media (max-width: 1040px) {
  .two-col, .bottom-split { grid-template-columns: 1fr; }
}

.card {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 16px;
  padding: 17px 19px;
  transition: border-color 180ms ease;
}
.card:hover { border-color: var(--border-strong); }
.card-title {
  font-size: 11.5px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: var(--muted);
  margin: 0 0 13px 0;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}
.control-group { margin-bottom: 13px; }
.control-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  font-size: 12.5px;
  font-weight: 500;
  color: var(--text-2);
  margin-bottom: 5px;
}
.mini-chip {
  appearance: none;
  border: 1px solid rgba(44, 234, 163, 0.35);
  background: var(--green-bg);
  color: var(--green);
  font-family: 'JetBrains Mono', monospace;
  border-radius: 6px;
  padding: 2px 8px;
  font-size: 10.5px;
  font-weight: 600;
  cursor: pointer;
  white-space: nowrap;
}
.mini-chip:hover { border-color: var(--green); }
input[type="range"] {
  width: 100%;
  cursor: pointer;
}
@supports not (accent-color: auto) {
  input[type="range"] { background: var(--surface-3); height: 6px; border-radius: 3px; }
}
select {
  width: 100%;
  background: var(--surface-2);
  border: 1px solid var(--border-strong);
  color: var(--text);
  font-family: inherit;
  border-radius: 10px;
  padding: 8px 11px;
  font-size: 12.5px;
}
.kelly-row { display: flex; gap: 6px; }
.chip {
  appearance: none;
  border: 1px solid var(--border);
  background: var(--surface-2);
  color: var(--text-2);
  font-family: inherit;
  border-radius: 8px;
  padding: 6px 10px;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  white-space: nowrap;
  transition: background 150ms ease, border-color 150ms ease, color 150ms ease;
}
.chip:hover { border-color: var(--border-strong); color: var(--text); }
.chip.active {
  border-color: rgba(44, 234, 163, 0.55);
  background: var(--green-bg);
  color: var(--green);
}
.kelly-row .chip { flex: 1; text-align: center; }

.verdict-pill {
  display: inline-block;
  padding: 3px 10px;
  border-radius: 999px;
  font-size: 10.5px;
  font-weight: 600;
  font-family: 'JetBrains Mono', monospace;
  letter-spacing: 0.04em;
  white-space: nowrap;
}
.v-good { background: var(--green-bg); color: var(--green); border: 1px solid rgba(44, 234, 163, 0.45); }
.v-warn { background: var(--amber-bg); color: var(--amber); border: 1px solid rgba(245, 158, 11, 0.45); }
.v-bad { background: var(--red-bg); color: var(--red); border: 1px solid rgba(244, 63, 94, 0.45); }

.stat-pair-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(145px, 1fr));
  gap: 10px;
  margin-bottom: 12px;
}
.mini-stat {
  background: var(--surface-2);
  border: 1px solid var(--border);
  border-radius: 10px;
  padding: 10px 12px;
}
.mini-stat .label {
  font-size: 10px;
  color: var(--muted);
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}
.mini-stat .val {
  font-family: 'JetBrains Mono', monospace;
  font-size: 15.5px;
  font-weight: 600;
  margin-top: 3px;
}
.canvas-wrap {
  background: #070B10;
  border: 1px solid var(--border);
  border-radius: 12px;
  padding: 10px 12px;
  margin-bottom: 12px;
}
canvas { width: 100%; height: 255px; display: block; }
#ohlcvCanvas { height: 156px; }

.insights-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.insight-row {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 9px 11px;
  border-radius: 10px;
  background: var(--surface-2);
  border: 1px solid var(--border);
  font-size: 12px;
  color: var(--text-2);
}
.insight-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  margin-top: 5px;
  flex-shrink: 0;
}

.btn-row { display: flex; gap: 8px; flex-wrap: wrap; margin-top: 10px; }
.btn {
  appearance: none;
  border-radius: 9px;
  padding: 8px 14px;
  font-size: 12.5px;
  font-weight: 600;
  font-family: inherit;
  cursor: pointer;
  border: 1px solid var(--border-strong);
  background: var(--surface-2);
  color: var(--text);
  text-decoration: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  white-space: nowrap;
  flex-shrink: 0;
  transition: border-color 150ms ease, opacity 150ms ease;
}
.btn:hover { border-color: var(--green); }
.btn-green { background: var(--lime); border-color: var(--lime); color: #07120B; font-weight: 700; }
.btn-green:hover { opacity: 0.92; border-color: var(--lime); }
.btn-purple { background: var(--purple-bg); border-color: rgba(139, 92, 246, 0.5); color: #EDE9FE; }

table { width: 100%; border-collapse: collapse; font-size: 12.5px; }
th, td { padding: 9px 11px; text-align: left; border-bottom: 1px solid var(--border); }
th { color: var(--muted); font-size: 10.5px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.05em; }
.corr-cell { text-align: center; font-weight: 600; border-radius: 6px; }
.status-line {
  font-size: 12px;
  color: var(--muted);
  margin-top: 8px;
  min-height: 18px;
}

/* Mobile / Tablet Responsive Collapse */
@media (max-width: 960px) {
  .app-shell, .app-shell.collapsed { grid-template-columns: 1fr; }
  .sidebar {
    position: static;
    height: auto;
    flex-direction: row;
    flex-wrap: wrap;
    align-items: center;
    border-right: none;
    border-bottom: 1px solid var(--border);
    padding: 10px 14px;
    gap: 10px;
  }
  .side-section-label, .watchlist-section, .sidebar-footer, #sidebarToggleBtn { display: none; }
  .tablist { flex-direction: row; overflow-x: auto; flex: 1; }
  .nav-item { width: auto; padding: 7px 10px; }
  .topbar { padding: 10px 14px; height: auto; flex-wrap: wrap; }
  .hygiene-pill { display: none; }
  .workspace { padding: 14px; }
}
</style>
</head>
<body>
<div class="app-shell" id="appShell">
  <aside class="sidebar" aria-label="EdgeGuard Navigation">
    <div class="sidebar-head">
      <div class="brand-group">
        <div class="logo">EG</div>
        <div class="brand-copy">
          <span class="brand-title">EdgeGuard</span>
          <span class="brand-sub">Solana Quant Hub</span>
        </div>
      </div>
      <button type="button" class="icon-btn" id="sidebarToggleBtn" title="Toggle sidebar" aria-label="Toggle navigation sidebar" aria-expanded="true">
        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="3"/><line x1="9" y1="3" x2="9" y2="21"/></svg>
      </button>
    </div>

    <div>
      <div class="side-section-label">Quant Modules</div>
      <div class="tablist" role="tablist" aria-label="EdgeGuard Quant Modules">
        <button type="button" role="tab" id="tab-btn-sizer" aria-selected="true" class="nav-item">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>
          <span class="nav-label">Kelly Sizer</span>
        </button>
        <button type="button" role="tab" id="tab-btn-lp" aria-selected="false" class="nav-item">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="10" width="4" height="10" rx="1"/><rect x="10" y="5" width="4" height="15" rx="1"/><rect x="17" y="13" width="4" height="7" rx="1"/></svg>
          <span class="nav-label">CLMM Stress-Test</span>
        </button>
        <button type="button" role="tab" id="tab-btn-stress" aria-selected="false" class="nav-item">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
          <span class="nav-label">Wallet Crash Test</span>
        </button>
        <button type="button" role="tab" id="tab-btn-journal" aria-selected="false" class="nav-item">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="8" y1="13" x2="16" y2="13"/><line x1="8" y1="17" x2="13" y2="17"/></svg>
          <span class="nav-label">Risk Journal</span>
          <span class="nav-pill" id="journalCount">0</span>
        </button>
      </div>
    </div>

    <div class="watchlist-section">
      <div class="side-section-label">Solana Watchlist</div>
      <div class="watchlist-grid" id="quickTokens" role="group" aria-label="Solana token watchlist">
        <button type="button" class="watch-chip active" data-mint="So11111111111111111111111111111111111111112">SOL</button>
        <button type="button" class="watch-chip" data-mint="JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN">JUP</button>
        <button type="button" class="watch-chip" data-mint="DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263">BONK</button>
        <button type="button" class="watch-chip" data-mint="EKpQGSJtjMFqKZ9KQanSqYXRcF8fBopzLHYxdM65zcjm">WIF</button>
        <button type="button" class="watch-chip" data-mint="4k3Dyjzvzp8eMZWUXbBCjEvwSkkk59S5iCNLY3QrkX6R">RAY</button>
        <button type="button" class="watch-chip" data-mint="HZ1JovNiVvGrGNiiYvEozEVgZ58xaU3RKwX8eACQBCt3">PYTH</button>
      </div>
    </div>

    <div class="sidebar-footer">
      <button type="button" class="cluster-btn" id="clusterToggleBtn">
        <span class="dot" id="clusterDot"></span>
        <span id="clusterLabel">Mainnet-Beta</span>
      </button>
      <a class="cg-credit" href="https://www.coingecko.com/en/api" target="_blank" rel="noopener">
        <span>Powered by CoinGecko</span>
        <span>↗</span>
      </a>
    </div>
  </aside>

  <div class="main-shell">
    <header class="topbar">
      <form class="mint-form" id="mintForm">
        <svg class="search-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
        <input class="mint-input" id="mintInput" placeholder="Paste any Solana SPL mint address..." aria-label="Solana token mint address">
        <span class="kbd-hint" aria-hidden="true">/</span>
        <button type="submit" class="mint-submit">Load Token</button>
      </form>
      <div class="topbar-right">
        <span class="hygiene-pill" id="poolHygieneBadge">✓ Pool Hygiene: Screening Solana liquidity...</span>
        <button type="button" class="connect-pill" id="headerWalletBtn">Connect Wallet</button>
      </div>
    </header>

    <main class="workspace">
      <div class="sub-strip">
        <div class="sub-title-group">
          <h1 class="sub-title">Solana Execution &amp; Risk Telemetry</h1>
          <span class="sub-desc">Pre-trade slippage EV, CLMM IL modeling &amp; portfolio crash audit</span>
        </div>
        <span class="mono" style="font-size:11.5px; color:var(--muted)" id="poolHygieneSub">Live CoinGecko Onchain OHLCV &amp; reserve telemetry</span>
      </div>

      <section class="kpi-grid" aria-label="Live CoinGecko OHLCV Telemetry">
        <div class="kpi-card">
          <div class="kpi-label" id="kpiSymbolLabel">SOL Price (USD)</div>
          <div class="kpi-val num" id="kpiPrice">—</div>
          <div class="kpi-sub" id="kpiPoolMeta">Loading CoinGecko pool...</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Annualized Volatility (<span style="text-transform:none">σ</span>)</div>
          <div class="kpi-val num" id="kpiVol">—</div>
          <div class="kpi-sub" id="kpiAtr">ATR-14: —</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">30D Max Drawdown</div>
          <div class="kpi-val num" id="kpiMaxDd" style="color:var(--red)">—</div>
          <div class="kpi-sub" id="kpiRet">30D Return: —</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Daily 95% / 99% VaR</div>
          <div class="kpi-val num" id="kpiVar">—</div>
          <div class="kpi-sub">Parametric OHLCV tail risk</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Top Pool Liquidity</div>
          <div class="kpi-val num" id="kpiLiquidity">—</div>
          <div class="kpi-sub" id="kpiVol24">24h Vol: —</div>
        </div>
      </section>

      <!-- PANEL 1: EXECUTION & KELLY SIZER -->
      <div role="tabpanel" id="panel-sizer" aria-labelledby="tab-btn-sizer" tabindex="0">
        <div class="two-col">
          <div class="card">
            <h2 class="card-title">Position &amp; Risk Parameters</h2>
            <div class="control-group">
              <div class="control-head"><span>Account Equity (USD)</span><span class="mono" id="valAccount">$5,000</span></div>
              <input type="range" id="inAccount" min="250" max="50000" step="250" value="5000">
            </div>
            <div class="control-group">
              <div class="control-head"><span>Estimated Win Rate</span><span class="mono" id="valWinRate">55%</span></div>
              <input type="range" id="inWinRate" min="25" max="80" step="1" value="55">
            </div>
            <div class="control-group">
              <div class="control-head"><span>Target Reward : Risk</span><span class="mono" id="valRR">2.2 : 1</span></div>
              <input type="range" id="inRR" min="0.8" max="5.0" step="0.1" value="2.2">
            </div>
            <div class="control-group">
              <div class="control-head">
                <span>Stop-Loss Distance (%) <button type="button" class="mini-chip" id="atrStopBtn">Use 1.5× ATR</button></span>
                <span class="mono" id="valStop">6.0%</span>
              </div>
              <input type="range" id="inStop" min="1" max="25" step="0.5" value="6">
            </div>
            <div class="control-group">
              <div class="control-head"><span>Max Leverage Cap</span><span class="mono" id="valLev">3.0x</span></div>
              <input type="range" id="inLev" min="1" max="10" step="0.5" value="3">
            </div>
            <div class="control-group">
              <div class="control-head"><span>Kelly Multiplier</span><span class="mono" id="valKellyFrac">0.50x Half-Kelly</span></div>
              <div class="kelly-row" id="kellyButtons">
                <button type="button" class="chip" data-kf="0.25">0.25x Safe</button>
                <button type="button" class="chip active" data-kf="0.5">0.50x Half</button>
                <button type="button" class="chip" data-kf="1">1.00x Full</button>
              </div>
            </div>
            <div class="btn-row">
              <button type="button" class="btn btn-green" id="logPaperBtn">+ Log Paper Trade</button>
              <a class="btn btn-purple" id="jupLink" target="_blank" rel="noopener">Swap Pre-Sized on Jupiter ↗</a>
            </div>
            <div class="status-line" id="sizerStatus"></div>
          </div>

          <div class="card">
            <h2 class="card-title">
              <span>Execution-Adjusted Kelly &amp; 500-Path Monte Carlo</span>
              <span class="verdict-pill v-good" id="kellyVerdict">EDGE POSITIVE</span>
            </h2>
            <div class="stat-pair-grid">
              <div class="mini-stat">
                <div class="label">Risk / Trade (Kelly)</div>
                <div class="val num" id="outRiskUsd" style="color:var(--green)">—</div>
              </div>
              <div class="mini-stat">
                <div class="label">Optimal Notional Size</div>
                <div class="val num" id="outNotional">—</div>
              </div>
              <div class="mini-stat">
                <div class="label">AMM Slippage + Fees</div>
                <div class="val num" id="outSlippage">—</div>
              </div>
              <div class="mini-stat">
                <div class="label">Slippage-Adj EV / $1</div>
                <div class="val num" id="outEV">—</div>
              </div>
            </div>
            <div class="canvas-wrap">
              <canvas id="mcCanvas"></canvas>
            </div>
            <div class="stat-pair-grid" style="margin-bottom:0">
              <div class="mini-stat">
                <div class="label">50-Trade Ruin Prob (50% DD)</div>
                <div class="val num" id="outRuin" style="color:var(--red)">—</div>
              </div>
              <div class="mini-stat">
                <div class="label">2x Equity Hit Prob</div>
                <div class="val num" id="outTarget" style="color:var(--green)">—</div>
              </div>
              <div class="mini-stat">
                <div class="label">Median 50-Trade Equity</div>
                <div class="val num" id="outMedian">—</div>
              </div>
            </div>
          </div>
        </div>

        <div class="bottom-split">
          <div class="card">
            <h2 class="card-title">
              <span id="ohlcvChartTitle">30D CoinGecko OHLCV Price &amp; Drawdown Envelope</span>
              <span class="mono" id="ohlcvChartMeta" style="font-size:11px; color:var(--text-2)">30D Close vs. Running Peak</span>
            </h2>
            <div class="canvas-wrap" style="margin-bottom:0">
              <canvas id="ohlcvCanvas"></canvas>
            </div>
          </div>

          <div class="card">
            <h2 class="card-title">
              <span>+ Quant Risk Insights</span>
              <span class="mono" style="font-size:11px; color:var(--green)">Live Diagnostics</span>
            </h2>
            <div class="insights-list" id="quantInsightsList">
              <div class="insight-row"><span class="insight-dot" style="background:var(--green)"></span><span>Loading live CoinGecko OHLCV &amp; pool depth diagnostics...</span></div>
            </div>
          </div>
        </div>
      </div>

      <!-- PANEL 2: CLMM LP STRESS-TESTER -->
      <div role="tabpanel" id="panel-lp" aria-labelledby="tab-btn-lp" hidden>
        <div class="two-col">
          <div class="card">
            <h2 class="card-title">Concentrated Liquidity Parameters</h2>
            <div class="control-group">
              <div class="control-head"><span>Select Live CoinGecko Solana Pool</span></div>
              <select id="lpPoolSelect" aria-label="Select Solana liquidity pool"></select>
            </div>
            <div class="control-group">
              <div class="control-head"><span>LP Deposit Capital</span><span class="mono" id="valLpCap">$2,500</span></div>
              <input type="range" id="inLpCap" min="250" max="50000" step="250" value="2500">
            </div>
            <div class="control-group">
              <div class="control-head"><span>Lower Price Bound</span><span class="mono" id="valLpMin">-20%</span></div>
              <input type="range" id="inLpMin" min="-60" max="-4" step="1" value="-20">
            </div>
            <div class="control-group">
              <div class="control-head"><span>Upper Price Bound</span><span class="mono" id="valLpMax">+25%</span></div>
              <input type="range" id="inLpMax" min="5" max="150" step="1" value="25">
            </div>
            <div class="control-group">
              <div class="control-head"><span>Pool Fee Tier</span><span class="mono" id="valLpFee">0.04%</span></div>
              <div class="kelly-row" id="feeTierBtns">
                <button type="button" class="chip active" data-fee="0.04">0.04%</button>
                <button type="button" class="chip" data-fee="0.25">0.25%</button>
                <button type="button" class="chip" data-fee="1.0">1.00%</button>
              </div>
            </div>
            <div class="control-group">
              <div class="control-head"><span>Holding Horizon (Days)</span><span class="mono" id="valLpDays">30d</span></div>
              <input type="range" id="inLpDays" min="7" max="90" step="1" value="30">
            </div>
          </div>

          <div class="card">
            <h2 class="card-title">
              <span>CLMM Impermanent Loss vs. Fee Yield Payoff</span>
              <span class="verdict-pill v-good" id="lpRangeLabel">Active Range</span>
            </h2>
            <div class="stat-pair-grid">
              <div class="mini-stat">
                <div class="label">Capital Multiplier</div>
                <div class="val num" id="outLpMult" style="color:var(--purple)">—</div>
              </div>
              <div class="mini-stat">
                <div class="label">Est. Concentrated APR</div>
                <div class="val num" id="outLpApr" style="color:var(--green)">—</div>
              </div>
              <div class="mini-stat">
                <div class="label">Out-of-Range Prob</div>
                <div class="val num" id="outLpOor" style="color:var(--amber)">—</div>
              </div>
              <div class="mini-stat">
                <div class="label">IL Breakeven Days</div>
                <div class="val num" id="outLpBreakeven">—</div>
              </div>
            </div>
            <div class="canvas-wrap">
              <canvas id="lpCanvas"></canvas>
            </div>
            <div class="status-line" id="lpNote">Active-liquidity model (4× baseline TVL width) · Solid mint = Net LP vs HODL · Dashed crimson = Pure IL</div>
          </div>
        </div>
      </div>

      <!-- PANEL 3: WALLET BETA & CRASH STRESS-TEST -->
      <div role="tabpanel" id="panel-stress" aria-labelledby="tab-btn-stress" hidden>
        <div class="card" style="margin-bottom:16px">
          <h2 class="card-title">
            <span>Wallet Portfolio Beta &amp; Crash Stress-Test</span>
            <span class="mono" id="walletAddrBadge">Not Connected</span>
          </h2>
          <div class="btn-row" style="margin-top:0; margin-bottom:12px">
            <button type="button" class="btn btn-green" id="connectBrowserWalletBtn">Connect Phantom / Solflare</button>
            <button type="button" class="btn btn-purple" id="loadDemoPortfolioBtn">Load Demo Solana Whale ($42,500)</button>
            <button type="button" class="btn" id="signMandateBtn" disabled>Sign On-Chain Risk Mandate</button>
          </div>
          <div class="control-group" style="max-width:420px; margin-bottom:6px">
            <div class="control-head"><span>SOL Crash Scenario Shock</span><span class="mono" id="valShock">-30% SOL</span></div>
            <input type="range" id="inShock" min="-60" max="-10" step="5" value="-30">
          </div>
          <div class="status-line" id="stressStatus">Connect a Solana wallet or click "Load Demo Solana Whale" to compute live CoinGecko OHLCV correlations and Beta.</div>
        </div>

        <div class="stat-pair-grid">
          <div class="mini-stat">
            <div class="label">Audited Portfolio Value</div>
            <div class="val num" id="stressTotal">—</div>
          </div>
          <div class="mini-stat">
            <div class="label">Portfolio Beta vs. SOL</div>
            <div class="val num" id="stressBeta" style="color:var(--amber)">—</div>
          </div>
          <div class="mini-stat">
            <div class="label">Projected Crash Impact</div>
            <div class="val num" id="stressLoss" style="color:var(--red)">—</div>
          </div>
        </div>

        <div class="two-col">
          <div class="card">
            <h2 class="card-title">Per-Asset Beta &amp; Crash Drawdown</h2>
            <div style="overflow-x:auto">
              <table>
                <thead>
                  <tr><th>Token</th><th>Weight</th><th>Value</th><th>Beta vs SOL</th><th>Crash Impact</th></tr>
                </thead>
                <tbody id="stressTableBody">
                  <tr><td colspan="5" style="color:var(--muted)">Load a wallet or demo portfolio above.</td></tr>
                </tbody>
              </table>
            </div>
          </div>
          <div class="card">
            <h2 class="card-title">OHLCV Correlation Matrix (Pearson r)</h2>
            <div style="overflow-x:auto" id="corrMatrixWrap">
              <div style="color:var(--muted); font-size:12.5px">Computed live from CoinGecko daily returns once portfolio loads.</div>
            </div>
          </div>
        </div>
      </div>

      <!-- PANEL 4: PAPER TRADE RISK JOURNAL -->
      <div role="tabpanel" id="panel-journal" aria-labelledby="tab-btn-journal" hidden>
        <div class="card">
          <h2 class="card-title">
            <span>Paper-Trading Risk Ledger (Live CoinGecko Mark-to-Market)</span>
            <div class="btn-row" style="margin-top:0">
              <button type="button" class="btn" id="refreshJournalBtn">↻ Refresh Live Prices</button>
              <button type="button" class="btn btn-purple" id="exportCsvBtn">↓ Export CSV</button>
              <button type="button" class="btn" id="clearJournalBtn" style="color:var(--red)">Clear Ledger</button>
            </div>
          </h2>
          <div class="stat-pair-grid">
            <div class="mini-stat"><div class="label">Logged Trades</div><div class="val num" id="jTotal">0</div></div>
            <div class="mini-stat"><div class="label">Unrealized P&amp;L</div><div class="val num" id="jPnl">$0.00</div></div>
            <div class="mini-stat"><div class="label">Kelly Discipline</div><div class="val num" id="jKelly">100%</div></div>
          </div>
          <div style="overflow-x:auto">
            <table>
              <thead>
                <tr><th>Token</th><th>Notional</th><th>Risk $</th><th>Entry</th><th>Live Price</th><th>Live P&amp;L</th><th>Verdict</th><th>Action</th></tr>
              </thead>
              <tbody id="journalTableBody">
                <tr><td colspan="8" style="color:var(--muted)">No paper trades logged yet. Size a trade in Tab 1 and click "+ Log Paper Trade".</td></tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </main>
  </div>
</div>

<script>
(function () {
  var TOKENS = {
    'So11111111111111111111111111111111111111112': 'SOL',
    'JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN': 'JUP',
    'DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263': 'BONK',
    'EKpQGSJtjMFqKZ9KQanSqYXRcF8fBopzLHYxdM65zcjm': 'WIF',
    '4k3Dyjzvzp8eMZWUXbBCjEvwSkkk59S5iCNLY3QrkX6R': 'RAY',
    'HZ1JovNiVvGrGNiiYvEozEVgZ58xaU3RKwX8eACQBCt3': 'PYTH'
  };

  var CANONICAL_POOLS = {
    'So11111111111111111111111111111111111111112': '3ucNos4NbumPLZNWztqGHNFFgkHeRMBQAVemeeomsUxv',
    'JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN': 'C8Gr6AUuq9hEdSYJzoEpNcdjpojPZwqG5MtQbeouNNwg',
    'DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263': '5zpyutJu9ee6jFymDGoK7F6S5Kczqtc9FomP3ueKuyA9'
  };

  var MIN_POOL_AGE_MS = 10 * 86400 * 1000;

  function rankCandidatePools(mint, poolObjs, primaryAddr) {
    var mature = [], young = [];
    var now = Date.now();
    (poolObjs || []).forEach(function (po) {
      var addr = (po.attributes && po.attributes.address) || (po.id || '').replace(/^solana_/, '');
      if (!addr) return;
      var created = po.attributes && po.attributes.pool_created_at ? Date.parse(po.attributes.pool_created_at) : 0;
      if (!created || now - created >= MIN_POOL_AGE_MS) mature.push(addr);
      else young.push(addr);
    });
    var raw = [];
    if (!mature.length && CANONICAL_POOLS[mint]) raw.push(CANONICAL_POOLS[mint]);
    raw = raw.concat(mature);
    if (CANONICAL_POOLS[mint]) raw.push(CANONICAL_POOLS[mint]);
    if (primaryAddr) raw.push(primaryAddr);
    raw = raw.concat(young);
    var seen = {};
    return {
      youngCount: young.length,
      candidates: raw.filter(function (a) {
        if (!a || seen[a]) return false;
        seen[a] = true;
        return true;
      })
    };
  }

  async function resolvePoolOhlcv(mint, poolObjs, primaryAddr) {
    var ranked = rankCandidatePools(mint, poolObjs, primaryAddr);
    var candidates = ranked.candidates;
    var best = { poolAddress: candidates[0] || primaryAddr || '', list: [], switched: false, youngCount: ranked.youngCount };
    for (var i = 0; i < candidates.length && i < 3; i++) {
      var addr = candidates[i];
      try {
        var res = await fetch('/api/solana/pool/' + encodeURIComponent(addr) + '/ohlcv?timeframe=day');
        var json = await res.json();
        var list = (json.data && json.data.attributes && json.data.attributes.ohlcv_list) || [];
        if (list.length > best.list.length) {
          best = { poolAddress: addr, list: list, switched: addr !== primaryAddr, youngCount: ranked.youngCount };
        }
        if (list.length >= 10) return best;
      } catch (e) {}
    }
    return best;
  }

  var state = {
    cluster: 'mainnet-beta',
    mint: 'So11111111111111111111111111111111111111112',
    symbol: 'SOL',
    price: 60,
    reserveUsd: 10000000,
    vol24hUsd: 50000000,
    poolAddress: '',
    dexName: 'raydium',
    hygieneLabel: 'Screening Solana liquidity...',
    ohlcvMetrics: { annualizedVolPct: 85, atr14Pct: 6, maxDrawdownPct: 22, var95DailyPct: 7.5, var99DailyPct: 10.5, periodReturnPct: 0, dailyLogReturns: [], closes: [], peaks: [] },
    trendingPools: [],
    kellyFraction: 0.5,
    feeTierPct: 0.04,
    walletAddress: null,
    walletProvider: null,
    portfolioAssets: [],
    solReturns: []
  };

  function fmtUsd(v) {
    if (!isFinite(v)) return '$0.00';
    var abs = Math.abs(v);
    var sign = v < 0 ? '-' : '';
    if (abs === 0) return '$0.00';
    if (abs < 0.0001) return sign + '$' + abs.toExponential(2);
    if (abs < 1) return sign + '$' + abs.toFixed(5).replace(/0+$/, '').replace(/\\.$/, '');
    if (abs >= 1e9) return sign + '$' + (abs / 1e9).toFixed(2) + 'B';
    if (abs >= 1e6) return sign + '$' + (abs / 1e6).toFixed(2) + 'M';
    if (abs >= 1e3) return sign + '$' + (abs / 1e3).toFixed(2) + 'K';
    return sign + '$' + abs.toFixed(2);
  }

  // Sidebar collapse & '/' search shortcut
  var appShell = document.getElementById('appShell');
  var sidebarToggleBtn = document.getElementById('sidebarToggleBtn');
  sidebarToggleBtn.addEventListener('click', function () {
    var collapsed = appShell.classList.toggle('collapsed');
    sidebarToggleBtn.setAttribute('aria-expanded', collapsed ? 'false' : 'true');
    setTimeout(function () {
      updateSizer();
      drawOhlcvChart(state.ohlcvMetrics);
      if (!document.getElementById('panel-lp').hidden) updateLp();
    }, 220);
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === '/' && document.activeElement && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) {
      e.preventDefault();
      var inp = document.getElementById('mintInput');
      inp.focus();
      inp.select();
    }
  });

  var resizeTimer = null;
  window.addEventListener('resize', function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () {
      updateSizer();
      drawOhlcvChart(state.ohlcvMetrics);
      if (!document.getElementById('panel-lp').hidden) updateLp();
    }, 120);
  });

  // Tabs with WAI-ARIA + arrow key navigation
  var tabBtns = Array.prototype.slice.call(document.querySelectorAll('[role="tab"]'));
  var tabPanels = Array.prototype.slice.call(document.querySelectorAll('[role="tabpanel"]'));
  function selectTab(btn) {
    tabBtns.forEach(function (b) {
      b.setAttribute('aria-selected', b === btn ? 'true' : 'false');
    });
    tabPanels.forEach(function (p) {
      var match = p.getAttribute('aria-labelledby') === btn.id;
      p.hidden = !match;
    });
    if (btn.id === 'tab-btn-sizer') {
      updateSizer();
      drawOhlcvChart(state.ohlcvMetrics);
    }
    if (btn.id === 'tab-btn-lp') updateLp();
    if (btn.id === 'tab-btn-journal') renderJournal();
  }
  tabBtns.forEach(function (btn, idx) {
    btn.addEventListener('click', function () { selectTab(btn); });
    btn.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        e.preventDefault();
        var next = tabBtns[(idx + 1) % tabBtns.length];
        next.focus();
        selectTab(next);
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        e.preventDefault();
        var prev = tabBtns[(idx - 1 + tabBtns.length) % tabBtns.length];
        prev.focus();
        selectTab(prev);
      }
    });
  });

  // Cluster toggle
  var clusterBtn = document.getElementById('clusterToggleBtn');
  clusterBtn.addEventListener('click', function () {
    state.cluster = state.cluster === 'mainnet-beta' ? 'devnet' : 'mainnet-beta';
    document.getElementById('clusterLabel').textContent = state.cluster === 'mainnet-beta' ? 'Mainnet-Beta' : 'Devnet';
    document.getElementById('clusterDot').style.background = state.cluster === 'mainnet-beta' ? 'var(--green)' : 'var(--amber)';
  });

  // Quant calculations in browser (mirroring src/quant.ts)
  function computeOhlcv(candles) {
    var sorted = candles.slice().sort(function (a, b) { return a[0] - b[0]; });
    if (sorted.length < 2) return state.ohlcvMetrics;
    var returns = [];
    var trs = [];
    var closes = [sorted[0][4]];
    var peaks = [sorted[0][4]];
    var peak = sorted[0][4];
    var maxDd = 0;
    for (var i = 1; i < sorted.length; i++) {
      var pc = sorted[i - 1][4], h = sorted[i][2], l = sorted[i][3], c = sorted[i][4];
      closes.push(c);
      if (pc > 0 && c > 0) {
        returns.push(Math.log(c / pc));
        trs.push((Math.max(h - l, Math.abs(h - pc), Math.abs(l - pc)) / c) * 100);
      }
      if (c > peak) peak = c;
      peaks.push(peak);
      if (peak > 0) maxDd = Math.max(maxDd, ((peak - c) / peak) * 100);
    }
    var mean = returns.reduce(function (a, b) { return a + b; }, 0) / Math.max(1, returns.length);
    var variance = returns.reduce(function (acc, r) { return acc + (r - mean) * (r - mean); }, 0) / Math.max(1, returns.length - 1);
    var std = Math.sqrt(variance);
    var recentTr = trs.slice(-14);
    var atr = recentTr.length ? recentTr.reduce(function (a, b) { return a + b; }, 0) / recentTr.length : 0;
    var first = sorted[0][4], last = sorted[sorted.length - 1][4];
    return {
      currentPrice: last,
      periodReturnPct: first > 0 ? ((last - first) / first) * 100 : 0,
      annualizedVolPct: std * Math.sqrt(365) * 100,
      atr14Pct: atr,
      maxDrawdownPct: maxDd,
      var95DailyPct: 1.64485 * std * 100,
      var99DailyPct: 2.32635 * std * 100,
      dailyLogReturns: returns,
      closes: closes,
      peaks: peaks
    };
  }

  function drawOhlcvChart(metrics) {
    var canvas = document.getElementById('ohlcvCanvas');
    if (!canvas || !metrics.closes || metrics.closes.length < 2) return;
    var dpr = window.devicePixelRatio || 1;
    var w = canvas.clientWidth || 720, h = canvas.clientHeight || 156;
    canvas.width = w * dpr; canvas.height = h * dpr;
    var ctx = canvas.getContext('2d');
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, w, h);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    var padL = 58, padR = 14, padT = 10, padB = 20;
    var cw = w - padL - padR, ch = h - padT - padB;
    var all = metrics.closes.concat(metrics.peaks);
    var minV = Math.min.apply(null, all) * 0.97;
    var maxV = Math.max.apply(null, all) * 1.03;
    if (maxV <= minV) maxV = minV + 1;
    function xAt(i) { return padL + (i / (metrics.closes.length - 1)) * cw; }
    function yAt(v) { return padT + ch - ((v - minV) / (maxV - minV)) * ch; }

    // Gradient area fill under close curve
    var grad = ctx.createLinearGradient(0, padT, 0, h - padB);
    grad.addColorStop(0, 'rgba(44, 234, 163, 0.22)');
    grad.addColorStop(1, 'rgba(44, 234, 163, 0.01)');
    ctx.beginPath();
    metrics.closes.forEach(function (v, i) { if (i === 0) ctx.moveTo(xAt(i), yAt(v)); else ctx.lineTo(xAt(i), yAt(v)); });
    ctx.lineTo(xAt(metrics.closes.length - 1), h - padB);
    ctx.lineTo(xAt(0), h - padB);
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();

    // Drawdown shading between running high & close
    ctx.beginPath();
    metrics.peaks.forEach(function (v, i) { if (i === 0) ctx.moveTo(xAt(i), yAt(v)); else ctx.lineTo(xAt(i), yAt(v)); });
    for (var j = metrics.closes.length - 1; j >= 0; j--) ctx.lineTo(xAt(j), yAt(metrics.closes[j]));
    ctx.closePath();
    ctx.fillStyle = 'rgba(244, 63, 94, 0.14)';
    ctx.fill();

    // Running peak dashed line
    ctx.setLineDash([3, 3]);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.24)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    metrics.peaks.forEach(function (v, i) { if (i === 0) ctx.moveTo(xAt(i), yAt(v)); else ctx.lineTo(xAt(i), yAt(v)); });
    ctx.stroke();

    // Close price line
    ctx.setLineDash([]);
    ctx.strokeStyle = '#2CEAA3';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    metrics.closes.forEach(function (v, i) { if (i === 0) ctx.moveTo(xAt(i), yAt(v)); else ctx.lineTo(xAt(i), yAt(v)); });
    ctx.stroke();

    ctx.fillStyle = '#7C8B9E';
    ctx.font = '10.5px "JetBrains Mono", monospace';
    ctx.fillText(fmtUsd(maxV), 4, padT + 8);
    ctx.fillText(fmtUsd(minV), 4, h - padB);
    ctx.fillText('30D Close (Mint) · Dashed = Running High · Shaded = Drawdown Depth', padL, h - 5);
  }

  function computeKelly(p) {
    var winP = Math.max(0.01, Math.min(0.99, p.winRatePct / 100));
    var r = Math.max(0.1, Number(p.rr != null ? p.rr : p.rewardRiskRatio));
    var stop = Math.max(0.25, p.stopPct);
    var rawK = Math.max(0, winP - (1 - winP) / r);
    var fracK = Math.min(0.25, rawK * p.kellyFraction);
    var riskUsd = p.accountUsd * fracK;
    var notional = Math.min(p.accountUsd * p.leverage, riskUsd / (stop / 100));
    var res = Math.max(0, p.reserveUsd);
    var slip = res > 0 ? (notional / (2 * res + notional)) * 100 : 0;
    var rtCost = 2 * slip + 0.5;
    var adjRR = Math.max(0, r * stop - rtCost) / (stop + rtCost);
    var ev = winP * adjRR - (1 - winP);
    var verdict = ev <= 0 ? 'NO_EDGE' : slip < 2.5 ? 'EDGE_POSITIVE' : 'MARGINAL';
    return { riskPct: fracK * 100, riskUsd: riskUsd, notional: notional, slip: slip, rtCost: rtCost, ev: ev, adjRR: adjRR, verdict: verdict };
  }

  function runMC(initialEq, riskPct, winPct, rr, trades) {
    var a = 421337;
    function rand() {
      a |= 0; a = (a + 0x6d2b79f5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    }
    var paths = 500, p = winPct / 100, rf = Math.max(0, Math.min(0.95, riskPct / 100));
    var byStep = [];
    for (var i = 0; i <= trades; i++) byStep.push([]);
    var ruin = 0, target = 0;
    for (var s = 0; s < paths; s++) {
      var eq = initialEq, ruined = false, hit = false;
      byStep[0].push(eq);
      for (var t = 1; t <= trades; t++) {
        var rd = eq * rf;
        eq = Math.max(0, rand() < p ? eq + rd * rr : eq - rd);
        if (eq <= initialEq * 0.5) ruined = true;
        if (eq >= initialEq * 2.0) hit = true;
        byStep[t].push(eq);
      }
      if (ruined) ruin++;
      if (hit) target++;
    }
    var p10 = [], p50 = [], p90 = [];
    for (var k = 0; k <= trades; k++) {
      var col = byStep[k].sort(function (x, y) { return x - y; });
      p10.push(col[Math.floor(col.length * 0.1)]);
      p50.push(col[Math.floor(col.length * 0.5)]);
      p90.push(col[Math.floor(col.length * 0.9)]);
    }
    return { p10: p10, p50: p50, p90: p90, ruinPct: (ruin / paths) * 100, targetPct: (target / paths) * 100, med: p50[p50.length - 1] };
  }

  function drawMonteCarlo(mc, initialEq) {
    var canvas = document.getElementById('mcCanvas');
    var dpr = window.devicePixelRatio || 1;
    var w = canvas.clientWidth || 640, h = canvas.clientHeight || 255;
    canvas.width = w * dpr; canvas.height = h * dpr;
    var ctx = canvas.getContext('2d');
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, w, h);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    var padL = 58, padR = 16, padT = 18, padB = 26;
    var cw = w - padL - padR, ch = h - padT - padB;
    var all = mc.p10.concat(mc.p90, [initialEq]);
    var minV = Math.min.apply(null, all) * 0.92;
    var maxV = Math.max.apply(null, all) * 1.05;
    if (maxV <= minV) maxV = minV + 100;
    function xAt(i) { return padL + (i / (mc.p50.length - 1)) * cw; }
    function yAt(v) { return padT + ch - ((v - minV) / (maxV - minV)) * ch; }

    ctx.strokeStyle = 'rgba(255,255,255,0.05)';
    ctx.lineWidth = 1;
    for (var g = 0; g <= 4; g++) {
      var gy = padT + (g / 4) * ch;
      ctx.beginPath(); ctx.moveTo(padL, gy); ctx.lineTo(w - padR, gy); ctx.stroke();
      var val = maxV - (g / 4) * (maxV - minV);
      ctx.fillStyle = '#7C8B9E';
      ctx.font = '11px "JetBrains Mono", monospace';
      ctx.fillText(fmtUsd(val), 6, gy + 4);
    }

    // Soft shaded P10-P90 fan
    ctx.beginPath();
    mc.p90.forEach(function (v, i) { if (i === 0) ctx.moveTo(xAt(i), yAt(v)); else ctx.lineTo(xAt(i), yAt(v)); });
    for (var j = mc.p10.length - 1; j >= 0; j--) ctx.lineTo(xAt(j), yAt(mc.p10[j]));
    ctx.closePath();
    ctx.fillStyle = 'rgba(44, 234, 163, 0.07)';
    ctx.fill();

    // Vertical gradient under P50 median curve
    var medGrad = ctx.createLinearGradient(0, padT, 0, h - padB);
    medGrad.addColorStop(0, 'rgba(44, 234, 163, 0.22)');
    medGrad.addColorStop(1, 'rgba(44, 234, 163, 0.01)');
    ctx.beginPath();
    mc.p50.forEach(function (v, i) { if (i === 0) ctx.moveTo(xAt(i), yAt(v)); else ctx.lineTo(xAt(i), yAt(v)); });
    ctx.lineTo(xAt(mc.p50.length - 1), h - padB);
    ctx.lineTo(xAt(0), h - padB);
    ctx.closePath();
    ctx.fillStyle = medGrad;
    ctx.fill();

    // Baseline initial equity
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = 'rgba(255,255,255,0.22)';
    ctx.beginPath(); ctx.moveTo(padL, yAt(initialEq)); ctx.lineTo(w - padR, yAt(initialEq)); ctx.stroke();

    function line(arr, color, dash) {
      ctx.setLineDash(dash || []);
      ctx.strokeStyle = color;
      ctx.lineWidth = dash ? 1.6 : 2.5;
      ctx.beginPath();
      arr.forEach(function (v, i) { if (i === 0) ctx.moveTo(xAt(i), yAt(v)); else ctx.lineTo(xAt(i), yAt(v)); });
      ctx.stroke();
    }
    line(mc.p90, '#8B5CF6', [5, 4]);
    line(mc.p10, '#F43F5E', [5, 4]);
    line(mc.p50, '#2CEAA3', null);

    ctx.setLineDash([]);
    ctx.fillStyle = '#CBD5E1';
    ctx.font = '11px "Inter", sans-serif';
    ctx.fillText('P90 Upside (Indigo) · P50 Median (Mint) · P10 Downside (Crimson) · 50 Trades', padL, h - 6);
  }

  function renderQuantInsights(stop, k, mc) {
    var wrap = document.getElementById('quantInsightsList');
    if (!wrap) return;
    var recStop = Math.min(25, Math.max(1, Math.round((state.ohlcvMetrics.atr14Pct || 6) * 1.5 * 2) / 2));
    var stopTight = stop < recStop - 1;
    var items = [
      {
        dot: stopTight ? 'var(--amber)' : 'var(--green)',
        html: stopTight
          ? 'Stop distance (<b>' + stop.toFixed(1) + '%</b>) is tighter than 1.5× ATR-14 (<b>' + recStop.toFixed(1) + '%</b>) — normal ' + state.symbol + ' volatility could wick-stop.'
          : 'Stop distance (<b>' + stop.toFixed(1) + '%</b>) sits cleanly above 1.5× ATR-14 noise band (<b>' + recStop.toFixed(1) + '%</b>).'
      },
      {
        dot: k.slip < 1 ? 'var(--green)' : k.slip < 2.5 ? 'var(--amber)' : 'var(--red)',
        html: 'At <b>' + fmtUsd(k.notional) + '</b> notional vs <b>' + fmtUsd(state.reserveUsd) + '</b> pool depth, AMM slippage is <b>' + k.slip.toFixed(2) + '%</b> (RT cost <b>' + k.rtCost.toFixed(2) + '%</b>).'
      },
      {
        dot: mc.ruinPct <= 15 ? 'var(--green)' : 'var(--amber)',
        html: '50-trade Kelly simulation shows <b>' + mc.targetPct.toFixed(1) + '%</b> odds of 2× equity vs <b>' + mc.ruinPct.toFixed(1) + '%</b> 50%-DD ruin risk.'
      },
      {
        dot: 'var(--blue)',
        html: '<b>' + state.hygieneLabel + '</b> (' + state.dexName + ').'
      }
    ];
    wrap.innerHTML = items.map(function (it) {
      return '<div class="insight-row"><span class="insight-dot" style="background:' + it.dot + '"></span><span>' + it.html + '</span></div>';
    }).join('');
  }

  var lastKelly = null;
  function updateSizer() {
    var acc = Number(document.getElementById('inAccount').value);
    var wr = Number(document.getElementById('inWinRate').value);
    var rr = Number(document.getElementById('inRR').value);
    var stop = Number(document.getElementById('inStop').value);
    var lev = Number(document.getElementById('inLev').value);

    document.getElementById('valAccount').textContent = fmtUsd(acc);
    document.getElementById('valWinRate').textContent = wr + '%';
    document.getElementById('valRR').textContent = rr.toFixed(1) + ' : 1';
    document.getElementById('valStop').textContent = stop.toFixed(1) + '%';
    document.getElementById('valLev').textContent = lev.toFixed(1) + 'x';
    document.getElementById('valKellyFrac').textContent = state.kellyFraction.toFixed(2) + 'x';

    var k = computeKelly({
      accountUsd: acc, winRatePct: wr, rr: rr, stopPct: stop,
      leverage: lev, kellyFraction: state.kellyFraction, reserveUsd: state.reserveUsd
    });
    lastKelly = k;

    document.getElementById('outRiskUsd').textContent = fmtUsd(k.riskUsd) + ' (' + k.riskPct.toFixed(1) + '%)';
    document.getElementById('outNotional').textContent = fmtUsd(k.notional);
    document.getElementById('outSlippage').textContent = k.slip.toFixed(2) + '% / ' + k.rtCost.toFixed(2) + '%';
    document.getElementById('outEV').textContent = (k.ev >= 0 ? '+' : '') + '$' + k.ev.toFixed(2);
    document.getElementById('outEV').style.color = k.ev >= 0 ? 'var(--green)' : 'var(--red)';

    var vEl = document.getElementById('kellyVerdict');
    vEl.textContent = k.verdict.replace('_', ' ');
    vEl.className = 'verdict-pill ' + (k.verdict === 'EDGE_POSITIVE' ? 'v-good' : k.verdict === 'MARGINAL' ? 'v-warn' : 'v-bad');

    var mc = runMC(acc, k.riskPct, wr, k.adjRR || rr, 50);
    document.getElementById('outRuin').textContent = mc.ruinPct.toFixed(1) + '%';
    document.getElementById('outTarget').textContent = mc.targetPct.toFixed(1) + '%';
    document.getElementById('outMedian').textContent = fmtUsd(mc.med);
    drawMonteCarlo(mc, acc);
    renderQuantInsights(stop, k, mc);
  }

  ['inAccount', 'inWinRate', 'inRR', 'inStop', 'inLev'].forEach(function (id) {
    document.getElementById(id).addEventListener('input', updateSizer);
  });

  document.getElementById('atrStopBtn').addEventListener('click', function () {
    var atrStop = Math.min(25, Math.max(1, Math.round((state.ohlcvMetrics.atr14Pct || 6) * 1.5 * 2) / 2));
    document.getElementById('inStop').value = String(atrStop);
    updateSizer();
    document.getElementById('sizerStatus').textContent = 'Snapped stop-loss to 1.5x ATR-14 (' + atrStop.toFixed(1) + '%) from live CoinGecko OHLCV.';
  });

  document.querySelectorAll('#kellyButtons .chip').forEach(function (b) {
    b.addEventListener('click', function () {
      document.querySelectorAll('#kellyButtons .chip').forEach(function (c) { c.classList.remove('active'); });
      b.classList.add('active');
      state.kellyFraction = Number(b.getAttribute('data-kf'));
      updateSizer();
    });
  });

  // CLMM LP Simulator
  function normalCdf(z) {
    var t = 1 / (1 + 0.2316419 * Math.abs(z));
    var d = 0.3989422804 * Math.exp((-z * z) / 2);
    var p = d * t * (0.31938153 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))));
    return z > 0 ? 1 - p : p;
  }

  function clmmIL(p0, pa, pb, p1) {
    var s0 = Math.sqrt(p0), sa = Math.sqrt(pa), sb = Math.sqrt(pb), s1 = Math.sqrt(p1);
    var x0 = 1 / s0 - 1 / sb, y0 = s0 - sa, vHodl = x0 * p1 + y0;
    var x1 = 0, y1 = 0;
    if (p1 <= pa) x1 = 1 / sa - 1 / sb;
    else if (p1 >= pb) y1 = sb - sa;
    else { x1 = 1 / s1 - 1 / sb; y1 = s1 - sa; }
    return vHodl > 0 ? ((x1 * p1 + y1 - vHodl) / vHodl) * 100 : 0;
  }

  function updateLp() {
    var cap = Number(document.getElementById('inLpCap').value);
    var minPct = Number(document.getElementById('inLpMin').value);
    var maxPct = Number(document.getElementById('inLpMax').value);
    var days = Number(document.getElementById('inLpDays').value);
    document.getElementById('valLpCap').textContent = fmtUsd(cap);
    document.getElementById('valLpMin').textContent = minPct + '%';
    document.getElementById('valLpMax').textContent = '+' + maxPct + '%';
    document.getElementById('valLpDays').textContent = days + 'd';
    document.getElementById('valLpFee').textContent = state.feeTierPct.toFixed(2) + '%';

    var selIdx = Number(document.getElementById('lpPoolSelect').value || 0);
    var pool = state.trendingPools[selIdx] || { price: state.price, reserve: state.reserveUsd, vol24: state.vol24hUsd, name: state.symbol + ' Pool' };
    var p0 = Math.max(1e-9, pool.price || state.price || 1);
    var pa = p0 * (1 + minPct / 100), pb = p0 * (1 + maxPct / 100);
    var mult = Math.min(25, Math.max(1, 1 / Math.max(0.04, 1 - Math.sqrt(pa / pb))));
    var baseApr = pool.reserve > 0 ? ((pool.vol24 * (state.feeTierPct / 100) * 365) / pool.reserve) * 100 : 0;
    var relMult = Math.max(0.5, Math.min(3.0, mult / 4.0));
    var concApr = baseApr * relMult;
    var sigmaT = Math.max(0.01, (state.ohlcvMetrics.annualizedVolPct / 100) * Math.sqrt(days / 365));
    var inProb = Math.max(0, Math.min(1, normalCdf(Math.log(pb / p0) / sigmaT) - normalCdf(Math.log(pa / p0) / sigmaT)));
    var oor = (1 - inProb) * 100;
    var feeYield = (concApr / 100) * (days / 365) * (0.4 + 0.6 * inProb) * 100;
    var il1s = clmmIL(p0, pa, pb, p0 * Math.exp(-sigmaT));
    var dailyFee = (concApr / 365) * (0.4 + 0.6 * inProb);
    var beDays = dailyFee > 0.0001 ? Math.abs(il1s) / dailyFee : null;

    document.getElementById('lpRangeLabel').textContent = fmtUsd(pa) + ' – ' + fmtUsd(pb);
    document.getElementById('outLpMult').textContent = mult.toFixed(1) + 'x';
    document.getElementById('outLpApr').textContent = concApr.toFixed(1) + '%';
    document.getElementById('outLpOor').textContent = oor.toFixed(1) + '%';
    document.getElementById('outLpBreakeven').textContent = beDays !== null ? beDays.toFixed(1) + 'd' : '—';

    var canvas = document.getElementById('lpCanvas');
    var dpr = window.devicePixelRatio || 1;
    var w = canvas.clientWidth || 640, h = canvas.clientHeight || 255;
    canvas.width = w * dpr; canvas.height = h * dpr;
    var ctx = canvas.getContext('2d');
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, w, h);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    var pts = [];
    for (var i = 0; i <= 20; i++) {
      var ratio = 0.5 + i * 0.075;
      var p1 = p0 * ratio;
      var il = clmmIL(p0, pa, pb, p1);
      var inR = p1 >= pa && p1 <= pb;
      pts.push({ ratio: ratio, il: il, net: il + (inR ? feeYield : feeYield * 0.45), inR: inR });
    }
    var padL = 50, padR = 16, padT = 18, padB = 26;
    var cw = w - padL - padR, ch = h - padT - padB;
    var ys = pts.reduce(function (a, x) { return a.concat([x.il, x.net, 0]); }, []);
    var minY = Math.min.apply(null, ys) - 2, maxY = Math.max.apply(null, ys) + 2;
    function xAt(r) { return padL + ((r - 0.5) / 1.5) * cw; }
    function yAt(v) { return padT + ch - ((v - minY) / (maxY - minY)) * ch; }

    var rx1 = Math.max(padL, xAt(1 + minPct / 100));
    var rx2 = Math.min(w - padR, xAt(1 + maxPct / 100));
    ctx.fillStyle = 'rgba(139, 92, 246, 0.14)';
    ctx.fillRect(rx1, padT, Math.max(0, rx2 - rx1), ch);

    ctx.strokeStyle = 'rgba(255,255,255,0.22)';
    ctx.setLineDash([4, 4]);
    ctx.beginPath(); ctx.moveTo(padL, yAt(0)); ctx.lineTo(w - padR, yAt(0)); ctx.stroke();

    ctx.strokeStyle = '#F43F5E'; ctx.lineWidth = 1.8;
    ctx.beginPath();
    pts.forEach(function (pt, idx) { if (idx === 0) ctx.moveTo(xAt(pt.ratio), yAt(pt.il)); else ctx.lineTo(xAt(pt.ratio), yAt(pt.il)); });
    ctx.stroke();

    // Soft area fill between Net curve and 0 baseline
    var lpGrad = ctx.createLinearGradient(0, padT, 0, h - padB);
    lpGrad.addColorStop(0, 'rgba(44, 234, 163, 0.22)');
    lpGrad.addColorStop(1, 'rgba(44, 234, 163, 0.02)');
    ctx.beginPath();
    pts.forEach(function (pt, idx) { if (idx === 0) ctx.moveTo(xAt(pt.ratio), yAt(pt.net)); else ctx.lineTo(xAt(pt.ratio), yAt(pt.net)); });
    ctx.lineTo(xAt(pts[pts.length - 1].ratio), yAt(0));
    ctx.lineTo(xAt(pts[0].ratio), yAt(0));
    ctx.closePath();
    ctx.fillStyle = lpGrad;
    ctx.fill();

    ctx.setLineDash([]);
    ctx.strokeStyle = '#2CEAA3'; ctx.lineWidth = 2.4;
    ctx.beginPath();
    pts.forEach(function (pt, idx) { if (idx === 0) ctx.moveTo(xAt(pt.ratio), yAt(pt.net)); else ctx.lineTo(xAt(pt.ratio), yAt(pt.net)); });
    ctx.stroke();

    ctx.fillStyle = '#7C8B9E'; ctx.font = '11px "JetBrains Mono", monospace';
    var yZero = yAt(0);
    ctx.fillText(maxY.toFixed(1) + '%', 6, padT + 10);
    if (Math.abs(yZero - (padT + 10)) > 14 && Math.abs(yZero - (h - padB)) > 14) {
      ctx.fillText('0%', 6, yZero + 4);
    }
    ctx.fillText(minY.toFixed(1) + '%', 6, h - padB);
    ctx.textAlign = 'left';
    ctx.fillText('0.5x Price', padL, h - 6);
    ctx.textAlign = 'center';
    ctx.fillText('1.0x Entry', padL + cw / 2, h - 6);
    ctx.textAlign = 'right';
    ctx.fillText('2.0x Price', w - padR, h - 6);
    ctx.textAlign = 'left';
  }

  function setFeeTier(feePct) {
    state.feeTierPct = feePct;
    var btns = document.querySelectorAll('#feeTierBtns .chip');
    btns.forEach(function (c) {
      var f = Number(c.getAttribute('data-fee'));
      if (Math.abs(f - feePct) < 0.001) c.classList.add('active');
      else c.classList.remove('active');
    });
  }

  function autoMatchFeeTierForPool() {
    var selIdx = Number(document.getElementById('lpPoolSelect').value || 0);
    var pool = state.trendingPools[selIdx];
    if (!pool) return;
    var isTightMajor = /SOL\\s*\\/\\s*USDC|USDC\\s*\\/\\s*USDT|USD/i.test(pool.name) && pool.reserve >= 500000;
    setFeeTier(isTightMajor ? 0.04 : 0.25);
  }

  ['inLpCap', 'inLpMin', 'inLpMax', 'inLpDays'].forEach(function (id) {
    document.getElementById(id).addEventListener('input', updateLp);
  });
  document.getElementById('lpPoolSelect').addEventListener('input', function () {
    autoMatchFeeTierForPool();
    updateLp();
  });
  document.querySelectorAll('#feeTierBtns .chip').forEach(function (b) {
    b.addEventListener('click', function () {
      setFeeTier(Number(b.getAttribute('data-fee')));
      updateLp();
    });
  });

  // Load token + OHLCV from Worker
  async function loadToken(mint) {
    state.mint = mint;
    document.getElementById('mintInput').value = mint;
    document.querySelectorAll('#quickTokens .watch-chip').forEach(function (c) {
      c.classList.toggle('active', c.getAttribute('data-mint') === mint);
    });
    document.getElementById('jupLink').href = 'https://jup.ag/swap/USDC-' + encodeURIComponent(mint);
    try {
      var res = await fetch('/api/solana/token/' + encodeURIComponent(mint));
      var json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Token lookup failed');

      var attrs = (json.data && json.data.attributes) || {};
      var pools = (json.included || []).filter(function (i) { return i.type === 'pool'; });
      var topPool = pools[0];
      state.symbol = attrs.symbol || TOKENS[mint] || 'TOKEN';
      state.price = Number(attrs.price_usd || (topPool && topPool.attributes && topPool.attributes.base_token_price_usd) || 0);
      state.reserveUsd = Number((topPool && topPool.attributes && topPool.attributes.reserve_in_usd) || attrs.total_reserve_in_usd || 0);
      state.vol24hUsd = Number((attrs.volume_usd && attrs.volume_usd.h24) || (topPool && topPool.attributes && topPool.attributes.volume_usd && topPool.attributes.volume_usd.h24) || 0);
      state.poolAddress = (topPool && topPool.attributes && topPool.attributes.address) || '';
      state.dexName = (topPool && topPool.relationships && topPool.relationships.dex && topPool.relationships.dex.data && topPool.relationships.dex.data.id) || 'solana-dex';

      document.getElementById('kpiSymbolLabel').textContent = state.symbol + ' Price (USD)';
      document.getElementById('kpiPrice').textContent = fmtUsd(state.price);
      document.getElementById('kpiPoolMeta').textContent = 'Top DEX: ' + state.dexName;
      document.getElementById('kpiLiquidity').textContent = fmtUsd(state.reserveUsd);
      document.getElementById('kpiVol24').textContent = '24h Vol: ' + fmtUsd(state.vol24hUsd);

      var resolved = await resolvePoolOhlcv(mint, pools, state.poolAddress);
      var badgeEl = document.getElementById('poolHygieneBadge');
      var subEl = document.getElementById('poolHygieneSub');
      if (resolved.poolAddress) {
        state.poolAddress = resolved.poolAddress;
        if (resolved.switched && resolved.youngCount > 0) {
          badgeEl.className = 'hygiene-pill warn';
          state.hygieneLabel = 'Filtered ' + resolved.youngCount + ' young/wash pool · Mature 30D pool';
          badgeEl.textContent = '✓ ' + state.hygieneLabel;
        } else {
          badgeEl.className = 'hygiene-pill';
          state.hygieneLabel = 'Verified mature 30D OHLCV pool';
          badgeEl.textContent = '✓ Pool Hygiene: ' + state.hygieneLabel;
        }
        subEl.textContent = 'Anchored Pool: ' + state.poolAddress.slice(0, 6) + '...' + state.poolAddress.slice(-6);

        if (resolved.switched) {
          try {
            var poolRes = await fetch('/api/solana/pool/' + encodeURIComponent(state.poolAddress));
            var poolJson = await poolRes.json();
            var pAttr = (poolJson.data && poolJson.data.attributes) || {};
            var pDex = (poolJson.data && poolJson.data.relationships && poolJson.data.relationships.dex && poolJson.data.relationships.dex.data && poolJson.data.relationships.dex.data.id) || state.dexName;
            if (Number(pAttr.reserve_in_usd || 0) > 0) {
              state.reserveUsd = Number(pAttr.reserve_in_usd);
              state.vol24hUsd = Number((pAttr.volume_usd && pAttr.volume_usd.h24) || state.vol24hUsd);
              state.dexName = pDex + ' (' + (pAttr.name || 'mature pool') + ')';
              document.getElementById('kpiPoolMeta').textContent = 'Verified DEX: ' + state.dexName;
              document.getElementById('kpiLiquidity').textContent = fmtUsd(state.reserveUsd);
              document.getElementById('kpiVol24').textContent = '24h Vol: ' + fmtUsd(state.vol24hUsd);
            }
          } catch (e) {}
        }

        if (resolved.list.length >= 2) {
          var m = computeOhlcv(resolved.list);
          state.ohlcvMetrics = m;
          document.getElementById('kpiVol').textContent = m.annualizedVolPct.toFixed(1) + '%';
          document.getElementById('kpiAtr').textContent = 'ATR-14: ' + m.atr14Pct.toFixed(2) + '%';
          document.getElementById('kpiMaxDd').textContent = '-' + m.maxDrawdownPct.toFixed(1) + '%';
          document.getElementById('kpiRet').textContent = '30D Return: ' + (m.periodReturnPct >= 0 ? '+' : '') + m.periodReturnPct.toFixed(1) + '%';
          document.getElementById('kpiVar').textContent = '-' + m.var95DailyPct.toFixed(1) + '% / -' + m.var99DailyPct.toFixed(1) + '%';
          document.getElementById('ohlcvChartTitle').textContent = state.symbol + ' 30D CoinGecko OHLCV & Drawdown Envelope';
          document.getElementById('ohlcvChartMeta').textContent = resolved.list.length + ' Daily Candles · Peak ' + fmtUsd(Math.max.apply(null, m.peaks));
          drawOhlcvChart(m);
        }
      }
      updateSizer();
      updateLp();
    } catch (err) {
      document.getElementById('sizerStatus').textContent = err.message || 'Error loading token';
    }
  }

  async function loadTrendingPools() {
    try {
      var anchorPromise = fetch('/api/solana/pool/3ucNos4NbumPLZNWztqGHNFFgkHeRMBQAVemeeomsUxv').then(function (r) { return r.json(); }).catch(function () { return null; });
      var res = await fetch('/api/solana/trending');
      var json = await res.json();
      var anchorJson = await anchorPromise;

      var dexMap = {};
      (json.included || []).forEach(function (i) {
        if (i.type === 'dex') dexMap[i.id] = (i.attributes && i.attributes.name) || i.id;
      });
      var list = (json.data || []).map(function (p) {
        var a = p.attributes || {};
        var dx = (p.relationships && p.relationships.dex && p.relationships.dex.data && p.relationships.dex.data.id) || '';
        return {
          name: a.name || 'Solana Pool',
          dex: dexMap[dx] || dx,
          price: Number(a.base_token_price_usd || 0),
          reserve: Number(a.reserve_in_usd || 0),
          vol24: Number((a.volume_usd && a.volume_usd.h24) || 0)
        };
      });
      list.sort(function (a, b) {
        var aDeep = a.reserve >= 100000 ? 1 : 0;
        var bDeep = b.reserve >= 100000 ? 1 : 0;
        if (aDeep !== bDeep) return bDeep - aDeep;
        return b.reserve - a.reserve;
      });
      if (anchorJson && anchorJson.data && anchorJson.data.attributes) {
        var aa = anchorJson.data.attributes;
        list.unshift({
          name: (aa.name || 'SOL / USDC') + ' ★',
          dex: 'Raydium CLMM',
          price: Number(aa.base_token_price_usd || state.price || 60),
          reserve: Number(aa.reserve_in_usd || 10000000),
          vol24: Number((aa.volume_usd && aa.volume_usd.h24) || 0)
        });
      }
      state.trendingPools = list;
      var sel = document.getElementById('lpPoolSelect');
      sel.innerHTML = '';
      state.trendingPools.forEach(function (p, idx) {
        var opt = document.createElement('option');
        opt.value = String(idx);
        opt.textContent = p.name + ' (' + p.dex + ' · Liq ' + fmtUsd(p.reserve) + ')';
        sel.appendChild(opt);
      });
      autoMatchFeeTierForPool();
      updateLp();
    } catch (e) {}
  }

  document.querySelectorAll('#quickTokens .watch-chip').forEach(function (b) {
    b.addEventListener('click', function () { loadToken(b.getAttribute('data-mint')); });
  });
  document.getElementById('mintForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var m = document.getElementById('mintInput').value.trim();
    if (m) loadToken(m);
  });

  // Wallet & Portfolio Stress Test
  function pearson(a, b) {
    var n = Math.min(a.length, b.length);
    if (n < 3) return 0;
    var sa = a.slice(-n), sb = b.slice(-n);
    var ma = sa.reduce(function (x, y) { return x + y; }, 0) / n;
    var mb = sb.reduce(function (x, y) { return x + y; }, 0) / n;
    var num = 0, da = 0, db = 0;
    for (var i = 0; i < n; i++) {
      var xa = sa[i] - ma, xb = sb[i] - mb;
      num += xa * xb; da += xa * xa; db += xb * xb;
    }
    var d = Math.sqrt(da * db);
    return d > 0 ? Math.max(-1, Math.min(1, num / d)) : 0;
  }

  function betaCalc(a, bench) {
    var n = Math.min(a.length, bench.length);
    if (n < 3) return 1;
    var sa = a.slice(-n), sb = bench.slice(-n);
    var ma = sa.reduce(function (x, y) { return x + y; }, 0) / n;
    var mb = sb.reduce(function (x, y) { return x + y; }, 0) / n;
    var cov = 0, vb = 0;
    for (var i = 0; i < n; i++) { cov += (sa[i] - ma) * (sb[i] - mb); vb += (sb[i] - mb) * (sb[i] - mb); }
    return vb > 0 ? cov / vb : 1;
  }

  function renderStressTest() {
    var assets = state.portfolioAssets;
    if (!assets.length) return;
    var shock = Number(document.getElementById('inShock').value);
    document.getElementById('valShock').textContent = shock + '% SOL';
    var total = assets.reduce(function (s, a) { return s + a.valueUsd; }, 0);
    var portBeta = 0, totalLoss = 0;
    var tbody = document.getElementById('stressTableBody');
    tbody.innerHTML = '';
    assets.forEach(function (a) {
      var w = total > 0 ? a.valueUsd / total : 0;
      var b = a.symbol === 'SOL' ? 1 : a.symbol === 'USDC' ? 0 : betaCalc(a.returns, state.solReturns);
      var loss = a.valueUsd * ((b * shock) / 100);
      portBeta += w * b;
      totalLoss += loss;
      var tr = document.createElement('tr');
      tr.innerHTML = '<td><b>' + a.symbol + '</b></td><td class="num">' + (w * 100).toFixed(1) + '%</td><td class="num">' + fmtUsd(a.valueUsd) + '</td><td class="num">' + b.toFixed(2) + 'x</td><td class="num" style="color:var(--red)">' + fmtUsd(loss) + '</td>';
      tbody.appendChild(tr);
    });
    document.getElementById('stressTotal').textContent = fmtUsd(total);
    document.getElementById('stressBeta').textContent = portBeta.toFixed(2) + 'x';
    document.getElementById('stressLoss').textContent = fmtUsd(totalLoss) + ' (' + (portBeta * shock).toFixed(1) + '%)';

    var html = '<table><thead><tr><th></th>';
    assets.forEach(function (a) { html += '<th>' + a.symbol + '</th>'; });
    html += '</tr></thead><tbody>';
    assets.forEach(function (a, i) {
      html += '<tr><td><b>' + a.symbol + '</b></td>';
      assets.forEach(function (b, j) {
        var r = i === j ? 1 : pearson(a.returns, b.returns);
        var bg = r > 0.6 ? 'rgba(44,234,163,0.22)' : r > 0.2 ? 'rgba(56,189,248,0.16)' : 'rgba(255,255,255,0.04)';
        html += '<td class="corr-cell num" style="background:' + bg + '">' + r.toFixed(2) + '</td>';
      });
      html += '</tr>';
    });
    html += '</tbody></table>';
    document.getElementById('corrMatrixWrap').innerHTML = html;
  }

  document.getElementById('inShock').addEventListener('input', renderStressTest);

  async function hydratePortfolio(holdings) {
    document.getElementById('stressStatus').textContent = 'Fetching live CoinGecko OHLCV returns for correlation & Beta...';
    var mints = holdings.map(function (h) { return h.mint; });
    var multiRes = await fetch('/api/solana/multi-tokens?addresses=' + encodeURIComponent(mints.join(',')));
    var multiJson = await multiRes.json();
    var priceMap = {}, poolMap = {}, poolObjsMap = {}, symMap = {};
    var includedPools = {};
    (multiJson.included || []).forEach(function (inc) {
      if (inc.type === 'pool') includedPools[inc.id] = inc;
    });
    (multiJson.data || []).forEach(function (t) {
      var a = t.attributes || {};
      priceMap[a.address] = Number(a.price_usd || 0);
      symMap[a.address] = a.symbol || TOKENS[a.address] || 'SPL';
      var topRefs = (t.relationships && t.relationships.top_pools && t.relationships.top_pools.data) || [];
      poolObjsMap[a.address] = topRefs.map(function (r) { return includedPools[r.id] || { id: r.id }; });
      var pid = topRefs[0] && topRefs[0].id;
      if (pid) poolMap[a.address] = pid.replace(/^solana_/, '');
    });
    var solMint = 'So11111111111111111111111111111111111111112';
    var solResolved = await resolvePoolOhlcv(solMint, poolObjsMap[solMint] || [], poolMap[solMint] || state.poolAddress);
    state.solReturns = solResolved.list.length >= 2 ? computeOhlcv(solResolved.list).dailyLogReturns : [];

    var assets = [];
    for (var i = 0; i < holdings.length; i++) {
      var h = holdings[i];
      var sym = h.symbol || symMap[h.mint] || 'SPL';
      var p = priceMap[h.mint] || (sym === 'USDC' ? 1 : 0);
      var val = h.amount * p;
      var rets = [];
      if (sym === 'SOL') rets = state.solReturns.slice();
      else if (sym === 'USDC') rets = state.solReturns.map(function () { return 0; });
      else {
        var resolvedH = await resolvePoolOhlcv(h.mint, poolObjsMap[h.mint] || [], poolMap[h.mint] || '');
        if (resolvedH.list.length >= 2) rets = computeOhlcv(resolvedH.list).dailyLogReturns;
      }
      assets.push({ symbol: sym, mint: h.mint, valueUsd: val, returns: rets });
    }
    state.portfolioAssets = assets;
    document.getElementById('stressStatus').textContent = 'Live CoinGecko OHLCV correlation & Beta computed across ' + assets.length + ' holdings.';
    renderStressTest();
  }

  document.getElementById('loadDemoPortfolioBtn').addEventListener('click', function () {
    document.getElementById('walletAddrBadge').textContent = 'DemoWhale...9xQe';
    selectTab(document.getElementById('tab-btn-stress'));
    hydratePortfolio([
      { symbol: 'SOL', mint: 'So11111111111111111111111111111111111111112', amount: 300 },
      { symbol: 'JUP', mint: 'JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN', amount: 12000 },
      { symbol: 'BONK', mint: 'DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263', amount: 350000000 },
      { symbol: 'USDC', mint: 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v', amount: 8500 }
    ]);
  });

  async function connectBrowserWallet() {
    var provider = (window.phantom && window.phantom.solana) || window.solflare || window.solana;
    if (!provider) {
      document.getElementById('stressStatus').textContent = 'No browser Solana wallet detected. Install Phantom/Solflare or click "Load Demo Solana Whale".';
      selectTab(document.getElementById('tab-btn-stress'));
      return;
    }
    try {
      var resp = await provider.connect();
      var pk = resp.publicKey.toString();
      state.walletAddress = pk;
      state.walletProvider = provider;
      document.getElementById('walletAddrBadge').textContent = pk.slice(0, 5) + '...' + pk.slice(-4);
      document.getElementById('headerWalletBtn').textContent = pk.slice(0, 4) + '...' + pk.slice(-4);
      document.getElementById('signMandateBtn').disabled = false;
      selectTab(document.getElementById('tab-btn-stress'));

      var rpcUrl = '/api/solana/rpc/' + state.cluster;
      var balRes = await fetch(rpcUrl, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'getBalance', params: [pk] })
      });
      var balJson = await balRes.json();
      var solAmt = ((balJson.result && balJson.result.value) || 0) / 1e9;
      var holdings = [{ symbol: 'SOL', mint: 'So11111111111111111111111111111111111111112', amount: solAmt }];

      var tokRes = await fetch(rpcUrl, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          jsonrpc: '2.0', id: 2, method: 'getParsedTokenAccountsByOwner',
          params: [pk, { programId: 'TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA' }, { encoding: 'jsonParsed' }]
        })
      });
      var tokJson = await tokRes.json();
      ((tokJson.result && tokJson.result.value) || []).slice(0, 6).forEach(function (acc) {
        var info = acc.account.data.parsed && acc.account.data.parsed.info;
        var amt = Number(info && info.tokenAmount && info.tokenAmount.uiAmount || 0);
        if (amt > 0 && info.mint) holdings.push({ mint: info.mint, amount: amt });
      });
      await hydratePortfolio(holdings);
    } catch (err) {
      document.getElementById('stressStatus').textContent = err.message || 'Wallet connection cancelled.';
    }
  }

  document.getElementById('connectBrowserWalletBtn').addEventListener('click', connectBrowserWallet);
  document.getElementById('headerWalletBtn').addEventListener('click', connectBrowserWallet);

  document.getElementById('signMandateBtn').addEventListener('click', async function () {
    if (!state.walletProvider || !state.walletProvider.signMessage) return;
    try {
      var msg = 'EdgeGuard Risk Mandate | Wallet=' + state.walletAddress + ' | Token=' + state.symbol + ' | KellyRisk=' + (lastKelly ? lastKelly.riskPct.toFixed(1) : '0') + '% | Ts=' + new Date().toISOString();
      var bytes = new TextEncoder().encode(msg);
      await state.walletProvider.signMessage(bytes, 'utf8');
      document.getElementById('stressStatus').textContent = 'Signed On-Chain Risk Mandate with ' + state.walletAddress.slice(0, 5) + '...';
    } catch (err) {
      document.getElementById('stressStatus').textContent = err.message || 'Message signing cancelled.';
    }
  });

  // Paper Risk Journal (localStorage)
  function getJournal() {
    try { return JSON.parse(localStorage.getItem('edgeguard_journal') || '[]'); } catch (e) { return []; }
  }
  function saveJournal(list) {
    try { localStorage.setItem('edgeguard_journal', JSON.stringify(list)); } catch (e) {}
    document.getElementById('journalCount').textContent = String(list.length);
  }
  function renderJournal() {
    var list = getJournal();
    document.getElementById('journalCount').textContent = String(list.length);
    document.getElementById('jTotal').textContent = String(list.length);
    var compliant = list.filter(function (t) { return t.verdict !== 'NO_EDGE'; }).length;
    document.getElementById('jKelly').textContent = list.length ? Math.round((compliant / list.length) * 100) + '%' : '100%';
    var totalPnl = 0;
    var tbody = document.getElementById('journalTableBody');
    if (!list.length) {
      tbody.innerHTML = '<tr><td colspan="8" style="color:var(--muted)">No paper trades logged yet. Size a trade in Tab 1 and click "+ Log Paper Trade".</td></tr>';
      document.getElementById('jPnl').textContent = '$0.00';
      return;
    }
    tbody.innerHTML = '';
    list.forEach(function (t, idx) {
      var liveP = t.livePrice || t.entryPrice;
      var pnl = t.entryPrice > 0 ? ((liveP - t.entryPrice) / t.entryPrice) * t.notional : 0;
      totalPnl += pnl;
      var tr = document.createElement('tr');
      var vCls = t.verdict === 'EDGE_POSITIVE' ? 'v-good' : t.verdict === 'MARGINAL' ? 'v-warn' : 'v-bad';
      var vBadge = '<span class="verdict-pill ' + vCls + '">' + t.verdict.replace('_', ' ') + '</span>';
      tr.innerHTML = '<td><b>' + t.symbol + '</b></td><td class="num">' + fmtUsd(t.notional) + '</td><td class="num">' + fmtUsd(t.riskUsd) + '</td><td class="num">' + fmtUsd(t.entryPrice) + '</td><td class="num">' + fmtUsd(liveP) + '</td><td class="num" style="color:' + (pnl >= 0 ? 'var(--green)' : 'var(--red)') + '">' + fmtUsd(pnl) + '</td><td>' + vBadge + '</td><td><button type="button" class="chip" data-del="' + idx + '">Close</button></td>';
      tbody.appendChild(tr);
    });
    document.getElementById('jPnl').textContent = fmtUsd(totalPnl);
    document.getElementById('jPnl').style.color = totalPnl >= 0 ? 'var(--green)' : 'var(--red)';
    tbody.querySelectorAll('[data-del]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var cur = getJournal();
        cur.splice(Number(btn.getAttribute('data-del')), 1);
        saveJournal(cur);
        renderJournal();
      });
    });
  }

  document.getElementById('logPaperBtn').addEventListener('click', function () {
    if (!lastKelly || !state.price) return;
    var list = getJournal();
    list.unshift({
      mint: state.mint, symbol: state.symbol, notional: lastKelly.notional,
      riskUsd: lastKelly.riskUsd, entryPrice: state.price, livePrice: state.price,
      verdict: lastKelly.verdict, ts: Date.now()
    });
    saveJournal(list);
    document.getElementById('sizerStatus').textContent = 'Logged ' + state.symbol + ' paper trade (' + fmtUsd(lastKelly.notional) + ' notional) to Risk Journal.';
  });

  document.getElementById('refreshJournalBtn').addEventListener('click', async function () {
    var list = getJournal();
    if (!list.length) return;
    var mints = Array.from(new Set(list.map(function (t) { return t.mint; })));
    var res = await fetch('/api/solana/multi-tokens?addresses=' + encodeURIComponent(mints.join(',')));
    var json = await res.json();
    var map = {};
    (json.data || []).forEach(function (t) { map[t.attributes.address] = Number(t.attributes.price_usd || 0); });
    list.forEach(function (t) { if (map[t.mint]) t.livePrice = map[t.mint]; });
    saveJournal(list);
    renderJournal();
  });

  document.getElementById('exportCsvBtn').addEventListener('click', function () {
    var list = getJournal();
    var header = 'Timestamp,Token,Mint,NotionalUSD,RiskUSD,EntryPrice,LivePrice,PnlUSD,Verdict\\n';
    var rows = list.map(function (t) {
      var liveP = t.livePrice || t.entryPrice;
      var pnl = t.entryPrice > 0 ? ((liveP - t.entryPrice) / t.entryPrice) * t.notional : 0;
      return [new Date(t.ts).toISOString(), t.symbol, t.mint, t.notional.toFixed(2), t.riskUsd.toFixed(2), t.entryPrice, liveP, pnl.toFixed(2), t.verdict].join(',');
    }).join('\\n');
    var blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'edgeguard-risk-journal.csv';
    a.click();
  });

  document.getElementById('clearJournalBtn').addEventListener('click', function () {
    saveJournal([]);
    renderJournal();
  });

  // Boot
  renderJournal();
  loadTrendingPools();
  loadToken(state.mint);
})();
</script>
</body>
</html>`;
}
