# CipherLab

A small web page with five ciphers, written in plain HTML, CSS and JavaScript. No libraries.

Live page: https://aliyan212.github.io/cipherlab/

## Ciphers

- `ciphers/xor.js` - XOR with a repeating key, output as hex
- `ciphers/trithemius.js` - shift grows by one for every letter
- `ciphers/book.js` - letters become their positions in a shared passage
- `ciphers/multiplicative.js` - letters are multiplied mod 26
- `ciphers/chaocipher.js` - two shuffled alphabets that move after each letter

The book cipher uses a line from *The Brothers Karamazov* as its default passage:
"What is hell? I maintain that it is the suffering of being unable to love."

## Running it

The page uses JavaScript modules, so it needs a local server instead of opening the file directly:

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000

Pick a cipher, press "Load demo" to see an example, then "Swap output to input" and decrypt it back.
