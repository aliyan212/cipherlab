// XOR each byte of the text with the key, repeating the key.
// The result is shown as hex so it can be copied safely.
// Running XOR again with the same key gives the original text back.

function xorWithKey(bytes, key) {
  const keyBytes = new TextEncoder().encode(key);
  const result = [];

  for (let i = 0; i < bytes.length; i++) {
    result.push(bytes[i] ^ keyBytes[i % keyBytes.length]);
  }

  return result;
}

export const xorCipher = {
  name: "XOR Cipher",
  keyHint: "Any word or phrase, for example SECRET.",
  sampleText: "HELLO CIPHERLAB",
  sampleKey: "SECRET",

  encrypt(text, key) {
    if (!key) throw new Error("Enter a key first.");

    const bytes = new TextEncoder().encode(text);
    const encrypted = xorWithKey(bytes, key);

    let hex = "";
    for (const byte of encrypted) {
      if (hex) hex += " ";
      hex += byte.toString(16).toUpperCase().padStart(2, "0");
    }
    return hex;
  },

  decrypt(text, key) {
    if (!key) throw new Error("Enter a key first.");

    const bytes = [];

    for (const part of text.trim().split(" ")) {
      if (part === "") continue;

      const isHex = part.length === 2 &&
        "0123456789abcdefABCDEF".includes(part[0]) &&
        "0123456789abcdefABCDEF".includes(part[1]);

      if (!isHex) {
        throw new Error("Ciphertext should be hex bytes like 1A 0F 3C.");
      }
      bytes.push(parseInt(part, 16));
    }

    const decrypted = xorWithKey(bytes, key);
    return new TextDecoder().decode(new Uint8Array(decrypted));
  }
};
