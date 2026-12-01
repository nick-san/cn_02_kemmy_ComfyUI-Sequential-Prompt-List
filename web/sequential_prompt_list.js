import { app } from "../../../scripts/app.js";
import { api } from "../../../scripts/api.js";

const API_ROOT = "/kemmy-sequential-prompt-list";
const LIST_NODE_TYPES = [
  "OPTSequentialPromptList",
  "OPTSequentialPromptListString",
  "OPTSequentialPromptListDynamicTail",
];
const FLOATING_POS_STORAGE_KEY = "kemmy_spl_floating_bar_pos_v1";

const css = `
.dom-widget:has(> .opt-panel){background:transparent!important;border:0!important;box-shadow:none!important;outline:0!important}
.opt-panel{font:12px sans-serif;color:var(--input-text,#ddd);background:var(--comfy-input-bg,#222);padding:8px;border-radius:6px;box-sizing:border-box;width:100%;max-width:100%;overflow-x:hidden;overflow-y:auto;max-height:620px;overscroll-behavior:contain}
.opt-library-panel{height:620px;max-height:620px;overflow:hidden;display:flex;flex-direction:column}
.opt-toolbar,.opt-row-actions{display:flex;gap:5px;align-items:center;margin-bottom:6px;flex-wrap:wrap;min-width:0;max-width:100%}.opt-toolbar>*,.opt-row-actions>*{min-width:0;max-width:100%}
.opt-file-grid{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:5px;width:100%;margin-bottom:5px}.opt-file-grid select,.opt-file-grid input{min-width:0}
.opt-top-spacer{height:16px;min-height:16px;flex:none}
.opt-filter-bar{position:sticky;top:0;z-index:2;background:var(--comfy-input-bg,#222);padding:4px 0 6px}
.opt-filter-grid{display:grid;grid-template-columns:minmax(120px,1fr) minmax(90px,.6fr);gap:5px}
.opt-tabs{display:flex;gap:4px;overflow-x:auto;white-space:nowrap;padding:4px 0;scrollbar-width:thin;overscroll-behavior:contain}.opt-tab{flex:0 0 auto}.opt-tab-active{border-color:#6aa9ff!important;background:#17395d!important}
.opt-category-editor{border:1px solid #555;border-radius:6px;padding:7px;margin:6px 0}.opt-category-row{display:grid;grid-template-columns:minmax(100px,1fr) auto auto;gap:5px;align-items:center;margin:5px 0}
.opt-selection-summary{display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin:6px 0}.opt-selection-summary .opt-count{font-weight:700;flex:1}
.opt-selected-pane{flex:0 1 auto;max-height:190px;min-height:0;overflow:auto;border-bottom:1px solid #555;padding-bottom:6px;overscroll-behavior:contain}
.opt-library-pane{flex:1 1 auto;min-height:160px;overflow-x:hidden;overflow-y:auto;padding-top:4px;overscroll-behavior:contain}
.opt-panel button,.opt-panel input,.opt-panel select,.opt-panel textarea{font:inherit;color:inherit;background:#292929;border:1px solid #555;border-radius:4px;padding:4px;box-sizing:border-box}
.opt-panel button{cursor:pointer}.opt-panel button:hover{background:#3a3a3a}.opt-panel button:disabled{opacity:.5;cursor:not-allowed}.opt-panel input[type=text],.opt-panel textarea,.opt-panel select{width:100%}
.opt-card{border:1px solid #555;border-radius:6px;padding:6px;margin:6px 0;background:#202020;max-width:100%;box-sizing:border-box;transition:border-color .15s,background .15s}.opt-card-head{display:flex;gap:6px;align-items:center;min-width:0;max-width:100%;flex-wrap:wrap}.opt-card img,.opt-card-head>img{width:58px;height:58px;min-width:58px;object-fit:cover;border-radius:5px;background:#111}.opt-card textarea{min-height:58px;resize:vertical;margin-top:5px}.opt-muted{opacity:.7}.opt-selected{border-color:#6aa9ff;background:#17283c;box-shadow:inset 3px 0 #6aa9ff}.opt-title{font-weight:700;margin:5px 0}.opt-hidden{display:none!important}.opt-status{min-height:16px;color:#9dccff}
.opt-card-running{border-color:#5ca7ff;background:#18293d;box-shadow:inset 3px 0 #5ca7ff}
.opt-card-done{border-color:#448a5b;box-shadow:inset 3px 0 #4ec97b}
.opt-card-error{border-color:#d9534f;background:#331c1c;box-shadow:inset 3px 0 #ef6c68}
.opt-card-cancelled{border-color:#777;box-shadow:inset 3px 0 #888}
.opt-card-badge{font-size:10px;font-weight:700;padding:1px 6px;border-radius:999px;line-height:1.4;white-space:nowrap}
.opt-card-badge-pending{background:#333;color:#bbb}
.opt-card-badge-running{background:#1e4d82;color:#b8dbff}
.opt-card-badge-done{background:#1f5232;color:#9ce8b6}
.opt-card-badge-error{background:#662222;color:#ffb4b4}
.opt-card-badge-cancelled{background:#3d3d3d;color:#ccc}
.opt-run-controls{display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin-bottom:6px}
.opt-run-controls select{flex:1 1 160px;min-width:140px;width:auto}
.opt-check-label{display:inline-flex;align-items:center;gap:4px;white-space:nowrap;cursor:pointer;user-select:none}
.opt-progress-box{border:1px solid #494949;border-radius:6px;padding:7px 8px;margin-bottom:6px;background:#1a1a1a}
.opt-progress-head{display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:5px}
.opt-progress-state{font-size:11px;font-weight:700;padding:1px 6px;border-radius:999px;background:#303030;color:#ccc}
.opt-progress-state-running{background:#1b4b7a;color:#bfe0ff}
.opt-progress-state-done{background:#1e5232;color:#a5f0bf}
.opt-progress-state-error{background:#6b2323;color:#ffc0c0}
.opt-progress-state-cancelled{background:#474030;color:#f0d8a5}
.opt-progress-counts{font-weight:700;flex:1;min-width:90px}
.opt-progress-track{width:100%;height:7px;background:#2f2f2f;border-radius:999px;overflow:hidden;margin-bottom:5px}
.opt-progress-fill{height:100%;width:0%;background:linear-gradient(90deg,#4b96f0,#7cc0ff);border-radius:999px;transition:width .2s ease}
.opt-progress-fill-done{background:linear-gradient(90deg,#3da865,#6ee098)}
.opt-progress-fill-error{background:linear-gradient(90deg,#c94a4a,#f07a7a)}
.opt-progress-fill-cancelled{background:linear-gradient(90deg,#8c7b53,#bfa873)}
.opt-progress-meta{font-size:11px;color:#bbb;display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;line-height:1.4}
.opt-cancel-btn{background:#5a2424!important;border-color:#914040!important;color:#ffd6d6!important;font-size:11px;padding:2px 8px!important}
.opt-cancel-btn:hover:not(:disabled){background:#752e2e!important}
.opt-floating-bar{position:fixed;right:18px;bottom:18px;z-index:9999;width:330px;max-width:calc(100vw - 24px);font:12px sans-serif;color:#e6e6e6;background:rgba(24,26,31,.95);border:1px solid #4b5563;border-radius:8px;box-shadow:0 8px 24px rgba(0,0,0,.45);backdrop-filter:blur(6px);padding:9px 10px;box-sizing:border-box}
.opt-floating-head{display:flex;align-items:center;gap:6px;margin-bottom:6px;cursor:grab;user-select:none}
.opt-floating-head:active{cursor:grabbing}
.opt-floating-title{font-weight:700;flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.opt-floating-close{background:transparent;border:1px solid #555;color:#ccc;border-radius:4px;cursor:pointer;padding:0 6px;line-height:1.4;font:inherit}
.opt-floating-close:hover{background:#3a3a3a;color:#fff}
.opt-floating-foot{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:6px;font-size:11px;color:#bbb}
.opt-floating-bar button.opt-cancel-btn{border-radius:4px;cursor:pointer;border:1px solid #914040}
`;

