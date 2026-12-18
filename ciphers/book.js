const DEFAULT_PASSAGE =
  "What is hell? I maintain that it is the suffering of being unable to love.";

function getPassage(key) {
  const raw = String(key ?? "").trim();
  return !raw || raw.toUpperCase() === "DEFAULT" ? DEFAULT_PASSAGE : raw;
}

export const bookCipher = {
  id: "book",
  name: "3. Book / Ottendorf Cipher (Member 3)",
  owner: "Member 3 — Dostoevsky, The Brothers Karamazov",
  formula: "E(ch) = passage.indexOf(ch)  |  D(idx) = passage[idx]",
  sampleInput: "UNABLE TO LOVE",
  sampleKey: DEFAULT_PASSAGE,
  keyPlaceholder: "Paste a literary passage (or leave blank for default)",
  keyHint: "Shared passage containing every letter of your message. Leave blank or type DEFAULT for the built-in quote from The Brothers Karamazov.",
  decryptPlaceholder: "Enter comma-separated passage indices (e.g., 41, 19, 2)...",

  validateKey(key) {
    const raw = String(key ?? "").trim();
    if (!raw || raw.toUpperCase() === "DEFAULT") return null;
    return raw.length < 10 ? "Enter a passage of at least 10 characters (or leave blank for DEFAULT)." : null;
  },

  encrypt(plaintext, key) {
    const passage = getPassage(key).toUpperCase();
    return [...plaintext.toUpperCase()].map((ch) => {
      const idx = passage.indexOf(ch);
      if (idx === -1) throw new Error(`Character '${ch}' is not in the key passage.`);
      return idx;
    }).join(", ");
  },

  decrypt(ciphertext, key) {
    const passage = getPassage(key).toUpperCase();
    const tokens = ciphertext.trim().split(/[\s,]+/).filter(Boolean);
    if (!tokens.length) throw new Error("Enter comma-separated passage indices.");
    return tokens.map((token) => {
      if (!/^\d+$/.test(token)) throw new Error(`Invalid index '${token}': expected comma-separated numbers.`);
      const idx = Number(token);
      if (idx >= passage.length) throw new Error(`Index ${idx} out of range (0–${passage.length - 1}).`);
      return passage[idx];
    }).join("");
  }
};
