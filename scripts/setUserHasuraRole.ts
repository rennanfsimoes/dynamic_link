import * as admin from 'firebase-admin';

async function main() {
  const app = admin.initializeApp({
    credential: admin.credential.cert('./key.json'),
  });
  const auth = app.auth();
  const user = await auth.getUser('kZk4VShWqhMgjNvi1nbehIQ5mZ33');
  console.log('User custom claims', user.customClaims);
  await auth.setCustomUserClaims(user.uid, {
    ...user.customClaims,
    hasura: {
      all_roles: ['user', 'system-admin'],
      role: 'system-admin',
    },
  });
}
main();
