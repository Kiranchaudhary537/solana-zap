import {
  AmmV4Keys,
  ApiV3PoolInfoStandardItem,
  BN_ONE,
  BN_ZERO,
  MODEL_DATA_PUBKEY,
  Percent,
  Raydium,
  TokenAmount,
  addLiquidityLayout,
  parseBigNumberish,
  toToken,
} from "@raydium-io/raydium-sdk-v2";
import { TOKEN_PROGRAM_ID } from "@solana/spl-token";
import { PublicKey, TransactionInstruction } from "@solana/web3.js";
import Decimal from "decimal.js";
import { accountMeta } from "../../../../utils";
import { getATAAddress } from "../../../../utils/pda";
import { addLiquidityRequest } from "../../../interface/types";
import { POOL_TYPE } from "../../constant";
import { RaydiumAddLiquidityParams } from "../../types";


const addLiquidityInstruction = (params: {
  poolInfo: ApiV3PoolInfoStandardItem;
  poolKeys: AmmV4Keys;
  payer: PublicKey;
  modelDataPubKey: PublicKey;
  userKeys: {
    baseTokenAccount: PublicKey;
    quoteTokenAccount: PublicKey;
    lpTokenAccount: PublicKey;
    owner: PublicKey;
  };
  baseAmountIn: string;
  quoteAmountIn: string;
  fixedSide: string;
  otherAmountMin: string;
}): TransactionInstruction => {
  const {
    userKeys,
    modelDataPubKey,
    poolInfo,
    poolKeys,
    baseAmountIn,
    quoteAmountIn,
    otherAmountMin,
    fixedSide,
  } = params;

  const vault = {
    A: "96MgzmNvDpGmhuferdtHHZAbGevibNccGM8ojpbqypPi",
    B: "FGrU9Vrikb3rpW4g4R81pR25dpH9mQXEqpf3cP4C97S9",
  };
  const keys = [
    accountMeta({ pubkey: TOKEN_PROGRAM_ID, isWritable: false }),
    // amm
    accountMeta({ pubkey: new PublicKey(poolInfo.id) }),
    accountMeta({
      pubkey: new PublicKey(poolKeys.authority),
      isWritable: false,
    }),
    accountMeta({
      pubkey: new PublicKey(poolKeys.openOrders),
      isWritable: false,
    }),
    accountMeta({ pubkey: new PublicKey(poolKeys.targetOrders) }),
    accountMeta({ pubkey: new PublicKey(poolInfo.lpMint.address) }),
    accountMeta({ pubkey: new PublicKey(vault.A) }),
    accountMeta({ pubkey: new PublicKey(vault.B) }),
  ];

  if (poolInfo.pooltype.includes("StablePool")) {
    keys.push(accountMeta({ pubkey: modelDataPubKey }));
  }

  keys.push(
    // serum
    accountMeta({
      pubkey: new PublicKey(poolInfo.marketId),
      isWritable: false,
    }),
    // user
    accountMeta({ pubkey: userKeys.baseTokenAccount }),
    accountMeta({ pubkey: userKeys.quoteTokenAccount }),
    accountMeta({ pubkey: userKeys.lpTokenAccount }),
    accountMeta({ pubkey: userKeys.owner, isWritable: false, isSigner: true })
    // accountMeta({
    //   pubkey: new PublicKey(poolKeys.marketEventQueue),
    //   isWritable: false,
    // })
  );

  const data = Buffer.alloc(addLiquidityLayout.span);
  addLiquidityLayout.encode(
    {
      instruction: 3,
      baseAmountIn: parseBigNumberish(baseAmountIn),
      quoteAmountIn: parseBigNumberish(quoteAmountIn),
      otherAmountMin: parseBigNumberish(otherAmountMin),
      fixedSide: fixedSide === "base" ? BN_ZERO : BN_ONE,
    },
    data
  );

  return new TransactionInstruction({
    programId: new PublicKey(poolInfo.programId),
    keys,
    data,
  });
};

