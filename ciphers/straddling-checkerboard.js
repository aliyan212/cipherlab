/**
 * ============================================================================
 * CipherLab Module: Straddling Checkerboard Cipher
 * Student Full Name : [Member 5 — Group Leader — Insert Full Name]
 * Roll Number       : [Insert Roll Number]
 * Algorithm Name    : Straddling Checkerboard (Variable-Length Prefix-Free Grid)
 * Historical Era    : WWI Eastern Front & Classic Signal Intelligence
 * Mathematical Form :
 *   3×10 Grid: 8 high-frequency letters (E,T,A,O,N,R,I,S) -> 1 digit (0–9)
 *              2 blank prefix digits (p1, p2) -> 2-digit rows (p1·0..9, p2·0..9)
 *   Optional Non-Carrying Addition: C_i = (D_i + K_i) mod 10
 * ============================================================================
 */

const TOP_FREQ_LETTERS = ["E", "T", "A", "O", "N", "R", "I", "S"];
const REMAINING_SYMBOLS = [
  "B", "C", "D", "F", "G", "H", "J", "K", "L", "M",
  "P", "Q", "U", "V", "W", "X", "Y", "Z", " ", "."
];

function parseCheckerboardKey(rawKey) {
  const trimmed = String(rawKey ?? "").trim();
  if (trimmed.length === 0) {
    return {
      error: "Invalid Key: Enter two distinct prefix digits 0–9 (e.g., 2,6 or 2,6 | 0452)."
    };
  }

  const sections = trimmed.split("|");
  if (sections.length > 2) {
    return {
      error: "Invalid Key: Use format 'prefix1,prefix2' or 'prefix1,prefix2 | numericKey' (e.g., 2,6 | 0452)."
    };
  }

  const prefixParts = sections[0].trim().split(/[\s,-]+/).filter(Boolean);
  if (prefixParts.length !== 2) {
    return {
      error: "Invalid Key: Provide exactly two distinct single digits 0–9 separated by a comma (e.g., 2,6)."
    };
  }

  if (!/^[0-9]$/.test(prefixParts[0]) || !/^[0-9]$/.test(prefixParts[1])) {
    return {
      error: "Invalid Key: Both row prefix slots must be single digits from 0 to 9."
    };
  }

  const prefixA = Number(prefixParts[0]);
  const prefixB = Number(prefixParts[1]);
  if (prefixA === prefixB) {
    return {
      error: "Invalid Key: The two blank row-prefix digits must be different (e.g., 2,6)."
    };
  }

  // Sort prefixes cleanly so row 1 is the smaller digit and row 2 is the larger digit
  const [row1Prefix, row2Prefix] = prefixA < prefixB ? [prefixA, prefixB] : [prefixB, prefixA];

  let numericKey = "";
  if (sections.length === 2) {
    numericKey = sections[1].replace(/\s+/g, "");
    if (numericKey.length === 0 || !/^\d+$/.test(numericKey)) {
      return {
        error: "Invalid Numeric Key: After '|', enter digits 0–9 only (e.g., 2,6 | 0452)."
      };
    }
  }

  return { row1Prefix, row2Prefix, numericKey, error: null };
}

function buildCheckerboard(row1Prefix, row2Prefix) {
  const encodeMap = new Map();
  const decodeMap = new Map();
  const row0 = new Array(10).fill(null);
  const row1 = new Array(10).fill(null);
  const row2 = new Array(10).fill(null);

  // Fill Row 0 (8 high-frequency letters into 1-digit columns, skipping the 2 blank prefixes)
  let topIdx = 0;
  for (let col = 0; col < 10; col++) {
    if (col === row1Prefix || col === row2Prefix) {
      row0[col] = null; // Blank prefix slot
    } else {
      const ch = TOP_FREQ_LETTERS[topIdx++];
      row0[col] = ch;
      const code = String(col);
      encodeMap.set(ch, code);
      decodeMap.set(code, ch);
    }
  }

  // Fill Row 1 (prefix 1 + col 0..9)
  for (let col = 0; col < 10; col++) {
    const ch = REMAINING_SYMBOLS[col];
    row1[col] = ch;
    const code = `${row1Prefix}${col}`;
    encodeMap.set(ch, code);
    decodeMap.set(code, ch);
  }

  // Fill Row 2 (prefix 2 + col 0..9, ending with Space ' ' and Period '.')
  for (let col = 0; col < 10; col++) {
    const ch = REMAINING_SYMBOLS[10 + col];
    row2[col] = ch;
    const code = `${row2Prefix}${col}`;
    encodeMap.set(ch, code);
    decodeMap.set(code, ch);
  }

  return {
    rows: [
      { label: "Top (1-digit)", prefix: "", cells: row0 },
      { label: `Row ${row1Prefix}x`, prefix: String(row1Prefix), cells: row1 },
      { label: `Row ${row2Prefix}x`, prefix: String(row2Prefix), cells: row2 }
    ],
    encodeMap,
    decodeMap
  };
}

