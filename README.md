# CipherLab: Interactive Multi-Cipher Workbench

A zero-dependency, 100% client-side web application implementing 5 historically grounded, literary-espionage ciphers (**Nihilist Transposition, Book / Ottendorf Cipher, Trithemius Cipher, Chaocipher, and Straddling Checkerboard**) with a live **Viva Math & Step-by-Step Visualizer**.

- **Live Demo:** https://aliyan212.github.io/cipherlab/
- **Repository:** https://github.com/aliyan212/cipherlab

## Folder Structure

```text
├── index.html                           # Unified interface (Member 1)
├── style.css                            # Responsive styling & Light/Dark theme (Member 2)
├── app.js                               # Main UI controller (Member 3) & Viva Inspector Renderer (Member 4)
├── README.md                            # Deployment & team guide (Member 5)
└── ciphers/
    ├── nihilist-transposition.js        # Member 1 — Nihilist Transposition (Russian Nihilists / Dostoevsky)
    ├── book.js                          # Member 2 — Book / Ottendorf Cipher (WWII Resistance / Camus)
    ├── trithemius.js                    # Member 3 — Trithemius Progressive Cipher (1508 / Kafkaesque)
    ├── chaocipher.js                    # Member 4 — Chaocipher 1918 (John F. Byrne / WWI Prague)
    └── straddling-checkerboard.js       # Member 5 — Straddling Checkerboard (WWI Eastern Front Signals)
```

## Team Ownership & Viva Talking Points

| Member | Cipher Module | Historical / Literary Tie-In | Key Format & Validation | Shared Responsibility |
| --- | --- | --- | --- | --- |
| **Member 1** | `ciphers/nihilist-transposition.js` | 19th-c. Russian Nihilists (Dostoevsky's *Demons*) | Permutation of `1..N` (e.g. `3-1-4-2`) | UI Layout (`index.html`) |
| **Member 2** | `ciphers/book.js` | WWII French Resistance (Albert Camus / *Combat*) | Any shared literary passage (`>= 10` chars) or `DEFAULT` | Styling & Theme (`style.css`) |
| **Member 3** | `ciphers/trithemius.js` | 1508 progressive shift (Kafka's *The Trial*) | No keyword needed (blank or `0`; optional offset `0–25`) | Core Controller (`app.js`) |
| **Member 4** | `ciphers/chaocipher.js` | 1918 WWI Prague (John F. Byrne) | Two 26-letter `A–Z` wheels: `LEFT \| RIGHT` | Viva Inspector Renderer (`app.js`) |
| **Member 5** *(Leader)* | `ciphers/straddling-checkerboard.js` | WWI Eastern Front intelligence | Two blank digits `0–9` + optional mod-10 key (e.g. `2,6 \| 0452`) | GitHub, Deployment & Weekly Updates |

## Running Locally

Because CipherLab uses native JavaScript ES Modules (`<script type="module">`), open it through a local static server rather than `file://`:

```bash
# Python 3
python3 -m http.server 8000

# Or Node.js
npx serve .
```

Then visit `http://localhost:8000`.

## Live Deployment (GitHub Pages)

This project is deployed automatically from the `main` branch (`/`) via **GitHub Pages** with HTTPS enforced:

- **Live URL:** https://aliyan212.github.io/cipherlab/

To publish updates after editing any file:

```bash
git add .
git commit -m "Describe your update"
git push
```

GitHub Pages automatically rebuilds and updates the live site within a minute.

## Viva Preparation Checklist

1. Replace the `[Insert Full Name]` and `[Insert Roll Number]` placeholders in the header comment block of each `ciphers/*.js` file.
2. Click **Load Demo** for your assigned cipher, then click **Swap Output to Input** → **Run Decryption** to prove an exact round-trip while explaining the **Live Viva Inspector** diagram and step-by-step math trace.
