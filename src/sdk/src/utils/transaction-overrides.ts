import { EtherSigner } from "../models/models";
import { getLogger } from "./logger";
import { Overrides } from "ethers";
const logger = getLogger();

export const getOverrides = async (
  signer: EtherSigner,
  percentageIncrease: number = 4000,
  gasLimit: number = 4_000_000,
  maxPriorityFeePerGas: number = 1_500_000_000
): Promise<Partial<Overrides>> => {
  const provider = signer.provider;
  let _maxPriorityFeePerGas = BigInt(maxPriorityFeePerGas); // 1.5 Gwei
  let gasPrice = BigInt(0);
  // Try to get fee data
  try {
    const feeData = await provider.getFeeData();
    if (feeData.maxFeePerGas == null || feeData.maxPriorityFeePerGas == null) {
      gasPrice = BigInt(feeData.gasPrice);
    } else {
      _maxPriorityFeePerGas = BigInt(feeData.maxPriorityFeePerGas);
    }
  } catch (error) {
    logger.warn(
      "Fee data could not be retrieved, using default values:",
      error
    );
  }
  const percentageMultiplier = BigInt(100 + percentageIncrease);
  const hundred = BigInt(100);

  let adjustedMaxPriorityFeePerGas =
    (_maxPriorityFeePerGas * percentageMultiplier) / hundred;
  let adjustedMaxFeePerGas = adjustedMaxPriorityFeePerGas;

  if (gasPrice > BigInt(0)) {
    adjustedMaxFeePerGas = (gasPrice * percentageMultiplier) / hundred;
    adjustedMaxPriorityFeePerGas = adjustedMaxFeePerGas;
  } else {
    const latestBlock = await provider.getBlock("latest");
    const baseFeePerGas = BigInt(latestBlock.baseFeePerGas || 0);
    adjustedMaxFeePerGas = baseFeePerGas + adjustedMaxPriorityFeePerGas;

    // Ensure adjustedMaxFeePerGas is at least baseFeePerGas + adjustedMaxPriorityFeePerGas
    const minRequiredMaxFeePerGas =
      baseFeePerGas + adjustedMaxPriorityFeePerGas;
    if (adjustedMaxFeePerGas < minRequiredMaxFeePerGas) {
      adjustedMaxFeePerGas = minRequiredMaxFeePerGas;
    }
  }

  const overrides: Partial<Overrides> = {
    maxPriorityFeePerGas: adjustedMaxPriorityFeePerGas,
    maxFeePerGas: adjustedMaxFeePerGas,
    gasLimit: BigInt(gasLimit)
  };

  for (const key in overrides) {
    logger.log(`${key}: ${overrides[key].toString()}`);
  }

  return overrides;
};
