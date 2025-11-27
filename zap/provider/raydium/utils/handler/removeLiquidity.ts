import { TransactionInstruction } from "@solana/web3.js";
import { removeLiquidityRequest } from "../../../interface/types";
import { POOL_TYPE } from "../../constant";
import { RaydiumAddLiquidityParams } from "../../types";

const removeLiquidityToCLMMPools = (
  params: removeLiquidityRequest<RaydiumAddLiquidityParams>
) => {
  throw new Error("Method not implemented.");
};

const removeLiquidityToStandardPools = (
  params: removeLiquidityRequest<RaydiumAddLiquidityParams>
) => {
  throw new Error("Method not implemented.");
};

const RemoveLiquidityHandler: Record<
  POOL_TYPE,
  (
    params: removeLiquidityRequest<RaydiumAddLiquidityParams>
  ) => Promise<TransactionInstruction[]>
> = {
  [POOL_TYPE.Concentrated]: removeLiquidityToCLMMPools,
  [POOL_TYPE.Standard]: removeLiquidityToStandardPools,
};

export default RemoveLiquidityHandler;