function ensureStyles() {
  if (document.getElementById("ordered-prompt-tools-style")) return;
  const style = document.createElement("style");
  style.id = "ordered-prompt-tools-style";
  style.textContent = css;
  document.head.appendChild(style);
}

function parseJSON(value, fallback) {
  try {
    return typeof value === "string" ? JSON.parse(value) : (value ?? fallback);
  } catch {
    return fallback;
  }
}

function uuid() {
  return globalThis.crypto?.randomUUID?.() || `opt-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function findWidget(node, name) {
  return node.widgets?.find((widget) => widget.name === name);
}

function hideWidget(widget) {
  if (!widget) return;
  widget.hidden = true;
  widget.type = "hidden";
  widget.draw = () => {};
  widget.computeSize = () => [0, 0];
  widget.computeLayoutSize = () => ({ minHeight: 0, maxHeight: 0, minWidth: 0, maxWidth: 0 });
  widget.serializeValue = async () => widget.value;
}

function element(tag, properties = {}, children = []) {
  const item = document.createElement(tag);
  Object.assign(item, properties);
  for (const child of children) item.append(child);
  return item;
}

function isolateDomWidgetWheel(container) {
  container.setAttribute("data-capture-wheel", "true");
  const stopCanvasWheel = (event) => event.stopPropagation();
  container.addEventListener("wheel", stopCanvasWheel, { capture: true, passive: true });
  container.addEventListener("mousewheel", stopCanvasWheel, { capture: true, passive: true });
}

async function jsonRequest(url, options = {}) {
  const response = await api.fetchApi(url, options);
  if (!response.ok) throw new Error((await response.text()) || `${response.status}`);
  return response.json();
}

function formatDuration(ms) {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  if (hours > 0) {
    return `${hours}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  }
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

function getNodeTypeName(node) {
  return node?.comfyClass || node?.type || "";
}

function getNodeDisplayName(nodeId) {
  if (nodeId == null) return "";
  const node = app.graph?.getNodeById?.(Number(nodeId));
  return node?.title || node?.comfyClass || node?.type || `#${nodeId}`;
}

function getEnabledRecords(state) {
  const records = Array.isArray(state?.records) ? state.records : [];
  const items = [];
  records.forEach((record, index) => {
    if (!record || typeof record !== "object") return;
    if (record.enabled === false) return;
    const prompt = String(record.prompt || "").trim();
    if (!prompt) return;
    items.push({
      id: String(record.id || `scenario-${index + 1}`),
      title: String(record.title || "").trim() || `List Item ${String(index + 1).padStart(3, "0")}`,
      prompt,
      source: "scenario",
    });
  });
  return items;
}

function normalizeQueueMode(value) {
  return value === "single_list" ? "single_list" : "per_item";
}

function normalizeState(raw) {
  const parsed = parseJSON(raw, { version: 1, records: [] });
  const state = parsed && typeof parsed === "object" ? parsed : { version: 1, records: [] };
  state.version ||= 1;
  state.records = Array.isArray(state.records) ? state.records : [];
  state.queue_mode = normalizeQueueMode(state.queue_mode);
  if (typeof state.floating_progress !== "boolean") {
    state.floating_progress = true;
  }
  return state;
}

function addDomEditor(node, name, container, minHeight = 520) {
  const widgetMargin = 0;
  const syncWidth = () => {
    const width = Math.max(100, Number(node.size?.[0] || 0) - widgetMargin * 2);
    container.style.width = `${width}px`;
    container.style.maxWidth = `${width}px`;
    container.style.minWidth = "0";
  };
  const widget = node.addDOMWidget(name, "custom", container, {
    serialize: false,
    hideOnZoom: false,
    getValue: () => null,
    setValue: () => {},
    margin: widgetMargin,
    onDraw: syncWidth,
    afterResize: syncWidth,
  });
  syncWidth();
  container.style.setProperty("--comfy-widget-min-height", `${minHeight}px`);
  container.style.setProperty("--comfy-widget-height", `${minHeight}px`);
  widget.computeSize = () => [0, minHeight];
  node.setSize([node.size[0], Math.max(node.size[1], minHeight + 150)]);
  return widget;
}

// ============================================================================
// Run Tracker & Floating Progress Bar (shared across all list nodes)
// ============================================================================

const nodeControllers = new Set(); // active controller instances
const runByNode = new WeakMap(); // node -> latest Run
const runByPromptId = new Map(); // promptId -> { run, item }

let activeFloatingRun = null;
let floatingDismissedRunId = null;
let floatingUi = null;
let tickerHandle = null;
let queueSyncTimer = null;
let isDispatchingBatch = false;
let activeDispatchContext = null;

const STATE_LABELS = {
  idle: "待機中",
  dispatching: "投入中",
  running: "実行中",
  done: "完了",
  error: "エラー",
  cancelled: "キャンセル",
};

const CARD_BADGE_LABELS = {
  pending: "待機",
  running: "実行中",
  done: "完了",
  error: "エラー",
  cancelled: "キャンセル",
};

function computeRunSummary(run) {
  if (!run) return null;
  const total = run.items.length;
  let doneCount = 0;
  let errorCount = 0;
  let cancelledCount = 0;
  let runningItem = null;
  let pendingCount = 0;
  let completedDurationMs = 0;
  let completedDurationSamples = 0;

  for (const item of run.items) {
    if (item.status === "done") {
      doneCount += 1;
      if (item.startedAt && item.finishedAt && item.finishedAt >= item.startedAt) {
        completedDurationMs += item.finishedAt - item.startedAt;
        completedDurationSamples += 1;
      }
    } else if (item.status === "error") {
      errorCount += 1;
    } else if (item.status === "cancelled") {
      cancelledCount += 1;
    } else if (item.status === "running") {
      runningItem = item;
    } else {
      pendingCount += 1;
    }
  }

  const finishedCount = doneCount + errorCount + cancelledCount;
  const activeRemaining = pendingCount + (runningItem ? 1 : 0);
  const itemFraction = runningItem ? Math.min(0.99, Math.max(0, runningItem.progress || 0)) : 0;
  const ratio = total > 0 ? Math.min(1, (finishedCount + (runningItem ? itemFraction : 0)) / total) : 0;
  const percent = Math.round(ratio * 100);

  let phase = "done";
  if (run.dispatching) {
    phase = "dispatching";
  } else if (runningItem || pendingCount > 0) {
    phase = "running";
  } else if (errorCount > 0) {
    phase = "error";
  } else if (cancelledCount > 0 && doneCount < total) {
    phase = "cancelled";
  }

  const now = Date.now();
  const endTime = activeRemaining > 0 || run.dispatching ? now : (run.finishedAt || now);
  const elapsedMs = Math.max(0, endTime - run.startedAt);

  let etaMs = null;
  if (activeRemaining > 0 && completedDurationSamples > 0) {
    const avgMs = completedDurationMs / completedDurationSamples;
    const remainingUnits = Math.max(0, activeRemaining - itemFraction);
    etaMs = avgMs * remainingUnits;
  }

  const currentItem = runningItem || run.items.find((item) => item.status === "pending") || run.items[run.items.length - 1] || null;
  return {
    total,
    doneCount,
    errorCount,
    cancelledCount,
    finishedCount,
    pendingCount,
    activeRemaining,
    runningItem,
    currentItem,
    ratio,
    percent,
    phase,
    elapsedMs,
    etaMs,
    canCancel: !run.cancelling && (run.dispatching || activeRemaining > 0),
  };
}

