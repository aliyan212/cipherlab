/**
 * ============================================================================
 * CipherLab: Interactive Multi-Cipher Workbench
 * Main UI Controller (Member 3) & Viva Inspector Renderer (Member 4)
 * ============================================================================
 */

import { nihilistTranspositionCipher } from "./ciphers/nihilist-transposition.js";
import { bookCipher } from "./ciphers/book.js";
import { trithemiusCipher } from "./ciphers/trithemius.js";
import { chaocipherCipher } from "./ciphers/chaocipher.js";
import { straddlingCheckerboardCipher } from "./ciphers/straddling-checkerboard.js";

// Registry of all 5 standardized historical cipher modules
const CIPHERS = [
  nihilistTranspositionCipher,
  bookCipher,
  trithemiusCipher,
  chaocipherCipher,
  straddlingCheckerboardCipher
];

const CIPHER_MAP = new Map(CIPHERS.map((cipher) => [cipher.id, cipher]));

// ============================================================================
// DOM References (Member 3 — Core Controller)
// ============================================================================
const form = document.getElementById("cipherForm");
const modeRadios = Array.from(document.querySelectorAll('input[name="mode"]'));
const algorithmSelect = document.getElementById("algorithmSelect");
const keyInput = document.getElementById("keyInput");
const keyHint = document.getElementById("keyHint");
const keyError = document.getElementById("keyError");
const keyErrorText = document.getElementById("keyErrorText");
const ownerBadge = document.getElementById("ownerBadge");
const formulaBadge = document.getElementById("formulaBadge");
const directionPill = document.getElementById("directionPill");

const inputLabel = document.getElementById("inputLabel");
const outputLabel = document.getElementById("outputLabel");
const inputText = document.getElementById("inputText");
const outputText = document.getElementById("outputText");
const inputCount = document.getElementById("inputCount");
const outputCount = document.getElementById("outputCount");
const inputError = document.getElementById("inputError");
const inputErrorText = document.getElementById("inputErrorText");

const runBtn = document.getElementById("runBtn");
const swapBtn = document.getElementById("swapBtn");
const copyBtn = document.getElementById("copyBtn");
const copyBtnLabel = document.getElementById("copyBtnLabel");
const clearInputBtn = document.getElementById("clearInputBtn");
const loadSampleBtn = document.getElementById("loadSampleBtn");
const emptyDemoBtn = document.getElementById("emptyDemoBtn");
const themeToggleBtn = document.getElementById("themeToggleBtn");
const srAnnouncer = document.getElementById("srAnnouncer");

// Viva Inspector DOM References (Member 4)
const vivaEmptyState = document.getElementById("vivaEmptyState");
const vivaContent = document.getElementById("vivaContent");
const vivaVisualHost = document.getElementById("vivaVisualHost");
const vivaTracePre = document.getElementById("vivaTracePre");
const inspectorModeBadge = document.getElementById("inspectorModeBadge");
const traceModuleTag = document.getElementById("traceModuleTag");
const copyTraceBtn = document.getElementById("copyTraceBtn");

let keyTouched = false;
let lastTraceText = "";
let copyResetTimer = null;

// ============================================================================
// Accessible Announcements & Validation Helpers (Member 3)
// ============================================================================
function announce(message) {
  srAnnouncer.textContent = "";
  window.setTimeout(() => {
    srAnnouncer.textContent = message;
  }, 60);
}

function setFieldError(inputEl, alertBox, alertTextEl, message) {
  const errorId = inputEl.dataset.error;
  const existingIds = (inputEl.getAttribute("aria-describedby") || "")
    .split(/\s+/)
    .filter((id) => id && id !== errorId);

  if (message) {
    alertTextEl.textContent = message;
    alertBox.hidden = false;
    inputEl.setAttribute("aria-invalid", "true");
    if (errorId) existingIds.push(errorId);
  } else {
    alertTextEl.textContent = "";
    alertBox.hidden = true;
    inputEl.setAttribute("aria-invalid", "false");
  }

  if (existingIds.length > 0) {
    inputEl.setAttribute("aria-describedby", existingIds.join(" "));
  } else {
    inputEl.removeAttribute("aria-describedby");
  }
}

