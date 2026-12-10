/**
 * CipherLab Module 1: XOR Cipher
 * Member : [Member 1 — Insert Full Name] ([Insert Roll Number])
 * Core   : Bitwise XOR (^) with repeating secret key, rendered as hex bytes.
 */

const enc = new TextEncoder();
const dec = new TextDecoder();

// Symmetric bitwise stream: same operation encrypts and decrypts.
function xorBytes(bytes, key) {
  const k = enc.encode(key);
  return bytes.map((b, i) => b ^ k[i % k.length]);
}

export const xorCipher = {
  id: "xor",
  name: "1. XOR Cipher (Member 1)",
  owner: "Member 1 — Symmetric Bitwise Stream",
  formula: "Cᵢ = Pᵢ ⊕ Kᵢ mod |K|  |  Pᵢ = Cᵢ ⊕ Kᵢ mod |K|  (hex bytes)",
  sampleInput: "HELLO CIPHERLAB",
  sampleKey: "SECRET",
  keyPlaceholder: "Enter secret key (e.g., SECRET)",
  keyHint: "Any non-empty key string. Output is space-separated hex bytes so decryption is copy-paste safe.",
  decryptPlaceholder: "Enter space-separated hex bytes (e.g., 1B 00 0F 1E 0A)...",

  validateKey(key) {
    return String(key ?? "").length === 0 ? "Enter a non-empty secret key." : null;
  },

  encrypt(plaintext, key) {
    const out = xorBytes(enc.encode(plaintext), key);
    return Array.from(out, (b) => b.toString(16).toUpperCase().padStart(2, "0")).join(" ");
  },

  decrypt(hexCiphertext, key) {
    const tokens = hexCiphertext.trim().split(/\s+/);
    const bytes = new Uint8Array(tokens.length);
    for (let i = 0; i < tokens.length; i++) {
      if (!/^[0-9a-fA-F]{2}$/.test(tokens[i])) {
        throw new Error(`Invalid hex byte '${tokens[i]}': expected space-separated 2-digit hex (e.g., 1A 0F 3C).`);
      }
      bytes[i] = parseInt(tokens[i], 16);
    }
    return dec.decode(xorBytes(bytes, key));
  }
};
