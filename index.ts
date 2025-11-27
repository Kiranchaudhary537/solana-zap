import {
  Connection,
  Keypair,
  TransactionMessage,
  VersionedTransaction,
  clusterApiUrl,
} from "@solana/web3.js";
import RaydiumProvider from "./zap/provider/raydium";
import bs58 from "bs58";
import dotenv from "dotenv";
dotenv.config();

const raydium = new RaydiumProvider();

const clmmPool = {
  type: "Concentrated",
  programId: "DRayAUgENGQBKVaX8owNhgzkEDyoHTGVEGHVJT1E9pfH",
  id: "FXAXqgjNK6JVzVV2frumKTEuxC8hTEUhVTJTRhMMwLmM",
  mintA: {
    chainId: 101,
    address: "So11111111111111111111111111111111111111112",
    programId: "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA",
    logoURI:
      "https://img-v1.raydium.io/icon/So11111111111111111111111111111111111111112.png",
    symbol: "dwSOL",
    name: "dwSOL",
    decimals: 9,
    tags: [],
    extensions: {},
  },
  mintB: {
    chainId: 101,
    address: "USDCoctVLVnvTXBEuP9s8hntucdJokbo17RwHuNXemT",
    programId: "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA",
    logoURI:
      "https://img-v1.raydium.io/icon/EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v.png",
    symbol: "dUSDC",
    name: "dUSDC",
    decimals: 6,
    tags: ["hasFreeze"],
    extensions: {
      tips: {
        text: "Raydium devnet USDC",
        link: "https://docs.raydium.io/raydium/",
        icon: "https://img-v1.raydium.io/icon/4k3Dyjzvzp8eMZWUXbBCjEvwSkkk59S5iCNLY3QrkX6R.png",
      },
    },
  },
  rewardDefaultPoolInfos: "Clmm",
  rewardDefaultInfos: [],
  price: 49.85327854171057,
  mintAmountA: 116603.918679049,
  mintAmountB: 30385.691703,
  feeRate: 0.0025,
  openTime: "0",
  tvl: 5843473.33,
  day: {
    volume: 3760688.782916274,
    volumeQuote: 3765217.856653125,
    volumeFee: 9401.721957290683,
    apr: 58.73,
    feeApr: 58.73,
    priceMin: 49.39256914,
    priceMax: 50.19269899672573,
    rewardApr: [],
  },
  week: {
    volume: 10932817.687810898,
    volumeQuote: 10946125.2773638,
    volumeFee: 27332.044219527248,
    apr: 14.03,
    feeApr: 14.03,
    priceMin: 49.39256914,
    priceMax: 52,
    rewardApr: [],
  },
  month: {
    volume: 25945743.68429853,
    volumeQuote: 26329191.9702,
    volumeFee: 64864.35921074633,
    apr: 13.32,
    feeApr: 13.32,
    priceMin: 49.39256914,
    priceMax: 147.05882352941177,
    rewardApr: [],
  },
  pooltype: ["RWA", "Clmm"],
  farmUpcomingCount: 0,
  farmOngoingCount: 0,
  farmFinishedCount: 0,
  config: {
    id: "CD4aJtX11cqTCAc83nxSPkkh5JW2yjD6uwHeovjqQ1qu",
    index: 0,
    protocolFeeRate: 120000,
    tradeFeeRate: 2500,
    tickSpacing: 60,
    fundFeeRate: 40000,
    defaultRange: 0,
    defaultRangePoint: [0.01, 0.05, 0.1, 0.2, 0.5],
  },
  burnPercent: 0,
  launchMigratePool: false,
};