function getActiveMode() {
  const checked = modeRadios.find((radio) => radio.checked);
  return checked ? checked.value : "encrypt";
}

function setActiveMode(mode) {
  for (const radio of modeRadios) {
    radio.checked = radio.value === mode;
  }
  updateModeUI();
}

function getActiveCipher() {
  return CIPHER_MAP.get(algorithmSelect.value) || CIPHERS[0];
}

function updateCharCounts() {
  const inLen = inputText.value.length;
  const outLen = outputText.value.length;
  inputCount.textContent = `${inLen} ${inLen === 1 ? "char" : "chars"}`;
  outputCount.textContent = `${outLen} ${outLen === 1 ? "char" : "chars"}`;
  const hasOutput = outLen > 0;
  swapBtn.disabled = !hasOutput;
  copyBtn.disabled = !hasOutput;
  outputText.classList.toggle("has-result", hasOutput);
}

function updateModeUI() {
  const mode = getActiveMode();
  const cipher = getActiveCipher();
  const isEncrypt = mode === "encrypt";

  inputLabel.textContent = isEncrypt ? "Plaintext Input" : "Ciphertext Input";
  outputLabel.textContent = isEncrypt ? "Ciphertext Output" : "Recovered Plaintext Output";
  runBtn.textContent = isEncrypt ? "Run Encryption" : "Run Decryption";
  directionPill.textContent = isEncrypt ? "Plaintext → Ciphertext" : "Ciphertext → Plaintext";

  if (!isEncrypt && cipher.id === "book") {
    inputText.placeholder = "Enter comma-separated passage indices (e.g., 14, 3, 27)...";
  } else if (!isEncrypt && cipher.id === "straddling-checkerboard") {
    inputText.placeholder = "Enter encoded digits (e.g., 08475 21903)...";
  } else {
    inputText.placeholder = isEncrypt
      ? "Enter plaintext message to encrypt..."
      : "Enter ciphertext message to decrypt...";
  }

  outputText.placeholder = isEncrypt
    ? "Encrypted result will appear here..."
    : "Recovered plaintext will appear here...";
}

function updateCipherUI() {
  const cipher = getActiveCipher();
  keyInput.placeholder = cipher.keyPlaceholder;
  keyHint.textContent = cipher.keyHint;
  ownerBadge.textContent = cipher.owner || cipher.name;
  formulaBadge.textContent = cipher.formula || "";
  formulaBadge.hidden = !cipher.formula;

  updateModeUI();

  // Reset key validation state when switching algorithms
  keyTouched = false;
  setFieldError(keyInput, keyError, keyErrorText, null);
  setFieldError(inputText, inputError, inputErrorText, null);
}

function validateInputs(showErrors = true) {
  const cipher = getActiveCipher();
  const text = inputText.value;
  const key = keyInput.value;

  let firstInvalid = null;

  const keyMsg = cipher.validateKey(key, text);
  if (showErrors) {
    setFieldError(keyInput, keyError, keyErrorText, keyMsg);
  }
  if (keyMsg && !firstInvalid) {
    firstInvalid = keyInput;
  }

  let inputMsg = null;
  if (text.length === 0) {
    inputMsg = `Please enter ${getActiveMode() === "encrypt" ? "plaintext" : "ciphertext"} before running.`;
  }
  if (showErrors) {
    setFieldError(inputText, inputError, inputErrorText, inputMsg);
  }
  if (inputMsg && !firstInvalid) {
    firstInvalid = inputText;
  }

  return { isValid: !keyMsg && !inputMsg, firstInvalid, keyMsg, inputMsg };
}

