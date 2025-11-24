import { SDKContractGenericResponse } from "@sdk-models/response";
import SDKBaseContract from "./base.contract";
import {
  QuestOnboardingPlugin,
  QuestOnboardingPlugin__factory
} from "@aut-labs/abi-types";
import { MultiSigner } from "@sdk-models/models";
import { ISDKBiconomyWrapper } from "@sdk-models/IBiconomyWrapper";
import { getLogger } from "@sdk-utils/logger";
import { Overrides } from "ethers";

const sdkLogger = getLogger();

const Web3QuestOnboardingProvider = (address: string, extras?: any) => {
  const signer = extras?.signer?.() || extras?.readOnlySigner?.();
  return QuestOnboardingPlugin__factory.connect(address, signer);
};

export class QuestOnboardingContract extends SDKBaseContract<
  QuestOnboardingPlugin,
  any
> {
  constructor(
    address: string,
    multiSigner: MultiSigner,
    biconomyWrapper: ISDKBiconomyWrapper
  ) {
    super(address, multiSigner, biconomyWrapper, Web3QuestOnboardingProvider);
  }

  public async onboard(
    pluginId: number,
    role: number,
    overrides?: Overrides
  ): Promise<SDKContractGenericResponse<boolean>> {
    try {
      const tx = await (
        await this.functions.onboard(
          await this._multiSigner.signer.getAddress(),
          role,
          overrides || {}
        )
      ).wait();
      return new SDKContractGenericResponse<boolean>({
        isSuccess: true,
        data: true
      });
    } catch (error) {
      return new SDKContractGenericResponse({
        error
      });
    }
  }

  public async isOnboarded(
    member: string,
    role: number
  ): Promise<SDKContractGenericResponse<boolean>> {
    try {
      const response = await this.functions.isOnboarded(member, role);
      return new SDKContractGenericResponse<boolean>({
        isSuccess: true,
        data: response
      });
    } catch (error) {
      return new SDKContractGenericResponse({
        error
      });
    }
  }
}