const standardPool = {
  type: "Standard",
  programId: "DRaycpLY18LhpbydsBWbVJtxpNv9oXPgjRSfpF2bWpYb",
  id: "5viktJd4xUdfQXVMHgNCu2brskPDih1eiRMmWpb5ZsGz",
  mintA: {
    chainId: 101,
    address: "USDCoctVLVnvTXBEuP9s8hntucdJokbo17RwHuNXemT",
    programId: "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA",
    logoURI:
      "https://img-v1.raydium.io/icon/EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v.png",
    symbol: "dUSDC",
    name: "dUSDC",
    decimals: 6,
    tags: ["hasFreeze"],
    extensions: {
      tips: {
        text: "Raydium devnet USDC",
        link: "https://docs.raydium.io/raydium/",
        icon: "https://img-v1.raydium.io/icon/4k3Dyjzvzp8eMZWUXbBCjEvwSkkk59S5iCNLY3QrkX6R.png",
      },
    },
  },
  mintB: {
    chainId: 101,
    address: "EdibWH8u5rmCGmbU1jBBEJtnk3Qo7JdU71FAzkWu2dhH",
    programId: "TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb",
    logoURI:
      "https://img-v1-devnet.raydium.io/icon/EdibWH8u5rmCGmbU1jBBEJtnk3Qo7JdU71FAzkWu2dhH.png",
    symbol: "IMG",
    name: "Infinite Money Glitch",
    decimals: 6,
    tags: ["hasFreeze", "hasTransferFee"],
    extensions: {
      feeConfig: {
        transferFeeConfigAuthority:
          "7hdCfcJpj4q1MbAv4bCv3ZpicUNLB9VkkjN9HNsJZRbq",
        withdrawWithheldAuthority:
          "7hdCfcJpj4q1MbAv4bCv3ZpicUNLB9VkkjN9HNsJZRbq",
        withheldAmount: "0",
        olderTransferFee: {
          epoch: "961",
          maximumFee: "1000000000000000",
          transferFeeBasisPoints: 500,
        },
        newerTransferFee: {
          epoch: "961",
          maximumFee: "1000000000000000",
          transferFeeBasisPoints: 500,
        },
      },
    },
  },
  config: {
    id: "5MxLgy9oPdTC3YgkiePHqr3EoCRD9uLVYRQS2ANAs7wy",
    index: 0,
    protocolFeeRate: 120000,
    tradeFeeRate: 2500,
    fundFeeRate: 40000,
    createPoolFee: "150000000",
    creatorFeeRate: 2500,
  },
  price: 460.1809719582405,
  mintAmountA: 178200.180915,
  mintAmountB: 82004332.456599,
  feeRate: 0.0025,
  openTime: "1760820828",
  tvl: 353014.44,
  day: {
    volume: 3589980.1768097933,
    volumeQuote: 1753787260.1365676,
    volumeFee: 8974.950442024483,
    apr: 927.97,
    feeApr: 927.97,
    priceMin: 425.3503732453347,
    priceMax: 537.0553317756122,
    rewardApr: [],
  },
  week: {
    volume: 10372087.598312529,
    volumeQuote: 5426166887.679777,
    volumeFee: 25930.218995781324,
    apr: 220.36,
    feeApr: 220.36,
    priceMin: 421.9362619529546,
    priceMax: 1563.4528236234046,
    rewardApr: [],
  },
  month: {
    volume: 16036826.612971772,
    volumeQuote: 9373206684.6565,
    volumeFee: 40092.06653242943,
    apr: 136.28,
    feeApr: 136.28,
    priceMin: 66.70536404812123,
    priceMax: 2322.968196018985,
    rewardApr: [],
  },
  pooltype: ["RWA", "Cpmm"],
  rewardDefaultInfos: [],
  farmUpcomingCount: 0,
  farmOngoingCount: 0,
  farmFinishedCount: 0,
  lpMint: {
    chainId: 101,
    address: "8jMhamSAvUidL93dwejgKfJLMNb3VgJbt2wn5qN7wuHC",
    programId: "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA",
    logoURI: "",
    symbol: "",
    name: "",
    decimals: 9,
    tags: [],
    extensions: {},
  },
  lpPrice: 106.79703690899451,
  lpAmount: 3305.470325631,
  burnPercent: 0,
  launchMigratePool: false,
};

function updateAmountByPercent(amount: bigint, percentage: number): bigint {
  const ONE_HUNDRED_PERCENT = BigInt(1000000); // Represents 100% with 4 decimal places (1.0000)
  const percentageScaled = BigInt(Math.round(percentage * 10000)); // Scale percentage to match ONE_HUNDRED_PERCENT's precision (e.g., 0.1 becomes 1000)
  return (
    (amount * (ONE_HUNDRED_PERCENT + percentageScaled)) / ONE_HUNDRED_PERCENT
  );
}

const sendTx = async () => {
  const ix = await raydium.addLiquidity({
    mintA: clmmPool.mintA.address,
    mintB: clmmPool.mintB.address,
    amountA: updateAmountByPercent(
      BigInt(clmmPool.mintAmountA.toFixed(0)),
      0.1
    ).toString(),
    amountB: updateAmountByPercent(
      BigInt(clmmPool.mintAmountB.toFixed(0)),
      0.1
    ).toString(),
    sender: "8AsEhwyveydfzqnuUTjoCYjpxydpKPUXLqgyKdTPWV8v",
    recipient: "8AsEhwyveydfzqnuUTjoCYjpxydpKPUXLqgyKdTPWV8v",
    providerRequest: clmmPool as any,
  });

  const connection = new Connection(
    "https://raydium2-raydium2-d4b9.devnet.rpcpool.com/"
  );
  const latestBlockhash = await connection.getLatestBlockhash();

  const keypairBase58 = process.env.PRIVATE_KEY as string;
  const keypairBytes = bs58.decode(keypairBase58);
  const keypair = Keypair.fromSecretKey(keypairBytes);

  const messageV0 = new TransactionMessage({
    payerKey: keypair.publicKey,
    recentBlockhash: latestBlockhash.blockhash,
    instructions: ix,
  }).compileToV0Message();

  const transaction = new VersionedTransaction(messageV0);

  // Sign the transaction with the wallet and any additional signers
  transaction.sign([keypair]);

  // Simulate the transaction
  console.log("Simulating transaction...");
  const simulationResult = await connection.simulateTransaction(transaction, {
    commitment: "processed",
  });
  if (simulationResult.value.err) {
    console.error("Transaction simulation failed:", simulationResult.value.err);
    throw new Error("Transaction simulation failed");
  }
  console.log("Transaction simulation successful:", simulationResult.value);

  // Send the transaction
  console.log("Sending transaction...");
  const signature = await connection.sendTransaction(transaction);
  console.log("Transaction sent, signature:", signature);

  // Confirm the transaction
  const confirmation = await connection.confirmTransaction({
    signature,
    blockhash: latestBlockhash.blockhash,
    lastValidBlockHeight: latestBlockhash.lastValidBlockHeight,
  });

  if (confirmation.value.err) {
    console.error("Transaction failed:", confirmation.value.err);
    throw new Error("Transaction failed");
  }
  console.log("Transaction confirmed!");
};

sendTx();
