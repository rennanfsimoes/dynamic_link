import { CreateUserProfile, UserProfile } from '../models';
import { mutate, query } from './base';

export function getUserProfile() {
  return query<
    {
      user_profile: UserProfile[];
    },
    {
      user_id: string;
    }
  >(`
  query GetProfile($user_id: String!) {
    user_profile(where: { user_id: { _eq: $user_id } }) {
      id
      created_at
      date_of_birth
      name
      picture
      updated_at
      user_id
    }
  }
`);
}
export function createUserProfile() {
  return mutate<
    {
      insert_user_profile_one: UserProfile;
    },
    CreateUserProfile
  >(
    `
  mutation InsertProfile(
    $user_id: String!
    $name: String!
    $date_of_birth: timestamptz!
    $picture: String
  ) {
    insert_user_profile_one(
      object: {
        user_id: $user_id
        name: $name
        date_of_birth: $date_of_birth
        picture: $picture
      }
    ) {
      id
      created_at
      date_of_birth
      name
      picture
      updated_at
      user_id
    }
  }
`
  );
}

export function updateUserProfile() {
  return mutate<
    {
      update_user_profile_by_pk: {
        id: number;
        name: string;
        date_of_birth: string;
        picture: string | null;
        created_at: string;
        updated_at: string;
        user_id: string;
      };
    },
    {
      id: number;
      _set: {
        name?: string;
        date_of_birth?: string;
        picture?: string | null;
      };
    }
  >(`
    mutation UpdateUserProfile($id: Int!, $_set: user_profile_set_input!) {
      update_user_profile_by_pk(pk_columns: {id: $id}, _set: $_set) {
        id
        name
        date_of_birth
        picture
        created_at
        updated_at
        user_id
      }
    }
  `);
}
