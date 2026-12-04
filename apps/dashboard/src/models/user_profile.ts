export type UserProfile = {
  user_id: string;
  id: number;
  name: string;
  date_of_birth: string;
  picture: string | null;
  created_at: string;
  updated_at: string;
};

export type CreateUserProfile = Pick<
  UserProfile,
  'name' | 'date_of_birth' | 'picture' | 'user_id'
>;
export type UpdateUserProfile = Partial<Omit<CreateUserProfile, 'user_id'>> &
  Pick<UserProfile, 'id'>;
