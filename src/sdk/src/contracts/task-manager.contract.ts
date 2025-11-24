import {
  TaskManager,
  TaskManager__factory
} from "../abi-types";
import SDKBaseContract from "./base.contract";
import { SDKContractGenericResponse } from "../models/response";
import { findLogEvent } from "../utils/find-event";
import { ISDKBiconomyWrapper } from "../models/IBiconomyWrapper";
import { MultiSigner } from "../models/models";
import { Overrides } from "ethers";

const Web3TaskManagerProvider = (address: string, extras?: any) => {
  const signer = extras?.signer?.() || extras?.readOnlySigner?.();
  return TaskManager__factory.connect(address, signer);
};

export class TaskManagerContract extends SDKBaseContract<
  TaskManager,
  any
> {
  constructor(
    address: string,
    multiSigner: MultiSigner,
    biconomyWrapper: ISDKBiconomyWrapper
  ) {
    super(address, multiSigner, biconomyWrapper, Web3TaskManagerProvider);
  }

  public async commitContribution(
    contributionId: string,
    who: string,
    data: string,
    overrides?: Overrides
  ): Promise<SDKContractGenericResponse> {
    try {
      const commitFunction = overrides
      ? this.functions.commitContribution(contributionId, who, data, overrides)
      : this.functions.commitContribution(contributionId, who, data);

      const tx = await (await commitFunction).wait();
      const event = findLogEvent(
        tx,
        "CommitContribution"
      );
      return new SDKContractGenericResponse({
        isSuccess: true,
        event
      });
    } catch (error) {
      return new SDKContractGenericResponse({
        error
      });
    }
  }

  public async giveContribution(
    contributionId: string,
    who: string,
    overrides?: Overrides
  ): Promise<SDKContractGenericResponse> {
    try {
      const tx = await (
        await this.functions.giveContribution(contributionId, who, overrides)
      ).wait();
      const event = findLogEvent(
        tx,
        "GiveContribution"
      );
      return new SDKContractGenericResponse({
        isSuccess: true,
        event
      });
    } catch (error) {
      return new SDKContractGenericResponse({
        error
      });
    }
  }
}
