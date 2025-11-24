import { SDKContractGenericResponse } from "../models/response";
import {
  Hub
} from "../abi-types";
import SDKBaseContract from "./base.contract";
import { findLogEvent } from "../utils/find-event";

export class MetadataContract extends SDKBaseContract<
  Hub,
  any
> {
  public async getMetadataUri(): Promise<SDKContractGenericResponse<string>> {
    try {
      const uri = await this.functions.uri();
      return new SDKContractGenericResponse<string>({
        isSuccess: true,
        data: uri
      });
    } catch (error) {
      return new SDKContractGenericResponse({
        error
      });
    }
  }

  public async setMetadataUri(
    metadataUri: string
  ): Promise<SDKContractGenericResponse> {
    try {
      const tx = await (
        await this.functions.setUri(metadataUri)
      ).wait();
      const event = findLogEvent(tx, "MetadataUriSet");
      return new SDKContractGenericResponse({
        isSuccess: !!event,
        event: event,
      });
    } catch (error) {
      return new SDKContractGenericResponse({
        error
      });
    }
  }
}
