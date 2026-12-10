/**
 * ============================================================================
 * CipherLab Module: Nihilist Transposition Cipher
 * Student Full Name : [Member 1 — Insert Full Name]
 * Roll Number       : [Insert Roll Number]
 * Algorithm Name    : Nihilist Transposition (Double-Axis Grid Permutation)
 * Historical Era    : 19th-Century Tsarist Russia (Dostoevsky's Demons era)
 * Mathematical Form :
 *   Given N×N grid G and permutation key K = (k_1, ..., k_N) (0-based k'_i = k_i - 1):
 *   Encryption : R[r][c] = G[k'_r][c]  (Row Swap),  C[r][c] = R[r][k'_c]  (Column Swap)
 *   Decryption : R[r][k'_c] = C[r][c]  (Undo Cols), G[k'_r][c] = R[r][c]  (Undo Rows)
 * ============================================================================
 */

const PAD_CHAR = "X";

function parsePermutationKey(rawKey) {
  const trimmed = String(rawKey ?? "").trim();
  if (trimmed.length === 0) {
    return { error: "Invalid Key: Enter a permutation of 1..N (e.g., 3-1-4-2 or 3142)." };
  }

  let parts;
  if (/[\s,-]/.test(trimmed)) {
    parts = trimmed.split(/[\s,-]+/).filter(Boolean);
  } else if (/^\d+$/.test(trimmed)) {
    parts = trimmed.split("");
  } else {
    return { error: "Invalid Key: Use digits 1..N separated by hyphens or spaces (e.g., 3-1-4-2)." };
  }

  if (parts.length < 2) {
    return { error: "Invalid Key: Grid dimension N must be at least 2 (e.g., 2-1 or 3-1-4-2)." };
  }
  if (parts.length > 10) {
    return { error: "Invalid Key: Keep grid dimension N at 10 or below for readable matrix display." };
  }

  const keyNumbers = [];
  for (let i = 0; i < parts.length; i++) {
    if (!/^\d+$/.test(parts[i])) {
      return { error: "Invalid Key: Key must contain whole numbers only (e.g., 3-1-4-2)." };
    }
    keyNumbers.push(Number(parts[i]));
  }

  const size = keyNumbers.length;
  const seen = new Array(size + 1).fill(false);
  for (let i = 0; i < size; i++) {
    const num = keyNumbers[i];
    if (num < 1 || num > size) {
      return {
        error: `Invalid Key: Key of length ${size} must use every number from 1 to ${size} exactly once.`
      };
    }
    if (seen[num]) {
      return {
        error: `Invalid Key: Duplicate number '${num}' found. Each number from 1 to ${size} must appear once.`
      };
    }
    seen[num] = true;
  }

  const keyOrder = [];
  for (let i = 0; i < size; i++) {
    keyOrder.push(keyNumbers[i] - 1);
  }

  return { size, keyNumbers, keyOrder, error: null };
}

function buildGridFromBlock(blockText, size) {
  const grid = [];
  let cursor = 0;
  for (let r = 0; r < size; r++) {
    const row = [];
    for (let c = 0; c < size; c++) {
      row.push(blockText[cursor]);
      cursor++;
    }
    grid.push(row);
  }
  return grid;
}

function readGridRowByRow(grid) {
  let out = "";
  for (let r = 0; r < grid.length; r++) {
    for (let c = 0; c < grid[r].length; c++) {
      out += grid[r][c];
    }
  }
  return out;
}

function formatGridLines(title, grid, rowHeaders, colHeaders) {
  const header = "      " + colHeaders.map((h) => String(h).padStart(2, " ")).join(" ");
  const lines = [title, header];
  for (let r = 0; r < grid.length; r++) {
    const rowCells = grid[r].map((ch) => {
      const shown = ch === " " ? "␣" : ch === "\n" ? "↵" : ch;
      return shown.padStart(2, " ");
    });
    lines.push(`  R${rowHeaders[r]}: ${rowCells.join(" ")}`);
  }
  return lines;
}

