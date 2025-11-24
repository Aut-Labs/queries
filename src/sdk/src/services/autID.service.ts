import { MultiSigner } from "../models/models";
import { ISDKBiconomyWrapper } from "../models/IBiconomyWrapper";
import { IPFSClient } from "../services/ipfs.service";
import { AutIDContract } from "../contracts/autID.contract";
import { ServiceImplementation } from "../models/service.implementation";
import {
  AutIDContractEventType,
  AutIDContractFunctions
} from "../abi-types";
import { AutIDNFT, AutIDQuery } from "../models/aut.model";
import { SDKContractGenericResponse } from "../models/response";

export class AutID
  implements
    ServiceImplementation<AutIDContractFunctions, AutIDContractEventType>
{
  contract: AutIDContract;

  constructor(
    private _autIDAddress: string,
    private _multiSigner: MultiSigner,
    private _biconomyWrapper: ISDKBiconomyWrapper,
    private _client: IPFSClient
  ) {
    this.contract = new AutIDContract(
      this._autIDAddress,
      this._multiSigner,
      this._biconomyWrapper
    );
  }

  public async findAutID(
    address: string
  ): Promise<SDKContractGenericResponse<AutIDNFT>> {
    const tokenIdResponse = await this.contract.getTokenIdForAddress(address);
    if (!tokenIdResponse.isSuccess || tokenIdResponse.data === 0) {
      return new SDKContractGenericResponse({
        isSuccess: false,
        error: "AutID not found"
      });
    }
    const tokenId = tokenIdResponse.data;
    const metadataUriResponse = await this.contract.getTokenURI(tokenId);
    if (!metadataUriResponse.isSuccess) {
      return new SDKContractGenericResponse({
        isSuccess: false,
        error: "Metadata not found"
      });
    }
    const metadata = await this._client.cat(metadataUriResponse.data);
    const autID = new AutIDNFT(metadata as any);
    autID.properties.tokenId = tokenId.toString();
    return new SDKContractGenericResponse<AutIDNFT>({
      isSuccess: true,
      data: autID
    });
  }

  public async getAutID(query: AutIDQuery): Promise<AutIDNFT | null> {
    let tokenId = 0;
    if (query.holderAddress) {
      const response = await this.contract.getTokenIdForAddress(query.holderAddress);
      if (response.isSuccess) tokenId = response.data;
    } else if (query.username) {
      const response = await this.contract.getTokenIdForUserName(query.username);
      if (response.isSuccess) tokenId = response.data;
    }

    if (tokenId === 0) return null;

    const metadataUriResponse = await this.contract.getTokenURI(tokenId);
    if (!metadataUriResponse.isSuccess) return null;

    const metadata = await this._client.cat(metadataUriResponse.data);
    const autID = new AutIDNFT(metadata as any);
    autID.properties.tokenId = tokenId.toString();
    return autID;
  }
}

