import SDKContractBase from "../contracts/base.contract";

export interface ServiceImplementation<T, U> {
    contract: SDKContractBase<T, U>
}