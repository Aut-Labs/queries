export interface AutSocial {
  type: string;
  link: string;
  metadata: any;
}

export const SocialUrls = {
  discord: {
    hidePrefix: true,
    placeholder: "inviteLInk",
    prefix: ""
  },
  github: {
    prefix: "https://github.com/",
    placeholder: ""
  },
  telegram: {
    prefix: "https://t.me/",
    placeholder: ""
  },
  twitter: {
    prefix: "https://twitter.com/",
    placeholder: ""
  },
  lensfrens: {
    prefix: "https://www.lensfrens.xyz/",
    placeholder: ""
  },
  website: {
    hidePrefix: true,
    placeholder: "https://..."
  }
};

export const DefaultSocials: AutSocial[] = [
  {
    type: "discord",
    link: "",
    metadata: {  }
  },
  {
    type: "github",
    link: "",
    metadata: {  }
  },
  {
    type: "twitter",
    link: "",
    metadata: {  }
  },
  {
    type: "telegram",
    link: "",
    metadata: {  }
  },
  {
    type: "lensfrens",
    link: "",
    metadata: {  }
  },
  {
    type: "website",
    link: "",
    metadata: {  }
  }
];
