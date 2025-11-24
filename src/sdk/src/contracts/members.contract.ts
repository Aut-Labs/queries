import {
  Hub
} from "../abi-types";
import { SDKContractGenericResponse } from "../models/response";
import SDKBaseContract from "./base.contract";

export class MembersContract extends SDKBaseContract<
  Hub,
  any
> {
  public async isMember(
    address: string
  ): Promise<SDKContractGenericResponse<boolean>> {
    try {
      const member = await this.functions.isMember(address);
      return new SDKContractGenericResponse<boolean>({
        isSuccess: true,
        data: member
      });
    } catch (error) {
      return new SDKContractGenericResponse({
        error
      });
    }
  }
}