// ============================================================================
// Core Execution, Swap, Copy & Theme Actions (Member 3)
// ============================================================================
function runActiveCipher() {
  keyTouched = true;
  const { isValid, firstInvalid, keyMsg, inputMsg } = validateInputs(true);
  if (!isValid) {
    firstInvalid?.focus();
    announce(keyMsg || inputMsg || "Please fix the highlighted input error.");
    return;
  }

  const cipher = getActiveCipher();
  const mode = getActiveMode();
  const text = inputText.value;
  const key = keyInput.value;

  try {
    const output = mode === "encrypt" ? cipher.encrypt(text, key) : cipher.decrypt(text, key);
    outputText.value = output.result;
    updateCharCounts();
    outputText.classList.remove("just-updated");
    void outputText.offsetWidth;
    outputText.classList.add("just-updated");
    renderVivaInspector({
      cipher,
      mode,
      trace: output.trace,
      visual: output.visual
    });
    announce(`${cipher.name} ${mode}ion complete. Output has ${output.result.length} characters.`);
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    setFieldError(inputText, inputError, inputErrorText, message);
    inputText.focus();
    announce(message);
  }
}

function handleSwapOutputToInput() {
  if (!outputText.value) return;
  const nextMode = getActiveMode() === "encrypt" ? "decrypt" : "encrypt";
  inputText.value = outputText.value;
  outputText.value = "";
  setActiveMode(nextMode);
  setFieldError(inputText, inputError, inputErrorText, null);
  updateCharCounts();
  inputText.focus();
  announce(`Swapped output into input and switched to ${nextMode} mode.`);
}

async function copyTextToClipboard(text, buttonLabelEl, defaultLabel) {
  if (!text) return;
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
    } else {
      const temp = document.createElement("textarea");
      temp.value = text;
      temp.setAttribute("readonly", "");
      temp.style.position = "fixed";
      temp.style.opacity = "0";
      document.body.appendChild(temp);
      temp.select();
      document.execCommand("copy");
      temp.remove();
    }

    buttonLabelEl.textContent = "Copied!";
    announce("Copied to clipboard.");
    window.clearTimeout(copyResetTimer);
    copyResetTimer = window.setTimeout(() => {
      buttonLabelEl.textContent = defaultLabel;
    }, 1800);
  } catch (_) {
    announce("Unable to copy automatically. Select the text and copy manually.");
  }
}

function handleLoadDemo() {
  const cipher = getActiveCipher();
  setActiveMode("encrypt");
  inputText.value = cipher.sampleInput || "";
  keyInput.value = cipher.sampleKey ?? "";
  setFieldError(keyInput, keyError, keyErrorText, null);
  setFieldError(inputText, inputError, inputErrorText, null);
  updateCharCounts();
  runActiveCipher();
}

// Theme toggle following Modern Web Guidance (System default + explicit override)
function setupThemeToggle() {
  const metaColorScheme = document.querySelector('meta[name="color-scheme"]');
  const systemDarkQuery = window.matchMedia("(prefers-color-scheme: dark)");

  function getStoredScheme() {
    try {
      const stored = localStorage.getItem("color-scheme");
      return stored === "light" || stored === "dark" ? stored : null;
    } catch (_) {
      return null;
    }
  }

  function applyMeta(scheme) {
    if (metaColorScheme) {
      metaColorScheme.content = scheme || "light dark";
    }
  }

  themeToggleBtn.addEventListener("click", () => {
    const stored = getStoredScheme();
    const systemScheme = systemDarkQuery.matches ? "dark" : "light";
    const currentRendered = stored || systemScheme;
    const targetScheme = currentRendered === "dark" ? "light" : "dark";

    let nextStored = targetScheme;
    if (targetScheme === systemScheme) {
      nextStored = null;
    }

    try {
      if (nextStored) {
        localStorage.setItem("color-scheme", nextStored);
      } else {
        localStorage.removeItem("color-scheme");
      }
    } catch (_) {
      applyMeta(targetScheme);
      return;
    }

    applyMeta(nextStored);
    announce(`Switched to ${targetScheme} theme.`);
  });

  window.addEventListener("storage", (event) => {
    if (event.key === "color-scheme") {
      applyMeta(getStoredScheme());
    }
  });
}

// ============================================================================
// Viva Inspector Renderer (Member 4)
// Safely builds visual math diagrams for all 5 historical ciphers via DOM APIs.
// ============================================================================
function createEl(tag, className, textContent) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (textContent !== undefined) el.textContent = textContent;
  return el;
}

