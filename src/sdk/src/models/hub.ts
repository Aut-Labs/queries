import { BaseNFTModel } from "./baseNFTModel";
import { DefaultRoleSets, RoleSet } from "./role";
import { AutSocial, DefaultSocials } from "./social";
import { httpUrlToIpfsCID } from "./storage.api";

export enum HubArchetype {
  NONE = 0,
  SIZE = 1,
  REPUTATION = 2,
  CONVICTION = 3,
  PERFORMANCE = 4,
  GROWTH = 5
}

export interface HubArchetypeParameters {
  archetype: HubArchetype;
  size: number;
  reputation: number;
  conviction: number;
  performance: number;
  growth: number;
}

/**
 * Response type names are:
 *
 * aDiffMembersLP: string
 * bMembersLastLP: string
 * cAverageRepLP: string
 * dAverageCommitmentLP: string
 * ePerformanceLP: string
 */
export class HubReputationStats {
  aDiffMembersLP: number;
  bMembersLastLP: number;
  cAverageRepLP: number;
  dAverageCommitmentLP: number;
  ePerformanceLP: number;

  static mapToObject = (res: [string, string, string, string, string]) =>
    ({
      aDiffMembersLP: Number(res[0]),
      bMembersLastLP: Number(res[1]),
      cAverageRepLP: Number(res[2]),
      dAverageCommitmentLP: Number(res[3]),
      ePerformanceLP: Number(res[4])
    } as HubReputationStats);
}

/**
     * Response type names are:
     *

     */
export class HubGroupState {
  lastPeriod: number;
  TCL: number;
  TCP: number;
  k: number;
  penalty: number;
  c: number;
  p: string;
  commitHash: string;
  lrUpdatesPerPeriod: number;
  periodHubParameters: HubReputationStats;

  static mapToObject = (
    res: [
      string,
      string,
      string,
      number,
      number,
      number,
      string,
      string,
      number,
      string
    ]
  ) =>
    ({
      lastPeriod: Number(res[0]),
      TCL: Number(res[1]),
      TCP: Number(res[2]),
      k: Number(res[3]),
      penalty: Number(res[4]),
      c: Number(res[5]),
      p: res[6],
      commitHash: res[7],
      lrUpdatesPerPeriod: Number(res[8]),
      periodHubParameters: HubReputationStats.mapToObject(res[9] as any)
    } as HubGroupState);
}

export class HubProperties {
  market: number | string;

  rolesSets: RoleSet[];

  socials: AutSocial[];

  minCommitment: number;

  deployer: string;

  timestamp: number;

  archetype?: {
    default: number;
    parameters: HubArchetypeParameters;
  };

  constructor(data: HubProperties) {
    if (!data) {
      this.rolesSets = DefaultRoleSets;
      this.socials = DefaultSocials;
    } else {
      this.market = data.market;
      this.minCommitment = data.minCommitment;
      this.rolesSets = data.rolesSets;
      this.timestamp = data.timestamp;
      this.socials = data.socials;
      this.archetype = data.archetype;
      this.deployer = data.deployer;
    }
  }
}

export class HubNFT<T = HubProperties> extends BaseNFTModel<T> {
  constructor(data: HubNFT<T> = {} as HubNFT<T>) {
    super(data);
    this.properties = new HubProperties(data.properties as HubProperties) as T;
  }

  static updateHubNFT(updatedHub: HubNFT): Partial<HubNFT> {
    const community = new HubNFT(updatedHub);
    return {
      name: community.name,
      description: community.description,
      image: httpUrlToIpfsCID(community.image as string),
      properties: {
        market: community.properties.market,
        deployer: community.properties.deployer,
        minCommitment: community.properties.minCommitment,
        archetype: community.properties.archetype,
        rolesSets: community.properties.rolesSets,
        timestamp: community.properties.timestamp,
        socials: community.properties.socials
      }
    } as Partial<HubNFT>;
  }
}