function buildDetailLine(run, summary) {
  if (!summary) return "";
  if (run.dispatching) {
    return `キュー投入中 (${run.dispatchedCount} / ${summary.total})...`;
  }
  const item = summary.runningItem || summary.currentItem;
  if (!item) return "";
  const prefix = item.batchLabel ? `${item.batchLabel} · ` : "";
  const stepPart = item.currentNodeName
    ? item.stepMax > 0
      ? ` — ${item.currentNodeName} (${item.stepValue}/${item.stepMax})`
      : ` — ${item.currentNodeName}`
    : "";
  if (summary.phase === "running") {
    return `${prefix}${item.title}${stepPart}`;
  }
  if (summary.phase === "error") {
    return item.errorMessage ? `エラー: ${item.errorMessage}` : `${prefix}${item.title} でエラー`;
  }
  if (summary.phase === "cancelled") {
    return `キャンセル済 (完了 ${summary.doneCount}/${summary.total})`;
  }
  return `すべて完了 (${summary.doneCount}/${summary.total})`;
}

function buildTimeLine(summary) {
  if (!summary) return "";
  const elapsed = `経過 ${formatDuration(summary.elapsedMs)}`;
  if (summary.etaMs != null && summary.phase === "running") {
    return `${elapsed} · 残り約 ${formatDuration(summary.etaMs)}`;
  }
  return elapsed;
}

function ensureFloatingBar() {
  if (floatingUi) return floatingUi;
  ensureStyles();

  const stateBadge = element("span", { className: "opt-progress-state" });
  const titleEl = element("span", { className: "opt-floating-title", textContent: "Sequential Prompt List" });
  const closeBtn = element("button", {
    className: "opt-floating-close",
    textContent: "×",
    title: "閉じる（実行は継続します）",
    onclick: () => {
      if (activeFloatingRun) floatingDismissedRunId = activeFloatingRun.id;
      updateFloatingBar();
    },
  });
  const head = element("div", { className: "opt-floating-head" }, [stateBadge, titleEl, closeBtn]);
  const countsEl = element("div", { style: "font-weight:700;margin-bottom:4px" });
  const fillEl = element("div", { className: "opt-progress-fill" });
  const trackEl = element("div", { className: "opt-progress-track" }, [fillEl]);
  const detailEl = element("div", { style: "font-size:11px;color:#d0d0d0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap" });
  const timeEl = element("span");
  const cancelBtn = element("button", {
    className: "opt-cancel-btn",
    textContent: "残りをキャンセル",
    onclick: () => {
      if (activeFloatingRun) cancelRun(activeFloatingRun);
    },
  });
  const foot = element("div", { className: "opt-floating-foot" }, [timeEl, cancelBtn]);
  const root = element("div", { className: "opt-floating-bar opt-hidden" }, [head, countsEl, trackEl, detailEl, foot]);

  // Restore saved position
  try {
    const saved = JSON.parse(localStorage.getItem(FLOATING_POS_STORAGE_KEY) || "null");
    if (saved && Number.isFinite(saved.left) && Number.isFinite(saved.top)) {
      root.style.left = `${Math.max(8, Math.min(window.innerWidth - 120, saved.left))}px`;
      root.style.top = `${Math.max(8, Math.min(window.innerHeight - 80, saved.top))}px`;
      root.style.right = "auto";
      root.style.bottom = "auto";
    }
  } catch {
    // ignore storage errors
  }

  // Dragging support on header
  let dragState = null;
  head.addEventListener("pointerdown", (event) => {
    if (event.target === closeBtn) return;
    const rect = root.getBoundingClientRect();
    dragState = { offsetX: event.clientX - rect.left, offsetY: event.clientY - rect.top };
    head.setPointerCapture?.(event.pointerId);
  });
  head.addEventListener("pointermove", (event) => {
    if (!dragState) return;
    const maxLeft = Math.max(8, window.innerWidth - root.offsetWidth - 8);
    const maxTop = Math.max(8, window.innerHeight - root.offsetHeight - 8);
    const left = Math.max(8, Math.min(maxLeft, event.clientX - dragState.offsetX));
    const top = Math.max(8, Math.min(maxTop, event.clientY - dragState.offsetY));
    root.style.left = `${left}px`;
    root.style.top = `${top}px`;
    root.style.right = "auto";
    root.style.bottom = "auto";
  });
  const endDrag = () => {
    if (!dragState) return;
    dragState = null;
    try {
      const rect = root.getBoundingClientRect();
      localStorage.setItem(FLOATING_POS_STORAGE_KEY, JSON.stringify({ left: rect.left, top: rect.top }));
    } catch {
      // ignore
    }
  };
  head.addEventListener("pointerup", endDrag);
  head.addEventListener("pointercancel", endDrag);

  document.body.appendChild(root);
  floatingUi = { root, stateBadge, titleEl, countsEl, fillEl, detailEl, timeEl, cancelBtn };
  return floatingUi;
}

function getActiveRuns() {
  const seen = new Set();
  const runs = [];
  for (const controller of nodeControllers) {
    const run = runByNode.get(controller.node);
    if (run && !seen.has(run)) {
      seen.add(run);
      runs.push(run);
    }
  }
  return runs;
}

function updateFloatingBar() {
  const run = activeFloatingRun;
  if (!run || floatingDismissedRunId === run.id) {
    if (floatingUi) floatingUi.root.classList.add("opt-hidden");
    return;
  }
  const controller = run.node?.__optController || null;
  const showFloating = controller ? controller.isFloatingEnabled() : run.floatingEnabled !== false;
  if (!showFloating) {
    if (floatingUi) floatingUi.root.classList.add("opt-hidden");
    return;
  }

  const ui = ensureFloatingBar();
  const summary = computeRunSummary(run);
  ui.root.classList.remove("opt-hidden");
  ui.titleEl.textContent = run.nodeTitle || "Sequential Prompt List";
  ui.stateBadge.textContent = STATE_LABELS[summary.phase] || summary.phase;
  ui.stateBadge.className = `opt-progress-state opt-progress-state-${summary.phase}`;

  const currentIdx = summary.runningItem
    ? summary.runningItem.index + 1
    : Math.min(summary.total, summary.finishedCount);
  const modeNote = run.mode === "single_list" ? "一括リスト" : "分割キュー";
  ui.countsEl.textContent = `${currentIdx} / ${summary.total} 件 (${summary.percent}%) · ${modeNote}`;

  ui.fillEl.style.width = `${summary.percent}%`;
  ui.fillEl.className = `opt-progress-fill${summary.phase === "done" || summary.phase === "error" || summary.phase === "cancelled" ? ` opt-progress-fill-${summary.phase}` : ""}`;
  ui.detailEl.textContent = buildDetailLine(run, summary);
  ui.detailEl.title = ui.detailEl.textContent;
  ui.timeEl.textContent = buildTimeLine(summary);

  ui.cancelBtn.classList.toggle("opt-hidden", !summary.canCancel);
  ui.cancelBtn.disabled = Boolean(run.cancelling);
  ui.cancelBtn.textContent = run.cancelling ? "キャンセル中..." : "残りをキャンセル";
}

