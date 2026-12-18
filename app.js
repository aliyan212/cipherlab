import { xorCipher } from "./ciphers/xor.js";
import { trithemiusCipher } from "./ciphers/trithemius.js";
import { bookCipher } from "./ciphers/book.js";
import { multiplicativeCipher } from "./ciphers/multiplicative.js";
import { chaocipherCipher } from "./ciphers/chaocipher.js";

const ciphers = [
  xorCipher,
  trithemiusCipher,
  bookCipher,
  multiplicativeCipher,
  chaocipherCipher
];

const cipherSelect = document.getElementById("cipherSelect");
const keyInput = document.getElementById("keyInput");
const keyHint = document.getElementById("keyHint");
const inputText = document.getElementById("inputText");
const outputText = document.getElementById("outputText");
const errorText = document.getElementById("errorText");
const runButton = document.getElementById("runButton");
const demoButton = document.getElementById("demoButton");
const swapButton = document.getElementById("swapButton");

// Fill the dropdown with the cipher names.
for (let i = 0; i < ciphers.length; i++) {
  const option = document.createElement("option");
  option.value = i;
  option.textContent = ciphers[i].name;
  cipherSelect.appendChild(option);
}

function currentCipher() {
  return ciphers[cipherSelect.value];
}

function isEncrypting() {
  return document.querySelector('input[name="mode"]:checked').value === "encrypt";
}

function updatePage() {
  keyHint.textContent = currentCipher().keyHint;
  runButton.textContent = isEncrypting() ? "Encrypt" : "Decrypt";
  errorText.textContent = "";
}

function run() {
  errorText.textContent = "";

  if (inputText.value === "") {
    errorText.textContent = "Type something first.";
    return;
  }

  try {
    if (isEncrypting()) {
      outputText.value = currentCipher().encrypt(inputText.value, keyInput.value);
    } else {
      outputText.value = currentCipher().decrypt(inputText.value, keyInput.value);
    }
  } catch (error) {
    outputText.value = "";
    errorText.textContent = error.message;
  }
}

cipherSelect.addEventListener("change", function () {
  outputText.value = "";
  updatePage();
});

document.querySelectorAll('input[name="mode"]').forEach(function (radio) {
  radio.addEventListener("change", updatePage);
});

runButton.addEventListener("click", run);

demoButton.addEventListener("click", function () {
  document.querySelector('input[value="encrypt"]').checked = true;
  inputText.value = currentCipher().sampleText;
  keyInput.value = currentCipher().sampleKey;
  updatePage();
  run();
});

// Move the output back into the input and flip the mode,
// so the result can be decrypted straight away.
swapButton.addEventListener("click", function () {
  if (outputText.value === "") return;

  inputText.value = outputText.value;
  outputText.value = "";

  if (isEncrypting()) {
    document.querySelector('input[value="decrypt"]').checked = true;
  } else {
    document.querySelector('input[value="encrypt"]').checked = true;
  }

  updatePage();
});

updatePage();