function buildVisualCard(title, subtitle, showScrollCue = false) {
  const card = createEl("div", "visual-card");
  const header = createEl("div", "visual-card-header");
  header.appendChild(createEl("h3", "subsection-title", title));
  if (showScrollCue) {
    header.appendChild(createEl("span", "scroll-cue", "Scroll ↔"));
  }
  if (subtitle) {
    header.appendChild(createEl("p", "visual-subtitle", subtitle));
  }
  card.appendChild(header);
  return card;
}

// 1. Nihilist Transposition: 3-Stage N×N Grid Permutation Visualizer
function renderNihilistGridsVisual(visual) {
  const card = buildVisualCard(visual.title, visual.subtitle, true);

  for (const block of visual.blocks) {
    if (visual.blocks.length > 1) {
      card.appendChild(createEl("p", "block-divider-label", `Block ${block.blockIndex}`));
    }

    const stagesRow = createEl("div", "nihilist-stages");

    for (let s = 0; s < block.stages.length; s++) {
      const stage = block.stages[s];
      const stageCard = createEl("div", "matrix-stage-card");
      stageCard.appendChild(createEl("div", "matrix-stage-title", stage.label));

      const scroller = createEl("div", "matrix-scroller");
      scroller.setAttribute("tabindex", "0");
      scroller.setAttribute("role", "region");
      scroller.setAttribute("aria-label", stage.label);

      const table = createEl("table", "nihilist-table");
      const thead = document.createElement("thead");
      const headTr = document.createElement("tr");
      headTr.appendChild(createEl("th", "matrix-corner", "R\\C"));
      for (const colNum of stage.colHeaders) {
        const th = createEl("th", "matrix-axis-header", String(colNum));
        th.scope = "col";
        headTr.appendChild(th);
      }
      thead.appendChild(headTr);
      table.appendChild(thead);

      const tbody = document.createElement("tbody");
      for (let r = 0; r < stage.grid.length; r++) {
        const tr = document.createElement("tr");
        const rowTh = createEl("th", "matrix-axis-header", String(stage.rowHeaders[r]));
        rowTh.scope = "row";
        tr.appendChild(rowTh);

        for (let c = 0; c < stage.grid[r].length; c++) {
          const rawChar = stage.grid[r][c];
          const display = rawChar === " " ? "␣" : rawChar === "\n" ? "↵" : rawChar;
          const cellClass = s === 2 ? "matrix-cell matrix-cell-final" : "matrix-cell";
          tr.appendChild(createEl("td", cellClass, display));
        }
        tbody.appendChild(tr);
      }
      table.appendChild(tbody);
      scroller.appendChild(table);
      stageCard.appendChild(scroller);
      stagesRow.appendChild(stageCard);
    }

    card.appendChild(stagesRow);
  }

  return card;
}