function refreshAllProgressUi() {
  let hasActive = false;
  for (const controller of nodeControllers) {
    const run = runByNode.get(controller.node) || null;
    if (run) {
      const summary = computeRunSummary(run);
      if (summary && (run.dispatching || summary.activeRemaining > 0)) {
        hasActive = true;
      } else if (!run.finishedAt) {
        run.finishedAt = Date.now();
      }
    }
    controller.updateProgressUi(run);
  }
  updateFloatingBar();

  if (hasActive && !tickerHandle) {
    tickerHandle = setInterval(() => refreshAllProgressUi(), 1000);
  } else if (!hasActive && tickerHandle) {
    clearInterval(tickerHandle);
    tickerHandle = null;
  }
}

async function cancelRun(run) {
  if (!run || run.cancelling) return;
  run.cancelling = true;
  run.cancelRequested = true;
  refreshAllProgressUi();

  const trackedIds = new Set(run.items.map((item) => item.promptId).filter(Boolean));
  const deleteIds = new Set();
  let shouldInterrupt = false;

  try {
    const queueRes = await api.fetchApi("/queue");
    if (queueRes.ok) {
      const queueData = await queueRes.json();
      for (const entry of queueData.queue_pending || []) {
        const pid = entry?.[1];
        if (pid && trackedIds.has(pid)) deleteIds.add(pid);
      }
      for (const entry of queueData.queue_running || []) {
        const pid = entry?.[1];
        if (pid && trackedIds.has(pid)) shouldInterrupt = true;
      }
    }
  } catch {
    // Fallback to local state below
  }

  for (const item of run.items) {
    if (!item.promptId) continue;
    if (item.status === "pending") deleteIds.add(item.promptId);
    if (item.status === "running") shouldInterrupt = true;
  }

  try {
    if (deleteIds.size > 0) {
      await api.fetchApi("/queue", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ delete: Array.from(deleteIds) }),
      });
    }
  } catch (error) {
    console.warn("[KemmySequentialPromptList] Failed to delete pending queue items:", error);
  }

  try {
    if (shouldInterrupt) {
      await api.fetchApi("/interrupt", { method: "POST" });
    }
  } catch (error) {
    console.warn("[KemmySequentialPromptList] Failed to interrupt running prompt:", error);
  }

  const now = Date.now();
  for (const item of run.items) {
    if (item.status === "pending" || item.status === "running") {
      item.status = "cancelled";
      item.finishedAt = now;
      item.currentNodeName = "";
    }
  }
  run.finishedAt = now;
  run.cancelling = false;
  refreshAllProgressUi();
}

async function syncQueueAfterEmptyStatus() {
  const activeRuns = [];
  for (const run of getActiveRuns()) {
    if (run.dispatching) continue;
    const summary = computeRunSummary(run);
    if (summary && summary.activeRemaining > 0) activeRuns.push(run);
  }
  if (!activeRuns.length) return;

  try {
    const queueRes = await api.fetchApi("/queue");
    if (!queueRes.ok) return;
    const queueData = await queueRes.json();
    const aliveIds = new Set();
    for (const entry of queueData.queue_pending || []) {
      if (entry?.[1]) aliveIds.add(entry[1]);
    }
    for (const entry of queueData.queue_running || []) {
      if (entry?.[1]) aliveIds.add(entry[1]);
    }
    const now = Date.now();
    let changed = false;
    for (const run of activeRuns) {
      for (const item of run.items) {
        if ((item.status === "pending" || item.status === "running") && item.promptId && !aliveIds.has(item.promptId)) {
          item.status = "cancelled";
          item.finishedAt = now;
          changed = true;
        }
      }
      const after = computeRunSummary(run);
      if (after && after.activeRemaining === 0 && !run.finishedAt) {
        run.finishedAt = now;
        changed = true;
      }
    }
    if (changed) refreshAllProgressUi();
  } catch {
    // ignore network failure
  }
}

function registerProgressListeners() {
  if (app.__kemmySplEventsHooked) return;
  app.__kemmySplEventsHooked = true;

  api.addEventListener("execution_start", (event) => {
    const promptId = event.detail?.prompt_id;
    const entry = promptId ? runByPromptId.get(promptId) : null;
    if (!entry) return;
    const { item } = entry;
    item.status = "running";
    item.startedAt = item.startedAt || Date.now();
    item.progress = Math.max(item.progress || 0, 0.02);
    item.stepValue = 0;
    item.stepMax = 0;
    item.completedNodes = new Set();
    refreshAllProgressUi();
  });

  api.addEventListener("execution_cached", (event) => {
    const promptId = event.detail?.prompt_id;
    const entry = promptId ? runByPromptId.get(promptId) : null;
    if (!entry) return;
    const { item } = entry;
    item.completedNodes ||= new Set();
    for (const nodeId of event.detail?.nodes || []) {
      item.completedNodes.add(String(nodeId));
    }
    refreshAllProgressUi();
  });

  api.addEventListener("executing", (event) => {
    const promptId = event.detail?.prompt_id;
    const entry = promptId ? runByPromptId.get(promptId) : null;
    if (!entry) return;
    const { item } = entry;
    const nodeId = event.detail?.node;
    if (nodeId == null) {
      if (item.status === "running") {
        item.status = "done";
        item.progress = 1;
        item.finishedAt = Date.now();
        item.currentNodeName = "";
        item.stepValue = 0;
        item.stepMax = 0;
      }
    } else {
      if (item.status === "pending") {
        item.status = "running";
        item.startedAt = item.startedAt || Date.now();
      }
      if (item.currentNodeId && item.currentNodeId !== String(nodeId)) {
        item.completedNodes ||= new Set();
        item.completedNodes.add(item.currentNodeId);
      }
      item.currentNodeId = String(nodeId);
      item.currentNodeName = getNodeDisplayName(nodeId);
      item.stepValue = 0;
      item.stepMax = 0;
    }
    refreshAllProgressUi();
  });

  api.addEventListener("progress", (event) => {
    const detail = event.detail || {};
    let entry = detail.prompt_id ? runByPromptId.get(detail.prompt_id) : null;
    if (!entry) {
      // Fallback for older ComfyUI backends that omit prompt_id on progress
      for (const run of getActiveRuns()) {
        const runningItem = run.items.find((it) => it.status === "running");
        if (runningItem) {
          entry = { run, item: runningItem };
          break;
        }
      }
    }
    if (!entry) return;
    const { item } = entry;
    const value = Number(detail.value || 0);
    const max = Number(detail.max || 0);
    if (detail.node != null) {
      item.currentNodeId = String(detail.node);
      item.currentNodeName = getNodeDisplayName(detail.node);
    }
    item.stepValue = value;
    item.stepMax = max;
    if (max > 0 && !item.hasProgressState) {
      item.progress = Math.max(item.progress || 0, Math.min(0.98, value / max));
    }
    refreshAllProgressUi();
  });

  api.addEventListener("progress_state", (event) => {
    const detail = event.detail || {};
    const promptId = detail.prompt_id;
    const entry = promptId ? runByPromptId.get(promptId) : null;
    if (!entry) return;
    const { item } = entry;
    const nodes = detail.nodes && typeof detail.nodes === "object" ? Object.values(detail.nodes) : [];
    if (!nodes.length) return;

    item.hasProgressState = true;
    let totalUnits = 0;
    let doneUnits = 0;
    let runningNode = null;
    for (const nodeState of nodes) {
      totalUnits += 1;
      if (nodeState.state === "finished") {
        doneUnits += 1;
      } else if (nodeState.state === "running") {
        runningNode = nodeState;
        const max = Number(nodeState.max || 0);
        const val = Number(nodeState.value || 0);
        if (max > 0) doneUnits += Math.min(1, Math.max(0, val / max));
      }
    }
    if (runningNode) {
      const nid = runningNode.display_node_id || runningNode.node_id;
      if (nid != null) {
        item.currentNodeId = String(nid);
        item.currentNodeName = getNodeDisplayName(nid);
      }
      const max = Number(runningNode.max || 0);
      const val = Number(runningNode.value || 0);
      if (max > 1) {
        item.stepValue = val;
        item.stepMax = max;
      }
    }
    if (totalUnits > 0) {
      item.progress = Math.min(0.99, Math.max(0, doneUnits / totalUnits));
    }
    refreshAllProgressUi();
  });

  api.addEventListener("execution_success", (event) => {
    const promptId = event.detail?.prompt_id;
    const entry = promptId ? runByPromptId.get(promptId) : null;
    if (!entry) return;
    const { item } = entry;
    item.status = "done";
    item.progress = 1;
    item.finishedAt = Date.now();
    item.currentNodeName = "";
    item.stepValue = 0;
    item.stepMax = 0;
    refreshAllProgressUi();
  });

  api.addEventListener("execution_error", (event) => {
    const detail = event.detail || {};
    const promptId = detail.prompt_id;
    const entry = promptId ? runByPromptId.get(promptId) : null;
    if (!entry) return;
    const { item } = entry;
    item.status = "error";
    item.finishedAt = Date.now();
    item.errorMessage = detail.exception_message || detail.exception_type || "Execution error";
    refreshAllProgressUi();
  });

  api.addEventListener("execution_interrupted", (event) => {
    const promptId = event.detail?.prompt_id;
    const entry = promptId ? runByPromptId.get(promptId) : null;
    if (!entry) return;
    const { item } = entry;
    if (item.status === "pending" || item.status === "running") {
      item.status = "cancelled";
      item.finishedAt = Date.now();
      item.currentNodeName = "";
    }
    refreshAllProgressUi();
  });

  api.addEventListener("status", (event) => {
    const remaining = event.detail?.exec_info?.queue_remaining;
    if (remaining === 0) {
      clearTimeout(queueSyncTimer);
      queueSyncTimer = setTimeout(() => syncQueueAfterEmptyStatus(), 400);
    }
  });
}

