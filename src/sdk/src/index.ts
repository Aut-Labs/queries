import { AutSDKConfig, DeployedContracts, MultiSigner } from "./models/models";
import { ISDKBiconomyWrapper } from "./models/IBiconomyWrapper";
import { HubRegistry } from "./services/hubRegistry.service";
import { IPFSClient } from "./services/ipfs.service";
import { Hub } from "./services/hub.service";
import { AutID } from "./services/autID.service";
import { TaskRegistry } from "./services/taskRegistry.service";
import { ServiceImplementation } from "./models/service.implementation";
import Logger from "./utils/logger";

export * from "./contracts";
export * from "./services";
export * from "./utils";
export * from "./models";

export default class AutSDK {
  public autID: AutID;
  public hub: Hub;
  public hubRegistry: HubRegistry;
  public taskRegistry: TaskRegistry;
  public services: { [key: string]: ServiceImplementation<any, any> } = {};
  public client: IPFSClient;

  private _multiSigner: MultiSigner;
  private _biconomy: ISDKBiconomyWrapper;
  private _logger: Logger;

  private static _instance: AutSDK;
  private static _timeout: NodeJS.Timeout;
  private static _initialized: boolean = false;
  private static _resolve: (value: AutSDK) => void;

  constructor(private config: AutSDKConfig) {
    AutSDK._instance = this;
    if (this.config.ipfs) {
      this.client = new IPFSClient(this.config.ipfs);
    }
    this._logger = new Logger({
      hideLogForProduction: !this.config.enableDebug
    });
  }

  public static async getInstance(wait = true): Promise<AutSDK> {
    if (AutSDK._initialized || !wait) {
      return AutSDK._instance;
    }

    return new Promise<AutSDK>((resolve) => {
      AutSDK._resolve = resolve;
      AutSDK._timeout = setTimeout(() => {
        if (AutSDK._resolve) {
          AutSDK._resolve(AutSDK._instance);
        }
      }, 5000);
    });
  }

  get signer() {
    return this._multiSigner?.signer;
  }

  public async init(
    multiSigner: MultiSigner,
    contracts: Partial<DeployedContracts>,
    biconomy?: ISDKBiconomyWrapper
  ): Promise<void> {
    this._biconomy = biconomy;
    this._multiSigner = multiSigner;

    if (contracts.autIDAddress) {
      this.autID = this.initService<AutID>(AutID, contracts.autIDAddress);
    }

    if (contracts.hubRegistryAddress) {
      this.hubRegistry = this.initService<HubRegistry>(
        HubRegistry,
        contracts.hubRegistryAddress
      );
    }

    if (contracts.taskRegistryAddress) {
      this.taskRegistry = this.initService<TaskRegistry>(
        TaskRegistry,
        contracts.taskRegistryAddress
      );
    }

    if (biconomy) {
      await biconomy.initializeBiconomy(multiSigner.signer);
    }

    if (AutSDK._timeout) {
      clearTimeout(AutSDK._timeout);
      if (AutSDK._resolve) {
        AutSDK._resolve(this);
        AutSDK._resolve = null;
      }
      AutSDK._timeout = null;
    }
    AutSDK._initialized = true;
    console.log("Aut SDK was initialized.");
  }

  public initService<T>(
    contract: new (
      address: string,
      multiSigner: MultiSigner,
      biconomyWrapper: ISDKBiconomyWrapper,
      client: IPFSClient
    ) => T,
    address: string
  ): T {
    return new contract(
      address,
      this._multiSigner,
      this._biconomy,
      this.client
    );
  }
}
