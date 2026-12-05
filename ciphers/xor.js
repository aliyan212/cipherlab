/**
 * ============================================================================
 * CipherLab Module: XOR Cipher (Hex-Encoded)
 * Student Full Name : [Member 5 — Group Leader — Insert Full Name]
 * Roll Number       : [Insert Roll Number]
 * Algorithm Name    : Repeating-Key Bitwise XOR Cipher (Hex Output/Input)
 * Mathematical Form :
 *   Encryption : C_i = P_i ⊕ K_(i mod L)   (formatted as 2-digit Hex)
 *   Decryption : P_i = C_i ⊕ K_(i mod L)   (parsed from 2-digit Hex)
 *   Self-inverse property: (P ⊕ K) ⊕ K = P
 * ============================================================================
 */

const HEX_DIGITS = "0123456789ABCDEF";

function byteToBinary8(byteValue) {
  let bits = "";
  for (let bit = 7; bit >= 0; bit--) {
    bits += (byteValue >> bit) & 1;
  }
  return bits;
}

function byteToHex2(byteValue) {
  const highNibble = (byteValue >> 4) & 0x0f;
  const lowNibble = byteValue & 0x0f;
  return HEX_DIGITS[highNibble] + HEX_DIGITS[lowNibble];
}

function formatVisibleChar(byteValue) {
  if (byteValue === 32) return "␣ (space)";
  if (byteValue === 10) return "↵ (newline)";
  if (byteValue === 9) return "⇥ (tab)";
  if (byteValue < 32 || byteValue === 127) {
    return `CTRL(0x${byteToHex2(byteValue)})`;
  }
  return String.fromCharCode(byteValue);
}

export const xorCipher = {
  id: "xor",
  name: "XOR Cipher — Hex (Member 5)",
  owner: "Member 5 (Group Leader)",
  formula: "Cᵢ = Pᵢ ⊕ Kᵢ  |  Pᵢ = Cᵢ ⊕ Kᵢ  (Hex-encoded bytes)",
  sampleInput: "Hello XOR!",
  sampleKey: "KEY5",
  keyPlaceholder: "Enter any passphrase (e.g., KEY5)",
  keyHint: "Any non-empty passphrase. Outputs & reads Hex bytes so spaces/symbols never break.",

  validateKey(key) {
    if (typeof key !== "string" || key.trim().length === 0) {
      return "Invalid Key: Enter any non-empty passphrase.";
    }

    for (let i = 0; i < key.length; i++) {
      if (key.charCodeAt(i) > 255) {
        return "Invalid Key: Please use standard ASCII characters (codes 0–255) in the passphrase.";
      }
    }

    return null;
  },

  encrypt(plaintext, key) {
    const hexBytes = [];
    const stepLines = [];
    const rows = [];

    for (let i = 0; i < plaintext.length; i++) {
      const plainByte = plaintext.charCodeAt(i);
      if (plainByte > 255) {
        throw new Error(
          `Character '${plaintext[i]}' at position ${i} is outside single-byte ASCII (0–255). Please use ASCII text.`
        );
      }

      const keyChar = key[i % key.length];
      const keyByte = key.charCodeAt(i % key.length);
      const xorByte = plainByte ^ keyByte;

      const plainBits = byteToBinary8(plainByte);
      const keyBits = byteToBinary8(keyByte);
      const xorBits = byteToBinary8(xorByte);
      const hexPair = byteToHex2(xorByte);

      hexBytes.push(hexPair);
      stepLines.push(
        `  [${i}] '${formatVisibleChar(plainByte)}' (${plainBits}) ⊕ '${formatVisibleChar(keyByte)}' (${keyBits}) = ${xorBits} -> 0x${hexPair}`
      );
      rows.push({
        index: i,
        inputLabel: formatVisibleChar(plainByte),
        inputHex: `0x${byteToHex2(plainByte)}`,
        inputBits: plainBits,
        keyLabel: formatVisibleChar(keyByte),
        keyHex: `0x${byteToHex2(keyByte)}`,
        keyBits,
        xorBits,
        outputHex: `0x${hexPair}`,
        outputLabel: hexPair
      });
    }

    const result = hexBytes.join(" ");
    const trace = [
      `Mode    : Encrypt (Plaintext -> Hex) | Passphrase Length = ${key.length}`,
      `Formula : xorByte = plainByte ^ keyByte  (encoded as 2-digit Hex)`,
      "",
      "Step-by-Step Bitwise XOR Trace:",
      ...stepLines,
      "",
      `Hex Output: ${result}`
    ].join("\n");

    return {
      result,
      trace,
      visual: {
        type: "xor-table",
        title: "Bitwise XOR Binary & Hex Table (Encrypt)",
        subtitle: "Each character's 8-bit ASCII value is XORed bit-by-bit with the repeating passphrase and encoded as Hex.",
        mode: "encrypt",
        rows
      }
    };
  },

  decrypt(ciphertext, key) {
    // Strip spaces/newlines so both "2A 0F 1C" and "2A0F1C" work cleanly
    const cleanHex = String(ciphertext).replace(/\s+/g, "");

    if (cleanHex.length === 0) {
      throw new Error("Invalid Hex Ciphertext: Input cannot be empty.");
    }
    if (cleanHex.length % 2 !== 0 || !/^[0-9A-Fa-f]+$/.test(cleanHex)) {
      throw new Error(
        "Invalid Hex Ciphertext: Provide even-length hexadecimal bytes (0–9, A–F), e.g. '03 20 35 59'."
      );
    }

    let result = "";
    const stepLines = [];
    const rows = [];
    const totalBytes = cleanHex.length / 2;

    for (let byteIndex = 0; byteIndex < totalBytes; byteIndex++) {
      const hexPair = cleanHex.slice(byteIndex * 2, byteIndex * 2 + 2).toUpperCase();
      const cipherByte = parseInt(hexPair, 16);
      const keyByte = key.charCodeAt(byteIndex % key.length);
      const plainByte = cipherByte ^ keyByte;

      const cipherBits = byteToBinary8(cipherByte);
      const keyBits = byteToBinary8(keyByte);
      const plainBits = byteToBinary8(plainByte);
      const plainChar = String.fromCharCode(plainByte);

      result += plainChar;
      stepLines.push(
        `  [${byteIndex}] 0x${hexPair} (${cipherBits}) ⊕ '${formatVisibleChar(keyByte)}' (${keyBits}) = ${plainBits} -> '${formatVisibleChar(plainByte)}'`
      );
      rows.push({
        index: byteIndex,
        inputLabel: `0x${hexPair}`,
        inputHex: `0x${hexPair}`,
        inputBits: cipherBits,
        keyLabel: formatVisibleChar(keyByte),
        keyHex: `0x${byteToHex2(keyByte)}`,
        keyBits,
        xorBits: plainBits,
        outputHex: `0x${byteToHex2(plainByte)}`,
        outputLabel: formatVisibleChar(plainByte)
      });
    }

    const trace = [
      `Mode    : Decrypt (Hex -> Plaintext) | Passphrase Length = ${key.length}`,
      `Formula : plainByte = cipherByte ^ keyByte  (self-inverse XOR)`,
      "",
      "Step-by-Step Reverse Bitwise XOR Trace:",
      ...stepLines,
      "",
      `Recovered Plaintext: "${result}"`
    ].join("\n");

    return {
      result,
      trace,
      visual: {
        type: "xor-table",
        title: "Bitwise XOR Binary & Hex Table (Decrypt)",
        subtitle: "Applying XOR again with the same repeating passphrase cancels the key bits and recovers the original text.",
        mode: "decrypt",
        rows
      }
    };
  }
};
