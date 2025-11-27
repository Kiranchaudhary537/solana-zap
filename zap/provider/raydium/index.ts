//get Pools Info
// https://api-v3-devnet.raydium.io/pools/info/list-v2?poolType=Standard&sortType=desc&size=100
import { DEV_API_URLS, Raydium } from "@raydium-io/raydium-sdk-v2";
import { Connection, clusterApiUrl } from "@solana/web3.js";
import { IZapProvider } from "../interface/IZapProvider";
import {
  addLiquidityRequest,
  removeLiquidityRequest,
} from "../interface/types";
import { RaydiumAddLiquidityParams, RaydiumPoolInfo } from "./types";
import AddLiquidityHandler from "./utils/handler/addLiquidity";
import RemoveLiquidityHandler from "./utils/handler/removeLiquidity";

const initSdk = async (params?: { loadToken?: boolean }) => {
  const connection = new Connection(clusterApiUrl("devnet"));
  const cluster = "devnet";
  const raydium = await Raydium.load({
    connection,
    cluster,
    disableFeatureCheck: true,
    disableLoadToken: !params?.loadToken,
    blockhashCommitment: "finalized",
    ...(cluster === "devnet"
      ? {
          urlConfigs: {
            ...DEV_API_URLS,
            BASE_HOST: "https://api-v3-devnet.raydium.io",
            OWNER_BASE_HOST: "https://owner-v1-devnet.raydium.io",
            SWAP_HOST: "https://transaction-v1-devnet.raydium.io",
            CPMM_LOCK:
              "https://dynamic-ipfs-devnet.raydium.io/lock/cpmm/position",
          },
        }
      : {}),
  });
  return raydium;
};

class RaydiumProvider implements IZapProvider {
  private raydium: Raydium | null;

  constructor() {
    this.raydium = null;
  }

  async create() {
    if (this.raydium) {
      return this.raydium;
    }
    this.raydium = await initSdk();
    return this.raydium;
  }

  addLiquidity = async (params: addLiquidityRequest<RaydiumPoolInfo>) => {
    const poolKeys = await this.getPool(params.providerRequest.id);
    const raydium = await this.create();
    return await AddLiquidityHandler[params.providerRequest.type](
      {
        ...params,
        providerRequest: {
          ...params.providerRequest,
          poolInfo: params.providerRequest as any,
          poolKeys: poolKeys as any,
        },
      },
      raydium
    );
  };

  removeLiquidity = async (
    params: removeLiquidityRequest<RaydiumAddLiquidityParams>
  ) => {
    return RemoveLiquidityHandler[params.providerRequest.type](params);
  };

  private getPool = async (poolId: string) => {
    const raydium = await this.create();
    const data = await raydium.liquidity.getRpcPoolInfos([poolId]);

    const poolKeys = {
      authority: data[poolId].openOrders,
      openOrders: data[poolId].openOrders,
      targetOrders: data[poolId].targetOrders,
    };
    return poolKeys;
  };
}

export default RaydiumProvider;
