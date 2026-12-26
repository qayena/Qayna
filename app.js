:root {
--bg: #0c0d10;
--surface: #15171c;
--surface-2: #1e2128;
--stage-bg: #111318;
--accent: #0a84ff;
--accent-hover: #2997ff;
--emerald: #10b491;
--text: #f5f5f7;
--muted: #989ba3;
--border: rgba(255, 255, 255, 0.1);
}
​{
box-sizing: border-box;
-webkit-font-smoothing: antialiased;
}
​body {
margin: 0;
min-height: 100vh;
display: flex;
flex-direction: column;
font-family: "Cairo", -apple-system, BlinkMacSystemFont, sans-serif;
background: var(--bg);
color: var(--text);
overflow-x: hidden;
}
​.hidden {
display: none !important;
}
​/* Header */
.top-nav {
position: sticky;
top: 0;
z-index: 50;
height: 56px;
padding: 0 20px;
display: flex;
align-items: center;
justify-content: space-between;
gap: 12px;
background: rgba(12, 13, 16, 0.82);
backdrop-filter: saturate(180%) blur(20px);
border-bottom: 1px solid var(--border);
}
​.brand {
display: flex;
align-items: center;
gap: 10px;
}
​.brand-name {
font-size: 21px;
font-weight: 800;
letter-spacing: -0.02em;
}
​.brand-badge {
font-size: 11px;
font-weight: 700;
padding: 3px 10px;
border-radius: 999px;
background: rgba(16, 180, 145, 0.16);
color: var(--emerald);
}
​.nav-actions {
display: flex;
align-items: center;
gap: 8px;
}
​/* Buttons */
.btn-solid,
.btn-outline {
border-radius: 999px;
font-family: inherit;
font-size: 12px;
font-weight: 700;
padding: 8px 15px;
display: inline-flex;
align-items: center;
justify-content: center;
gap: 6px;
cursor: pointer;
transition: all 0.2s ease;
}
​.btn-solid {
background: var(--accent);
color: #fff;
border: 1px solid var(--accent);
}
​.btn-solid:hover {
background: var(--accent-hover);
}
​.btn-outline {
background: var(--surface-2);
color: var(--text);
border: 1px solid var(--border);
}
​.btn-outline:hover {
background: #272b34;
}
​.btn-sm {
padding: 5px 12px;
font-size: 11px;
}
​.btn-xs {
padding: 6px 8px;
font-size: 11px;
}
​.full-btn {
width: 100%;
}
​.flex-1 {
flex: 1;
}
​/* Layout */
.workspace {
flex: 1;
width: 100%;
max-width: 1440px;
margin: 0 auto;
padding: 20px;
display: grid;
grid-template-columns: 1fr;
gap: 20px;
}
​@media (min-width: 1024px) {
.workspace {
grid-template-columns: 7fr 5fr;
align-items: start;
}
}
​.stage-col,
.controls-col {
display: flex;
flex-direction: column;
gap: 16px;
}
​.surface {
background: var(--surface);
border: 1px solid var(--border);
border-radius: 20px;
box-shadow: 0 12px 32px rgba(0, 0, 0, 0.35);
}
​/* Stage */
.stage-card {
padding: 18px;
background: var(--stage-bg);
display: flex;
flex-direction: column;
align-items: center;
}
​.stage-toolbar {
width: 100%;
display: flex;
flex-wrap: wrap;
align-items: center;
justify-content: space-between;
gap: 8px;
margin-bottom: 14px;
}
​.muted-label {
font-size: 12px;
font-weight: 700;
color: var(--muted);
}
​.aspect-group {
display: flex;
gap: 4px;
padding: 4px;
border-radius: 999px;
background: var(--surface);
border: 1px solid var(--border);
}
​.aspect-btn {
border: 0;
background: transparent;
color: var(--muted);
font-family: inherit;
font-size: 11px;
font-weight: 700;
padding: 5px 11px;
border-radius: 999px;
cursor: pointer;
}
​.aspect-btn.active {
background: var(--accent);
color: #fff;
}
​.canvas-wrapper {
position: relative;
width: 100%;
margin: 0 auto;
border-radius: 18px;
overflow: hidden;
background: #000;
border: 1px solid var(--border);
box-shadow: 0 24px 50px rgba(0, 0, 0, 0.6);
transition: all 0.25s ease;
}
​.aspect-9-16 { aspect-ratio: 9 / 16; max-width: 340px; }
.aspect-4-5  { aspect-ratio: 4 / 5;  max-width: 400px; }
.aspect-1-1  { aspect-ratio: 1 / 1;  max-width: 440px; }
.aspect-16-9 { aspect-ratio: 16 / 9; max-width: 640px; }
​#preview-canvas {
width: 100%;
height: 100%;
display: block;
touch-action: none;
cursor: grab;
}
​#preview-canvas:active {
cursor: grabbing;
}
​.drag-hint {
position: absolute;
top: 12px;
right: 12px;
padding: 4px 10px;
border-radius: 999px;
background: rgba(0, 0, 0, 0.65);
color: #fff;
font-size: 10px;
font-weight: 600;
backdrop-filter: blur(8px);
pointer-events: none;
}
​.playback-bar {
width: 100%;
margin-top: 16px;
padding: 12px 14px;
border-radius: 16px;
background: var(--surface);
border: 1px solid var(--border);
display: flex;
flex-direction: column;
gap: 8px;
}
​.playback-row {
display: flex;
align-items: center;
gap: 10px;
}
​.play-btn {
width: 40px;
height: 40px;
border-radius: 999px;
border: 0;
background: var(--accent);
color: #fff;
display: grid;
place-items: center;
cursor: pointer;
flex-shrink: 0;
}
​.play-btn svg {
width: 16px;
height: 16px;
fill: currentColor;
}
​.time-label {
width: 44px;
text-align: center;
font-size: 12px;
font-weight: 700;
font-variant-numeric: tabular-nums;
}
​.time-label.muted {
color: var(--muted);
}
​.status-bar {
text-align: center;
font-size: 11px;
font-weight: 600;
color: var(--muted);
}
​/* Tabs & Panels */
.tab-bar {
padding: 6px;
display: flex;
gap: 4px;
overflow-x: auto;
}
​.tab-btn {
border: 0;
background: transparent;
color: var(--muted);
font-family: inherit;
font-size: 11px;
font-weight: 700;
padding: 8px 12px;
border-radius: 12px;
white-space: nowrap;
cursor: pointer;
}
​.tab-btn.active {
background: var(--accent);
color: #fff;
}
​.tab-panel {
padding: 20px;
display: flex;
flex-direction: column;
gap: 16px;
}
​.panel-head h2,
.tab-panel > h2 {
margin: 0 0 4px;
font-size: 16px;
font-weight: 800;
}
​.panel-head p,
.hint-text {
margin: 0;
font-size: 11px;
color: var(--muted);
}
​.divider-block {
border-top: 1px solid var(--border);
padding-top: 14px;
display: flex;
flex-direction: column;
gap: 12px;
}
​.grid-2 {
display: grid;
grid-template-columns: repeat(2, 1fr);
gap: 8px;
}
​.grid-3 {
display: grid;
grid-template-columns: repeat(3, 1fr);
gap: 8px;
}
​.row-gap {
display: flex;
gap: 8px;
}
​.stack-sm {
display: flex;
flex-direction: column;
gap: 8px;
}
​.stack-md {
display: flex;
flex-direction: column;
gap: 12px;
}
​.toggle-row {
display: flex;
align-items: center;
justify-content: space-between;
}
​.toggle-row h3 {
margin: 0;
font-size: 13px;
font-weight: 700;
}
​.field-label {
display: block;
font-size: 11px;
font-weight: 700;
color: var(--muted);
margin-bottom: 5px;
}
​.no-margin {
margin: 0;
}
​.input-control {
width: 100%;
background: var(--surface-2);
color: var(--text);
border: 1px solid var(--border);
border-radius: 12px;
padding: 9px 12px;
font-family: inherit;
font-size: 12px;
outline: none;
}
​.input-control:focus {
border-color: var(--accent);
}
​.resize-none {
resize: none;
}
​.color-control {
width: 100%;
height: 36px;
border-radius: 12px;
border: 1px solid var(--border);
background: var(--surface-2);
cursor: pointer;
}
​.range-item {
display: flex;
flex-direction: column;
gap: 5px;
}
​.range-meta {
display: flex;
justify-content: space-between;
font-size: 12px;
font-weight: 600;
}
​input[type="range"] {
-webkit-appearance: none;
width: 100%;
height: 5px;
border-radius: 999px;
background: rgba(255, 255, 255, 0.16);
outline: none;
}
​input[type="range"]::-webkit-slider-thumb {
-webkit-appearance: none;
width: 16px;
height: 16px;
border-radius: 50%;
background: var(--accent);
cursor: pointer;
}
​input[type="checkbox"] {
width: 16px;
height: 16px;
accent-color: var(--accent);
}
​/* Toast */
#toast {
position: fixed;
bottom: 24px;
left: 50%;
transform: translateX(-50%) translateY(80px);
background: rgba(30, 33, 40, 0.96);
border: 1px solid var(--border);
color: #fff;
padding: 10px 22px;
border-radius: 999px;
font-size: 13px;
font-weight: 600;
opacity: 0;
z-index: 1000;
pointer-events: none;
transition: all 0.3s cubic-bezier(0.22, 1, 0.36, 1);
}
​#toast.show {
opacity: 1;
transform: translateX(-50%) translateY(0);
}