export const nihilistTranspositionCipher = {
  id: "nihilist-transposition",
  name: "Nihilist Transposition (Member 1)",
  owner: "Member 1 — Russian Nihilists (Dostoevsky)",
  formula: "Row Swap: R[r][c] = G[k_r][c]  →  Col Swap: C[r][c] = R[r][k_c]",
  sampleInput: "MEET AT MIDNIGHT",
  sampleKey: "3-1-4-2",
  keyPlaceholder: "Enter permutation 1..N (e.g., 3-1-4-2)",
  keyHint: "Permutation of 1..N (each digit used once). Forms an N×N square grid (pads short blocks with 'X').",

  validateKey(key) {
    const parsed = parsePermutationKey(key);
    return parsed.error;
  },

  encrypt(plaintext, key) {
    const { size, keyNumbers, keyOrder } = parsePermutationKey(key);
    const blockSize = size * size;
    const identityHeaders = [];
    for (let i = 1; i <= size; i++) identityHeaders.push(i);

    let paddedText = plaintext;
    const remainder = paddedText.length % blockSize;
    let padCount = 0;
    if (remainder !== 0) {
      padCount = blockSize - remainder;
      for (let p = 0; p < padCount; p++) {
        paddedText += PAD_CHAR;
      }
    }

    const totalBlocks = paddedText.length / blockSize;
    let result = "";
    const traceBlocks = [];
    const visualBlocks = [];

    for (let b = 0; b < totalBlocks; b++) {
      const blockSlice = paddedText.slice(b * blockSize, (b + 1) * blockSize);
      const originalGrid = buildGridFromBlock(blockSlice, size);

      // Step 1: Permute rows using keyOrder
      const rowPermGrid = [];
      for (let r = 0; r < size; r++) {
        const sourceRow = originalGrid[keyOrder[r]];
        rowPermGrid.push(sourceRow.slice());
      }

      // Step 2: Permute columns using the same keyOrder
      const finalGrid = [];
      for (let r = 0; r < size; r++) {
        const newRow = [];
        for (let c = 0; c < size; c++) {
          newRow.push(rowPermGrid[r][keyOrder[c]]);
        }
        finalGrid.push(newRow);
      }

      const blockOutput = readGridRowByRow(finalGrid);
      result += blockOutput;

      traceBlocks.push(
        `--- Block ${b + 1} (${size}×${size}) ---`,
        ...formatGridLines("1. Original Grid (Row-Major):", originalGrid, identityHeaders, identityHeaders),
        "",
        ...formatGridLines(`2. After Row Permutation [${keyNumbers.join("-")}]:`, rowPermGrid, keyNumbers, identityHeaders),
        "",
        ...formatGridLines(`3. After Column Permutation [${keyNumbers.join("-")}]:`, finalGrid, keyNumbers, keyNumbers),
        `Block Ciphertext: "${blockOutput}"`,
        ""
      );

      visualBlocks.push({
        blockIndex: b + 1,
        stages: [
          {
            label: "1. Original Grid",
            rowHeaders: identityHeaders,
            colHeaders: identityHeaders,
            grid: originalGrid
          },
          {
            label: `2. Rows → [${keyNumbers.join("-")}]`,
            rowHeaders: keyNumbers,
            colHeaders: identityHeaders,
            grid: rowPermGrid
          },
          {
            label: `3. Cols → [${keyNumbers.join("-")}]`,
            rowHeaders: keyNumbers,
            colHeaders: keyNumbers,
            grid: finalGrid
          }
        ]
      });
    }

    const trace = [
      `Mode       : Encrypt | Key = [${keyNumbers.join("-")}] | Grid = ${size}×${size} (${blockSize} chars/block)`,
      padCount > 0
        ? `Padding    : Added ${padCount} '${PAD_CHAR}' pad char(s) to complete the final ${size}×${size} grid`
        : `Padding    : None (exact multiple of ${blockSize})`,
      "",
      ...traceBlocks,
      `Final Ciphertext: "${result}"`
    ].join("\n");

    return {
      result,
      trace,
      visual: {
        type: "nihilist-grids",
        title: `Nihilist Double-Axis Transposition (${size}×${size} Grid, Key: ${keyNumbers.join("-")})`,
        subtitle: "Rows are permuted first using the key, then columns of the resulting grid are permuted using the exact same key.",
        blocks: visualBlocks
      }
    };
  },

  decrypt(ciphertext, key) {
    const { size, keyNumbers, keyOrder } = parsePermutationKey(key);
    const blockSize = size * size;
    const identityHeaders = [];
    for (let i = 1; i <= size; i++) identityHeaders.push(i);

    if (ciphertext.length % blockSize !== 0) {
      throw new Error(
        `Ciphertext length (${ciphertext.length}) must be a multiple of ${blockSize} (${size}×${size} grid for key ${keyNumbers.join("-")}).`
      );
    }

    const totalBlocks = ciphertext.length / blockSize;
    let result = "";
    const traceBlocks = [];
    const visualBlocks = [];

    for (let b = 0; b < totalBlocks; b++) {
      const blockSlice = ciphertext.slice(b * blockSize, (b + 1) * blockSize);
      const cipherGrid = buildGridFromBlock(blockSlice, size);

      // Step 1: Reverse column permutation
      const unColGrid = [];
      for (let r = 0; r < size; r++) {
        const restoredRow = new Array(size);
        for (let c = 0; c < size; c++) {
          restoredRow[keyOrder[c]] = cipherGrid[r][c];
        }
        unColGrid.push(restoredRow);
      }

      // Step 2: Reverse row permutation
      const originalGrid = new Array(size);
      for (let r = 0; r < size; r++) {
        originalGrid[keyOrder[r]] = unColGrid[r].slice();
      }

      const blockPlain = readGridRowByRow(originalGrid);
      result += blockPlain;

      traceBlocks.push(
        `--- Block ${b + 1} (${size}×${size}) ---`,
        ...formatGridLines("1. Ciphertext Grid:", cipherGrid, keyNumbers, keyNumbers),
        "",
        ...formatGridLines("2. After Undoing Column Permutation:", unColGrid, keyNumbers, identityHeaders),
        "",
        ...formatGridLines("3. After Undoing Row Permutation (Recovered):", originalGrid, identityHeaders, identityHeaders),
        `Block Plaintext: "${blockPlain}"`,
        ""
      );

      visualBlocks.push({
        blockIndex: b + 1,
        stages: [
          {
            label: "1. Ciphertext Grid",
            rowHeaders: keyNumbers,
            colHeaders: keyNumbers,
            grid: cipherGrid
          },
          {
            label: "2. Undo Column Swap",
            rowHeaders: keyNumbers,
            colHeaders: identityHeaders,
            grid: unColGrid
          },
          {
            label: "3. Undo Row Swap",
            rowHeaders: identityHeaders,
            colHeaders: identityHeaders,
            grid: originalGrid
          }
        ]
      });
    }

    const trace = [
      `Mode       : Decrypt | Key = [${keyNumbers.join("-")}] | Grid = ${size}×${size} (${blockSize} chars/block)`,
      `Order      : Reverse Column Permutation first, then Reverse Row Permutation`,
      "",
      ...traceBlocks,
      `Recovered Plaintext: "${result}"`
    ].join("\n");

    return {
      result,
      trace,
      visual: {
        type: "nihilist-grids",
        title: `Reverse Nihilist Transposition (${size}×${size} Grid, Key: ${keyNumbers.join("-")})`,
        subtitle: "Decryption reverses the axis order: restore original column positions first, then restore original row positions.",
        blocks: visualBlocks
      }
    };
  }
};
