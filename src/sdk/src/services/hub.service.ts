import { IPFSClient } from "../services/ipfs.service";
import { ISDKBiconomyWrapper } from "../models/IBiconomyWrapper";
import { MultiSigner } from "../models/models";
import { SDKContractGenericResponse } from "../models/response";
import { HubContract } from "../contracts/hub.contract";
import { TaskFactoryContract } from "../contracts/task-factory.contract";
import { TaskManagerContract } from "../contracts/task-manager.contract";
import { TaskRegistryContract } from "../contracts/task-registry.contract";
import {
  HubContractEventType,
  HubContractFunctions
} from "../abi-types";
import { ServiceImplementation } from "../models/service.implementation";
import { ParticipationScoreContract } from "../contracts/participation-score.contract";

export class Hub
  implements ServiceImplementation<HubContractFunctions, HubContractEventType>
{
  contract: HubContract;

  private _taskFactoryContract: TaskFactoryContract;
  private _taskRegistryContract: TaskRegistryContract;
  private _taskManagerContract: TaskManagerContract;
  private _participationScoreContract: ParticipationScoreContract;

  constructor(
    private _hubAddress: string,
    private _multiSigner: MultiSigner,
    private _biconomyWrapper: ISDKBiconomyWrapper,
    private _client: IPFSClient
  ) {
    this.contract = new HubContract(
      this._hubAddress,
      this._multiSigner,
      this._biconomyWrapper
    );
  }

  public async addAdmins(
    addresses: string[]
  ): Promise<SDKContractGenericResponse> {
    return this.contract.admins.addAdmins(addresses);
  }

  public async removeAdmins(
    addresses: string[]
  ): Promise<SDKContractGenericResponse> {
    return this.contract.admins.removeAdmins(addresses);
  }

  public async isAdmin(
    address: string
  ): Promise<SDKContractGenericResponse<boolean>> {
    return this.contract.admins.isAdmin(address);
  }

  public async isMember(
    address: string
  ): Promise<SDKContractGenericResponse<boolean>> {
    return this.contract.members.isMember(address);
  }

  public async getParticipationScoreFactory() {
    if (!this._participationScoreContract) {
      this._participationScoreContract = new ParticipationScoreContract(
        await this.contract.functions.participation(),
        this._multiSigner,
        this._biconomyWrapper
      );
    }
    return this._participationScoreContract;
  }

  public async getTaskFactory() {
    if (!this._taskFactoryContract) {
      this._taskFactoryContract = new TaskFactoryContract(
        await this.contract.functions.taskFactory(),
        this._multiSigner,
        this._biconomyWrapper
      );
    }
    return this._taskFactoryContract;
  }

  public async getTaskRegistry() {
    if (!this._taskRegistryContract) {
      this._taskRegistryContract = new TaskRegistryContract(
        await this.contract.functions.taskRegistry(),
        this._multiSigner,
        this._biconomyWrapper
      );
    }
    return this._taskRegistryContract;
  }

  public async getTaskManager() {
    if (!this._taskManagerContract) {
      this._taskManagerContract = new TaskManagerContract(
        await this.contract.functions.taskManager(),
        this._multiSigner,
        this._biconomyWrapper
      );
    }
    return this._taskManagerContract;
  }
}
