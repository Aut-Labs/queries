import {
  Hub
} from "../abi-types";
import { SDKContractGenericResponse } from "../models/response";
import SDKBaseContract from "./base.contract";
import { findLogEvent } from "../utils/find-event";
import { getLogger } from "../utils/logger";

const sdkLogger = getLogger();


export class AdminsContract extends SDKBaseContract<
  Hub,
  any
> {
  public async isAdmin(
    address: string
  ): Promise<SDKContractGenericResponse<boolean>> {
    try {
      const isAdmin = await this.functions.isAdmin(address);
      sdkLogger.info("isAdmin", isAdmin);
      return new SDKContractGenericResponse<boolean>({
        isSuccess: true,
        data: isAdmin
      });
    } catch (error) {
      sdkLogger.error("isAdmin", error);
      return new SDKContractGenericResponse({
        error
      });
    }
  }

  public async getAdmins(): Promise<SDKContractGenericResponse<string[]>> {
    try {
      const admins = await this.functions.admins();
      sdkLogger.info("getAdmins", admins);
      return new SDKContractGenericResponse<string[]>({
        isSuccess: true,
        data: [...admins]
      });
    } catch (error) {
      sdkLogger.error("getAdmins", error);
      return new SDKContractGenericResponse({
        error
      });
    }
  }

  public async addAdmins(addresses: string[]): Promise<SDKContractGenericResponse> {
    try {
      sdkLogger.info("addAdmins", addresses);
      const tx = await (await this.functions.addAdmins(addresses)).wait();
      const event = findLogEvent(tx, "AdminGranted");
      sdkLogger.info("addAdmins", event);
      return new SDKContractGenericResponse({
        isSuccess: !!event,
        event
      });
    } catch (error) {
      sdkLogger.error("addAdmins", error);
      return new SDKContractGenericResponse({
        error
      });
    }
  }

  public async removeAdmins(
    addresss: string[]
  ): Promise<SDKContractGenericResponse> {
    try {
      sdkLogger.info("removeAdmins", addresss);
      const tx = await (await this.functions.removeAdmin(addresss[0])).wait();
      const event = findLogEvent(tx, "AdminRenounced");
      sdkLogger.info("removeAdmins", event);
      return new SDKContractGenericResponse({
        isSuccess: !!event,
        event
      });
    } catch (error) {
      sdkLogger.error("removeAdmins", error);
      return new SDKContractGenericResponse({
        error
      });
    }
  }
}
