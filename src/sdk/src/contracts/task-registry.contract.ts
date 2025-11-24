import {
  TaskRegistry,
  TaskRegistry__factory
} from "../abi-types";
import SDKBaseContract from "./base.contract";
import { ISDKBiconomyWrapper } from "../models/IBiconomyWrapper";
import { MultiSigner } from "../models/models";

const Web3TaskRegistryProvider = (address: string, extras?: any) => {
  const signer = extras?.signer?.() || extras?.readOnlySigner?.();
  return TaskRegistry__factory.connect(address, signer);
};

export class TaskRegistryContract extends SDKBaseContract<
  TaskRegistry,
  any
> {
  constructor(
    address: string,
    multiSigner: MultiSigner,
    biconomyWrapper: ISDKBiconomyWrapper
  ) {
    super(address, multiSigner, biconomyWrapper, Web3TaskRegistryProvider);
  }
}
