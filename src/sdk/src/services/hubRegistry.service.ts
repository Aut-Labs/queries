import { IPFSClient } from "../services/ipfs.service";
import { HubRegistryContract } from "../contracts/hubRegistry.contract";
import { ISDKBiconomyWrapper } from "../models/IBiconomyWrapper";
import { MultiSigner } from "../models/models";
import { SDKContractGenericResponse } from "../models/response";
import { base64toFile } from "../utils/base64";
import { addMetadataToCache } from "../utils/ipfs-cache";
import { HubNFT } from "../models/hub";
import { BaseNFTModel } from "../models/baseNFTModel";
import { ServiceImplementation } from "../models/service.implementation";
import {
  HubRegistryContractEventType,
  HubRegistryContractFunctions
} from "../abi-types";
import { Overrides } from "ethers";

export class HubRegistry
  implements
    ServiceImplementation<
      HubRegistryContractFunctions,
      HubRegistryContractEventType
    >
{
  contract: HubRegistryContract;

  constructor(
    private _hubAddress: string,
    private _multiSigner: MultiSigner,
    private _biconomyWrapper: ISDKBiconomyWrapper,
    private _client: IPFSClient
  ) {
    this.contract = new HubRegistryContract(
      this._hubAddress,
      this._multiSigner,
      this._biconomyWrapper
    );
  }

  public async deployHub(
    roles: number[],
    market: number,
    minimumCommitment: number,
    hubModel: HubNFT,
    overrides?: Overrides
  ): Promise<SDKContractGenericResponse<string>> {
    let cid: string;
    try {
      const logoFile: File = base64toFile(hubModel.image, "logo");
      const logoCID = await this._client.sendFileToIPFS(logoFile as File);

      hubModel.image = logoCID;
      hubModel.properties.timestamp = new Date().getTime();
      cid = await this._client.sendJSONToIPFS(
        hubModel as BaseNFTModel<any>
      );
    } catch (error) {
      // Log the error appropriately
      console.error("SDK: Error during IPFS preparation for deployHub", error);
      return new SDKContractGenericResponse<string>({
        isSuccess: false,
        error: error instanceof Error ? error : new Error("IPFS preparation failed"),
      });
    }

    const response = await this.contract.deployHub(
      roles,
      market,
      cid,
      minimumCommitment,
      overrides
    );
    if (response.isSuccess) {
      addMetadataToCache(cid, hubModel);
    }
    return response;
  }
}
