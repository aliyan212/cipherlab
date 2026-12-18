// Multiplicative cipher: turn each letter into a number (A=0 ... Z=25),
// multiply it by the key, and take the result mod 26.
// The key must share no factor with 26, otherwise some letters collide
// and decryption is impossible. Decryption multiplies by the inverse key.

function gcd(a, b) {
  while (b !== 0) {
    const rest = a % b;
    a = b;
    b = rest;
  }
  return a;
}

function readKey(key) {
  const number = Number(key.trim());

  if (!Number.isInteger(number) || number < 1 || number > 25 || gcd(number, 26) !== 1) {
    throw new Error("Key must be one of: 1, 3, 5, 7, 9, 11, 15, 17, 19, 21, 23, 25.");
  }
  return number;
}

function findInverse(key) {
  for (let i = 1; i < 26; i++) {
    if ((key * i) % 26 === 1) return i;
  }
}

function multiplyLetters(text, multiplier) {
  let result = "";

  for (const ch of text) {
    const code = ch.charCodeAt(0);
    let base = 0;

    if (code >= 65 && code <= 90) base = 65;
    else if (code >= 97 && code <= 122) base = 97;

    if (base === 0) {
      result += ch;
    } else {
      result += String.fromCharCode(base + ((code - base) * multiplier) % 26);
    }
  }

  return result;
}

export const multiplicativeCipher = {
  name: "Multiplicative Cipher",
  keyHint: "A number that shares no factor with 26, for example 7.",
  sampleText: "MODULAR ARITHMETIC",
  sampleKey: "7",

  encrypt(text, key) {
    return multiplyLetters(text, readKey(key));
  },

  decrypt(text, key) {
    const inverse = findInverse(readKey(key));
    return multiplyLetters(text, inverse);
  }
};
