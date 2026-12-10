/**
 * CipherLab Module 2: Trithemius Cipher
 * Member : [Member 2 — Insert Full Name] ([Insert Roll Number])
 * Core   : Progressive shift C_i = (P_i + start + i) mod 26 (Kafkaesque progression).
 */

function shift(text, start, dir) {
  let out = "";
  let step = 0;
  for (const ch of text) {
    const code = ch.charCodeAt(0);
    const base = code >= 65 && code <= 90 ? 65 : code >= 97 && code <= 122 ? 97 : 0;
    if (!base) {
      out += ch;
      continue;
    }
    out += String.fromCharCode(base + ((code - base + dir * ((start + step++) % 26) + 26) % 26));
  }
  return out;
}

export const trithemiusCipher = {
  id: "trithemius",
  name: "2. Trithemius Cipher (Member 2)",
  owner: "Member 2 — Kafkaesque Progressive Shift",
  formula: "Cᵢ = (Pᵢ + i) mod 26  |  Pᵢ = (Cᵢ − i + 26) mod 26",
  sampleInput: "THE TRIAL BEGINS AT ZERO",
  sampleKey: "0",
  keyPlaceholder: "0 (leave blank for classic +0, +1, +2…)",
  keyHint: "Optional starting shift 0–25. Leave blank or enter 0 for standard Trithemius.",

  validateKey(key) {
    const raw = String(key ?? "").trim();
    if (!raw) return null;
    if (!/^\d+$/.test(raw) || Number(raw) > 25) {
      return "Enter a whole number from 0 to 25 (or leave blank for 0).";
    }
    return null;
  },

  encrypt(plaintext, key) {
    return shift(plaintext, Number(String(key ?? "").trim() || 0), 1);
  },

  decrypt(ciphertext, key) {
    return shift(ciphertext, Number(String(key ?? "").trim() || 0), -1);
  }
};
