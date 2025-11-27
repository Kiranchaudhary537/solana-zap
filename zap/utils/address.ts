import { PublicKey } from "@solana/web3.js";

export function findProgramAddress(
  seeds: Array<Buffer | Uint8Array>,
  programId: PublicKey
): {
  publicKey: PublicKey;
  nonce: number;
} {
  const [publicKey, nonce] = PublicKey.findProgramAddressSync(seeds, programId);
  return { publicKey, nonce };
}