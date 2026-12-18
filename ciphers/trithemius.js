// Trithemius shifts each letter a little more than the one before:
// first letter +0, second +1, third +2, and so on.
// Spaces and punctuation are left as they are and do not use up a shift.

function readStart(key) {
  const text = key.trim();
  if (text === "") return 0;

  const start = Number(text);
  if (!Number.isInteger(start) || start < 0 || start > 25) {
    throw new Error("Starting shift must be a whole number from 0 to 25.");
  }
  return start;
}

function shiftText(text, start, direction) {
  let result = "";
  let step = 0;

  for (const ch of text) {
    const code = ch.charCodeAt(0);
    let base = 0;

    if (code >= 65 && code <= 90) base = 65;       // A-Z
    else if (code >= 97 && code <= 122) base = 97; // a-z

    if (base === 0) {
      result += ch;
      continue;
    }

    const shift = start + step;
    step++;

    let moved = (code - base + direction * shift) % 26;
    if (moved < 0) moved += 26;

    result += String.fromCharCode(base + moved);
  }

  return result;
}

export const trithemiusCipher = {
  name: "Trithemius Cipher",
  keyHint: "Starting shift from 0 to 25. Leave blank for 0.",
  sampleText: "THE TRIAL BEGINS AT ZERO",
  sampleKey: "0",

  encrypt(text, key) {
    return shiftText(text, readStart(key), 1);
  },

  decrypt(text, key) {
    return shiftText(text, readStart(key), -1);
  }
};
