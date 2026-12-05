/**
 * ============================================================================
 * CipherLab Module: Rail Fence Cipher
 * Student Full Name : [Member 4 — Insert Full Name]
 * Roll Number       : [Insert Roll Number]
 * Algorithm Name    : Rail Fence Transposition Cipher (Zig-Zag Matrix)
 * Mathematical Form :
 *   Cycle Period T = 2 * (rails - 1)
 *   Encryption : Write characters along zig-zag rails, then read row-by-row.
 *   Decryption : Mark zig-zag positions, fill row-by-row, then read zig-zag.
 * ============================================================================
 */

function createEmptyMatrix(rails, cols) {
  const railMatrix = [];
  for (let r = 0; r < rails; r++) {
    const row = [];
    for (let c = 0; c < cols; c++) {
      row.push(null);
    }
    railMatrix.push(row);
  }
  return railMatrix;
}

function formatMatrixForTrace(railMatrix) {
  const lines = [];
  for (let r = 0; r < railMatrix.length; r++) {
    let rowText = `Rail ${r + 1}: `;
    for (let c = 0; c < railMatrix[r].length; c++) {
      const cell = railMatrix[r][c];
      if (cell === null) {
        rowText += "· ";
      } else if (cell === " ") {
        rowText += "␣ ";
      } else if (cell === "\n") {
        rowText += "↵ ";
      } else {
        rowText += `${cell} `;
      }
    }
    lines.push(rowText.trimEnd());
  }
  return lines;
}

export const railFenceCipher = {
  id: "railfence",
  name: "Rail Fence Cipher (Member 4)",
  owner: "Member 4",
  formula: "Cycle Period T = 2 × (rails − 1)  |  Zig-Zag Matrix Transposition",
  sampleInput: "WE ARE DISCOVERED RUN AT ONCE",
  sampleKey: "3",
  keyPlaceholder: "Enter number of rails (e.g., 3)",
  keyHint: "Whole number from 2 to (text length − 1); rejects 1 or non-numeric keys.",

  validateKey(key, text = "") {
    const trimmed = String(key ?? "").trim();
    if (trimmed.length === 0 || !/^-?\d+$/.test(trimmed)) {
      return "Invalid Key: Enter a whole number of rails (minimum 2).";
    }

    const rails = Number(trimmed);
    if (!Number.isInteger(rails) || rails < 2) {
      return "Invalid Key: Number of rails must be at least 2 (1 rail does not transpose text).";
    }

    if (typeof text === "string" && text.length > 0) {
      if (text.length < 3) {
        return "Invalid Input: Enter at least 3 characters so rails can be between 2 and (text length − 1).";
      }
      if (rails > text.length - 1) {
        return `Invalid Key: Rails (${rails}) must be between 2 and ${text.length - 1} (text length − 1).`;
      }
    }

    return null;
  },

  encrypt(plaintext, key) {
    const rails = Number(String(key).trim());
    const length = plaintext.length;
    const railMatrix = createEmptyMatrix(rails, length);

    let currentRail = 0;
    let direction = 1; // +1 moves down, -1 moves up

    for (let col = 0; col < length; col++) {
      railMatrix[currentRail][col] = plaintext[col];

      if (currentRail === 0) {
        direction = 1;
      } else if (currentRail === rails - 1) {
        direction = -1;
      }
      currentRail += direction;
    }

    let result = "";
    const railStrings = [];
    for (let r = 0; r < rails; r++) {
      let rowChunk = "";
      for (let col = 0; col < length; col++) {
        if (railMatrix[r][col] !== null) {
          rowChunk += railMatrix[r][col];
          result += railMatrix[r][col];
        }
      }
      railStrings.push(rowChunk);
    }

    const trace = [
      `Mode         : Encrypt | Rails = ${rails} | Cycle Period T = ${2 * (rails - 1)}`,
      `Text Length  : ${length} characters`,
      "",
      "Zig-Zag Rail Matrix (write diagonally, read row-by-row):",
      ...formatMatrixForTrace(railMatrix),
      "",
      "Row Concatenation:",
      ...railStrings.map((chunk, idx) => `  Rail ${idx + 1}: "${chunk}"`),
      `  Output : "${result}"`
    ].join("\n");

    return {
      result,
      trace,
      visual: {
        type: "rail-grid",
        title: `Zig-Zag Rail Fence Matrix (${rails} Rails)`,
        subtitle: "Characters are placed diagonally down and up, then concatenated left-to-right per rail.",
        rails,
        cols: length,
        matrix: railMatrix,
        railStrings,
        mode: "encrypt"
      }
    };
  },

  decrypt(ciphertext, key) {
    const rails = Number(String(key).trim());
    const length = ciphertext.length;
    const railMatrix = createEmptyMatrix(rails, length);

    // Step 1: Mark all zig-zag path cells with true
    let currentRail = 0;
    let direction = 1;
    for (let col = 0; col < length; col++) {
      railMatrix[currentRail][col] = true;

      if (currentRail === 0) {
        direction = 1;
      } else if (currentRail === rails - 1) {
        direction = -1;
      }
      currentRail += direction;
    }

    // Step 2: Fill marked cells row-by-row from ciphertext
    let readIndex = 0;
    const railStrings = [];
    for (let r = 0; r < rails; r++) {
      let rowChunk = "";
      for (let col = 0; col < length; col++) {
        if (railMatrix[r][col] === true) {
          const ch = ciphertext[readIndex];
          railMatrix[r][col] = ch;
          rowChunk += ch;
          readIndex++;
        }
      }
      railStrings.push(rowChunk);
    }

    // Step 3: Walk the zig-zag path again to recover plaintext
    let result = "";
    currentRail = 0;
    direction = 1;
    for (let col = 0; col < length; col++) {
      result += railMatrix[currentRail][col];

      if (currentRail === 0) {
        direction = 1;
      } else if (currentRail === rails - 1) {
        direction = -1;
      }
      currentRail += direction;
    }

    const trace = [
      `Mode         : Decrypt | Rails = ${rails} | Cycle Period T = ${2 * (rails - 1)}`,
      `Text Length  : ${length} characters`,
      "",
      "Reconstructed Zig-Zag Matrix (fill row-by-row, read diagonally):",
      ...formatMatrixForTrace(railMatrix),
      "",
      "Ciphertext Slices Placed Per Rail:",
      ...railStrings.map((chunk, idx) => `  Rail ${idx + 1}: "${chunk}"`),
      `  Recovered Plaintext: "${result}"`
    ].join("\n");

    return {
      result,
      trace,
      visual: {
        type: "rail-grid",
        title: `Reconstructed Rail Fence Matrix (${rails} Rails)`,
        subtitle: "Zig-zag slots are marked first, filled row-by-row from ciphertext, then read diagonally.",
        rails,
        cols: length,
        matrix: railMatrix,
        railStrings,
        mode: "decrypt"
      }
    };
  }
};
