import {
  HubRegistry,
  HubRegistry__factory
} from "../abi-types";
import { ISDKBiconomyWrapper } from "../models/IBiconomyWrapper";
import { MultiSigner } from "../models/models";
import { SDKContractGenericResponse } from "../models/response";
import SDKBaseContract from "./base.contract";
import { findLogEvent } from "../utils/find-event";
import { getLogger } from "../utils/logger";
import { Overrides } from "ethers";

const sdkLogger = getLogger();

export class HubRegistryContract extends SDKBaseContract<
  HubRegistry,
  any
> {
  constructor(
    address: string,
    multiSigner: MultiSigner,
    biconomyWrapper: ISDKBiconomyWrapper
  ) {
    super(address, multiSigner, biconomyWrapper, (address, extras) => {
      const signer = extras?.signer ? extras.signer() : null;
      return HubRegistry__factory.connect(address, signer);
    });
  }

  public async getHubs(): Promise<SDKContractGenericResponse<string[]>> {
    try {
      const daos = await this.functions.hubs();
      sdkLogger.info("getHubs", daos);
      return new SDKContractGenericResponse<string[]>({
        isSuccess: true,
        data: daos
      });
    } catch (error) {
      sdkLogger.error("getHubs", error);
      return new SDKContractGenericResponse({
        error
      });
    }
  }

  public async getHubByDeployer(
    deployer: string
  ): Promise<SDKContractGenericResponse<string[]>> {
    try {
      const hubs = await this.functions.hubsDeployed(deployer);
      sdkLogger.info("getHubsDeployed", hubs);
      return new SDKContractGenericResponse<string[]>({
        isSuccess: true,
        data: hubs
      });
    } catch (error) {
      sdkLogger.error("getHubByDeployer", error);
      return new SDKContractGenericResponse({
        error
      });
    }
  }

  public async deployHub(
    roles: number[],
    market: number,
    metadata: string,
    commitment: number,
    overrides?: Overrides
  ): Promise<SDKContractGenericResponse<string>> {
    const address = await this.contract.getAddress();
    if (this.canSendEIP712Transaction(address)) {
      try {
        const { data } = await (
          this.contract.populateTransaction as any
        ).deployHub(roles, market, metadata, commitment);
        const response = await this.sendEIP712Transaction(data);
        let hubAddress: string = null;

        if (response.isSuccess) {
          const address = await this.signerAddress;
          const maxRetries = 6;
          let retries = 0;
          const wait_for_address = () => {
            return new Promise<string>((resolve) => {
              setTimeout(async () => {
                const daoAddresses = await this.functions.hubsDeployed(
                  address
                );
                const new_hub = daoAddresses[daoAddresses.length - 1];
                if (!new_hub && retries < maxRetries) {
                  retries += 1;
                  return resolve(wait_for_address());
                }
                return resolve(new_hub);
              }, 2000);
            });
          };
          hubAddress = await wait_for_address();
        }
        return new SDKContractGenericResponse<string>({
          isSuccess: !!hubAddress,
          data: hubAddress
        });
      } catch (error) {
        return new SDKContractGenericResponse({
          error
        });
      }
    } else {
      try {
        sdkLogger.info("deployHub", {
          roles,
          market,
          metadata,
          commitment
        });
        const tx = await (
          await this.functions.deployHub(roles, market, metadata, commitment, overrides)
        ).wait();

        const event = findLogEvent(tx, "HubCreated");
        sdkLogger.info("deployHub", event);
        return new SDKContractGenericResponse<string>({
          isSuccess: !!event,
          event: event,
          data: event?.args[0]?.toString()
        });
      } catch (error) {
        sdkLogger.error("deployHub", error);
        return new SDKContractGenericResponse({
          error
        });
      }
    }
  }
}
