# BIP39 / BIP32 / BIP44 HD Wallet Playground (TypeScript)

This project demonstrates how to generate a BIP39 mnemonic, convert it into a BIP39 seed, and derive hierarchical deterministic (HD) keys according to BIP32 and BIP44 — similar to how hardware wallets like Ledger generate keys internally.

⚠️ **Security Warning**
Never use your real Ledger mnemonic or real passphrase in this script. Only use test mnemonics. Anything printed in the terminal must be considered compromised.

---

## Features

- Generate a BIP39 mnemonic using the official English wordlist
- Convert mnemonic to a 512-bit BIP39 seed
- Derive HD keys using @scure/bip32
- Follow BIP44 derivation paths (e.g., `m/44'/0'/0'/0/0`)
- Clear and structured terminal output
- Modern TypeScript setup

---

## Dependencies

Installed via `pnpm`:

```json
{
  "dependencies": {
    "@noble/hashes": "^2.0.1",
    "@scure/bip32": "^2.0.1",
    "@scure/bip39": "^2.0.1"
  },
  "devDependencies": {
    "@types/node": "^24.10.1",
    "tsx": "^4.20.6",
    "typescript": "^5.9.3"
  },
  "scripts": {
    "bip39": "tsx src/bip39.ts"
  }
}
```

Run the script:

```bash
pnpm bip39
```

---

## How It Works

### 1. Generate a Mnemonic (BIP39)

```ts
const mnemonic = generateMnemonic(english, 256);
```

- Uses the official English wordlist
- `256` bits of entropy produces a 24-word mnemonic

### 2. Convert Mnemonic to Seed

```ts
const passphrase = ""; // optional BIP39 passphrase
const seed = mnemonicToSeedSync(mnemonic, passphrase);
```

- PBKDF2-HMAC-SHA512 with 2048 iterations
- Output is a 64-byte (512-bit) BIP39 seed

### 3. Generate the HD Master Key (BIP32)

```ts
const root = HDKey.fromMasterSeed(seed);
```

This corresponds to the BIP32 master node `m`.

### 4. Derive a Child Key (BIP44 Path)

```ts
const path = "m/44'/0'/0'/0/0";
const child = root.derive(path);
```

Meaning of the path `m/44'/0'/0'/0/0`:

```
m / purpose' / coin_type' / account' / change / address_index
```

Interpretation:

- `44'` BIP44
- `0'` Bitcoin (Mainnet)
- `0'` First account
- `0` External (receiving) addresses
- `0` First address

### 5. Access Private and Public Keys

```ts
child.privateKey; // Uint8Array (32 bytes)
child.publicKey; // Uint8Array (compressed secp256k1 key)
```

---

## HD Wallet Tree Diagram

```
(Mnemonic + optional passphrase)
            │
            ▼
   ┌───────────────────────────────┐
   │         512-bit Seed          │
   └───────────────────────────────┘
            │
            ▼
         m  (Master Key)
            │
            ▼
        m / 44'               ← BIP44 purpose
            │
            ▼
     m / 44' / 0'             ← coin_type' (BTC = 0', ETH = 60')
            │
            ▼
  m / 44' / 0' / 0'           ← account'
            │
            ▼
  m / 44' / 0' / 0' / 0       ← change (0 = external, 1 = internal)
            │
     ┌───────────────┬──────────────────────┐
     ▼               ▼                      ▼
 .../0   .../1   .../2   .../3      ← address_index
```

---

## Terminal Output Formatting

The script includes a helper for clear output:

```ts
function pretty(title: string, value: string) {
  console.log(`
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
${title}
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
${value}
`);
}
```

---

## Best Practices

- Never use real wallet mnemonics in development scripts.
- Consider running such tools offline.
- For production-level wallet software:

  - validate mnemonics before deriving
  - avoid logging keys or seeds
  - use hardened paths where appropriate

---

## Common Derivation Paths

| Purpose                       | Example Path       | Description                 |
| ----------------------------- | ------------------ | --------------------------- |
| Bitcoin Legacy (BIP44)        | `m/44'/0'/0'/0/0`  | P2PKH addresses             |
| Bitcoin SegWit (BIP49)        | `m/49'/0'/0'/0/0`  | P2SH-wrapped SegWit         |
| Bitcoin Native SegWit (BIP84) | `m/84'/0'/0'/0/0`  | bech32 addresses            |
| Ethereum                      | `m/44'/60'/0'/0/0` | Standard Ledger/Trezor path |

---

## Summary

This project provides a minimal and modern TypeScript implementation of:

- BIP39 mnemonic generation
- Seed derivation
- HD master key creation (BIP32)
- BIP44-compliant child key derivation

It can be used as a learning tool or as a foundation for further wallet-related development tasks.
