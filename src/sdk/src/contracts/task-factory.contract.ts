import {
  TaskFactory,
  TaskFactory__factory
} from "../abi-types";
import SDKBaseContract from "./base.contract";
import { SDKContractGenericResponse } from "../models/response";
import { findLogEvent } from "../utils/find-event";
import { TaskContribution } from "../models/task-contribution";
import { ISDKBiconomyWrapper } from "../models/IBiconomyWrapper";
import { MultiSigner } from "../models/models";
import { Overrides } from "ethers";

const Web3TaskFactoryProvider = (address: string, extras?: any) => {
  const signer = extras?.signer?.() || extras?.readOnlySigner?.();
  return TaskFactory__factory.connect(address, signer);
};

export class TaskFactoryContract extends SDKBaseContract<
  TaskFactory,
  any
> {
  constructor(
    address: string,
    multiSigner: MultiSigner,
    biconomyWrapper: ISDKBiconomyWrapper
  ) {
    super(address, multiSigner, biconomyWrapper, Web3TaskFactoryProvider);
  }

  public async createContribution(
    contribution: TaskContribution,
    overrides?: Overrides
  ): Promise<SDKContractGenericResponse> {
    try {
      const tx = await (
        await this.functions.createContribution(contribution, overrides)
      ).wait();
      const event = findLogEvent(
        tx,
        "CreateContribution"
      );
      return new SDKContractGenericResponse({
        isSuccess: true,
        event,
        data: event?.args?.contributionId?.toString()
      });
    } catch (error) {
      return new SDKContractGenericResponse({
        error
      });
    }
  }

  public async createContributions(
    contributions: TaskContribution[]
  ): Promise<SDKContractGenericResponse> {
    try {
      const tx = await (
        await this.functions.createContributions(contributions)
      ).wait();
      const event = findLogEvent(
        tx,
        "CreateContribution"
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
