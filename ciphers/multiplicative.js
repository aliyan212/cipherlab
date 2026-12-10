/**
 * CipherLab Module 4: Multiplicative Cipher
 * Member : [Member 4 — Insert Full Name] ([Insert Roll Number])
 * Core   : Modular multiplication C = (P * k) mod 26, decrypted with k⁻¹ mod 26.
 */

function gcd(a, b) {
  while (b) [a, b] = [b, a % b];
  return a;
}

function modInverse(k) {
  for (let x = 1; x < 26; x++) {
    if ((k * x) % 26 === 1) return x;
  }
}

function transform(text, mult) {
  let out = "";
  for (const ch of text) {
    const code = ch.charCodeAt(0);
    const base = code >= 65 && code <= 90 ? 65 : code >= 97 && code <= 122 ? 97 : 0;
    out += base ? String.fromCharCode(base + ((code - base) * mult) % 26) : ch;
  }
  return out;
}

export const multiplicativeCipher = {
  id: "multiplicative",
  name: "4. Multiplicative Cipher (Member 4)",
  owner: "Member 4 — Pure Modular Multiplication",
  formula: "C = (P × k) mod 26  |  P = (C × k⁻¹) mod 26  (gcd(k, 26) = 1)",
  sampleInput: "MODULAR ARITHMETIC",
  sampleKey: "7",
  keyPlaceholder: "Coprime key (e.g., 7 — inverse is 15)",
  keyHint: "Must satisfy gcd(k, 26) = 1. Valid keys: 1, 3, 5, 7, 9, 11, 15, 17, 19, 21, 23, 25.",

  validateKey(key) {
    const raw = String(key ?? "").trim();
    const k = Number(raw);
    if (!/^\d+$/.test(raw) || k < 1 || k > 25 || gcd(k, 26) !== 1) {
      return "Key must be coprime to 26 (1, 3, 5, 7, 9, 11, 15, 17, 19, 21, 23, or 25).";
    }
    return null;
  },

  encrypt(plaintext, key) {
    return transform(plaintext, Number(key.trim()));
  },

  decrypt(ciphertext, key) {
    return transform(ciphertext, modInverse(Number(key.trim())));
  }
};
