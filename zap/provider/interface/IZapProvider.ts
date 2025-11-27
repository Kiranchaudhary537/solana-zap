import { addLiquidityRequest, removeLiquidityRequest } from "./types";
import { TransactionInstruction } from "@solana/web3.js";

export type IZapProvider = {
  addLiquidity: (
    params: addLiquidityRequest
  ) => Promise<TransactionInstruction[]>;
  removeLiquidity: (
    params: removeLiquidityRequest
  ) => Promise<TransactionInstruction[]>;
};