// 2. Book / Ottendorf Cipher: Highlighted Shared Passage + Index Lookup Table
function renderBookPassageVisual(visual) {
  const card = buildVisualCard(visual.title, visual.subtitle);

  // Highlighted passage container
  const passageBox = createEl("div", "passage-viewer");
  passageBox.setAttribute("role", "region");
  passageBox.setAttribute("aria-label", "Shared literary key passage with highlighted indices");

  const highlightSet = new Set(visual.highlightedIndices || []);
  const passage = visual.passage || "";
  const fragment = document.createDocumentFragment();
  let plainRun = "";

  for (let i = 0; i < passage.length; i++) {
    if (highlightSet.has(i)) {
      if (plainRun) {
        fragment.appendChild(document.createTextNode(plainRun));
        plainRun = "";
      }
      const mark = createEl("mark", "passage-hit", passage[i] === " " ? "␣" : passage[i]);
      mark.title = `Index ${i}`;
      const idxSup = createEl("sup", "passage-idx", String(i));
      mark.appendChild(idxSup);
      fragment.appendChild(mark);
    } else {
      plainRun += passage[i];
    }
  }
  if (plainRun) {
    fragment.appendChild(document.createTextNode(plainRun));
  }
  passageBox.appendChild(fragment);
  card.appendChild(passageBox);

  // Compact responsive lookup table
  const captionId = "book-table-caption";
  const wrapper = createEl("div", "table-wrapper");
  wrapper.setAttribute("tabindex", "0");
  wrapper.setAttribute("role", "region");
  wrapper.setAttribute("aria-labelledby", captionId);

  const table = createEl("table", "data-table");
  const caption = createEl("caption", null, `Mapped ${visual.rows.length} character position(s) in passage`);
  caption.id = captionId;
  table.appendChild(caption);

  const thead = document.createElement("thead");
  const headRow = document.createElement("tr");
  const headers = ["Step", "Character", "Passage Index", "Selection", "Passage Context"];
  for (const label of headers) {
    const th = createEl("th", null, label);
    th.scope = "col";
    headRow.appendChild(th);
  }
  thead.appendChild(headRow);
  table.appendChild(thead);

  const tbody = document.createElement("tbody");
  for (const row of visual.rows) {
    const tr = document.createElement("tr");
    const stepTh = createEl("th", null, `[${row.step}]`);
    stepTh.scope = "row";
    tr.appendChild(stepTh);

    const tdChar = createEl("td", "cell-accent", row.charDisplay);
    tdChar.dataset.label = headers[1];
    tr.appendChild(tdChar);

    const tdIdx = createEl("td", "cell-accent", String(row.index));
    tdIdx.dataset.label = headers[2];
    tr.appendChild(tdIdx);

    const tdOcc = createEl("td", null, row.occurrenceLabel);
    tdOcc.dataset.label = headers[3];
    tr.appendChild(tdOcc);

    const tdCtx = createEl("td", null, `"${row.snippet}"`);
    tdCtx.dataset.label = headers[4];
    tr.appendChild(tdCtx);

    tbody.appendChild(tr);
  }

  table.appendChild(tbody);
  wrapper.appendChild(table);
  card.appendChild(wrapper);
  return card;
}

// 3. Trithemius Cipher: Progressive Shift Staircase Table
function renderTrithemiusTableVisual(visual) {
  const card = buildVisualCard(visual.title, visual.subtitle);
  const captionId = "trithemius-table-caption";

  const wrapper = createEl("div", "table-wrapper");
  wrapper.setAttribute("tabindex", "0");
  wrapper.setAttribute("role", "region");
  wrapper.setAttribute("aria-labelledby", captionId);

  const table = createEl("table", "data-table");
  const caption = createEl("caption", null, `Progressive shift trace across ${visual.rows.length} character(s)`);
  caption.id = captionId;
  table.appendChild(caption);

  const thead = document.createElement("thead");
  const headRow = document.createElement("tr");
  const headers = ["Step i", visual.inputHeader, "Shift (kᵢ)", "Modulo Formula", visual.outputHeader];
  for (const label of headers) {
    const th = createEl("th", null, label);
    th.scope = "col";
    headRow.appendChild(th);
  }
  thead.appendChild(headRow);
  table.appendChild(thead);

  const tbody = document.createElement("tbody");
  for (const row of visual.rows) {
    const tr = createEl("tr", row.isLetter ? "" : "row-passthrough");

    const stepTh = createEl("th", null, row.isLetter ? `i = ${row.letterStep}` : "—");
    stepTh.scope = "row";
    tr.appendChild(stepTh);

    const tdIn = createEl(
      "td",
      null,
      row.isLetter ? `${row.inputChar} (${row.inputIndex})` : row.inputChar
    );
    tdIn.dataset.label = visual.inputHeader;
    tr.appendChild(tdIn);

    const tdShift = createEl("td", null);
    tdShift.dataset.label = "Shift (kᵢ)";
    if (row.isLetter) {
      const wrap = createEl("div", "shift-bar-cell");
      const sign = visual.mode === "encrypt" ? "+" : "−";
      wrap.appendChild(createEl("span", "shift-num", `${sign}${row.shift}`));
      const track = createEl("span", "shift-track");
      track.setAttribute("aria-hidden", "true");
      const fill = createEl("span", "shift-fill");
      fill.style.width = `${Math.max(4, Math.round((row.shift / 25) * 100))}%`;
      track.appendChild(fill);
      wrap.appendChild(track);
      tdShift.appendChild(wrap);
    } else {
      tdShift.textContent = "—";
    }
    tr.appendChild(tdShift);

    const tdMath = createEl("td", null, row.mathExpr);
    tdMath.dataset.label = "Modulo Formula";
    tr.appendChild(tdMath);

    const tdOut = createEl(
      "td",
      row.isLetter ? "cell-accent" : "",
      row.isLetter ? `${row.outputChar} (${row.outputIndex})` : row.outputChar
    );
    tdOut.dataset.label = visual.outputHeader;
    tr.appendChild(tdOut);

    tbody.appendChild(tr);
  }

  table.appendChild(tbody);
  wrapper.appendChild(table);
  card.appendChild(wrapper);
  return card;
}

