/**
 * ============================================================================
 * CipherLab Module: Keyword Substitution Cipher
 * Student Full Name : [Member 2 — Insert Full Name]
 * Roll Number       : [Insert Roll Number]
 * Algorithm Name    : Keyword Monoalphabetic Substitution Cipher
 * Mathematical Form :
 *   CipherAlphabet = UniqueLetters(Keyword) + RemainingLetters(A..Z)
 *   Encryption : E(x) = CipherAlphabet[plainIndex(x)]
 *   Decryption : D(y) = PlainAlphabet[cipherIndex(y)]
 * ============================================================================
 */

const PLAIN_ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

function buildKeywordAlphabet(rawKeyword) {
  const cleanKeyword = String(rawKeyword).trim().toUpperCase();
  let uniqueKeyword = "";

  // Strip duplicate letters manually from the keyword
  for (let i = 0; i < cleanKeyword.length; i++) {
    const letter = cleanKeyword[i];
    if (uniqueKeyword.indexOf(letter) === -1) {
      uniqueKeyword += letter;
    }
  }

  // Append all remaining unused letters from A to Z in order
  let cipherAlphabet = uniqueKeyword;
  for (let i = 0; i < PLAIN_ALPHABET.length; i++) {
    const letter = PLAIN_ALPHABET[i];
    if (cipherAlphabet.indexOf(letter) === -1) {
      cipherAlphabet += letter;
    }
  }

  return {
    cleanKeyword,
    uniqueKeyword,
    plainAlphabet: PLAIN_ALPHABET,
    cipherAlphabet
  };
}

