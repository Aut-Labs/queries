import { SDKContractGenericResponse } from "../models/response";
import {
  Hub
} from "../abi-types";
import SDKBaseContract from "./base.contract";
import { findLogEvent } from "../utils/find-event";

export class MarketContract extends SDKBaseContract<
  Hub,
  any
> {
  public async getMarket(): Promise<SDKContractGenericResponse<string>> {
    try {
      const market = await this.functions.market();
      return new SDKContractGenericResponse<string>({
        isSuccess: true,
        data: market.toString()
      });
    } catch (error) {
      return new SDKContractGenericResponse({
        error
      });
    }
  }

  // public async setMarket(market: number): Promise<SDKContractGenericResponse> {
  //   try {
  //     const tx = await (await this.functions.setMarket(market)).wait();
  //     const event = findLogEvent(tx, "MarketSet");
  //     return new SDKContractGenericResponse({
  //       isSuccess: true,
  //       event,
  //     });
  //   } catch (error) {
  //     return new SDKContractGenericResponse({
  //       error
  //     });
  //   }
  // }
}