// Helper to render a 26-letter Chaocipher wheel string with Zenith [0] & Nadir [13] highlighted
function buildWheelSpan(alphabet26) {
  const wrap = createEl("span", "wheel-string");
  wrap.appendChild(createEl("span", "wheel-zenith", alphabet26[0]));
  wrap.appendChild(document.createTextNode(alphabet26.slice(1, 13)));
  wrap.appendChild(createEl("span", "wheel-nadir", alphabet26[13]));
  wrap.appendChild(document.createTextNode(alphabet26.slice(14)));
  return wrap;
}

// 4. Chaocipher: Dynamic Self-Permuting Dual-Alphabet State Table
function renderChaocipherStepsVisual(visual) {
  const card = buildVisualCard(visual.title, visual.subtitle, true);

  // Initial state summary strip
  const initBox = createEl("div", "chao-init-strip");
  const leftLine = createEl("div", "chao-init-row");
  leftLine.appendChild(createEl("span", "chao-wheel-label", "Initial Left (Cipher)"));
  leftLine.appendChild(buildWheelSpan(visual.initialLeft));
  const rightLine = createEl("div", "chao-init-row");
  rightLine.appendChild(createEl("span", "chao-wheel-label", "Initial Right (Plain)"));
  rightLine.appendChild(buildWheelSpan(visual.initialRight));
  initBox.appendChild(leftLine);
  initBox.appendChild(rightLine);
  card.appendChild(initBox);

  const captionId = "chao-table-caption";
  const wrapper = createEl("div", "table-wrapper");
  wrapper.setAttribute("tabindex", "0");
  wrapper.setAttribute("role", "region");
  wrapper.setAttribute("aria-labelledby", captionId);

  const table = createEl("table", "data-table");
  const caption = createEl("caption", null, `${visual.rows.length} dynamic wheel mutation(s) — highlighted: Zenith [0] & Nadir [13]`);
  caption.id = captionId;
  table.appendChild(caption);

  const thead = document.createElement("thead");
  const headRow = document.createElement("tr");
  const headers = ["Step", "Mapping", "Index", "Left Wheel (After Mutation)", "Right Wheel (After Mutation)"];
  for (const label of headers) {
    const th = createEl("th", null, label);
    th.scope = "col";
    headRow.appendChild(th);
  }
  thead.appendChild(headRow);
  table.appendChild(thead);

  const tbody = document.createElement("tbody");
  for (const row of visual.rows) {
    const tr = document.createElement("tr");

    const stepTh = createEl("th", null, `[${row.step}]`);
    stepTh.scope = "row";
    tr.appendChild(stepTh);

    const tdMap = createEl("td", "cell-accent", `${row.inputChar} → ${row.outputChar}`);
    tdMap.dataset.label = headers[1];
    tr.appendChild(tdMap);

    const tdIdx = createEl("td", null, String(row.zenithIndex));
    tdIdx.dataset.label = headers[2];
    tr.appendChild(tdIdx);

    const tdLeft = createEl("td", null);
    tdLeft.dataset.label = headers[3];
    tdLeft.appendChild(buildWheelSpan(row.leftAfter));
    tr.appendChild(tdLeft);

    const tdRight = createEl("td", null);
    tdRight.dataset.label = headers[4];
    tdRight.appendChild(buildWheelSpan(row.rightAfter));
    tr.appendChild(tdRight);

    tbody.appendChild(tr);
  }

  table.appendChild(tbody);
  wrapper.appendChild(table);
  card.appendChild(wrapper);

  // Legend for Zenith & Nadir
  const legend = createEl("div", "strip-legend");
  const zenithItem = createEl("span", "legend-item");
  zenithItem.appendChild(createEl("span", "legend-swatch legend-swatch-used"));
  zenithItem.appendChild(document.createTextNode("Zenith [0] (active rotation anchor)"));
  const nadirItem = createEl("span", "legend-item");
  nadirItem.appendChild(createEl("span", "legend-swatch legend-swatch-keyword"));
  nadirItem.appendChild(document.createTextNode("Nadir [13] (extracted letter insertion slot)"));
  legend.appendChild(zenithItem);
  legend.appendChild(nadirItem);
  card.appendChild(legend);

  return card;
}

