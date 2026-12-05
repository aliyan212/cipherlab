/**
 * ============================================================================
 * CipherLab Module: Vigenère Cipher
 * Student Full Name : [Member 3 — Insert Full Name]
 * Roll Number       : [Insert Roll Number]
 * Algorithm Name    : Vigenère Polyalphabetic Cipher
 * Mathematical Form :
 *   Encryption : C_i = (P_i + K_i) mod 26
 *   Decryption : P_i = (C_i - K_i + 26) mod 26
 *   where K_i repeats cyclically across alphabetic characters only.
 * ============================================================================
 */

export const vigenereCipher = {
  id: "vigenere",
  name: "Vigenère Cipher (Member 3)",
  owner: "Member 3",
  formula: "Cᵢ = (Pᵢ + Kᵢ) mod 26  |  Pᵢ = (Cᵢ − Kᵢ + 26) mod 26",
  sampleInput: "ATTACK AT DAWN",
  sampleKey: "LEMON",
  keyPlaceholder: "Enter alphabetic key (e.g., LEMON)",
  keyHint: "Letters A–Z only; rejects numbers, spaces, or symbols.",

  validateKey(key) {
    const trimmed = String(key ?? "").trim();
    if (trimmed.length === 0) {
      return "Invalid Key: Enter a keyword containing letters A–Z only.";
    }

    for (let i = 0; i < trimmed.length; i++) {
      const code = trimmed.charCodeAt(i);
      const isUpper = code >= 65 && code <= 90;
      const isLower = code >= 97 && code <= 122;
      if (!isUpper && !isLower) {
        return "Invalid Key: Key must contain letters A–Z only (no numbers or symbols).";
      }
    }

    return null;
  },

  encrypt(plaintext, key) {
    const cleanKey = String(key).trim().toUpperCase();
    let keyCursor = 0;
    let result = "";
    const stepLines = [];
    const rows = [];

    for (let i = 0; i < plaintext.length; i++) {
      const char = plaintext[i];
      const charCode = plaintext.charCodeAt(i);
      const isUpper = charCode >= 65 && charCode <= 90;
      const isLower = charCode >= 97 && charCode <= 122;

      if (isUpper || isLower) {
        const baseCode = isUpper ? 65 : 97;
        const plainIndex = charCode - baseCode;
        const keyChar = cleanKey[keyCursor % cleanKey.length];
        const keyIndex = keyChar.charCodeAt(0) - 65;
        const cipherIndex = (plainIndex + keyIndex) % 26;
        const cipherChar = String.fromCharCode(baseCode + cipherIndex);

        result += cipherChar;
        keyCursor++;

        const mathExpr = `(${plainIndex} + ${keyIndex}) mod 26 = ${cipherIndex}`;
        stepLines.push(
          `  [${i}] '${char}' (${plainIndex}) + '${keyChar}' (${keyIndex}) -> ${mathExpr} -> '${cipherChar}'`
        );
        rows.push({
          pos: i,
          inputChar: char,
          inputIndex: String(plainIndex),
          keyChar,
          keyIndex: String(keyIndex),
          mathExpr,
          outputChar: cipherChar,
          outputIndex: String(cipherIndex),
          isLetter: true
        });
      } else {
        result += char;
        const displayChar = char === " " ? "␣" : char === "\n" ? "↵" : char;
        stepLines.push(`  [${i}] '${displayChar}' -> unchanged (key cursor stays at ${keyCursor})`);
        rows.push({
          pos: i,
          inputChar: displayChar,
          inputIndex: "—",
          keyChar: "—",
          keyIndex: "—",
          mathExpr: "Passthrough (non-letter)",
          outputChar: displayChar,
          outputIndex: "—",
          isLetter: false
        });
      }
    }

    const trace = [
      `Mode    : Encrypt | Repeating Key = "${cleanKey}"`,
      `Formula : C_i = (P_i + K_i) mod 26`,
      "",
      "Step-by-Step Polyalphabetic Trace:",
      ...stepLines
    ].join("\n");

    return {
      result,
      trace,
      visual: {
        type: "vigenere-table",
        title: `Vigenère Key Alignment & Modulo Table (Key: "${cleanKey}")`,
        subtitle: "Key letters advance only on alphabetic characters so spaces and punctuation stay aligned.",
        inputHeader: "Plain (Pᵢ)",
        outputHeader: "Cipher (Cᵢ)",
        rows
      }
    };
  },

  decrypt(ciphertext, key) {
    const cleanKey = String(key).trim().toUpperCase();
    let keyCursor = 0;
    let result = "";
    const stepLines = [];
    const rows = [];

    for (let i = 0; i < ciphertext.length; i++) {
      const char = ciphertext[i];
      const charCode = ciphertext.charCodeAt(i);
      const isUpper = charCode >= 65 && charCode <= 90;
      const isLower = charCode >= 97 && charCode <= 122;

      if (isUpper || isLower) {
        const baseCode = isUpper ? 65 : 97;
        const cipherIndex = charCode - baseCode;
        const keyChar = cleanKey[keyCursor % cleanKey.length];
        const keyIndex = keyChar.charCodeAt(0) - 65;
        const plainIndex = (cipherIndex - keyIndex + 26) % 26;
        const plainChar = String.fromCharCode(baseCode + plainIndex);

        result += plainChar;
        keyCursor++;

        const mathExpr = `(${cipherIndex} − ${keyIndex} + 26) mod 26 = ${plainIndex}`;
        stepLines.push(
          `  [${i}] '${char}' (${cipherIndex}) - '${keyChar}' (${keyIndex}) -> ${mathExpr} -> '${plainChar}'`
        );
        rows.push({
          pos: i,
          inputChar: char,
          inputIndex: String(cipherIndex),
          keyChar,
          keyIndex: String(keyIndex),
          mathExpr,
          outputChar: plainChar,
          outputIndex: String(plainIndex),
          isLetter: true
        });
      } else {
        result += char;
        const displayChar = char === " " ? "␣" : char === "\n" ? "↵" : char;
        stepLines.push(`  [${i}] '${displayChar}' -> unchanged (key cursor stays at ${keyCursor})`);
        rows.push({
          pos: i,
          inputChar: displayChar,
          inputIndex: "—",
          keyChar: "—",
          keyIndex: "—",
          mathExpr: "Passthrough (non-letter)",
          outputChar: displayChar,
          outputIndex: "—",
          isLetter: false
        });
      }
    }

    const trace = [
      `Mode    : Decrypt | Repeating Key = "${cleanKey}"`,
      `Formula : P_i = (C_i - K_i + 26) mod 26`,
      "",
      "Step-by-Step Reverse Polyalphabetic Trace:",
      ...stepLines
    ].join("\n");

    return {
      result,
      trace,
      visual: {
        type: "vigenere-table",
        title: `Reverse Vigenère Table (Key: "${cleanKey}")`,
        subtitle: "Subtract each aligned key letter index modulo 26 to recover the original plaintext.",
        inputHeader: "Cipher (Cᵢ)",
        outputHeader: "Plain (Pᵢ)",
        rows
      }
    };
  }
};