// ============================================================================
// Queue Prompt Hook (Per-item split queue + Single-list tracking)
// ============================================================================

function collectUpstreamNodeIds(graph, targetIds) {
  const visited = new Set();
  const stack = [...targetIds].map((id) => Number(id));
  while (stack.length) {
    const id = stack.pop();
    if (!Number.isFinite(id) || visited.has(id)) continue;
    visited.add(id);
    const node = graph?.getNodeById?.(id);
    for (const input of node?.inputs || []) {
      if (input.link == null) continue;
      const link = graph?.links?.[input.link];
      if (link && link.origin_id != null) stack.push(Number(link.origin_id));
    }
  }
  return visited;
}

function extractQueueNodeIds(optionsOrQueueNodeIds) {
  if (Array.isArray(optionsOrQueueNodeIds)) return optionsOrQueueNodeIds;
  if (Array.isArray(optionsOrQueueNodeIds?.queueNodeIds)) return optionsOrQueueNodeIds.queueNodeIds;
  return null;
}

function findActiveListNodes(optionsOrQueueNodeIds) {
  const graph = app.graph;
  const allNodes = graph?._nodes || [];
  let candidates = allNodes.filter(
    (node) => LIST_NODE_TYPES.includes(getNodeTypeName(node)) && (node.mode == null || node.mode === 0)
  );
  const partialIds = extractQueueNodeIds(optionsOrQueueNodeIds);
  if (partialIds && partialIds.length) {
    const reachable = collectUpstreamNodeIds(graph, partialIds);
    candidates = candidates.filter((node) => reachable.has(Number(node.id)));
  }
  const connected = candidates.filter((node) => (node.outputs || []).some((out) => (out.links || []).length > 0));
  return connected.length ? connected : candidates;
}

function findControlAfterGenerateWidget(node, targetWidgetName) {
  const widgets = node?.widgets || [];
  const idx = widgets.findIndex((widget) => widget.name === targetWidgetName);
  if (idx < 0) return null;
  const next = widgets[idx + 1];
  if (next && (next.name === "control_after_generate" || typeof next.afterQueued === "function")) {
    return next;
  }
  return null;
}

