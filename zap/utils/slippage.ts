import Decimal from "decimal.js";

export const getSlippageToleranceAndMinAmount = (
  amount: string,
  slippage: number
) => {
  const destAmount = new Decimal(amount);
  const slippageTolerance = slippage * 100;
  const minAmount = destAmount
    .minus(destAmount.mul(slippageTolerance).div(100).div(100))
    .toFixed(0);

  return { slippageTolerance, minAmount };
};