const addLiquidityToCLMMPools = async (
  params: addLiquidityRequest<RaydiumAddLiquidityParams>,
  raydium: Raydium
): Promise<TransactionInstruction[]> => {
  const { sender, providerRequest } = params;
  const poolInfo = providerRequest.poolInfo as ApiV3PoolInfoStandardItem;
  const poolKeys = providerRequest.poolKeys as AmmV4Keys;

  const bypassAssociatedCheck = false;
  const checkCreateATAOwner = false;
  const account = raydium.account;

  const tokenAccountA = await account.getCreatedTokenAccount({
    mint: new PublicKey(poolInfo.mintA.address),
    associatedOnly: false,
  });

  const pTokenAccountA = getATAAddress(
    new PublicKey(account),
    new PublicKey(poolInfo.mintA.address)
  );

  console.log(tokenAccountA, pTokenAccountA);
  const tokenAccountB = await account.getCreatedTokenAccount({
    mint: new PublicKey(poolInfo.mintB.address),
    associatedOnly: false,
  });

  const pTokenAccountB = getATAAddress(
    new PublicKey(account),
    new PublicKey(poolInfo.mintB.address)
  );

  console.log(tokenAccountB, pTokenAccountB);

  if (!tokenAccountA && !tokenAccountB) {
    throw new Error("cannot found target token accounts");
  }

  const lpTokenAccount = await account.getCreatedTokenAccount({
    mint: new PublicKey(poolInfo.lpMint.address),
  });

  const r = raydium.liquidity.computePairAmount({
    poolInfo: poolInfo as ApiV3PoolInfoStandardItem,
    amount: params.amountA,
    baseIn: true,
    slippage: new Percent(1, 100), // 1%
  });

  const baseAmountRaw = new Decimal(params.amountA).toFixed(0);
  const quoteAmountRaw = r.maxAnotherAmount.raw;

  const _fixedSide = "base";

  const { tokenAccount: _baseTokenAccount, ...baseInstruction } =
    await account.handleTokenAccount({
      side: "in",
      amount: baseAmountRaw,
      mint: new PublicKey(poolInfo.mintA.address),
      tokenAccount: tokenAccountA,
      bypassAssociatedCheck,
      checkCreateATAOwner,
    });

  const { tokenAccount: _quoteTokenAccount, ...quoteInstruction } =
    await account.handleTokenAccount({
      side: "in",
      amount: quoteAmountRaw,
      mint: new PublicKey(poolInfo.mintB.address),
      tokenAccount: tokenAccountB,
      bypassAssociatedCheck,
      checkCreateATAOwner,
    });
  const { tokenAccount: _lpTokenAccount, ...lpInstruction } =
    await account.handleTokenAccount({
      side: "out",
      amount: 0,
      mint: new PublicKey(poolInfo.lpMint.address),
      tokenAccount: lpTokenAccount,
      bypassAssociatedCheck,
      checkCreateATAOwner,
    });

  const ix = addLiquidityInstruction({
    poolInfo,
    poolKeys,
    userKeys: {
      baseTokenAccount: new PublicKey(_baseTokenAccount),
      quoteTokenAccount: new PublicKey(_quoteTokenAccount),
      lpTokenAccount: new PublicKey(_lpTokenAccount),
      owner: new PublicKey(account),
    },
    modelDataPubKey: new PublicKey(MODEL_DATA_PUBKEY),
    payer: new PublicKey(sender),
    baseAmountIn: baseAmountRaw.toString(),
    quoteAmountIn: quoteAmountRaw.toString(),
    otherAmountMin: r.minAnotherAmount.raw.toString(),
    fixedSide: _fixedSide,
  });

  return [
    ...(baseInstruction?.instructions || []),
    ...(quoteInstruction?.instructions || []),
    ...(lpInstruction?.instructions || []),
    ix,
  ].filter((ix) => ix);
};
//handing of lookup tables

const addLiquidityToStandardPools = async (
  params: addLiquidityRequest<RaydiumAddLiquidityParams>,
  raydium: Raydium
): Promise<TransactionInstruction[]> => {
  const { poolInfo, poolKeys } = params.providerRequest;

  const r = raydium.liquidity.computePairAmount({
    poolInfo: poolInfo as ApiV3PoolInfoStandardItem,
    amount: params.amountA,
    baseIn: true,
    slippage: new Percent(1, 100), // 1%
  });

  const { transaction } = await raydium.liquidity.addLiquidity({
    poolInfo: poolInfo as ApiV3PoolInfoStandardItem,
    poolKeys: poolKeys as AmmV4Keys,
    amountInA: new TokenAmount(
      toToken(params.providerRequest.poolInfo.mintA),
      new Decimal(params.amountA).toFixed(0)
    ),
    amountInB: new TokenAmount(
      toToken(params.providerRequest.poolInfo.mintB),
      new Decimal(r.maxAnotherAmount.toExact()).toFixed(0)
    ),
    otherAmountMin: r.minAnotherAmount,
    fixedSide: "a",
    txVersion: 1,
  });

  return transaction.instructions;
};

const AddLiquidityHandler: Record<
  POOL_TYPE,
  (
    params: addLiquidityRequest<RaydiumAddLiquidityParams>,
    raydium: Raydium
  ) => Promise<TransactionInstruction[]>
> = {
  [POOL_TYPE.Concentrated]: addLiquidityToCLMMPools,
  [POOL_TYPE.Standard]: addLiquidityToStandardPools,
};

export default AddLiquidityHandler;