async function resolveNodeItemsForPerItem(node, controller) {
  const nodeType = getNodeTypeName(node);
  const state = controller.getState();

  if (nodeType === "OPTSequentialPromptListDynamicTail") {
    const runMode = findWidget(node, "run_mode")?.value || "scenario then dynamic";
    if (runMode === "scenario only") {
      return getEnabledRecords(state);
    }
    const payload = {
      records_json: JSON.stringify(state),
      dynamic_prompt_template: findWidget(node, "dynamic_prompt_template")?.value || "",
      dynamic_count: Number(findWidget(node, "dynamic_count")?.value ?? 0),
      dynamic_seed: Number(findWidget(node, "dynamic_seed")?.value ?? 0),
      seed_mode: findWidget(node, "seed_mode")?.value || "increment",
      avoid_duplicates: Boolean(findWidget(node, "avoid_duplicates")?.value ?? true),
      run_mode: runMode,
    };
    const result = await jsonRequest(`${API_ROOT}/expand-dynamic-tail`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    return Array.isArray(result?.items) ? result.items : [];
  }

  return getEnabledRecords(state);
}

function buildSingleItemRecordsJson(item) {
  return JSON.stringify({
    version: 1,
    records: [
      {
        id: item.id,
        enabled: true,
        title: item.title,
        prompt: item.prompt,
      },
    ],
  });
}

function installQueueHooks() {
  if (app.__kemmySplQueueHooked) return;
  app.__kemmySplQueueHooked = true;

  // Wrap api.queuePrompt to enforce payload overrides and capture returned prompt_id
  const origApiQueuePrompt = api.queuePrompt.bind(api);
  api.queuePrompt = async function (number, data, ...rest) {
    const ctx = activeDispatchContext;
    if (ctx?.override && data) {
      const promptMap = data.output || data.prompt;
      const nodeEntry = promptMap?.[String(ctx.override.nodeId)];
      if (nodeEntry?.inputs) {
        if (ctx.override.recordsJson != null) {
          nodeEntry.inputs.records_json = ctx.override.recordsJson;
        }
        if (ctx.override.runMode != null) {
          nodeEntry.inputs.run_mode = ctx.override.runMode;
        }
      }
    }
    const response = await origApiQueuePrompt(number, data, ...rest);
    if (ctx && response?.prompt_id) {
      ctx.capturedPromptIds.push(response.prompt_id);
    }
    return response;
  };

  // Wrap app.queuePrompt so standard Run button dispatches 1 item per queue
  const origAppQueuePrompt = app.queuePrompt.bind(app);
  app.queuePrompt = async function (number, batchCount = 1, optionsOrQueueNodeIds) {
    if (isDispatchingBatch) {
      return origAppQueuePrompt(number, batchCount, optionsOrQueueNodeIds);
    }

    const activeNodes = findActiveListNodes(optionsOrQueueNodeIds);
    const perItemNodes = activeNodes.filter((node) => node.__optController?.getQueueMode() === "per_item");

    // If multiple active nodes are in per-item mode, fall back safely to standard execution
    if (perItemNodes.length > 1) {
      for (const node of perItemNodes) {
        node.__optController?.setStatus("複数のリストノードが分割モードのため通常実行にフォールバックしました");
      }
      return origAppQueuePrompt(number, batchCount, optionsOrQueueNodeIds);
    }

    // Track single-list mode runs too when a single active list node is present
    if (perItemNodes.length === 0) {
      if (activeNodes.length === 1) {
        const node = activeNodes[0];
        const controller = node.__optController;
        const count = Math.max(1, Number(batchCount) || 1);
        const run = {
          id: uuid(),
          node,
          nodeId: node.id,
          nodeTitle: node.title || getNodeTypeName(node),
          mode: "single_list",
          floatingEnabled: controller?.isFloatingEnabled() ?? true,
          startedAt: Date.now(),
          finishedAt: null,
          dispatching: true,
          dispatchedCount: 0,
          cancelling: false,
          cancelRequested: false,
          items: Array.from({ length: count }, (_, idx) => ({
            index: idx,
            recordId: null,
            title: count > 1 ? `List Run ${idx + 1}/${count}` : "List Run",
            batchLabel: "",
            promptId: null,
            status: "pending",
            progress: 0,
            currentNodeId: null,
            currentNodeName: "",
            stepValue: 0,
            stepMax: 0,
            startedAt: null,
            finishedAt: null,
          })),
        };
        runByNode.set(node, run);
        activeFloatingRun = run;
        floatingDismissedRunId = null;
        activeDispatchContext = { override: null, capturedPromptIds: [] };
        refreshAllProgressUi();
        try {
          const ok = await origAppQueuePrompt(number, batchCount, optionsOrQueueNodeIds);
          const ids = activeDispatchContext.capturedPromptIds;
          ids.forEach((pid, idx) => {
            if (run.items[idx]) {
              run.items[idx].promptId = pid;
              runByPromptId.set(pid, { run, item: run.items[idx] });
            }
          });
          run.dispatchedCount = ids.length;
          if (ids.length < run.items.length) {
            run.items = run.items.slice(0, ids.length);
          }
          run.dispatching = false;
          if (!run.items.length) {
            runByNode.delete(node);
            if (activeFloatingRun?.id === run.id) activeFloatingRun = null;
          }
          refreshAllProgressUi();
          return ok;
        } finally {
          activeDispatchContext = null;
        }
      }
      return origAppQueuePrompt(number, batchCount, optionsOrQueueNodeIds);
    }

    // Per-item split queue mode for a single active list node
    const targetNode = perItemNodes[0];
    const controller = targetNode.__optController;
    const totalBatches = Math.max(1, Number(batchCount) || 1);
    const isDynamicTail = getNodeTypeName(targetNode) === "OPTSequentialPromptListDynamicTail";

    let expandedItems;
    try {
      expandedItems = await resolveNodeItemsForPerItem(targetNode, controller);
    } catch (error) {
      controller?.setStatus(`展開エラー: ${error.message}`);
      app.ui?.dialog?.show?.(`Sequential Prompt List: ${error.message}`);
      return false;
    }

    // If no enabled items remain, run once with fallback prompt (prefix + suffix)
    const logicalItems = expandedItems.length
      ? expandedItems
      : [{ id: "fallback-1", title: "Fallback (Prefix/Suffix)", prompt: "", source: "fallback" }];

    const runItems = [];
    for (let b = 0; b < totalBatches; b++) {
      logicalItems.forEach((item, idx) => {
        runItems.push({
          index: runItems.length,
          recordId: item.source === "scenario" ? item.id : null,
          title: item.title || `Item #${String(idx + 1).padStart(3, "0")}`,
          batchLabel: totalBatches > 1 ? `Batch ${b + 1}/${totalBatches}` : "",
          rawItem: item,
          promptId: null,
          status: "pending",
          progress: 0,
          currentNodeId: null,
          currentNodeName: "",
          stepValue: 0,
          stepMax: 0,
          startedAt: null,
          finishedAt: null,
        });
      });
    }

    const run = {
      id: uuid(),
      node: targetNode,
      nodeId: targetNode.id,
      nodeTitle: targetNode.title || getNodeTypeName(targetNode),
      mode: "per_item",
      floatingEnabled: controller?.isFloatingEnabled() ?? true,
      startedAt: Date.now(),
      finishedAt: null,
      dispatching: true,
      dispatchedCount: 0,
      cancelling: false,
      cancelRequested: false,
      items: runItems,
    };

    runByNode.set(targetNode, run);
    activeFloatingRun = run;
    floatingDismissedRunId = null;
    refreshAllProgressUi();

    // Queue Front (number === -1) prepends to queue, so dispatch in reverse to keep execution order
    const dispatchOrder = number === -1 ? [...runItems].reverse() : runItems;

    // Suppress dynamic_seed control_after_generate on intermediate dispatches so it only advances once per Run
    const seedControlWidget = isDynamicTail ? findControlAfterGenerateWidget(targetNode, "dynamic_seed") : null;
    const origSeedAfterQueued = seedControlWidget?.afterQueued;

    isDispatchingBatch = true;
    let allSucceeded = true;

    try {
      for (let step = 0; step < dispatchOrder.length; step++) {
        if (run.cancelRequested) {
          allSucceeded = false;
          for (let rem = step; rem < dispatchOrder.length; rem++) {
            if (dispatchOrder[rem].status === "pending") dispatchOrder[rem].status = "cancelled";
          }
          break;
        }
        const entry = dispatchOrder[step];
        const isLast = step === dispatchOrder.length - 1;

        const override = entry.rawItem.source === "fallback"
          ? {
              nodeId: targetNode.id,
              recordsJson: JSON.stringify({ version: 1, records: [] }),
              runMode: isDynamicTail ? "scenario only" : null,
            }
          : {
              nodeId: targetNode.id,
              recordsJson: buildSingleItemRecordsJson(entry.rawItem),
              runMode: isDynamicTail ? "scenario only" : null,
            };

        targetNode.__optQueueOverride = override;
        activeDispatchContext = { override, capturedPromptIds: [] };

        if (seedControlWidget && origSeedAfterQueued) {
          seedControlWidget.afterQueued = isLast ? origSeedAfterQueued : () => {};
        }

        const ok = await origAppQueuePrompt(number, 1, optionsOrQueueNodeIds);
        const promptId = activeDispatchContext.capturedPromptIds[0] || null;
        if (promptId) {
          entry.promptId = promptId;
          runByPromptId.set(promptId, { run, item: entry });
          run.dispatchedCount += 1;
          if (run.cancelRequested) {
            // Cancel was requested while this dispatch was in flight; remove it immediately
            api.fetchApi("/queue", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ delete: [promptId] }),
            }).catch(() => {});
            entry.status = "cancelled";
            entry.finishedAt = Date.now();
          }
        }
        refreshAllProgressUi();

        if (ok === false || run.cancelRequested) {
          allSucceeded = false;
          for (let rem = step + 1; rem < dispatchOrder.length; rem++) {
            if (dispatchOrder[rem].status === "pending") dispatchOrder[rem].status = "cancelled";
          }
          break;
        }
      }
    } finally {
      targetNode.__optQueueOverride = null;
      activeDispatchContext = null;
      isDispatchingBatch = false;
      if (seedControlWidget && origSeedAfterQueued) {
        seedControlWidget.afterQueued = origSeedAfterQueued;
      }
      run.dispatching = false;
      if (run.dispatchedCount === 0) {
        runByNode.delete(targetNode);
        if (activeFloatingRun?.id === run.id) activeFloatingRun = null;
      }
      refreshAllProgressUi();
    }

    return allSucceeded;
  };
}

// ============================================================================
// Node Editor UI
// ============================================================================

