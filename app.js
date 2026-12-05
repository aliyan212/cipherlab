/**
 * ============================================================================
 * CipherLab: Interactive Multi-Cipher Workbench
 * Main UI Controller (Member 3) & Viva Inspector Renderer (Member 4)
 * ============================================================================
 */

import { caesarCipher } from "./ciphers/caesar.js";
import { keywordCipher } from "./ciphers/keyword.js";
import { vigenereCipher } from "./ciphers/vigenere.js";
import { railFenceCipher } from "./ciphers/railfence.js";
import { xorCipher } from "./ciphers/xor.js";

// Registry of all 5 standardized cipher modules
const CIPHERS = [
  caesarCipher,
  keywordCipher,
  vigenereCipher,
  railFenceCipher,
  xorCipher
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

  if (!isEncrypt && cipher.id === "xor") {
    inputText.placeholder = "Enter Hex bytes to decrypt (e.g., 03 20 35 59)...";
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

  // Clear previous errors when switching algorithms so the user isn't penalized prematurely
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
  inputText.value = cipher.sampleInput || "HELLO CIPHERLAB";
  keyInput.value = cipher.sampleKey || "3";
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
      // Apply in memory even when storage is blocked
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
// Renders each cipher's visual breakdown & step-by-step math trace safely
// using DOM APIs (zero innerHTML with untrusted user text).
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

function renderAlphabetStripVisual(visual) {
  const card = buildVisualCard(visual.title, visual.subtitle, true);
  const scroller = createEl("div", "strip-scroller");
  scroller.setAttribute("tabindex", "0");
  scroller.setAttribute("role", "region");
  scroller.setAttribute("aria-label", visual.title);

  const grid = createEl("div", "alphabet-grid");
  const usedSet = new Set(visual.usedIndices || []);
  const prefixLen = visual.highlightPrefixLength || 0;

  // Row 0: 0–25 numeric indices
  grid.appendChild(createEl("div", "strip-row-label", "Index"));
  for (let i = 0; i < 26; i++) {
    grid.appendChild(createEl("div", "alpha-cell alpha-cell-index", String(i)));
  }

  // Row 1: Top alphabet row
  grid.appendChild(createEl("div", "strip-row-label", visual.topLabel));
  for (let i = 0; i < visual.topRow.length; i++) {
    const classes = ["alpha-cell"];
    if (usedSet.has(i)) classes.push("alpha-cell-used");
    grid.appendChild(createEl("div", classes.join(" "), visual.topRow[i]));
  }

  // Row 2: Mapping arrows
  grid.appendChild(createEl("div", "strip-row-label", ""));
  for (let i = 0; i < 26; i++) {
    const arrowClass = usedSet.has(i) ? "alpha-cell alpha-cell-arrow is-used" : "alpha-cell alpha-cell-arrow";
    const arrowCell = createEl("div", arrowClass, "↓");
    arrowCell.setAttribute("aria-hidden", "true");
    grid.appendChild(arrowCell);
  }

  // Row 3: Bottom mapped alphabet row
  grid.appendChild(createEl("div", "strip-row-label", visual.bottomLabel));
  for (let i = 0; i < visual.bottomRow.length; i++) {
    const classes = ["alpha-cell"];
    if (i < prefixLen) classes.push("alpha-cell-keyword");
    if (usedSet.has(i)) classes.push("alpha-cell-used");
    grid.appendChild(createEl("div", classes.join(" "), visual.bottomRow[i]));
  }

  scroller.appendChild(grid);
  card.appendChild(scroller);

  // Legend
  const legend = createEl("div", "strip-legend");
  const usedLegend = createEl("span", "legend-item");
  usedLegend.appendChild(createEl("span", "legend-swatch legend-swatch-used"));
  usedLegend.appendChild(document.createTextNode("Letters active in current message"));
  legend.appendChild(usedLegend);

  if (prefixLen > 0) {
    const kwLegend = createEl("span", "legend-item");
    kwLegend.appendChild(createEl("span", "legend-swatch legend-swatch-keyword"));
    kwLegend.appendChild(document.createTextNode("Deduplicated keyword prefix"));
    legend.appendChild(kwLegend);
  }
  card.appendChild(legend);

  return card;
}

function renderVigenereTableVisual(visual) {
  const card = buildVisualCard(visual.title, visual.subtitle);
  const captionId = "vigenere-table-caption";

  const wrapper = createEl("div", "table-wrapper");
  wrapper.setAttribute("tabindex", "0");
  wrapper.setAttribute("role", "region");
  wrapper.setAttribute("aria-labelledby", captionId);

  const table = createEl("table", "data-table");
  const caption = createEl("caption", null, `Showing ${visual.rows.length} character steps`);
  caption.id = captionId;
  table.appendChild(caption);

  const thead = document.createElement("thead");
  const headRow = document.createElement("tr");
  const headers = ["Pos", visual.inputHeader, "Key (Kᵢ)", "Modulo Formula", visual.outputHeader];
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

    const posTh = createEl("th", null, `[${row.pos}]`);
    posTh.scope = "row";
    tr.appendChild(posTh);

    const tdIn = createEl(
      "td",
      null,
      row.isLetter ? `${row.inputChar} (${row.inputIndex})` : row.inputChar
    );
    tdIn.dataset.label = visual.inputHeader;
    tr.appendChild(tdIn);

    const tdKey = createEl(
      "td",
      null,
      row.isLetter ? `${row.keyChar} (${row.keyIndex})` : "—"
    );
    tdKey.dataset.label = "Key (Kᵢ)";
    tr.appendChild(tdKey);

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

function renderRailGridVisual(visual) {
  const card = buildVisualCard(visual.title, visual.subtitle, true);

  const wrapper = createEl("div", "rail-matrix-wrapper");
  wrapper.setAttribute("tabindex", "0");
  wrapper.setAttribute("role", "region");
  wrapper.setAttribute("aria-label", visual.title);

  const table = createEl("table", "rail-table");

  // Column index header
  const thead = document.createElement("thead");
  const headTr = document.createElement("tr");
  headTr.appendChild(createEl("th", null, "Rail \\ Col"));
  for (let c = 0; c < visual.cols; c++) {
    const th = createEl("th", null, String(c));
    th.scope = "col";
    headTr.appendChild(th);
  }
  thead.appendChild(headTr);
  table.appendChild(thead);

  // Rail rows
  const tbody = document.createElement("tbody");
  for (let r = 0; r < visual.rails; r++) {
    const tr = document.createElement("tr");
    const rowHeader = createEl("th", null, `Rail ${r + 1}`);
    rowHeader.scope = "row";
    tr.appendChild(rowHeader);

    for (let c = 0; c < visual.cols; c++) {
      const value = visual.matrix[r][c];
      if (value === null) {
        tr.appendChild(createEl("td", "rail-cell rail-cell-empty", "·"));
      } else {
        const display = value === " " ? "␣" : value === "\n" ? "↵" : value;
        tr.appendChild(createEl("td", "rail-cell rail-cell-filled", display));
      }
    }
    tbody.appendChild(tr);
  }
  table.appendChild(tbody);
  wrapper.appendChild(table);
  card.appendChild(wrapper);

  // Rail chunks summary pills
  const chunksRow = createEl("div", "rail-chunks");
  for (let r = 0; r < visual.railStrings.length; r++) {
    const displayChunk = visual.railStrings[r].replace(/ /g, "␣").replace(/\n/g, "↵");
    chunksRow.appendChild(
      createEl("span", "rail-chunk-pill", `Rail ${r + 1}: "${displayChunk}"`)
    );
  }
  card.appendChild(chunksRow);

  return card;
}

function renderXorTableVisual(visual) {
  const card = buildVisualCard(visual.title, visual.subtitle);
  const captionId = "xor-table-caption";

  const wrapper = createEl("div", "table-wrapper");
  wrapper.setAttribute("tabindex", "0");
  wrapper.setAttribute("role", "region");
  wrapper.setAttribute("aria-labelledby", captionId);

  const table = createEl("table", "data-table");
  const caption = createEl("caption", null, `Bitwise 8-bit XOR across ${visual.rows.length} byte(s)`);
  caption.id = captionId;
  table.appendChild(caption);

  const thead = document.createElement("thead");
  const headRow = document.createElement("tr");
  const headers = [
    "Byte #",
    visual.mode === "encrypt" ? "Plaintext" : "Cipher Hex",
    "Input (8-bit)",
    "Key (Char / 8-bit)",
    "XOR Result (8-bit)",
    visual.mode === "encrypt" ? "Hex Output" : "Recovered Char"
  ];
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

    const idxTh = createEl("th", null, `[${row.index}]`);
    idxTh.scope = "row";
    tr.appendChild(idxTh);

    const tdIn = createEl(
      "td",
      null,
      visual.mode === "encrypt" ? `${row.inputLabel} (${row.inputHex})` : row.inputHex
    );
    tdIn.dataset.label = headers[1];
    tr.appendChild(tdIn);

    const tdInBits = createEl("td", null, row.inputBits);
    tdInBits.dataset.label = headers[2];
    tr.appendChild(tdInBits);

    const tdKey = createEl("td", null, `${row.keyLabel} • ${row.keyBits}`);
    tdKey.dataset.label = headers[3];
    tr.appendChild(tdKey);

    const tdXorBits = createEl("td", null, row.xorBits);
    tdXorBits.dataset.label = headers[4];
    tr.appendChild(tdXorBits);

    const tdOut = createEl(
      "td",
      "cell-accent",
      visual.mode === "encrypt" ? row.outputHex : `${row.outputLabel} (${row.outputHex})`
    );
    tdOut.dataset.label = headers[5];
    tr.appendChild(tdOut);

    tbody.appendChild(tr);
  }

  table.appendChild(tbody);
  wrapper.appendChild(table);
  card.appendChild(wrapper);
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

  // Render visual widget based on module's visual payload (gracefully optional)
  vivaVisualHost.replaceChildren();
  if (visual) {
    if (visual.type === "alphabet-strip") {
      vivaVisualHost.appendChild(renderAlphabetStripVisual(visual));
    } else if (visual.type === "vigenere-table") {
      vivaVisualHost.appendChild(renderVigenereTableVisual(visual));
    } else if (visual.type === "rail-grid") {
      vivaVisualHost.appendChild(renderRailGridVisual(visual));
    } else if (visual.type === "xor-table") {
      vivaVisualHost.appendChild(renderXorTableVisual(visual));
    }
  }
}

// ============================================================================
// Initialization & Event Wiring (Member 3)
// ============================================================================
function init() {
  // Populate algorithm dropdown from all 5 cipher modules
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
    // Re-validate dynamic text-length key constraints (e.g. Rail Fence) when key was already touched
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
