/**
 * CipherLab Module 5: Chaocipher (1918)
 * Member : [Member 5 — Insert Full Name] ([Insert Roll Number])
 * Core   : Dual 26-letter wheels (Left & Right) that slice-rotate after each letter.
 */

const DEFAULT_LEFT = "HXUCZVAMDSLKPEFJRIGTWOBNYQ";
const DEFAULT_RIGHT = "PTLNBQDEOYSFAVZKGJRIHWXUMC";

function isAlphabet26(str) {
  return /^[A-Z]{26}$/.test(str) && new Set(str).size === 26;
}

function parseWheels(key) {
  const raw = String(key ?? "").trim();
  if (!raw || raw.toUpperCase() === "DEFAULT") return [DEFAULT_LEFT, DEFAULT_RIGHT];
  const parts = raw.split("|").map((s) => s.replace(/\s+/g, "").toUpperCase());
  if (parts.length !== 2 || !isAlphabet26(parts[0]) || !isAlphabet26(parts[1])) return null;
  return parts;
}

function runChaocipher(text, key, isEncrypt) {
  let [left, right] = parseWheels(key);
  let out = "";
  for (const ch of text) {
    const up = ch.toUpperCase();
    if (up < "A" || up > "Z") {
      out += ch;
      continue;
    }
    const idx = isEncrypt ? right.indexOf(up) : left.indexOf(up);
    const mapped = isEncrypt ? left[idx] : right[idx];
    out += ch === up ? mapped : mapped.toLowerCase();
    left = left.slice(idx) + left.slice(0, idx);
    left = left[0] + left.slice(2, 14) + left[1] + left.slice(14);
    const r = (idx + 1) % 26;
    right = right.slice(r) + right.slice(0, r);
    right = right.slice(0, 2) + right.slice(3, 14) + right[2] + right.slice(14);
  }
  return out;
}

export const chaocipherCipher = {
  id: "chaocipher",
  name: "5. Chaocipher (Member 5)",
  owner: "Member 5 — 1918 WWI Prague / Byrne",
  formula: "Encrypt: Left[Right.indexOf(P)]  |  Decrypt: Right[Left.indexOf(C)]  →  permute wheels",
  sampleInput: "WELLDONEISBETTERTHANWELLSAID",
  sampleKey: `${DEFAULT_LEFT} | ${DEFAULT_RIGHT}`,
  keyPlaceholder: "LEFT_26 | RIGHT_26 (or leave blank for 1918 default)",
  keyHint: "Two 26-letter A–Z permutations separated by '|'. Leave blank for Byrne's 1918 reference wheels.",

  validateKey(key) {
    return parseWheels(key)
      ? null
      : "Enter two 26-letter A–Z alphabets separated by '|' (or leave blank for the 1918 default).";
  },

  encrypt(plaintext, key) {
    return runChaocipher(plaintext, key, true);
  },

  decrypt(ciphertext, key) {
    return runChaocipher(ciphertext, key, false);
  }
};
