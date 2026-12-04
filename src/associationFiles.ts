export type AssociationPlatform = {
  platform: string;
  package_name: string;
  android_sha256_cert_fingerprint: string;
  ios_bundle_id: string;
  apple_app_team_id: string;
};

// Android opens https links for this host when the installed app's signing
// certificate is listed here.
export function assetLinksDocument(platforms: AssociationPlatform[]) {
  const byPackage = new Map<string, string[]>();

  for (const platform of platforms) {
    if (platform.platform !== "android") continue;
    const packageName = platform.package_name.trim();
    const fingerprints = fingerprintsOf(platform.android_sha256_cert_fingerprint);
    if (!packageName || !fingerprints.length) continue;

    const existing = byPackage.get(packageName) ?? [];
    for (const fingerprint of fingerprints) {
      if (!existing.includes(fingerprint)) existing.push(fingerprint);
    }
    byPackage.set(packageName, existing);
  }

  return [...byPackage.entries()].map(([packageName, fingerprints]) => ({
    relation: ["delegate_permission/common.handle_all_urls"],
    target: {
      namespace: "android_app",
      package_name: packageName,
      sha256_cert_fingerprints: fingerprints,
    },
  }));
}

// iOS opens https links for this host when the installed app's team and
// bundle are listed here. Legacy `paths` and iOS 13+ `components` are both
// present so either reader accepts the file.
export function appleAppSiteAssociationDocument(
  platforms: AssociationPlatform[]
) {
  const appIds: string[] = [];

  for (const platform of platforms) {
    if (platform.platform !== "ios") continue;
    const appId = appleAppId(
      platform.apple_app_team_id,
      platform.ios_bundle_id || platform.package_name
    );
    if (appId && !appIds.includes(appId)) appIds.push(appId);
  }

  return {
    applinks: {
      apps: [] as string[],
      details: appIds.map((appID) => ({
        appID,
        appIDs: [appID],
        paths: ["NOT /.well-known/*", "*"],
        components: [
          {
            "/": "/.well-known/*",
            exclude: true,
          },
          {
            "/": "/*",
          },
        ],
      })),
    },
  };
}

function fingerprintsOf(value: string) {
  return value
    .split(/[\s,;]+/)
    .map((part) => normalizeFingerprint(part))
    .filter((part): part is string => Boolean(part));
}

function normalizeFingerprint(value: string) {
  const compact = value.replace(/[^a-fA-F0-9]/g, "");
  if (compact.length !== 64) return null;
  return compact
    .toUpperCase()
    .match(/.{2}/g)!
    .join(":");
}

function appleAppId(teamId: string, bundleId: string) {
  const team = teamId.trim();
  const bundle = bundleId.trim();
  if (!team || !bundle) return null;
  if (team.toLowerCase().endsWith(`.${bundle.toLowerCase()}`)) return team;
  return `${team}.${bundle}`;
}
