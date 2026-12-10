/**
 * ============================================================================
 * CipherLab Module: Chaocipher (1918)
 * Student Full Name : [Member 4 — Insert Full Name]
 * Roll Number       : [Insert Roll Number]
 * Algorithm Name    : Chaocipher (Dynamic Self-Permuting Dual-Alphabet Cipher)
 * Historical Era    : 1918 WWI Prague Era — Invented by John Francis Byrne
 * Mathematical Form :
 *   Maintain Left (ciphertext) & Right (plaintext) 26-letter alphabets.
 *   Encrypt: idx = Right.indexOf(P) -> output Left[idx]; then permute Left & Right.
 *   Decrypt: idx = Left.indexOf(C)  -> output Right[idx]; then apply exact same permutation.
 * ============================================================================
 */

// Official 1918 John F. Byrne / Moshe Rubin reference starting wheels
const DEFAULT_LEFT_ALPHABET = "HXUCZVAMDSLKPEFJRIGTWOBNYQ";
const DEFAULT_RIGHT_ALPHABET = "PTLNBQDEOYSFAVZKGJRIHWXUMC";

function isValidAlphabet26(str) {
  if (str.length !== 26) return false;
  const seen = new Array(26).fill(false);
  for (let i = 0; i < 26; i++) {
    const code = str.charCodeAt(i);
    if (code < 65 || code > 90) return false;
    const idx = code - 65;
    if (seen[idx]) return false;
    seen[idx] = true;
  }
  return true;
}

function parseChaocipherKey(rawKey) {
  const trimmed = String(rawKey ?? "").trim();
  if (trimmed.length === 0) {
    return {
      error: "Invalid Key: Enter two 26-letter A–Z alphabets separated by '|' (e.g., LEFT | RIGHT)."
    };
  }

  const parts = trimmed.split("|");
  if (parts.length !== 2) {
    return {
      error: "Invalid Key: Separate the Left (cipher) and Right (plain) 26-letter alphabets with '|'."
    };
  }

  const leftAlphabet = parts[0].replace(/\s+/g, "").toUpperCase();
  const rightAlphabet = parts[1].replace(/\s+/g, "").toUpperCase();

  if (!isValidAlphabet26(leftAlphabet)) {
    return {
      error: `Invalid Left Alphabet (${leftAlphabet.length} chars): Must contain all 26 letters A–Z exactly once.`
    };
  }
  if (!isValidAlphabet26(rightAlphabet)) {
    return {
      error: `Invalid Right Alphabet (${rightAlphabet.length} chars): Must contain all 26 letters A–Z exactly once.`
    };
  }

  return { leftAlphabet, rightAlphabet, error: null };
}

/**
 * Permutes both 26-letter wheels after processing a character at `zenithIndex`.
 * Identical for both encryption and decryption (Byrne's self-shifting rules).
 */
function permuteWheels(leftAlphabet, rightAlphabet, zenithIndex) {
  // Left (Ciphertext) wheel:
  // 1. Rotate zenithIndex to position 0
  let nextLeft = leftAlphabet.slice(zenithIndex) + leftAlphabet.slice(0, zenithIndex);
  // 2. Extract char at index 1, shift indices 2..13 left by 1, insert at nadir (index 13)
  nextLeft = nextLeft[0] + nextLeft.slice(2, 14) + nextLeft[1] + nextLeft.slice(14);

  // Right (Plaintext) wheel:
  // 1. Rotate zenithIndex to position 0, then shift 1 extra position left
  const rightShift = (zenithIndex + 1) % 26;
  let nextRight = rightAlphabet.slice(rightShift) + rightAlphabet.slice(0, rightShift);
  // 2. Extract char at index 2, shift indices 3..13 left by 1, insert at nadir (index 13)
  nextRight = nextRight.slice(0, 2) + nextRight.slice(3, 14) + nextRight[2] + nextRight.slice(14);

  return { nextLeft, nextRight };
}