function formatSymbol(ch) {
  if (ch === " ") return "␣";
  return ch;
}

function groupDigitsByFive(digitStr) {
  const groups = [];
  for (let i = 0; i < digitStr.length; i += 5) {
    groups.push(digitStr.slice(i, i + 5));
  }
  return groups.join(" ");
}

export const straddlingCheckerboardCipher = {
  id: "straddling-checkerboard",
  name: "Straddling Checkerboard (Member 5)",
  owner: "Member 5 (Group Leader) — WWI Eastern Front",
  formula: "Top Row (E,T,A,O,N,R,I,S) → 1 digit | Rows p₁, p₂ → 2 digits | Optional +K (mod 10)",
  sampleInput: "EASTERN FRONT SIGNAL.",
  sampleKey: "2,6 | 0452",
  keyPlaceholder: "Two prefix digits (e.g., 2,6 or 2,6 | 0452)",
  keyHint: "Two distinct blank digits 0–9 (e.g., 2,6). Optional '| digits' adds non-carrying mod-10 encryption.",

  validateKey(key) {
    return parseCheckerboardKey(key).error;
  },

  encrypt(plaintext, key) {
    const { row1Prefix, row2Prefix, numericKey } = parseCheckerboardKey(key);
    const board = buildCheckerboard(row1Prefix, row2Prefix);
    const normalized = String(plaintext).toUpperCase();

    let rawDigits = "";
    const stepLines = [];
    const usedCodes = [];
    const tokenRows = [];

    for (let i = 0; i < normalized.length; i++) {
      const ch = normalized[i];
      const code = board.encodeMap.get(ch);
      if (!code) {
        throw new Error(
          `Character '${ch}' at position ${i} is not in the Straddling Checkerboard (supports A–Z, spaces, and '.').`
        );
      }

      rawDigits += code;
      if (!usedCodes.includes(code)) usedCodes.push(code);

      const lengthNote = code.length === 1 ? "1-digit (high-freq)" : "2-digit (prefixed)";
      stepLines.push(`  [${i}] '${formatSymbol(ch)}' -> ${code}  (${lengthNote})`);
      tokenRows.push({
        step: i,
        symbol: formatSymbol(ch),
        code,
        lengthNote
      });
    }

    // Optional non-carrying mod-10 addition
    let finalDigits = rawDigits;
    const mod10Lines = [];
    if (numericKey.length > 0) {
      let added = "";
      for (let i = 0; i < rawDigits.length; i++) {
        const plainDigit = Number(rawDigits[i]);
        const keyDigit = Number(numericKey[i % numericKey.length]);
        const cipherDigit = (plainDigit + keyDigit) % 10;
        added += String(cipherDigit);
      }
      finalDigits = added;
      mod10Lines.push(
        "",
        `Non-Carrying Mod-10 Addition (Key = ${numericKey}):`,
        `  Raw Digits : ${rawDigits}`,
        `  Key Stream : ${Array.from({ length: rawDigits.length }, (_, i) => numericKey[i % numericKey.length]).join("")}`,
        `  Mod-10 Sum : ${finalDigits}`
      );
    }

    const result = groupDigitsByFive(finalDigits);
    const avgDigits = (rawDigits.length / normalized.length).toFixed(2);
    const fixedWidthLen = normalized.length * 2;
    const savingsPct = Math.round(((fixedWidthLen - rawDigits.length) / fixedWidthLen) * 100);

    const trace = [
      `Mode        : Encrypt | Blank Prefixes = (${row1Prefix}, ${row2Prefix}) | Numeric Key = ${numericKey || "None"}`,
      `Compression : ${normalized.length} chars -> ${rawDigits.length} digits (${avgDigits} digits/char vs. 2.00 fixed-width, ${savingsPct}% shorter)`,
      "",
      "Step-by-Step Variable-Length Checkerboard Encoding:",
      ...stepLines,
      ...mod10Lines,
      "",
      `Grouped 5-Digit Output: ${result}`
    ].join("\n");

    return {
      result,
      trace,
      visual: {
        type: "checkerboard-grid",
        title: `3×10 Straddling Checkerboard (Prefixes: ${row1Prefix} & ${row2Prefix})`,
        subtitle: `Variable-length prefix-free encoding: ${normalized.length} chars compressed into ${rawDigits.length} digits (${avgDigits} digits/char, ${savingsPct}% shorter than 2-digit fixed codes).`,
        mode: "encrypt",
        row1Prefix,
        row2Prefix,
        numericKey,
        boardRows: board.rows,
        usedCodes,
        rawDigits,
        finalDigits,
        tokenRows
      }
    };
  },

  decrypt(ciphertext, key) {
    const { row1Prefix, row2Prefix, numericKey } = parseCheckerboardKey(key);
    const board = buildCheckerboard(row1Prefix, row2Prefix);

    const cleanDigits = String(ciphertext).replace(/\s+/g, "");
    if (cleanDigits.length === 0 || !/^\d+$/.test(cleanDigits)) {
      throw new Error(
        "Invalid Ciphertext: Straddling Checkerboard ciphertext must contain digits 0–9 (spaces allowed)."
      );
    }

    // Undo optional non-carrying mod-10 addition first
    let workingDigits = cleanDigits;
    const mod10Lines = [];
    if (numericKey.length > 0) {
      let subtracted = "";
      for (let i = 0; i < cleanDigits.length; i++) {
        const cipherDigit = Number(cleanDigits[i]);
        const keyDigit = Number(numericKey[i % numericKey.length]);
        const rawDigit = (cipherDigit - keyDigit + 10) % 10;
        subtracted += String(rawDigit);
      }
      workingDigits = subtracted;
      mod10Lines.push(
        `Reverse Non-Carrying Mod-10 Subtraction (Key = ${numericKey}):`,
        `  Cipher Digits : ${cleanDigits}`,
        `  Key Stream    : ${Array.from({ length: cleanDigits.length }, (_, i) => numericKey[i % numericKey.length]).join("")}`,
        `  Raw Digits    : ${workingDigits}`,
        ""
      );
    }

    // Prefix-free variable-length parse
    let result = "";
    const stepLines = [];
    const usedCodes = [];
    const tokenRows = [];
    let cursor = 0;
    let charStep = 0;

    while (cursor < workingDigits.length) {
      const firstDigit = workingDigits[cursor];
      const isPrefix =
        Number(firstDigit) === row1Prefix || Number(firstDigit) === row2Prefix;

      let code;
      if (isPrefix) {
        if (cursor + 1 >= workingDigits.length) {
          throw new Error(
            `Truncated Ciphertext: Trailing prefix digit '${firstDigit}' at index ${cursor} is missing its second digit.`
          );
        }
        code = workingDigits.slice(cursor, cursor + 2);
        cursor += 2;
      } else {
        code = firstDigit;
        cursor += 1;
      }

      const decodedChar = board.decodeMap.get(code);
      if (!decodedChar) {
        throw new Error(`Invalid Code '${code}': Not mapped in the current checkerboard.`);
      }

      result += decodedChar;
      if (!usedCodes.includes(code)) usedCodes.push(code);

      const lengthNote = code.length === 1 ? "1-digit (top row)" : "2-digit (prefixed row)";
      stepLines.push(`  [${charStep}] ${code} -> '${formatSymbol(decodedChar)}'  (${lengthNote})`);
      tokenRows.push({
        step: charStep,
        symbol: formatSymbol(decodedChar),
        code,
        lengthNote
      });
      charStep++;
    }

    const trace = [
      `Mode        : Decrypt | Blank Prefixes = (${row1Prefix}, ${row2Prefix}) | Numeric Key = ${numericKey || "None"}`,
      "",
      ...mod10Lines,
      "Step-by-Step Prefix-Free Decoding:",
      ...stepLines,
      "",
      `Recovered Plaintext: "${result}"`
    ].join("\n");

    return {
      result,
      trace,
      visual: {
        type: "checkerboard-grid",
        title: `Reverse Straddling Checkerboard Decode (Prefixes: ${row1Prefix} & ${row2Prefix})`,
        subtitle: `Prefix-free parsing reads 2 digits whenever it sees '${row1Prefix}' or '${row2Prefix}', and 1 digit otherwise.`,
        mode: "decrypt",
        row1Prefix,
        row2Prefix,
        numericKey,
        boardRows: board.rows,
        usedCodes,
        rawDigits: workingDigits,
        finalDigits: cleanDigits,
        tokenRows
      }
    };
  }
};
