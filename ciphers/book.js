/**
 * ============================================================================
 * CipherLab Module: Book / Ottendorf Cipher
 * Student Full Name : [Member 2 — Insert Full Name]
 * Roll Number       : [Insert Roll Number]
 * Algorithm Name    : Book / Ottendorf Running-Text Index Cipher
 * Historical Era    : WWII French Resistance (Albert Camus / Combat) & 18th-c. Ottendorf
 * Mathematical Form :
 *   Encryption : E(ch) = index of n-th occurrence of ch inside shared Key Passage P
 *   Decryption : D(idx) = P[idx]
 * ============================================================================
 */

const DEFAULT_PASSAGE =
  "On an exceptionally hot evening early in July, a young man walked quietly past the narrow bridge near Haymarket Square, carrying a faded blue notebook filled with jagged cipher notes, quick sketches, and zero fear of the vigilant Okhrana watchmen gazing from shadowed windows.";

function getActivePassage(key) {
  const raw = String(key ?? "").trim();
  return raw.toUpperCase() === "DEFAULT" ? DEFAULT_PASSAGE : raw;
}

function buildOccurrenceIndex(passageUpper) {
  const indexMap = new Map();
  for (let i = 0; i < passageUpper.length; i++) {
    const ch = passageUpper[i];
    if (!indexMap.has(ch)) {
      indexMap.set(ch, []);
    }
    indexMap.get(ch).push(i);
  }
  return indexMap;
}

function getContextSnippet(passage, idx) {
  const start = Math.max(0, idx - 6);
  const end = Math.min(passage.length, idx + 7);
  const prefix = start > 0 ? "…" : "";
  const suffix = end < passage.length ? "…" : "";
  return `${prefix}${passage.slice(start, end)}${suffix}`;
}

function formatCharDisplay(ch) {
  if (ch === " ") return "␣ (space)";
  if (ch === "\n") return "↵ (newline)";
  return ch;
}

export const bookCipher = {
  id: "book",
  name: "Book / Ottendorf Cipher (Member 2)",
  owner: "Member 2 — WWII Resistance (Camus / Combat)",
  formula: "E(ch) = IndexOf(ch in KeyPassage)  |  D(idx) = KeyPassage[idx]",
  sampleInput: "COMBAT AT DAWN",
  sampleKey: DEFAULT_PASSAGE,
  keyPlaceholder: "Paste a shared literary passage (or type DEFAULT)",
  keyHint: "Any shared key text containing your message's characters (cycles occurrences so repeated letters vary).",

  validateKey(key) {
    const passage = getActivePassage(key);
    if (passage.length < 10) {
      return "Invalid Key: Enter a shared passage of at least 10 characters (or type DEFAULT).";
    }
    return null;
  },

  encrypt(plaintext, key) {
    const passage = getActivePassage(key);
    const passageUpper = passage.toUpperCase();
    const indexMap = buildOccurrenceIndex(passageUpper);
    const usageCounter = new Map();

    const indices = [];
    const stepLines = [];
    const rows = [];
    const highlightedPositions = new Map();

    const normalizedInput = plaintext.toUpperCase();

    for (let i = 0; i < normalizedInput.length; i++) {
      const ch = normalizedInput[i];
      const positions = indexMap.get(ch);

      if (!positions || positions.length === 0) {
        throw new Error(
          `Character '${formatCharDisplay(ch)}' (position ${i}) does not appear in your key passage. Add it to the key text or type DEFAULT.`
        );
      }

      const usedSoFar = usageCounter.get(ch) || 0;
      const chosenOccurrence = usedSoFar % positions.length;
      const charIndex = positions[chosenOccurrence];
      usageCounter.set(ch, usedSoFar + 1);

      indices.push(String(charIndex));
      if (!highlightedPositions.has(charIndex)) {
        highlightedPositions.set(charIndex, []);
      }
      highlightedPositions.get(charIndex).push(i);

      const snippet = getContextSnippet(passage, charIndex);
      stepLines.push(
        `  [${i}] '${formatCharDisplay(ch)}' -> occurrence #${chosenOccurrence + 1} of ${positions.length} -> KeyText[${charIndex}]  ("${snippet}")`
      );

      rows.push({
        step: i,
        charDisplay: formatCharDisplay(ch),
        occurrenceLabel: `#${chosenOccurrence + 1} / ${positions.length}`,
        index: charIndex,
        snippet
      });
    }

    const result = indices.join(", ");
    const trace = [
      `Mode           : Encrypt (Plaintext -> Comma-Separated Passage Indices)`,
      `Key Length     : ${passage.length} characters (case-insensitive A–Z lookup)`,
      `Formula        : E(ch) = position of ch in shared key passage`,
      "",
      "Step-by-Step Book Index Lookup:",
      ...stepLines,
      "",
      `Index Ciphertext: ${result}`
    ].join("\n");

    return {
      result,
      trace,
      visual: {
        type: "book-passage",
        title: "Shared Literary Key Passage & Index Map (Encrypt)",
        subtitle: "Highlighted characters show the exact index positions selected inside the shared passage.",
        mode: "encrypt",
        passage,
        highlightedIndices: Array.from(highlightedPositions.keys()),
        rows
      }
    };
  },

  decrypt(ciphertext, key) {
    const passage = getActivePassage(key);
    const passageUpper = passage.toUpperCase();

    const tokens = String(ciphertext)
      .trim()
      .split(/[\s,]+/)
      .filter(Boolean);

    if (tokens.length === 0) {
      throw new Error("Invalid Ciphertext: Enter comma- or space-separated index numbers (e.g., 14, 3, 27).");
    }

    let result = "";
    const stepLines = [];
    const rows = [];
    const highlightedSet = new Set();

    for (let i = 0; i < tokens.length; i++) {
      const token = tokens[i];
      if (!/^\d+$/.test(token)) {
        throw new Error(
          `Invalid Index '${token}' at token #${i}: Book Cipher ciphertext must contain non-negative integer indices only.`
        );
      }

      const charIndex = Number(token);
      if (charIndex < 0 || charIndex >= passageUpper.length) {
        throw new Error(
          `Index ${charIndex} is out of bounds for the current key passage (valid range: 0–${passageUpper.length - 1}).`
        );
      }

      const recoveredChar = passageUpper[charIndex];
      result += recoveredChar;
      highlightedSet.add(charIndex);

      const snippet = getContextSnippet(passage, charIndex);
      stepLines.push(
        `  [${i}] Index ${charIndex} -> KeyText[${charIndex}] = '${formatCharDisplay(recoveredChar)}'  ("${snippet}")`
      );

      rows.push({
        step: i,
        charDisplay: formatCharDisplay(recoveredChar),
        occurrenceLabel: "Direct lookup",
        index: charIndex,
        snippet
      });
    }

    const trace = [
      `Mode           : Decrypt (Passage Indices -> Plaintext)`,
      `Key Length     : ${passage.length} characters`,
      `Formula        : D(idx) = KeyText[idx]`,
      "",
      "Step-by-Step Reverse Book Lookup:",
      ...stepLines,
      "",
      `Recovered Plaintext: "${result}"`
    ].join("\n");

    return {
      result,
      trace,
      visual: {
        type: "book-passage",
        title: "Shared Literary Key Passage & Direct Recovery (Decrypt)",
        subtitle: "Each ciphertext index points directly to its character position inside the shared key passage.",
        mode: "decrypt",
        passage,
        highlightedIndices: Array.from(highlightedSet),
        rows
      }
    };
  }
};
