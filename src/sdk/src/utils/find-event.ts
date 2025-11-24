import { ContractTransactionReceipt, EventLog } from "ethers";

export const findLogEvent = <T>(
  tx: ContractTransactionReceipt,
  eventName: T
): EventLog => {
  const eventsEmitted: EventLog = tx.logs
    .filter((e) => e instanceof EventLog)
    .find((e: EventLog) => e.eventName === eventName) as EventLog;
  return eventsEmitted;
};
