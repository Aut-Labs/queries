import {
  ParticipationScore,
  ParticipationScore__factory
} from "../abi-types";
import SDKBaseContract from "./base.contract";
import { ISDKBiconomyWrapper } from "../models/IBiconomyWrapper";
import { MultiSigner } from "../models/models";

const Web3ParticipationScoreProvider = (address: string, extras?: any) => {
  const signer = extras?.signer?.() || extras?.readOnlySigner?.();
  return ParticipationScore__factory.connect(address, signer);
};

export class ParticipationScoreContract extends SDKBaseContract<
  ParticipationScore,
  any
> {
  constructor(
    address: string,
    multiSigner: MultiSigner,
    biconomyWrapper: ISDKBiconomyWrapper
  ) {
    super(address, multiSigner, biconomyWrapper, Web3ParticipationScoreProvider);
  }
}
