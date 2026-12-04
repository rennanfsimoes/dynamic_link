export const systemRoles = ['admin', 'user', 'anonymous'] as const;
export type SystemRole = (typeof systemRoles)[number];

export type HasuraCustomClaim = {
  all_roles: SystemRole[];
  role: SystemRole;
};
