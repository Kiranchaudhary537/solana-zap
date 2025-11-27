import {
  ApiV3PoolInfoItem,
  PoolKeys
} from "@raydium-io/raydium-sdk-v2";

export interface MintInfo {
  chainId: number;
  address: string;
}

export interface ConfigInfo {
  id: string;
  index: number;
  protocolFeeRate: number;
  tradeFeeRate: number;
  tickSpacing: number;
  fundFeeRate: number;
  defaultRange: number;
  defaultRangePoint: number[];
}

export interface RaydiumPoolInfo {
  type: "Concentrated";
  programId: string;
  id: string;
  mintA: MintInfo;
  mintB: MintInfo;
} 

export interface RaydiumAddLiquidityParams<P = ApiV3PoolInfoItem, K = PoolKeys>
  extends RaydiumPoolInfo {
  poolInfo: P;
  poolKeys: K;
}
