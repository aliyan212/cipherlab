import { xorCipher } from "./ciphers/xor.js";
import { trithemiusCipher } from "./ciphers/trithemius.js";
import { bookCipher } from "./ciphers/book.js";
import { multiplicativeCipher } from "./ciphers/multiplicative.js";
import { chaocipherCipher } from "./ciphers/chaocipher.js";

const CIPHERS = [xorCipher, trithemiusCipher, bookCipher, multiplicativeCipher, chaocipherCipher];
const CIPHER_MAP = new Map(CIPHERS.map((c) => [c.id, c]));

const $ = (id) => document.getElementById(id);
const form = $("cipherForm");
const modeRadios = [...document.querySelectorAll('input[name="mode"]')];
const algorithmSelect = $("algorithmSelect");
const keyInput = $("keyInput");
const keyHint = $("keyHint");
const keyError = $("keyError");
const ownerBadge = $("ownerBadge");
const formulaBadge = $("formulaBadge");
const directionPill = $("directionPill");
const inputLabel = $("inputLabel");
const outputLabel = $("outputLabel");
const inputText = $("inputText");
const outputText = $("outputText");
const inputCount = $("inputCount");
const outputCount = $("outputCount");
const inputError = $("inputError");
const runBtn = $("runBtn");
const swapBtn = $("swapBtn");
const copyBtn = $("copyBtn");
const clearBtn = $("clearBtn");
const loadDemoBtn = $("loadDemoBtn");
const srAnnouncer = $("srAnnouncer");

let keyTouched = false;

const getMode = () => modeRadios.find((r) => r.checked)?.value || "encrypt";
const getCipher = () => CIPHER_MAP.get(algorithmSelect.value) || CIPHERS[0];

function announce(msg) {
  srAnnouncer.textContent = "";
  setTimeout(() => { srAnnouncer.textContent = msg; }, 50);
}

function setError(el, errEl, msg) {
  errEl.textContent = msg || "";
  errEl.hidden = !msg;
  el.setAttribute("aria-invalid", msg ? "true" : "false");
  const baseIds = el === keyInput ? ["keyHint"] : [];
  if (msg) baseIds.push(errEl.id);
  if (baseIds.length) el.setAttribute("aria-describedby", baseIds.join(" "));
  else el.removeAttribute("aria-describedby");
}

function updateCounts() {
  const inLen = inputText.value.length;
  const outLen = outputText.value.length;
  inputCount.textContent = `${inLen} ${inLen === 1 ? "char" : "chars"}`;
  outputCount.textContent = `${outLen} ${outLen === 1 ? "char" : "chars"}`;
  swapBtn.disabled = copyBtn.disabled = outLen === 0;
}

function updateModeUI() {
  const isEncrypt = getMode() === "encrypt";
  const cipher = getCipher();
  inputLabel.textContent = isEncrypt ? "Plaintext Input" : "Ciphertext Input";
  outputLabel.textContent = isEncrypt ? "Ciphertext Output" : "Recovered Plaintext";
  runBtn.textContent = isEncrypt ? "Run Encryption" : "Run Decryption";
  directionPill.textContent = isEncrypt ? "Plaintext → Ciphertext" : "Ciphertext → Plaintext";
  inputText.placeholder = isEncrypt
    ? "Enter plaintext to encrypt..."
    : cipher.decryptPlaceholder || "Enter ciphertext to decrypt...";
  outputText.placeholder = isEncrypt ? "Encrypted output appears here..." : "Decrypted plaintext appears here...";
}

function updateCipherUI() {
  const cipher = getCipher();
  keyInput.placeholder = cipher.keyPlaceholder;
  keyHint.textContent = cipher.keyHint;
  ownerBadge.textContent = cipher.owner;
  formulaBadge.textContent = cipher.formula;
  keyTouched = false;
  setError(keyInput, keyError, null);
  setError(inputText, inputError, null);
  updateModeUI();
}

function runCipher() {
  keyTouched = true;
  const cipher = getCipher();
  const mode = getMode();
  const keyMsg = cipher.validateKey(keyInput.value);
  const inputMsg = inputText.value.length === 0
    ? `Enter ${mode === "encrypt" ? "plaintext" : "ciphertext"} before running.`
    : null;

  setError(keyInput, keyError, keyMsg);
  setError(inputText, inputError, inputMsg);

  if (keyMsg || inputMsg) {
    (keyMsg ? keyInput : inputText).focus();
    announce(keyMsg || inputMsg);
    return;
  }

  try {
    outputText.value = mode === "encrypt"
      ? cipher.encrypt(inputText.value, keyInput.value)
      : cipher.decrypt(inputText.value, keyInput.value);
    updateCounts();
    announce(`${cipher.name} ${mode}ion complete.`);
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    setError(inputText, inputError, msg);
    inputText.focus();
    announce(msg);
  }
}

for (const cipher of CIPHERS) {
  const opt = document.createElement("option");
  opt.value = cipher.id;
  opt.textContent = cipher.name;
  algorithmSelect.appendChild(opt);
}

form.addEventListener("submit", (e) => { e.preventDefault(); runCipher(); });
modeRadios.forEach((r) => r.addEventListener("change", updateModeUI));
algorithmSelect.addEventListener("change", () => { outputText.value = ""; updateCounts(); updateCipherUI(); });

keyInput.addEventListener("input", () => {
  keyTouched = true;
  if (!keyError.hidden && !getCipher().validateKey(keyInput.value)) setError(keyInput, keyError, null);
});
keyInput.addEventListener("blur", () => {
  if (keyTouched) setError(keyInput, keyError, getCipher().validateKey(keyInput.value));
});

inputText.addEventListener("input", () => {
  updateCounts();
  if (!inputError.hidden && inputText.value.length > 0) setError(inputText, inputError, null);
});
inputText.addEventListener("keydown", (e) => {
  if (!e.isComposing && (e.ctrlKey || e.metaKey) && e.key === "Enter") {
    e.preventDefault();
    runCipher();
  }
});

swapBtn.addEventListener("click", () => {
  if (!outputText.value) return;
  const next = getMode() === "encrypt" ? "decrypt" : "encrypt";
  inputText.value = outputText.value;
  outputText.value = "";
  modeRadios.forEach((r) => { r.checked = r.value === next; });
  setError(inputText, inputError, null);
  updateModeUI();
  updateCounts();
  inputText.focus();
});

copyBtn.addEventListener("click", async () => {
  if (!outputText.value) return;
  try {
    await navigator.clipboard.writeText(outputText.value);
    copyBtn.textContent = "Copied!";
    announce("Output copied to clipboard.");
    setTimeout(() => { copyBtn.textContent = "Copy Output"; }, 1500);
  } catch {
    announce("Unable to copy automatically.");
  }
});

clearBtn.addEventListener("click", () => {
  inputText.value = "";
  outputText.value = "";
  setError(inputText, inputError, null);
  updateCounts();
  inputText.focus();
});

loadDemoBtn.addEventListener("click", () => {
  const cipher = getCipher();
  modeRadios.forEach((r) => { r.checked = r.value === "encrypt"; });
  inputText.value = cipher.sampleInput;
  keyInput.value = cipher.sampleKey;
  setError(keyInput, keyError, null);
  setError(inputText, inputError, null);
  updateModeUI();
  updateCounts();
  runCipher();
});

updateCipherUI();
updateCounts();
