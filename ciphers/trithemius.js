/**
 * ============================================================================
 * CipherLab Module: Trithemius Cipher
 * Student Full Name : [Member 3 — Insert Full Name]
 * Roll Number       : [Insert Roll Number]
 * Algorithm Name    : Trithemius Progressive Polyalphabetic Cipher (1508)
 * Historical Era    : Renaissance Cryptography / Kafkaesque Bureaucratic Progression
 * Mathematical Form :
 *   Encryption : C_i = (P_i + k_0 + i) mod 26
 *   Decryption : P_i = (C_i - (k_0 + i) mod 26 + 26) mod 26
 *   where k_0 = 0 by default (zero keyword required) and i increments +1 per letter.
 * ============================================================================
 */

function parseStartShift(key) {
  const trimmed = String(key ?? "").trim();
  if (trimmed.length === 0) {
    return 0;
  }
  return Number(trimmed);
}

export const trithemiusCipher = {
  id: "trithemius",
  name: "Trithemius Cipher (Member 3)",
  owner: "Member 3 — Progressive Shift (Kafkaesque)",
  formula: "Cᵢ = (Pᵢ + i) mod 26  |  Pᵢ = (Cᵢ − i + 26) mod 26  (shift grows +1/letter)",
  sampleInput: "THE TRIAL BEGINS AT ZERO",
  sampleKey: "0",
  keyPlaceholder: "0 (no keyword needed; optional start offset 0–25)",
  keyHint: "No keyword required — leave blank or enter 0 for classic Trithemius (+0, +1, +2…), or set start shift 0–25.",

  validateKey(key) {
    const trimmed = String(key ?? "").trim();
    if (trimmed.length === 0) {
      return null; // Classic Trithemius requires no key (defaults to k_0 = 0)
    }
    if (!/^-?\d+$/.test(trimmed)) {
      return "Invalid Offset: Leave blank for standard Trithemius (0), or enter a whole number from 0 to 25.";
    }
    const startShift = Number(trimmed);
    if (!Number.isInteger(startShift) || startShift < 0 || startShift > 25) {
      return "Invalid Offset: Starting shift must be a whole number between 0 and 25.";
    }
    return null;
  },

  encrypt(plaintext, key) {
    const startShift = parseStartShift(key);
    let stepIndex = 0; // Loop counter i over alphabetic characters
    let result = "";
    const stepLines = [];
    const rows = [];

    for (let pos = 0; pos < plaintext.length; pos++) {
      const char = plaintext[pos];
      const charCode = plaintext.charCodeAt(pos);
      const isUpper = charCode >= 65 && charCode <= 90;
      const isLower = charCode >= 97 && charCode <= 122;

      if (isUpper || isLower) {
        const baseCode = isUpper ? 65 : 97;
        const plainIndex = charCode - baseCode;
        const effectiveShift = (startShift + stepIndex) % 26;
        const cipherIndex = (plainIndex + effectiveShift) % 26;
        const cipherChar = String.fromCharCode(baseCode + cipherIndex);

        result += cipherChar;
        const mathExpr = `(${plainIndex} + ${effectiveShift}) mod 26 = ${cipherIndex}`;
        stepLines.push(
          `  [i=${stepIndex}] '${char}' (${plainIndex}) + shift ${effectiveShift} -> ${mathExpr} -> '${cipherChar}'`
        );
        rows.push({
          pos,
          letterStep: stepIndex,
          inputChar: char,
          inputIndex: String(plainIndex),
          shift: effectiveShift,
          mathExpr,
          outputChar: cipherChar,
          outputIndex: String(cipherIndex),
          isLetter: true
        });
        stepIndex++;
      } else {
        result += char;
        const displayChar = char === " " ? "␣" : char === "\n" ? "↵" : char;
        stepLines.push(`  [pos=${pos}] '${displayChar}' -> unchanged (progressive index i stays at ${stepIndex})`);
        rows.push({
          pos,
          letterStep: null,
          inputChar: displayChar,
          inputIndex: "—",
          shift: null,
          mathExpr: "Passthrough (non-letter)",
          outputChar: displayChar,
          outputIndex: "—",
          isLetter: false
        });
      }
    }

    const trace = [
      `Mode          : Encrypt | Starting Shift k_0 = ${startShift} | Increment = +1 per letter`,
      `Formula       : C_i = (P_i + ${startShift} + i) mod 26`,
      `Letters Shifted: ${stepIndex}`,
      "",
      "Step-by-Step Progressive Shift Trace:",
      ...stepLines
    ].join("\n");

    return {
      result,
      trace,
      visual: {
        type: "trithemius-table",
        title: `Trithemius Progressive Shift Staircase (Start Shift = +${startShift})`,
        subtitle: "Every alphabetic character advances the shift by +1 modulo 26, ensuring repeated plaintext letters encrypt differently.",
        inputHeader: "Plain (Pᵢ)",
        outputHeader: "Cipher (Cᵢ)",
        mode: "encrypt",
        rows
      }
    };
  },

  decrypt(ciphertext, key) {
    const startShift = parseStartShift(key);
    let stepIndex = 0;
    let result = "";
    const stepLines = [];
    const rows = [];

    for (let pos = 0; pos < ciphertext.length; pos++) {
      const char = ciphertext[pos];
      const charCode = ciphertext.charCodeAt(pos);
      const isUpper = charCode >= 65 && charCode <= 90;
      const isLower = charCode >= 97 && charCode <= 122;

      if (isUpper || isLower) {
        const baseCode = isUpper ? 65 : 97;
        const cipherIndex = charCode - baseCode;
        const effectiveShift = (startShift + stepIndex) % 26;
        const plainIndex = (cipherIndex - effectiveShift + 26) % 26;
        const plainChar = String.fromCharCode(baseCode + plainIndex);

        result += plainChar;
        const mathExpr = `(${cipherIndex} − ${effectiveShift} + 26) mod 26 = ${plainIndex}`;
        stepLines.push(
          `  [i=${stepIndex}] '${char}' (${cipherIndex}) - shift ${effectiveShift} -> ${mathExpr} -> '${plainChar}'`
        );
        rows.push({
          pos,
          letterStep: stepIndex,
          inputChar: char,
          inputIndex: String(cipherIndex),
          shift: effectiveShift,
          mathExpr,
          outputChar: plainChar,
          outputIndex: String(plainIndex),
          isLetter: true
        });
        stepIndex++;
      } else {
        result += char;
        const displayChar = char === " " ? "␣" : char === "\n" ? "↵" : char;
        stepLines.push(`  [pos=${pos}] '${displayChar}' -> unchanged (progressive index i stays at ${stepIndex})`);
        rows.push({
          pos,
          letterStep: null,
          inputChar: displayChar,
          inputIndex: "—",
          shift: null,
          mathExpr: "Passthrough (non-letter)",
          outputChar: displayChar,
          outputIndex: "—",
          isLetter: false
        });
      }
    }

    const trace = [
      `Mode          : Decrypt | Starting Shift k_0 = ${startShift} | Decrement = -1 per letter`,
      `Formula       : P_i = (C_i - (${startShift} + i) mod 26 + 26) mod 26`,
      `Letters Shifted: ${stepIndex}`,
      "",
      "Step-by-Step Reverse Progressive Trace:",
      ...stepLines
    ].join("\n");

    return {
      result,
      trace,
      visual: {
        type: "trithemius-table",
        title: `Reverse Trithemius Progressive Table (Start Shift = −${startShift})`,
        subtitle: "Subtracting each position's progressive shift modulo 26 unwinds the staircase back to plaintext.",
        inputHeader: "Cipher (Cᵢ)",
        outputHeader: "Plain (Pᵢ)",
        mode: "decrypt",
        rows
      }
    };
  }
};
