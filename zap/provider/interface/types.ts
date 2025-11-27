import { RaydiumAddLiquidityParams } from "../raydium/types";

type addLiquidityProviderRequest = RaydiumAddLiquidityParams;
export type addLiquidityRequest<P = addLiquidityProviderRequest> = {
  mintA: string;
  mintB: string;
  amountA: string;
  amountB: string;
  sender: string;
  recipient: string;
  providerRequest: P;
};

type removeLiquidityProcviderRequest = RaydiumAddLiquidityParams;
export type removeLiquidityRequest<P = removeLiquidityProcviderRequest> = {
  nftId: string;
  sender: string;
  recipient: string;
  providerRequest: P;
};
