# CipherLab: Minimal 5-Cipher Workbench

A zero-dependency, 100% client-side web application implementing 5 concise, historically grounded ciphers (**XOR, Trithemius, Book / Ottendorf, Multiplicative, and Chaocipher**) — each written in ~8–20 lines of core logic.

- **Live Demo:** https://aliyan212.github.io/cipherlab/
- **Repository:** https://github.com/aliyan212/cipherlab

## Folder Structure

```text
├── index.html                   # Minimal workbench layout
├── style.css                    # Responsive Light/Dark styling
├── app.js                       # UI controller & validation
├── README.md                    # Team ownership & usage guide
└── ciphers/
    ├── xor.js                   # Member 1 — XOR Cipher (bitwise ^, hex bytes)
    ├── trithemius.js            # Member 2 — Trithemius Cipher (progressive shift)
    ├── book.js                  # Member 3 — Book / Ottendorf Cipher (indexOf / split)
    ├── multiplicative.js        # Member 4 — Multiplicative Cipher (mod 26 inverse)
    └── chaocipher.js            # Member 5 — Chaocipher (1918 dual-wheel rotation)
```

## Team Lineup

| Slot | Cipher | File | Core Operation | Key Format |
| :---: | :--- | :--- | :--- | :--- |
| **1** | **XOR Cipher** | `ciphers/xor.js` | Bitwise `^` with repeating key (hex output) | Any non-empty key string (e.g., `SECRET`) |
| **2** | **Trithemius Cipher** | `ciphers/trithemius.js` | `(Pᵢ + i) mod 26` | Blank or `0` (optional start shift `0–25`) |
| **3** | **Book / Ottendorf** | `ciphers/book.js` | `passage.indexOf(ch)` / `passage[idx]` | Literary passage (`>= 10` chars) or blank/`DEFAULT` |
| **4** | **Multiplicative** | `ciphers/multiplicative.js` | `(P × k) mod 26` / `(C × k⁻¹) mod 26` | Coprime to 26 (`1, 3, 5, 7, 9, 11, 15, 17, 19, 21, 23, 25`) |
| **5** | **Chaocipher** | `ciphers/chaocipher.js` | Dual-wheel index lookup + slice rotation | `LEFT_26 \| RIGHT_26` or blank/`DEFAULT` |

## Running Locally

Because CipherLab uses native ES Modules (`<script type="module">`), serve it over HTTP rather than `file://`:

```bash
python3 -m http.server 8000
# or: npx serve .
```

Then open `http://localhost:8000`.

## Viva Checklist

1. Fill in `[Insert Full Name]` and `[Insert Roll Number]` at the top of each `ciphers/*.js` file.
2. Select your cipher, click **Load Demo**, then click **Swap Output → Input** and **Run Decryption** to demonstrate an exact round-trip.
