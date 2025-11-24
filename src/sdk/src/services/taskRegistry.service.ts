import { MultiSigner } from "../models/models";
import { ISDKBiconomyWrapper } from "../models/IBiconomyWrapper";
import { IPFSClient } from "../services/ipfs.service";
import { TaskRegistryContract } from "../contracts/task-registry.contract";
import { ServiceImplementation } from "../models/service.implementation";
import {
  TaskRegistryContractEventType,
  TaskRegistryContractFunctions
} from "../abi-types";

export class TaskRegistry
  implements
    ServiceImplementation<
      TaskRegistryContractFunctions,
      TaskRegistryContractEventType
    >
{
  contract: TaskRegistryContract;

  constructor(
    private _autIDAddress: string,
    private _multiSigner: MultiSigner,
    private _biconomyWrapper: ISDKBiconomyWrapper,
    private _client: IPFSClient
  ) {
    this.contract = new TaskRegistryContract(
      this._autIDAddress,
      this._multiSigner,
      this._biconomyWrapper
    );
  }
}
