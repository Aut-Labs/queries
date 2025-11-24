import { Allowlist } from "../abi-types/Allowlist";
import { Allowlist__factory } from "../abi-types/factories/Allowlist__factory";
import { SDKContractGenericResponse } from "../models/response";
import SDKBaseContract from "./base.contract";
import { findLogEvent } from "../utils/find-event";
import { ISDKBiconomyWrapper } from "../models/IBiconomyWrapper";
import { MultiSigner } from "../models/models";

const Web3AllowlistProvider = (address: string, extras?: any) => {
  const signer = extras?.signer?.() || extras?.readOnlySigner?.();
  return Allowlist__factory.connect(address, signer);
};

export class AllowlistContract extends SDKBaseContract<
  Allowlist,
  any
> {
  constructor(
    address: string, 
    multiSigner: MultiSigner, 
    biconomyWrapper: ISDKBiconomyWrapper
  ) {
    super(address, multiSigner, biconomyWrapper, Web3AllowlistProvider);
  }

  public async addToAllowlist(
    address: string
  ): Promise<SDKContractGenericResponse<void>> {
    try {
      const tx = await (await this.functions.addToAllowlist(address)).wait();
      const event = findLogEvent(tx, "AddedToAllowList");
      return new SDKContractGenericResponse<void>({
        isSuccess: !!event,
        event,
      });
    } catch (error) {
      return new SDKContractGenericResponse({
        error
      });
    }
  }
}
