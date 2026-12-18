// Chaocipher uses two shuffled alphabets, like two wheels.
// A letter is found on one wheel and replaced by the letter
// in the same position on the other wheel. After every letter,
// both wheels are rotated and shuffled a little, so the same
// letter does not encrypt the same way twice.
//
// The two alphabets below are the original 1918 ones.

const defaultLeft = "HXUCZVAMDSLKPEFJRIGTWOBNYQ";
const defaultRight = "PTLNBQDEOYSFAVZKGJRIHWXUMC";

function isAlphabet(text) {
  if (text.length !== 26) return false;

  for (const ch of text) {
    if (ch < "A" || ch > "Z") return false;
  }
  return new Set(text).size === 26;
}

function readWheels(key) {
  const text = key.trim();

  if (text === "" || text.toUpperCase() === "DEFAULT") {
    return [defaultLeft, defaultRight];
  }

  const parts = text.split("|").map((part) => part.trim().toUpperCase());
  if (parts.length !== 2 || !isAlphabet(parts[0]) || !isAlphabet(parts[1])) {
    throw new Error("Key should be two alphabets separated by |, or left blank.");
  }
  return parts;
}

function rotate(wheel, places) {
  return wheel.slice(places) + wheel.slice(0, places);
}

function run(text, key, encrypting) {
  let [left, right] = readWheels(key);
  let result = "";

  for (const ch of text) {
    const upper = ch.toUpperCase();

    if (upper < "A" || upper > "Z") {
      result += ch;
      continue;
    }

    let index;
    let changed;
    if (encrypting) {
      index = right.indexOf(upper);
      changed = left[index];
    } else {
      index = left.indexOf(upper);
      changed = right[index];
    }

    result += ch === upper ? changed : changed.toLowerCase();

    // Shuffle both wheels before the next letter.
    left = rotate(left, index);
    left = left[0] + left.slice(2, 14) + left[1] + left.slice(14);

    right = rotate(right, (index + 1) % 26);
    right = right.slice(0, 2) + right.slice(3, 14) + right[2] + right.slice(14);
  }

  return result;
}

export const chaocipherCipher = {
  name: "Chaocipher",
  keyHint: "Two alphabets separated by |. Leave blank for the 1918 alphabets.",
  sampleText: "WELLDONEISBETTERTHANWELLSAID",
  sampleKey: defaultLeft + " | " + defaultRight,

  encrypt(text, key) {
    return run(text, key, true);
  },

  decrypt(text, key) {
    return run(text, key, false);
  }
};
