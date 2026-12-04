export const systemRoles = [
  'admin',
  'system-admin',
  'user',
  'public',
] as const;
export type SystemRole = (typeof systemRoles)[number];
