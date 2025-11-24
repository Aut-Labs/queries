import { Contract } from "ethers";
import { EtherSigner } from "../models/models";
import { SDKContractGenericResponse } from "../models/response";

interface BiconomyReceipt {
  to: string;
  from: string;
  contractAddress: null;
  transactionIndex: number;
  blockNumber: number;
  transactionHash: string;
  logs: {
    transactionIndex: number;
    blockNumber: number;
    transactionHash: string;
    address: string;
    topics: string[];
    data: string;
    logIndex: number;
    blockHash: string;
  }[];
}

export interface BiconomyEvent {
  msg: string;
  id: string;
  hash: string;
  receipt: BiconomyReceipt;
}

export interface ISDKBiconomyWrapper {
  initializeBiconomy(signerOrProvider: EtherSigner): Promise<void>;

  canSendEIP712Transaction(address: string): boolean;

  sendEIP712Transaction(
    contract: Contract,
    data: string
  ): Promise<SDKContractGenericResponse<BiconomyEvent>>;
}