// 5. Straddling Checkerboard: 3×10 Grid + Variable-Length Token Strip
function renderCheckerboardGridVisual(visual) {
  const card = buildVisualCard(visual.title, visual.subtitle, true);
  const usedSet = new Set(visual.usedCodes || []);

  const scroller = createEl("div", "rail-matrix-wrapper");
  scroller.setAttribute("tabindex", "0");
  scroller.setAttribute("role", "region");
  scroller.setAttribute("aria-label", visual.title);

  const table = createEl("table", "checkerboard-table");
  const thead = document.createElement("thead");
  const headTr = document.createElement("tr");
  headTr.appendChild(createEl("th", "cb-corner", "Row \\ Col"));
  for (let c = 0; c < 10; c++) {
    const th = createEl("th", "cb-col-header", String(c));
    th.scope = "col";
    headTr.appendChild(th);
  }
  thead.appendChild(headTr);
  table.appendChild(thead);

  const tbody = document.createElement("tbody");
  for (let r = 0; r < visual.boardRows.length; r++) {
    const rowInfo = visual.boardRows[r];
    const tr = document.createElement("tr");
    const rowTh = createEl("th", "cb-row-header", rowInfo.label);
    rowTh.scope = "row";
    tr.appendChild(rowTh);

    for (let c = 0; c < 10; c++) {
      const ch = rowInfo.cells[c];
      if (ch === null) {
        const td = createEl("td", "cb-cell cb-cell-prefix");
        td.appendChild(createEl("span", "cb-symbol", "—"));
        td.appendChild(createEl("span", "cb-code", `Row ${c}x`));
        tr.appendChild(td);
      } else {
        const code = rowInfo.prefix ? `${rowInfo.prefix}${c}` : String(c);
        const isUsed = usedSet.has(code);
        const classes = ["cb-cell"];
        if (r === 0) classes.push("cb-cell-top");
        if (isUsed) classes.push("cb-cell-used");

        const td = createEl("td", classes.join(" "));
        td.appendChild(createEl("span", "cb-symbol", ch === " " ? "␣" : ch));
        td.appendChild(createEl("span", "cb-code", code));
        tr.appendChild(td);
      }
    }
    tbody.appendChild(tr);
  }

  table.appendChild(tbody);
  scroller.appendChild(table);
  card.appendChild(scroller);

  // Encoded/Decoded token chips
  const chipsRow = createEl("div", "rail-chunks");
  for (const tok of visual.tokenRows) {
    const chip = createEl(
      "span",
      tok.code.length === 1 ? "rail-chunk-pill cb-pill-short" : "rail-chunk-pill",
      visual.mode === "encrypt" ? `${tok.symbol} → ${tok.code}` : `${tok.code} → ${tok.symbol}`
    );
    chipsRow.appendChild(chip);
  }
  card.appendChild(chipsRow);

  // Legend
  const legend = createEl("div", "strip-legend");
  const usedLegend = createEl("span", "legend-item");
  usedLegend.appendChild(createEl("span", "legend-swatch legend-swatch-used"));
  usedLegend.appendChild(document.createTextNode("Active cells used in current message"));
  const prefixLegend = createEl("span", "legend-item");
  prefixLegend.appendChild(createEl("span", "legend-swatch legend-swatch-keyword"));
  prefixLegend.appendChild(document.createTextNode("Blank prefix columns (trigger 2-digit rows)"));
  legend.appendChild(usedLegend);
  legend.appendChild(prefixLegend);
  card.appendChild(legend);

  return card;
}

