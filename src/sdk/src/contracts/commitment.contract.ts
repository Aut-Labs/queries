import {
  Hub
} from "../abi-types";
import { SDKContractGenericResponse } from "../models/response";
import SDKBaseContract from "./base.contract";
import { findLogEvent } from "../utils/find-event";

export class CommitmentContract extends SDKBaseContract<
  Hub,
  any
> {
  public async getCommitment(): Promise<SDKContractGenericResponse<string>> {
    try {
      const commitment = await this.functions.commitmentLevel();
      return new SDKContractGenericResponse<string>({
        isSuccess: true,
        data: commitment.toString()
      });
    } catch (error) {
      return new SDKContractGenericResponse({
        error
      });
    }
  }

  public async setCommitment(
    commitment: number
  ): Promise<SDKContractGenericResponse> {
    try {
      // @ts-ignore
      const tx = await (await this.functions.setCommitment(commitment)).wait();
      const event = findLogEvent(tx, "CommitmentSet");
      return new SDKContractGenericResponse({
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
