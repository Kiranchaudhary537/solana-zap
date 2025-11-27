import { AccountMeta, PublicKey } from "@solana/web3.js";

type AccountMetaProps = {
  pubkey: PublicKey;
  isSigner?: boolean;
  isWritable?: boolean;
};
export function accountMeta({
  pubkey,
  isSigner = false,
  isWritable = true,
}: AccountMetaProps): AccountMeta {
  return {
    pubkey,
    isWritable,
    isSigner,
  };
}