function renderVivaInspector({ cipher, mode, trace, visual }) {
  vivaEmptyState.hidden = true;
  vivaContent.hidden = false;

  inspectorModeBadge.textContent = mode.toUpperCase();
  inspectorModeBadge.hidden = false;
  copyTraceBtn.hidden = false;

  traceModuleTag.textContent = `ciphers/${cipher.id}.js • ${cipher.owner || cipher.name}`;
  lastTraceText = trace || "";
  vivaTracePre.textContent = lastTraceText;

  // Render tailored visual breakdown for the active cipher
  vivaVisualHost.replaceChildren();
  if (visual) {
    if (visual.type === "nihilist-grids") {
      vivaVisualHost.appendChild(renderNihilistGridsVisual(visual));
    } else if (visual.type === "book-passage") {
      vivaVisualHost.appendChild(renderBookPassageVisual(visual));
    } else if (visual.type === "trithemius-table") {
      vivaVisualHost.appendChild(renderTrithemiusTableVisual(visual));
    } else if (visual.type === "chaocipher-steps") {
      vivaVisualHost.appendChild(renderChaocipherStepsVisual(visual));
    } else if (visual.type === "checkerboard-grid") {
      vivaVisualHost.appendChild(renderCheckerboardGridVisual(visual));
    }
  }
}

// ============================================================================
// Initialization & Event Wiring (Member 3)
// ============================================================================
function init() {
  for (const cipher of CIPHERS) {
    const option = document.createElement("option");
    option.value = cipher.id;
    option.textContent = cipher.name;
    algorithmSelect.appendChild(option);
  }

  updateCipherUI();
  updateCharCounts();
  setupThemeToggle();

  algorithmSelect.addEventListener("change", () => {
    updateCipherUI();
  });

  for (const radio of modeRadios) {
    radio.addEventListener("change", () => {
      updateModeUI();
      setFieldError(inputText, inputError, inputErrorText, null);
    });
  }

  keyInput.addEventListener("blur", () => {
    if (keyInput.value.length > 0) {
      keyTouched = true;
      const msg = getActiveCipher().validateKey(keyInput.value, inputText.value);
      setFieldError(keyInput, keyError, keyErrorText, msg);
    }
  });

  keyInput.addEventListener("input", () => {
    if (keyTouched || keyInput.getAttribute("aria-invalid") === "true") {
      const msg = getActiveCipher().validateKey(keyInput.value, inputText.value);
      setFieldError(keyInput, keyError, keyErrorText, msg);
    }
  });

  inputText.addEventListener("input", () => {
    updateCharCounts();
    if (inputText.getAttribute("aria-invalid") === "true" && inputText.value.length > 0) {
      setFieldError(inputText, inputError, inputErrorText, null);
    }
    if (keyTouched) {
      const msg = getActiveCipher().validateKey(keyInput.value, inputText.value);
      setFieldError(keyInput, keyError, keyErrorText, msg);
    }
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    runActiveCipher();
  });

  form.addEventListener("keydown", (event) => {
    if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
      event.preventDefault();
      runActiveCipher();
    }
  });

  swapBtn.addEventListener("click", handleSwapOutputToInput);

  copyBtn.addEventListener("click", () => {
    copyTextToClipboard(outputText.value, copyBtnLabel, "Copy Output");
  });

  copyTraceBtn.addEventListener("click", () => {
    copyTextToClipboard(lastTraceText, copyTraceBtn, "Copy Trace");
  });

  clearInputBtn.addEventListener("click", () => {
    inputText.value = "";
    setFieldError(inputText, inputError, inputErrorText, null);
    updateCharCounts();
    inputText.focus();
  });

  loadSampleBtn.addEventListener("click", handleLoadDemo);
  emptyDemoBtn.addEventListener("click", handleLoadDemo);
}

init();