function processChaocipher(text, key, mode) {
  const parsed = parseChaocipherKey(key);
  let leftWheel = parsed.leftAlphabet;
  let rightWheel = parsed.rightAlphabet;

  let result = "";
  const stepLines = [];
  const rows = [];
  let letterCount = 0;

  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    const code = text.charCodeAt(i);
    const isUpper = code >= 65 && code <= 90;
    const isLower = code >= 97 && code <= 122;

    if (isUpper || isLower) {
      const upperChar = char.toUpperCase();
      const zenithIndex =
        mode === "encrypt"
          ? rightWheel.indexOf(upperChar)
          : leftWheel.indexOf(upperChar);

      const mappedUpper =
        mode === "encrypt" ? leftWheel[zenithIndex] : rightWheel[zenithIndex];
      const mappedChar = isLower ? mappedUpper.toLowerCase() : mappedUpper;
      result += mappedChar;

      const { nextLeft, nextRight } = permuteWheels(leftWheel, rightWheel, zenithIndex);

      stepLines.push(
        `  [${letterCount}] '${char}' @ idx ${zenithIndex} -> '${mappedChar}'`
      );
      stepLines.push(`       Left  -> ${nextLeft}`);
      stepLines.push(`       Right -> ${nextRight}`);

      rows.push({
        step: letterCount,
        inputChar: char,
        outputChar: mappedChar,
        zenithIndex,
        leftAfter: nextLeft,
        rightAfter: nextRight
      });

      leftWheel = nextLeft;
      rightWheel = nextRight;
      letterCount++;
    } else {
      result += char;
      const displayChar = char === " " ? "␣" : char === "\n" ? "↵" : char;
      stepLines.push(`  [pos=${i}] '${displayChar}' -> unchanged (wheels do not mutate)`);
    }
  }

  const trace = [
    `Mode          : ${mode === "encrypt" ? "Encrypt" : "Decrypt"} | Dynamic Self-Permuting Wheels`,
    `Initial Left  : ${parsed.leftAlphabet}`,
    `Initial Right : ${parsed.rightAlphabet}`,
    `Letters Moved : ${letterCount} wheel mutations`,
    "",
    "Step-by-Step Dynamic Wheel Mutation Trace:",
    ...stepLines
  ].join("\n");

  return {
    result,
    trace,
    visual: {
      type: "chaocipher-steps",
      title: `Chaocipher Dynamic Wheel Mutations (${mode === "encrypt" ? "Encrypt" : "Decrypt"})`,
      subtitle: "After every letter lookup, both Left (cipher) and Right (plain) 26-letter alphabets rotate and shift around Zenith [0] and Nadir [13].",
      mode,
      initialLeft: parsed.leftAlphabet,
      initialRight: parsed.rightAlphabet,
      rows
    }
  };
}

export const chaocipherCipher = {
  id: "chaocipher",
  name: "Chaocipher — 1918 (Member 4)",
  owner: "Member 4 — WWI Prague (John F. Byrne)",
  formula: "Lookup Left[idx] ↔ Right[idx], then rotate Zenith [0] & shift to Nadir [13]",
  sampleInput: "WELLDONEISBETTERTHANWELLSAID",
  sampleKey: `${DEFAULT_LEFT_ALPHABET} | ${DEFAULT_RIGHT_ALPHABET}`,
  keyPlaceholder: "LEFT_26_LETTERS | RIGHT_26_LETTERS",
  keyHint: "Two 26-letter A–Z permutations separated by '|' (Left cipher wheel | Right plain wheel).",

  validateKey(key) {
    return parseChaocipherKey(key).error;
  },

  encrypt(plaintext, key) {
    return processChaocipher(plaintext, key, "encrypt");
  },

  decrypt(ciphertext, key) {
    return processChaocipher(ciphertext, key, "decrypt");
  }
};
