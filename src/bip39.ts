import { generateMnemonic, mnemonicToSeedSync } from "@scure/bip39";
import { wordlist as english } from "@scure/bip39/wordlists/english.js";
import { HDKey } from "@scure/bip32";

function main() {
  // Generiert mnemonic
  const mnemonic = generateMnemonic(english, 256);
  const passphrase = ""; // BIP39-Passphrase, wenn verwendet

  // Generiert Seed aus mnemonic + optionaler Passphrase
  const seed = mnemonicToSeedSync(mnemonic, passphrase);

  // HD-Wurzelkey wie im Ledger
  const root = HDKey.fromMasterSeed(seed);

  // Derivationspfad gemäß BIP44
  // Derivation path as per BIP44
  // Beispiel: Bitcoin BIP44 Standard Account 0, erste Adresse:
  const path = "m/44'/0'/0'/0/0";
  const child = root.derive(path);

  /**
   * HD-Wallet / BIP39 / BIP44 Key Tree
   *
   *      (Master-Seed, aus BIP39-Mnemonic + optionaler Passphrase)
   *                         ┌───────────────────────────────────────┐
   *                         │           512-bit Seed                │
   *                         └───────────────────────────────────────┘
   *                                             │
   *                                             ▼
   *                                 m  (Master Private Key)
   *                                 │
   *                                 │ (BIP44: purpose')
   *                                 ▼
   *                         m / 44'
   *                         │
   *                         │ (coin_type' – z.B. 0' = BTC, 60' = ETH)
   *                         ▼
   *                     m / 44' / 0'
   *                         │
   *                         │ (account' – z.B. 0' = erster Account)
   *                         ▼
   *                 m / 44' / 0' / 0'
   *                         │
   *                         │ (change – 0 = external/receive, 1 = internal/change)
   *                         ├─────────────────────────────────────────────┐
   *                         ▼                                             ▼
   *              m / 44' / 0' / 0' / 0                          m / 44' / 0' / 0' / 1
   *                     │                                                 │
   *                     │ (address_index – 0, 1, 2, 3, …)                 │ (address_index – 0, 1, 2, …)
   *          ┌──────────┴─────────────┐                          ┌────────┴───────────┐
   *          ▼                        ▼                          ▼                    ▼
   *  m/44'/0'/0'/0/0          m/44'/0'/0'/0/1             m/44'/0'/0'/1/0      m/44'/0'/0'/1/1
   *   (erste Adresse)          (zweite Adresse)            (erste Change)       (zweite Change)
   *
   *
   * Allgemein:
   *   m / purpose' / coin_type' / account' / change / address_index
   *
   * Beispiele:
   *   BTC BIP44 (Legacy):         m/44'/0'/0'/0/0
   *   BTC BIP49 (P2SH-SegWit):    m/49'/0'/0'/0/0
   *   BTC BIP84 (Native SegWit):  m/84'/0'/0'/0/0
   *   ETH (Ledger-Standard):      m/44'/60'/0'/0/0
   *
   * In deinem Code:
   *   const root  = HDKey.fromMasterSeed(seed);        // m
   *   const child = root.derive("m/44'/0'/0'/0/0");    // spezifischer Leaf-Key
   */

  if (!child.privateKey) {
    throw new Error("No private key derived");
  }

  if (!child.publicKey) {
    throw new Error("No public key derived");
  }

  pretty("Mnemonic", mnemonic);
  console.log(
    `
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Seed (Uint8Array)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
`,
    seed
  );

  pretty("BIP39 Seed (hex)", Buffer.from(seed).toString("hex"));
  pretty("Derivation Path", path);

  pretty("Private Key (hex)", Buffer.from(child.privateKey).toString("hex"));
  pretty("Public Key (hex)", Buffer.from(child.publicKey).toString("hex"));
}

function pretty(title: string, value: string) {
  console.log(`
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
${title}
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
${value}
`);
}

main();
