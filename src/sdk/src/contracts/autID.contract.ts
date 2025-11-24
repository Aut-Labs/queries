import { SDKContractGenericResponse } from "../models/response";
import SDKBaseContract from "./base.contract";
import {
  AutID,
  AutID__factory
} from "../abi-types";
import { MultiSigner } from "../models/models";
import { ISDKBiconomyWrapper } from "../models/IBiconomyWrapper";
import { findLogEvent } from "../utils/find-event";
import { getLogger } from "../utils/logger";
import { Overrides, encodeBytes32String } from "ethers";

const sdkLogger = getLogger();

const Web3AutIDProvider = (address: string, extras?: any) => {
  const signer = extras?.signer?.() || extras?.readOnlySigner?.();
  return AutID__factory.connect(address, signer);
};

export class AutIDContract extends SDKBaseContract<
  AutID,
  any
> {
  constructor(
    address: string,
    multiSigner: MultiSigner,
    biconomyWrapper: ISDKBiconomyWrapper
  ) {
    super(address, multiSigner, biconomyWrapper, Web3AutIDProvider);
  }

  public async getTokenIdForUserName(
    username: string
  ): Promise<SDKContractGenericResponse<number>> {
    try {
      // Convert username to bytes32 as expected by the contract
      const usernameHash = encodeBytes32String(username);
      const tokenId = await this.functions.tokenIdForUsername(usernameHash);
      return new SDKContractGenericResponse<number>({
        isSuccess: true,
        data: Number(tokenId)
      });
    } catch (error) {
      return new SDKContractGenericResponse({
        error
      });
    }
  }

  public async getTokenIdForAddress(
    address: string
  ): Promise<SDKContractGenericResponse<number>> {
    try {
      const tokenId = await this.functions.tokenIdForAccount(address);
      return new SDKContractGenericResponse<number>({
        isSuccess: true,
        data: Number(tokenId)
      });
    } catch (error) {
      return new SDKContractGenericResponse({
        error
      });
    }
  }

  public async getTokenURI(
    tokenId: number
  ): Promise<SDKContractGenericResponse<string>> {
    try {
      const tokenURI = await this.functions.tokenURI(tokenId);
      return new SDKContractGenericResponse<string>({
        isSuccess: true,
        data: tokenURI
      });
    } catch (error) {
      return new SDKContractGenericResponse({
        error
      });
    }
  }

  public async listUserHubs(
    holder: string
  ): Promise<SDKContractGenericResponse<string[]>> {
    try {
      const daos = await this.functions.getUserHubs(holder);
      return new SDKContractGenericResponse<string[]>({
        isSuccess: true,
        data: [...daos]
      });
    } catch (error) {
      return new SDKContractGenericResponse({
        error
      });
    }
  }

  public async ownerOf(
    tokenID: string
  ): Promise<SDKContractGenericResponse<string>> {
    try {
      const owner = await this.functions.ownerOf(Number(tokenID));
      return new SDKContractGenericResponse<string>({
        isSuccess: true,
        data: owner
      });
    } catch (error) {
      return new SDKContractGenericResponse({
        error
      });
    }
  }

  public async balanceOf(
    owner: string
  ): Promise<SDKContractGenericResponse<number>> {
    try {
      const balance = await this.functions.balanceOf(owner);
      return new SDKContractGenericResponse<number>({
        isSuccess: true,
        data: Number(balance)
      });
    } catch (error) {
      return new SDKContractGenericResponse({
        error
      });
    }
  }

  public async getNextTokenID(): Promise<SDKContractGenericResponse<string>> {
    try {
      // const nextTokenID = await this.functions.nextTokenId();
      // create random generator for token id
      const nextTokenID = Math.floor(Math.random() * 1000000);
      return new SDKContractGenericResponse<string>({
        isSuccess: true,
        data: nextTokenID.toString()
      });
    } catch (error) {
      return new SDKContractGenericResponse({
        error
      });
    }
  }

  public async mintAndJoin(
    username: string,
    url: string,
    role: number,
    commitment: number,
    hubAddress: string,
    overrides?: Overrides
  ): Promise<SDKContractGenericResponse<string>> {
    try {
      sdkLogger.info("mintAndJoin", {
        username,
        url,
        role,
        commitment,
        hubAddress
      });
      const tx = await (
        await this.functions.createRecordAndJoinHub(
          role,
          commitment,
          hubAddress,
          username,
          url,
          overrides || {}
        )
      ).wait();
      const event = findLogEvent(tx, "RecordCreated");
      sdkLogger.info("mintAndJoin", event);
      // event args: [tokenId, account, username, uri]
      return new SDKContractGenericResponse<string>({
        isSuccess: !!event,
        event,
        data: event?.args?.[0]?.toString()
      });
    } catch (error) {
      sdkLogger.error("mintAndJoin", error);
      return new SDKContractGenericResponse({
        error
      });
    }
  }

  public async joinHub(
    role: number,
    commitment: number,
    hubAddress: string
  ): Promise<SDKContractGenericResponse<string>> {
    const address = await this.contract.getAddress();
    if (this.canSendEIP712Transaction(address)) {
      try {
        const { data } = await (
          this.contract.populateTransaction as any
        ).joinHub(role, commitment, hubAddress);
        await this.sendEIP712Transaction(data);
        return new SDKContractGenericResponse<string>({
          isSuccess: true
        });
      } catch (error) {
        return new SDKContractGenericResponse({
          error
        });
      }
    } else {
      try {
        const tx = await (
          await this.functions.joinHub(role, commitment, hubAddress)
        ).wait();
        const event = findLogEvent(tx, "HubJoined");
        return new SDKContractGenericResponse<null>({
          isSuccess: !!event,
          event
        });
      } catch (error) {
        return new SDKContractGenericResponse({
          error
        });
      }
    }
  }

  public async withdraw(
    hubAddress: string
  ): Promise<SDKContractGenericResponse> {
    try {
      // @ts-ignore
      const tx = await (await this.functions.withdraw(hubAddress)).wait();
      // @ts-ignore
      const event = findLogEvent(tx, "HubWithdrawn");
      return new SDKContractGenericResponse({
        isSuccess: !!event,
        event
      });
    } catch (error) {
      return new SDKContractGenericResponse({
        error
      });
    }
  }

  public async setMetadataUri(
    metadataUri: string
  ): Promise<SDKContractGenericResponse> {
    try {
      const tx = await (await this.functions.setTokenURI(metadataUri)).wait();
      const event = findLogEvent(
        tx,
        "TokenMetadataUpdated"
      );
      return new SDKContractGenericResponse({
        isSuccess: !!event,
        event
      });
    } catch (error) {
      return new SDKContractGenericResponse({
        error
      });
    }
  }
}