function setupListNode(node) {
  ensureStyles();
  registerProgressListeners();
  installQueueHooks();

  const stateWidget = findWidget(node, "records_json");
  hideWidget(stateWidget);
  if (stateWidget) {
    stateWidget.serializeValue = async () => {
      if (node.__optQueueOverride?.recordsJson != null) {
        return node.__optQueueOverride.recordsJson;
      }
      return stateWidget.value;
    };
  }

  const runModeWidget = findWidget(node, "run_mode");
  if (runModeWidget) {
    const origRunModeSerialize = runModeWidget.serializeValue;
    runModeWidget.serializeValue = async (...args) => {
      if (node.__optQueueOverride?.runMode != null) {
        return node.__optQueueOverride.runMode;
      }
      return origRunModeSerialize ? origRunModeSerialize.apply(runModeWidget, args) : runModeWidget.value;
    };
  }

  let state = normalizeState(stateWidget?.value);
  const cardRefs = new Map(); // record.id -> { card, badge }

  const container = element("div", { className: "opt-panel" });
  isolateDomWidgetWheel(container);
  const topSpacer = element("div", { className: "opt-top-spacer" });
  const status = element("div", { className: "opt-status" });
  const listArea = element("div");
  const fileName = element("input", { type: "text", value: state.file_name || "", placeholder: "New filename.json", style: "flex:1" });
  const fileSelect = element("select", { title: "Saved prompt-list JSON files" });

  // Run mode & Floating bar controls
  const queueModeSelect = element("select", {
    title: "Run時のキュー投入方式",
  }, [
    element("option", { value: "per_item", textContent: "1件ずつ分割キュー (Per-item)" }),
    element("option", { value: "single_list", textContent: "リスト一括 (Single queue)" }),
  ]);
  queueModeSelect.value = state.queue_mode;
  queueModeSelect.onchange = () => {
    state.queue_mode = normalizeQueueMode(queueModeSelect.value);
    sync();
    updateProgressUi(runByNode.get(node) || null);
  };

  const floatingCheckbox = element("input", {
    type: "checkbox",
    checked: state.floating_progress !== false,
    onchange: () => {
      state.floating_progress = floatingCheckbox.checked;
      sync();
      if (state.floating_progress && runByNode.has(node)) {
        activeFloatingRun = runByNode.get(node);
        floatingDismissedRunId = null;
      }
      updateFloatingBar();
    },
  });
  const floatingLabel = element("label", { className: "opt-check-label", title: "画面上にフローティング進捗バーを表示" }, [
    floatingCheckbox,
    document.createTextNode("Floating bar"),
  ]);
  const runControlsBar = element("div", { className: "opt-run-controls" }, [queueModeSelect, floatingLabel]);

  // Inline progress box
  const progressStateEl = element("span", { className: "opt-progress-state", textContent: STATE_LABELS.idle });
  const progressCountsEl = element("span", { className: "opt-progress-counts" });
  const progressCancelBtn = element("button", {
    className: "opt-cancel-btn opt-hidden",
    textContent: "残りをキャンセル",
    onclick: () => {
      const currentRun = runByNode.get(node);
      if (currentRun) cancelRun(currentRun);
    },
  });
  const progressHead = element("div", { className: "opt-progress-head" }, [progressStateEl, progressCountsEl, progressCancelBtn]);
  const progressFillEl = element("div", { className: "opt-progress-fill" });
  const progressTrack = element("div", { className: "opt-progress-track" }, [progressFillEl]);
  const progressDetailEl = element("span");
  const progressTimeEl = element("span");
  const progressMeta = element("div", { className: "opt-progress-meta" }, [progressDetailEl, progressTimeEl]);
  const progressBox = element("div", { className: "opt-progress-box" }, [progressHead, progressTrack, progressMeta]);

  function getIdleSummaryText() {
    const enabledCount = getEnabledRecords(state).length;
    const modeLabel = state.queue_mode === "single_list" ? "リスト一括" : "1件ずつ分割キュー";
    if (getNodeTypeName(node) === "OPTSequentialPromptListDynamicTail") {
      const rm = findWidget(node, "run_mode")?.value || "scenario then dynamic";
      const dynCount = Math.max(0, Number(findWidget(node, "dynamic_count")?.value ?? 0));
      if (rm === "dynamic only") return `Dynamic ${dynCount} 件 (${modeLabel})`;
      if (rm === "scenario only") return `シナリオ ${enabledCount} 件 (${modeLabel})`;
      return `シナリオ ${enabledCount} + Dynamic ${dynCount} 件 (${modeLabel})`;
    }
    return `有効 ${enabledCount} 件 (${modeLabel})`;
  }

  function applyCardStatuses(run) {
    const statusByRecordId = new Map();
    if (run) {
      for (const item of run.items) {
        if (!item.recordId) continue;
        // Prefer active/running status if same record runs across multiple batches
        const prev = statusByRecordId.get(item.recordId);
        if (!prev || item.status === "running" || prev === "pending") {
          statusByRecordId.set(item.recordId, item.status);
        }
      }
    }
    for (const [recordId, ref] of cardRefs.entries()) {
      const st = statusByRecordId.get(recordId) || null;
      ref.card.classList.remove("opt-card-running", "opt-card-done", "opt-card-error", "opt-card-cancelled");
      if (st && st !== "pending") {
        ref.card.classList.add(`opt-card-${st}`);
      }
      if (st) {
        ref.badge.textContent = CARD_BADGE_LABELS[st] || st;
        ref.badge.className = `opt-card-badge opt-card-badge-${st}`;
      } else {
        ref.badge.textContent = "";
        ref.badge.className = "opt-card-badge opt-hidden";
      }
    }
  }

  function updateProgressUi(run) {
    applyCardStatuses(run);
    if (!run) {
      progressStateEl.textContent = STATE_LABELS.idle;
      progressStateEl.className = "opt-progress-state";
      progressCountsEl.textContent = getIdleSummaryText();
      progressFillEl.style.width = "0%";
      progressFillEl.className = "opt-progress-fill";
      progressDetailEl.textContent = "Run でキュー投入を開始します";
      progressTimeEl.textContent = "";
      progressCancelBtn.classList.add("opt-hidden");
      return;
    }

    const summary = computeRunSummary(run);
    progressStateEl.textContent = STATE_LABELS[summary.phase] || summary.phase;
    progressStateEl.className = `opt-progress-state opt-progress-state-${summary.phase}`;

    const currentIdx = summary.runningItem
      ? summary.runningItem.index + 1
      : Math.min(summary.total, summary.finishedCount);
    progressCountsEl.textContent = `${currentIdx} / ${summary.total} 件 (${summary.percent}%)`;

    progressFillEl.style.width = `${summary.percent}%`;
    progressFillEl.className = `opt-progress-fill${summary.phase === "done" || summary.phase === "error" || summary.phase === "cancelled" ? ` opt-progress-fill-${summary.phase}` : ""}`;
    progressDetailEl.textContent = buildDetailLine(run, summary);
    progressTimeEl.textContent = buildTimeLine(summary);

    progressCancelBtn.classList.toggle("opt-hidden", !summary.canCancel);
    progressCancelBtn.disabled = Boolean(run.cancelling);
    progressCancelBtn.textContent = run.cancelling ? "キャンセル中..." : "残りをキャンセル";
  }

  function setFileName(value) {
    fileName.value = value || "";
    state.file_name = fileName.value;
    sync();
  }

  async function refreshFiles(preferred = fileName.value) {
    const result = await jsonRequest(`${API_ROOT}/lists`);
    fileSelect.replaceChildren(element("option", { value: "", textContent: "Choose saved JSON..." }));
    for (const name of result.files || []) {
      fileSelect.append(element("option", { value: name, textContent: name }));
    }
    fileSelect.value = (result.files || []).includes(preferred) ? preferred : "";
    fileSelect.title = result.directory ? `Saved in: ${result.directory}` : "Saved prompt-list JSON files";
  }

  async function loadCurrentFile() {
    const requested = fileName.value.trim();
    if (!requested) throw new Error("Select a saved JSON file first.");
    const loaded = await jsonRequest(`${API_ROOT}/lists/${encodeURIComponent(requested)}`);
    state = normalizeState({
      ...loaded,
      queue_mode: state.queue_mode,
      floating_progress: state.floating_progress,
    });
    fileName.value = state.file_name || requested;
    sync();
    render();
    await refreshFiles(fileName.value);
    status.textContent = `Loaded ${fileName.value}`;
  }

  async function saveCurrentFile() {
    const requested = fileName.value.trim();
    if (!requested) throw new Error("Enter a filename before saving.");
    state.file_name = requested;
    const saved = await jsonRequest(`${API_ROOT}/lists/${encodeURIComponent(requested)}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(state),
    });
    state = normalizeState({ ...state, ...saved, records: saved.records || [] });
    fileName.value = saved.file_name || requested;
    sync();
    render();
    await refreshFiles(fileName.value);
    status.textContent = `Saved ${fileName.value}`;
  }

  function sync() {
    if (stateWidget) {
      stateWidget.value = JSON.stringify(state);
      stateWidget.callback?.(stateWidget.value);
    }
    node.graph?.setDirtyCanvas(true, true);
  }

  function move(index, delta) {
    const next = index + delta;
    if (next < 0 || next >= state.records.length) return;
    [state.records[index], state.records[next]] = [state.records[next], state.records[index]];
    sync();
    render();
  }

  function addRecord(record = {}) {
    state.records.push({
      id: uuid(),
      enabled: true,
      title: `List Item ${String(state.records.length + 1).padStart(3, "0")}`,
      prompt: "",
      ...record,
    });
    sync();
    render();
  }

  function render() {
    listArea.replaceChildren();
    cardRefs.clear();
    state.records.forEach((record, index) => {
      if (!record.id) record.id = uuid();
      const card = element("div", { className: "opt-card" });
      const badge = element("span", { className: "opt-card-badge opt-hidden" });
      const enabled = element("input", {
        type: "checkbox",
        checked: record.enabled !== false,
        onchange: () => {
          record.enabled = enabled.checked;
          sync();
          updateProgressUi(runByNode.get(node) || null);
        },
      });
      const title = element("input", {
        type: "text",
        value: record.title || `List Item ${String(index + 1).padStart(3, "0")}`,
        style: "flex:1",
        oninput: () => {
          record.title = title.value;
          sync();
        },
      });
      const head = element("div", { className: "opt-card-head" }, [
        enabled,
        element("span", { textContent: `#${String(index + 1).padStart(3, "0")}` }),
        title,
        badge,
      ]);
      const prompt = element("textarea", {
        value: record.prompt || "",
        placeholder: "One list item's prompt. Line breaks remain inside this item.",
        oninput: () => {
          record.prompt = prompt.value;
          sync();
          updateProgressUi(runByNode.get(node) || null);
        },
      });
      const actions = element("div", { className: "opt-row-actions" }, [
        element("button", { textContent: "↑", onclick: () => move(index, -1) }),
        element("button", { textContent: "↓", onclick: () => move(index, 1) }),
        element("button", {
          textContent: "Duplicate",
          onclick: () => addRecord({ ...record, id: uuid(), title: `${record.title || "List Item"} copy` }),
        }),
        element("button", {
          textContent: "Delete",
          onclick: () => {
            state.records.splice(index, 1);
            sync();
            render();
          },
        }),
      ]);
      card.append(head, prompt, actions);
      listArea.append(card);
      cardRefs.set(String(record.id), { card, badge });
    });
    if (!state.records.length) {
      listArea.append(element("div", { className: "opt-muted", textContent: "No list items. Add one below." }));
    }
    updateProgressUi(runByNode.get(node) || null);
  }

  function reloadFromWidget() {
    state = normalizeState(stateWidget?.value);
    fileName.value = state.file_name || "";
    queueModeSelect.value = state.queue_mode;
    floatingCheckbox.checked = state.floating_progress !== false;
    render();
  }

  fileSelect.onchange = () => {
    if (fileSelect.value) setFileName(fileSelect.value);
  };
  fileName.oninput = () => {
    state.file_name = fileName.value;
    sync();
    fileSelect.value = "";
  };
  const filePicker = element("div", { className: "opt-file-grid" }, [
    fileSelect,
    element("button", {
      textContent: "Refresh",
      title: "Refresh saved JSON list",
      onclick: async () => {
        try {
          await refreshFiles();
          status.textContent = "File list refreshed.";
        } catch (error) {
          status.textContent = error.message;
        }
      },
    }),
  ]);
  const fileBar = element("div", { className: "opt-toolbar" }, [
    fileName,
    element("button", {
      textContent: "Load",
      onclick: async () => {
        try {
          await loadCurrentFile();
        } catch (error) {
          status.textContent = error.message;
        }
      },
    }),
    element("button", {
      textContent: "Save",
      onclick: async () => {
        try {
          await saveCurrentFile();
        } catch (error) {
          status.textContent = error.message;
        }
      },
    }),
  ]);
  const enableBar = element("div", { className: "opt-toolbar" }, [
    element("button", {
      textContent: "Enable all",
      onclick: () => {
        state.records.forEach((record) => {
          record.enabled = true;
        });
        sync();
        render();
      },
    }),
    element("button", {
      textContent: "Disable all",
      onclick: () => {
        state.records.forEach((record) => {
          record.enabled = false;
        });
        sync();
        render();
      },
    }),
  ]);
  const addButton = element("button", { textContent: "+ Add List Item", onclick: () => addRecord() });
  container.append(topSpacer, runControlsBar, progressBox, filePicker, fileBar, enableBar, status, listArea, addButton);
  addDomEditor(node, "sequential_prompt_list_editor", container, 600);

  const controller = {
    node,
    getState: () => state,
    getQueueMode: () => state.queue_mode,
    isFloatingEnabled: () => state.floating_progress !== false,
    setStatus: (message) => {
      status.textContent = message;
    },
    updateProgressUi,
  };
  node.__optController = controller;
  nodeControllers.add(controller);

  const origOnConfigure = node.onConfigure;
  node.onConfigure = function () {
    origOnConfigure?.apply(this, arguments);
    reloadFromWidget();
  };

  const origOnRemoved = node.onRemoved;
  node.onRemoved = function () {
    nodeControllers.delete(controller);
    if (activeFloatingRun?.node === this) {
      activeFloatingRun = null;
      updateFloatingBar();
    }
    origOnRemoved?.apply(this, arguments);
  };

  // Refresh idle summary when Dynamic Tail widgets change
  for (const name of ["dynamic_count", "run_mode"]) {
    const w = findWidget(node, name);
    if (w) {
      const origCb = w.callback;
      w.callback = function () {
        const res = origCb?.apply(this, arguments);
        updateProgressUi(runByNode.get(node) || null);
        return res;
      };
    }
  }

  render();
  setTimeout(() => {
    reloadFromWidget();
    refreshFiles(fileName.value).catch((error) => {
      status.textContent = error.message;
    });
  }, 0);
}

app.registerExtension({
  name: "KemmySequentialPromptList.Editor",
  async beforeRegisterNodeDef(nodeType, nodeData) {
    if (LIST_NODE_TYPES.includes(nodeData.name)) {
      const original = nodeType.prototype.onNodeCreated;
      nodeType.prototype.onNodeCreated = function () {
        original?.apply(this, arguments);
        setupListNode(this);
      };
    }
  },
});
