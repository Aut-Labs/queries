export interface Role {
  roleName: string;
  id: number;
}
export interface RoleSet {
  roleSetName: string;
  roles: Role[];
}

export const MarketTemplates = [
  {
    title: "Open-Source & Infra",
    market: 1,
  },
  {
    title: "DeFi & Payments",
    market: 2,
  },
  {
    title: "ReFi & Governance",
    market: 3,
  },
  {
    title: "Social, Art & Gaming",
    market: 4,
  },
  {
    title: "Identity & Reputation",
    market: 5,
  }
];

export const findRoleName = (roleId: string, rolesSets: RoleSet[]) => {
  const roleSet = (rolesSets || []).find((s) =>
    s.roles.some((r) => r.id.toString() === roleId)
  );
  if (roleSet) {
    const role = roleSet?.roles.find((r) => r.id.toString() === roleId);
    return role?.roleName;
  }
};

export const DefaultRoles: Role[] = [
  {
    id: 4,
    roleName: "Core Team"
  },
  {
    id: 5,
    roleName: "Advisor"
  },
  {
    id: 6,
    roleName: "Investor"
  }
];

export const DefaultRoleSets: RoleSet[] = [
  {
    roleSetName: "Default",
    roles: DefaultRoles
  }
];
