/**
 * ============================================================================
 * CipherLab Module: Caesar Cipher
 * Student Full Name : [Member 1 — Insert Full Name]
 * Roll Number       : [Insert Roll Number]
 * Algorithm Name    : Caesar Shift Cipher (Monoalphabetic Shift)
 * Mathematical Form :
 *   Encryption : E(x) = (x + k) mod 26
 *   Decryption : D(x) = (x - k + 26) mod 26
 *   where x is the 0-based letter index (A=0 .. Z=25) and k is shift (1..25).
 * ============================================================================
 */

const PLAIN_ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

function buildShiftedAlphabet(shift) {
  let shifted = "";
  for (let i = 0; i < 26; i++) {
    const shiftedIndex = (i + shift) % 26;
    shifted += PLAIN_ALPHABET[shiftedIndex];
  }
  return shifted;
}

export const caesarCipher = {
  id: "caesar",
  name: "Caesar Cipher (Member 1)",
  owner: "Member 1",
  formula: "E(x) = (x + k) mod 26  |  D(x) = (x − k + 26) mod 26",
  sampleInput: "HELLO CIPHERLAB",
  sampleKey: "3",
  keyPlaceholder: "Enter shift number (e.g., 3)",
  keyHint: "Key must be a whole number between 1 and 25.",

  validateKey(key) {
    const trimmed = String(key ?? "").trim();
    if (trimmed.length === 0 || !/^-?\d+$/.test(trimmed)) {
      return "Invalid Key: Enter a whole number from 1 to 25.";
    }

    const shift = Number(trimmed);
    if (!Number.isInteger(shift) || shift < 1 || shift > 25) {
      return "Invalid Key: Enter a whole number from 1 to 25.";
    }

    return null;
  },

  encrypt(plaintext, key) {
    const shift = Number(String(key).trim());
    const shiftedAlphabet = buildShiftedAlphabet(shift);

    let result = "";
    const stepLines = [];
    const usedIndices = [];

    for (let i = 0; i < plaintext.length; i++) {
      const char = plaintext[i];
      const charCode = plaintext.charCodeAt(i);

      if (charCode >= 65 && charCode <= 90) {
        const baseCode = 65;
        const plainIndex = charCode - baseCode;
        const cipherIndex = (plainIndex + shift) % 26;
        const cipherChar = String.fromCharCode(baseCode + cipherIndex);

        result += cipherChar;
        if (!usedIndices.includes(plainIndex)) usedIndices.push(plainIndex);
        stepLines.push(
          `  [${i}] '${char}' (${plainIndex}) -> (${plainIndex} + ${shift}) mod 26 = ${cipherIndex} -> '${cipherChar}'`
        );
      } else if (charCode >= 97 && charCode <= 122) {
        const baseCode = 97;
        const plainIndex = charCode - baseCode;
        const cipherIndex = (plainIndex + shift) % 26;
        const cipherChar = String.fromCharCode(baseCode + cipherIndex);

        result += cipherChar;
        if (!usedIndices.includes(plainIndex)) usedIndices.push(plainIndex);
        stepLines.push(
          `  [${i}] '${char}' (${plainIndex}) -> (${plainIndex} + ${shift}) mod 26 = ${cipherIndex} -> '${cipherChar}'`
        );
      } else {
        result += char;
        const displayChar = char === " " ? "SPACE" : char === "\n" ? "\\n" : char;
        stepLines.push(`  [${i}] '${displayChar}' -> unchanged (non-letter)`);
      }
    }

    const trace = [
      `Mode    : Encrypt | Shift (k) = +${shift}`,
      `Formula : E(x) = (x + ${shift}) mod 26`,
      `Plain   : ${PLAIN_ALPHABET.split("").join(" ")}`,
      `Cipher  : ${shiftedAlphabet.split("").join(" ")}`,
      "",
      "Step-by-Step Character Trace:",
      ...stepLines
    ].join("\n");

    return {
      result,
      trace,
      visual: {
        type: "alphabet-strip",
        title: `Shifted Alphabet Strip (Shift = +${shift})`,
        subtitle: `Each plaintext letter shifts right by ${shift} positions modulo 26.`,
        topLabel: "Plain (A–Z)",
        bottomLabel: `Cipher (+${shift})`,
        topRow: PLAIN_ALPHABET.split(""),
        bottomRow: shiftedAlphabet.split(""),
        usedIndices,
        highlightPrefixLength: 0
      }
    };
  },

  decrypt(ciphertext, key) {
    const shift = Number(String(key).trim());
    const shiftedAlphabet = buildShiftedAlphabet(shift);

    let result = "";
    const stepLines = [];
    const usedIndices = [];

    for (let i = 0; i < ciphertext.length; i++) {
      const char = ciphertext[i];
      const charCode = ciphertext.charCodeAt(i);

      if (charCode >= 65 && charCode <= 90) {
        const baseCode = 65;
        const cipherIndex = charCode - baseCode;
        const plainIndex = (cipherIndex - shift + 26) % 26;
        const plainChar = String.fromCharCode(baseCode + plainIndex);

        result += plainChar;
        if (!usedIndices.includes(plainIndex)) usedIndices.push(plainIndex);
        stepLines.push(
          `  [${i}] '${char}' (${cipherIndex}) -> (${cipherIndex} - ${shift} + 26) mod 26 = ${plainIndex} -> '${plainChar}'`
        );
      } else if (charCode >= 97 && charCode <= 122) {
        const baseCode = 97;
        const cipherIndex = charCode - baseCode;
        const plainIndex = (cipherIndex - shift + 26) % 26;
        const plainChar = String.fromCharCode(baseCode + plainIndex);

        result += plainChar;
        if (!usedIndices.includes(plainIndex)) usedIndices.push(plainIndex);
        stepLines.push(
          `  [${i}] '${char}' (${cipherIndex}) -> (${cipherIndex} - ${shift} + 26) mod 26 = ${plainIndex} -> '${plainChar}'`
        );
      } else {
        result += char;
        const displayChar = char === " " ? "SPACE" : char === "\n" ? "\\n" : char;
        stepLines.push(`  [${i}] '${displayChar}' -> unchanged (non-letter)`);
      }
    }

    const trace = [
      `Mode    : Decrypt | Shift (k) = -${shift}`,
      `Formula : D(x) = (x - ${shift} + 26) mod 26`,
      `Cipher  : ${shiftedAlphabet.split("").join(" ")}`,
      `Plain   : ${PLAIN_ALPHABET.split("").join(" ")}`,
      "",
      "Step-by-Step Character Trace:",
      ...stepLines
    ].join("\n");

    return {
      result,
      trace,
      visual: {
        type: "alphabet-strip",
        title: `Reverse Shifted Alphabet Strip (Shift = −${shift})`,
        subtitle: `Each ciphertext letter shifts left by ${shift} positions modulo 26.`,
        topLabel: `Cipher (+${shift})`,
        bottomLabel: "Plain (A–Z)",
        topRow: shiftedAlphabet.split(""),
        bottomRow: PLAIN_ALPHABET.split(""),
        usedIndices,
        highlightPrefixLength: 0
      }
    };
  }
};
