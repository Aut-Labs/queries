import { JsonFragment } from "../abi-types";
import { EtherSigner } from "../models/models";
import { Signer, ethers } from "ethers";

export interface DeployContractParams {
  address?: string;
  signer?: EtherSigner;
  args?: any[];
  abi: JsonFragment[];
  bytecode: string;
}

export const deployContract = async ({
  address = null,
  abi,
  signer,
  bytecode,
  args = []
}: DeployContractParams): Promise<string> => {
  if (!address || address === ethers.ZeroAddress) {
    const contract = new ethers.ContractFactory(
      abi,
      bytecode,
      signer as Signer
    );
    const deploy = await contract.deploy(...args);
    const deploymentReceipt = await deploy.waitForDeployment();
    const address = await deploymentReceipt.getAddress();
    return address;
  }
  return address;
};