export const keywordCipher = {
  id: "keyword",
  name: "Keyword Substitution (Member 2)",
  owner: "Member 2",
  formula: "CipherAlphabet = Unique(Keyword) + Remaining(A–Z)",
  sampleInput: "MEET AT DAWN",
  sampleKey: "SECURITY",
  keyPlaceholder: "Enter keyword letters (e.g., SECURITY)",
  keyHint: "Letters A–Z only; duplicate letters are removed automatically.",

  validateKey(key) {
    const trimmed = String(key ?? "").trim();
    if (trimmed.length === 0) {
      return "Invalid Key: Enter a keyword using letters A–Z only.";
    }

    for (let i = 0; i < trimmed.length; i++) {
      const code = trimmed.charCodeAt(i);
      const isUpper = code >= 65 && code <= 90;
      const isLower = code >= 97 && code <= 122;
      if (!isUpper && !isLower) {
        return "Invalid Key: Use letters A–Z only (no numbers, spaces, or symbols).";
      }
    }

    return null;
  },

  encrypt(plaintext, key) {
    const { cleanKeyword, uniqueKeyword, plainAlphabet, cipherAlphabet } =
      buildKeywordAlphabet(key);

    let result = "";
    const stepLines = [];
    const usedIndices = [];

    for (let i = 0; i < plaintext.length; i++) {
      const char = plaintext[i];
      const charCode = plaintext.charCodeAt(i);

      if (charCode >= 65 && charCode <= 90) {
        const plainIndex = charCode - 65;
        const cipherChar = cipherAlphabet[plainIndex];

        result += cipherChar;
        if (!usedIndices.includes(plainIndex)) usedIndices.push(plainIndex);
        stepLines.push(
          `  [${i}] '${char}' -> Plain[${plainIndex}] -> Cipher[${plainIndex}] = '${cipherChar}'`
        );
      } else if (charCode >= 97 && charCode <= 122) {
        const plainIndex = charCode - 97;
        const cipherChar = cipherAlphabet[plainIndex].toLowerCase();

        result += cipherChar;
        if (!usedIndices.includes(plainIndex)) usedIndices.push(plainIndex);
        stepLines.push(
          `  [${i}] '${char}' -> Plain[${plainIndex}] -> Cipher[${plainIndex}] = '${cipherChar}'`
        );
      } else {
        result += char;
        const displayChar = char === " " ? "SPACE" : char === "\n" ? "\\n" : char;
        stepLines.push(`  [${i}] '${displayChar}' -> unchanged (non-letter)`);
      }
    }

    const trace = [
      `Mode            : Encrypt`,
      `Raw Keyword     : ${cleanKeyword}`,
      `Unique Keyword  : ${uniqueKeyword} (${uniqueKeyword.length} unique letters)`,
      `Plain Alphabet  : ${plainAlphabet.split("").join(" ")}`,
      `Cipher Alphabet : ${cipherAlphabet.split("").join(" ")}`,
      "",
      "Step-by-Step Substitution Trace:",
      ...stepLines
    ].join("\n");

    return {
      result,
      trace,
      visual: {
        type: "alphabet-strip",
        title: `Keyword Substitution Map (Unique Key: "${uniqueKeyword}")`,
        subtitle: `Highlighted prefix (${uniqueKeyword.length} letters) comes from the deduplicated keyword; remaining A–Z letters fill the rest.`,
        topLabel: "Plain (A–Z)",
        bottomLabel: "Keyword Map",
        topRow: plainAlphabet.split(""),
        bottomRow: cipherAlphabet.split(""),
        usedIndices,
        highlightPrefixLength: uniqueKeyword.length
      }
    };
  },

  decrypt(ciphertext, key) {
    const { cleanKeyword, uniqueKeyword, plainAlphabet, cipherAlphabet } =
      buildKeywordAlphabet(key);

    let result = "";
    const stepLines = [];
    const usedIndices = [];

    for (let i = 0; i < ciphertext.length; i++) {
      const char = ciphertext[i];
      const charCode = ciphertext.charCodeAt(i);

      if (charCode >= 65 && charCode <= 90) {
        const cipherIndex = cipherAlphabet.indexOf(char);
        const plainChar = plainAlphabet[cipherIndex];

        result += plainChar;
        if (!usedIndices.includes(cipherIndex)) usedIndices.push(cipherIndex);
        stepLines.push(
          `  [${i}] '${char}' -> found at Cipher[${cipherIndex}] -> Plain[${cipherIndex}] = '${plainChar}'`
        );
      } else if (charCode >= 97 && charCode <= 122) {
        const upperChar = char.toUpperCase();
        const cipherIndex = cipherAlphabet.indexOf(upperChar);
        const plainChar = plainAlphabet[cipherIndex].toLowerCase();

        result += plainChar;
        if (!usedIndices.includes(cipherIndex)) usedIndices.push(cipherIndex);
        stepLines.push(
          `  [${i}] '${char}' -> found at Cipher[${cipherIndex}] -> Plain[${cipherIndex}] = '${plainChar}'`
        );
      } else {
        result += char;
        const displayChar = char === " " ? "SPACE" : char === "\n" ? "\\n" : char;
        stepLines.push(`  [${i}] '${displayChar}' -> unchanged (non-letter)`);
      }
    }

    const trace = [
      `Mode            : Decrypt`,
      `Raw Keyword     : ${cleanKeyword}`,
      `Unique Keyword  : ${uniqueKeyword} (${uniqueKeyword.length} unique letters)`,
      `Cipher Alphabet : ${cipherAlphabet.split("").join(" ")}`,
      `Plain Alphabet  : ${plainAlphabet.split("").join(" ")}`,
      "",
      "Step-by-Step Reverse Substitution Trace:",
      ...stepLines
    ].join("\n");

    return {
      result,
      trace,
      visual: {
        type: "alphabet-strip",
        title: `Reverse Keyword Substitution Map (Unique Key: "${uniqueKeyword}")`,
        subtitle: `Look up each ciphertext letter in the top row and read the recovered plaintext letter below.`,
        topLabel: "Keyword Map",
        bottomLabel: "Plain (A–Z)",
        topRow: cipherAlphabet.split(""),
        bottomRow: plainAlphabet.split(""),
        usedIndices,
        highlightPrefixLength: uniqueKeyword.length
      }
    };
  }
};
