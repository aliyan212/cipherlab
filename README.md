# CipherLab: Interactive Multi-Cipher Workbench

A zero-dependency, 100% client-side web application implementing 5 classical and bitwise ciphers (**Caesar, Keyword Substitution, Vigenère, Rail Fence, and XOR**) with a live **Viva Math & Step-by-Step Visualizer**.

## Folder Structure

```text
├── index.html              # Unified interface (Member 1)
├── style.css               # Responsive styling & Light/Dark theme (Member 2)
├── app.js                  # Main UI controller (Member 3) & Viva Inspector Renderer (Member 4)
├── README.md               # Deployment & team guide (Member 5)
└── ciphers/
    ├── caesar.js           # Member 1 — Caesar Cipher
    ├── keyword.js          # Member 2 — Keyword Substitution Cipher
    ├── vigenere.js         # Member 3 — Vigenère Cipher
    ├── railfence.js        # Member 4 — Rail Fence Cipher
    └── xor.js              # Member 5 — XOR Cipher (Hex)
```

## Team Ownership

| Member | Cipher Module | Key Validation Rule | Shared Responsibility |
| --- | --- | --- | --- |
| **Member 1** | `ciphers/caesar.js` | Whole integer `1–25` | UI Layout (`index.html`) |
| **Member 2** | `ciphers/keyword.js` | Letters `A–Z` only; strips duplicates | Styling & Theme (`style.css`) |
| **Member 3** | `ciphers/vigenere.js` | Letters `A–Z` only | Core Controller (`app.js`) |
| **Member 4** | `ciphers/railfence.js` | Integer rails `2` to `text.length - 1` | Viva Inspector Renderer (`app.js`) |
| **Member 5** *(Leader)* | `ciphers/xor.js` | Non-empty passphrase (Hex output/input) | GitHub, Deployment & Weekly Updates |

## Running Locally

Because CipherLab uses native JavaScript ES Modules (`<script type="module">`), open it through a local static server rather than `file://`:

```bash
# Python 3
python3 -m http.server 8000

# Or Node.js
npx serve .
```

Then visit `http://localhost:8000`.

## Deployment (GitHub Pages / Vercel)

- **GitHub Pages:** Push this repository to GitHub, open **Settings → Pages**, select **Deploy from a branch** (`main`, `/ (root)`), and save.
- **Vercel:** Import the GitHub repository in Vercel with **Framework Preset: Other** and leave build/output commands empty.

## Viva Preparation Checklist

1. Replace the `[Insert Full Name]` and `[Insert Roll Number]` placeholders in the header comment block of each `ciphers/*.js` file.
2. Practice encrypting a sample message, clicking **Swap Output to Input**, and clicking **Run Decryption** to demonstrate a complete round-trip while walking through the **Live Viva Inspector Panel**.
