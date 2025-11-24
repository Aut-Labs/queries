import { EventLog } from "ethers";
import ParseErrorMessage from "../utils/errorParser";
export class SDKContractGenericResponse<T = void> {
  isSuccess: boolean;
  errorMessage: string;
  data: T;
  event?: EventLog;

  constructor({
    isSuccess,
    data,
    event,
    error,
  }: Partial<SDKContractGenericResponse<T> & { error: Error; event: EventLog }>) {
    this.data = data;
    this.event = event;
    this.isSuccess = !!isSuccess || (!!this.event && !error);

    if (error) {
      this.errorMessage = ParseErrorMessage(error);
    }

    if (!this.isSuccess && !this.data) {
      delete this.data;
    }

    if (this.isSuccess && !this.errorMessage) {
      delete this.errorMessage;
    }
  }
}
