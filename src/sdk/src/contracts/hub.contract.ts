import { AdminsContract } from "./admin.contract";
import { MembersContract } from "./members.contract";
import { MetadataContract } from "./metadata.contract";
import { MarketContract } from "./market.contract";
import { CommitmentContract } from "./commitment.contract";
import {
  Hub,
  Hub__factory
} from "../abi-types";
import SDKBaseContract from "./base.contract";
import { SDKContractGenericResponse } from "../models/response";
import { MultiSigner } from "../models/models";
import { ISDKBiconomyWrapper } from "../models/IBiconomyWrapper";
import { HubArchetype, HubArchetypeParameters } from "../models/hub";

const Web3HubProvider = (address: string, extras?: any) => {
  const signer = extras?.signer?.() || extras?.readOnlySigner?.();
  return Hub__factory.connect(address, signer);
};

export class HubContract extends SDKBaseContract<
  Hub,
  any
> {
  admins: AdminsContract;

  members: MembersContract;

  metadata: MetadataContract;

  market: MarketContract;

  commitment: CommitmentContract;

  constructor(
    address: string,
    multiSigner: MultiSigner,
    biconomyWrapper: ISDKBiconomyWrapper
  ) {
    super(address, multiSigner, biconomyWrapper, Web3HubProvider);
    this.admins = new AdminsContract(
      address,
      multiSigner,
      biconomyWrapper,
      Web3HubProvider
    );
    this.members = new MembersContract(
      address,
      multiSigner,
      biconomyWrapper,
      Web3HubProvider
    );
    this.metadata = new MetadataContract(
      address,
      multiSigner,
      biconomyWrapper,
      Web3HubProvider
    );
    this.market = new MarketContract(
      address,
      multiSigner,
      biconomyWrapper,
      Web3HubProvider
    );
    this.commitment = new CommitmentContract(
      address,
      multiSigner,
      biconomyWrapper,
      Web3HubProvider
    );
  }

  public async getArchetype(): Promise<
    SDKContractGenericResponse<HubArchetypeParameters>
  > {
    try {
      const archetype = await this.functions.archetype();

      // @TODO implement setArchetypeAndParameters
      if (archetype !== 0n) {
        // const size = await this.functions.weightFor(HubArchetype.SIZE);
        // const reputation = await this.functions.weightFor(
        //   HubArchetype.REPUTATION
        // );
        // const conviction = await this.functions.weightFor(
        //   HubArchetype.CONVICTION
        // );
        // const performance = await this.functions.weightFor(
        //   HubArchetype.PERFORMANCE
        // );
        // const growth = await this.functions.weightFor(HubArchetype.GROWTH);

        const size = 0;
        const reputation = 0;
        const conviction = 0;
        const performance = 0;
        const growth = 0;

        return new SDKContractGenericResponse<HubArchetypeParameters>({
          isSuccess: true,
          data: {
            archetype: Number(archetype),
            size: Number(size),
            reputation: Number(reputation),
            conviction: Number(conviction),
            performance: Number(performance),
            growth: Number(growth)
          }
        });
      }

      return new SDKContractGenericResponse<HubArchetypeParameters>({
        isSuccess: true,
        data: {
          archetype: HubArchetype.NONE,
          size: 0,
          reputation: 0,
          conviction: 0,
          performance: 0,
          growth: 0
        }
      });
    } catch (error) {
      return new SDKContractGenericResponse({
        error
      });
    }
  }

  public async setArchetype(
    data: HubArchetypeParameters
  ): Promise<SDKContractGenericResponse<HubArchetypeParameters>> {
    try {
      const archetypeAndParams: number[] = [
        data.archetype,
        data.size,
        data.reputation,
        data.conviction,
        data.performance,
        data.growth
      ];

      await (
        await this.functions.setArchetypeAndParameters(archetypeAndParams)
      ).wait();

      return new SDKContractGenericResponse<HubArchetypeParameters>({
        isSuccess: true,
        data
      });
    } catch (error) {
      return new SDKContractGenericResponse({
        error
      });
    }
  }
}
