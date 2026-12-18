const DEFAULT_PASSAGE =
  "Love the animals, love the plants, love everything. If you love everything, you will perceive the divine mystery in things. Once you perceive it, you will begin to comprehend it better every day. And you will come at last to love the whole world with an all-embracing love.";

function getPassage(key) {
  const raw = String(key ?? "").trim();
  return !raw || raw.toUpperCase() === "DEFAULT" ? DEFAULT_PASSAGE : raw;
}

export const bookCipher = {
  id: "book",
  name: "3. Book / Ottendorf Cipher (Member 3)",
  owner: "Member 3 — Dostoevsky, The Brothers Karamazov",
  formula: "E(ch) = passage.indexOf(ch)  |  D(idx) = passage[idx]",
  sampleInput: "COMBAT AT DAWN",
  sampleKey: DEFAULT_PASSAGE,
  keyPlaceholder: "Paste a literary passage (or leave blank for default)",
  keyHint: "Shared passage containing every letter of your message. Leave blank or type DEFAULT for the built-in quote from The Brothers Karamazov.",
  decryptPlaceholder: "Enter comma-separated passage indices (e.g., 88, 1, 12)...",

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
