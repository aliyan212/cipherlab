// Book cipher: both sides share the same passage.
// Encrypting means sending the position of each letter in the passage.
// Decrypting means looking those positions up again.
//
// The default passage is from The Brothers Karamazov by Dostoevsky.

const defaultPassage =
  "What is hell? I maintain that it is the suffering of being unable to love.";

function getPassage(key) {
  const passage = key.trim();

  if (passage === "" || passage.toUpperCase() === "DEFAULT") {
    return defaultPassage;
  }
  if (passage.length < 10) {
    throw new Error("Passage is too short. Use at least 10 characters, or leave it blank.");
  }
  return passage;
}

export const bookCipher = {
  name: "Book Cipher",
  keyHint: "A passage both sides share. Leave blank to use the Dostoevsky quote.",
  sampleText: "UNABLE TO LOVE",
  sampleKey: defaultPassage,

  encrypt(text, key) {
    const passage = getPassage(key).toUpperCase();
    const numbers = [];

    for (const ch of text.toUpperCase()) {
      const index = passage.indexOf(ch);
      if (index === -1) {
        throw new Error("'" + ch + "' is not in the passage.");
      }
      numbers.push(index);
    }

    return numbers.join(", ");
  },

  decrypt(text, key) {
    const passage = getPassage(key).toUpperCase();

    if (text.trim() === "") {
      throw new Error("Enter the numbers, separated by commas.");
    }

    let result = "";
    for (const part of text.split(",")) {
      const index = Number(part.trim());

      if (part.trim() === "" || !Number.isInteger(index)) {
        throw new Error("'" + part.trim() + "' is not a whole number.");
      }
      if (index < 0 || index >= passage.length) {
        throw new Error("Numbers must be between 0 and " + (passage.length - 1) + ".");
      }

      result += passage[index];
    }

    return result;
  }
};
