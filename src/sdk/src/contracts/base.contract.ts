import { JsonRpcSigner, ethers } from "ethers";
import { BiconomyEvent, ISDKBiconomyWrapper } from "../models/IBiconomyWrapper";
import { MultiSigner } from "../models/models";
import { SDKContractGenericResponse } from "../models/response";

export interface Web3ProviderExtras<E> {
  skipEvent?: boolean;
  readOnlySigner?: () => JsonRpcSigner;
  signer?: () => JsonRpcSigner;
}

type FnType<T, E> = (
  address: string,
  extras?: Partial<Web3ProviderExtras<E>>
) => T & {
  contract?: ethers.Contract;
};
export default class  SDKContractBase<AutWeb3Provider, ContractEventType> {
  functions: AutWeb3Provider;
  contract: ethers.Contract;
  skipBiconomy: boolean;

  private _multiSigner: MultiSigner;
  private _biconomy: ISDKBiconomyWrapper;

  public get multiSigner(): MultiSigner {
    return this._multiSigner;
  }

  public set multiSigner(multiSigner) {
    this._multiSigner = multiSigner;
  }

  public constructor(
    private _address: string,
    private _multiSignerOrProvider: MultiSigner,
    private _biconomyWrapper: ISDKBiconomyWrapper,
    private _type: FnType<AutWeb3Provider, ContractEventType>
  ) {
    this.init(this._type);
    this._biconomy = this._biconomyWrapper;
  }

  private init(type: FnType<AutWeb3Provider, ContractEventType>): void {
    this.multiSigner = this._multiSignerOrProvider;
    // if ((this._signerOrProvider as ethers.providers.Web3Provider)._isProvider) {
    //   this.signer = (
    //     this._signerOrProvider as ethers.providers.Web3Provider
    //   )?.getSigner();
    // }
    const functions = type(this._address, {
      skipEvent: true,
      readOnlySigner: () => this.multiSigner.readOnlySigner as JsonRpcSigner,
      signer: () => this.multiSigner.signer as JsonRpcSigner
    });

    this.functions = functions;
    this.contract = functions as unknown as ethers.Contract;
  }

  public get signerAddress(): Promise<string> {
    return (this.multiSigner.signer as JsonRpcSigner).getAddress();
  }

  public canSendEIP712Transaction(address: string): boolean {
    if (!this._biconomy || this.skipBiconomy) return;
    return this._biconomy.canSendEIP712Transaction(address);
  }

  public async sendEIP712Transaction(
    data: string
  ): Promise<SDKContractGenericResponse<BiconomyEvent>> {
    if (!this._biconomy) {
      throw new Error("Biconomy has not been initialized!");
    }
    return this._biconomy.sendEIP712Transaction(this.contract, data);
  }
}
