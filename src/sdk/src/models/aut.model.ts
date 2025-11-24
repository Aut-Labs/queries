import { BaseNFTModel } from "./baseNFTModel";
import { AutSocial, DefaultSocials } from "./social";
import { httpUrlToIpfsCID } from "./storage.api";

export interface AutIDQuery {
  holderAddress?: string;
  username?: string;
}

export class AutIDProperties {
  avatar: string;

  thumbnailAvatar: string;

  tokenId: string;

  socials: AutSocial[];

  bio?: string;

  email?: string;

  timestamp: string;
  constructor(data: AutIDProperties) {
    if (!data) {
      this.socials = DefaultSocials;
    } else {
      this.timestamp = data.timestamp;
      this.avatar = data.avatar;
      this.thumbnailAvatar = data.thumbnailAvatar;
      this.tokenId = data.tokenId;
      this.socials = data.socials?.length ? data.socials : DefaultSocials;
      this.bio = data.bio;
      this.email = data.email;
    }
  }
}

export class AutIDNFT<T = AutIDProperties> extends BaseNFTModel<T> {
  static updateAutIDNFT(updatedUser: AutIDNFT): Partial<AutIDNFT> {
    const autID = new AutIDNFT(updatedUser);
    return {
      name: autID.name,
      description: autID.description,
      image: httpUrlToIpfsCID(autID.image as string),
      properties: {
        avatar: httpUrlToIpfsCID(autID.properties.avatar as string),
        thumbnailAvatar: httpUrlToIpfsCID(
          autID.properties.thumbnailAvatar as string
        ),
        email: autID.properties.email,
        bio: autID.properties.bio,
        timestamp: autID.properties.timestamp,
        socials: autID.properties.socials
      }
    } as Partial<AutIDNFT>;
  }

  constructor(data: AutIDNFT<T> = {} as AutIDNFT<T>) {
    super(data);
    this.properties = new AutIDProperties(data.properties as AutIDProperties) as T;
  }
}
