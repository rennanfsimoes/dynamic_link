import { GraphQLQuery, GraphQLResponse } from "./repos/hasura";

type MockPlan = {
  id: number;
  name: string;
  slug: string;
  monthly_cost_cents: number;
  currency: string;
  max_apps: number;
  max_dynamic_links_per_month: number | null;
  features: Record<string, unknown>;
  is_public: boolean;
  interval: string;
  stripe_price_id: string;
  deleted_at: string | null;
};

type MockUser = {
  id: string;
  email: string;
  first_name?: string;
  last_name?: string;
  preferred_locale?: string;
  created_at: string;
  updated_at: string;
};

type MockUserProfile = {
  id: number;
  user_id: string;
  name: string;
  date_of_birth: string;
  picture: string | null;
  created_at: string;
  updated_at: string;
};

type MockSubscription = {
  id: number;
  created_at: string;
  updated_at: string;
  user_id: string;
  plan_id: number;
  status: string;
  current_period_start: string;
  current_period_end: string;
  canceled_at: string | null;
  cancel_at_period_end: boolean;
  quantity: number;
  stripe_subscription_id: string;
  raw: Record<string, unknown>;
  deleted_at: string | null;
  plan?: MockPlan;
};

type MockApp = {
  id: number;
  created_at: string;
  updated_at: string;
  owner_user_id: string;
  name: string;
  slug: string;
  description: string | null;
  is_active: boolean;
  deleted_at: string | null;
  dynamic_link_domain: string | null;
};

type MockAppPlatform = {
  id: number;
  created_at: string;
  updated_at: string;
  app_id: number;
  platform: string;
  package_name: string;
  android_sha256_cert_fingerprint: string;
  ios_bundle_id: string;
  apple_app_team_id: string;
  android_store_link: string;
  ios_store_link: string;
};

type MockDynamicLink = {
  id: number;
  created_at: string;
  updated_at: string;
  app_id: number;
  name: string;
  slug: string;
  target_url: string;
  platform_overrides: Record<string, unknown> | null;
  expiration: string | null;
  usage_limit: number | null;
};

type MockLinkEvent = {
  id: number;
  created_at: string;
  dynamic_link_id: number;
  event_type: string;
  platform: string;
  ip: string;
  user_agent: string;
  referer: string | null;
};

const plans: MockPlan[] = [
  {
    id: 1,
    name: "Dynamic Link",
    slug: "dynamic-link",
    monthly_cost_cents: 4900,
    currency: "brl",
    max_apps: 5,
    max_dynamic_links_per_month: 1000,
    features: { label: "Plano único" },
    is_public: true,
    interval: "month",
    stripe_price_id: "price_replace_in_stripe",
    deleted_at: null,
  },
];

const users = new Map<string, MockUser>();
const profiles = new Map<number, MockUserProfile>();
const subscriptions = new Map<number, MockSubscription>();
const apps = new Map<number, MockApp>();
const appPlatforms = new Map<number, MockAppPlatform>();
const dynamicLinks = new Map<number, MockDynamicLink>();
const linkEvents: MockLinkEvent[] = [];

let nextProfileId = 1;
let nextSubscriptionId = 1;
let nextAppId = 1;
let nextPlatformId = 1;
let nextLinkId = 1;
let nextEventId = 1;

function nowIso() {
  return new Date().toISOString();
}

export function extractUserIdFromAuthHeader(authHeader?: string): string | null {
  if (!authHeader) return null;
  const token = authHeader.replace(/^Bearer\s+/i, "").trim();
  if (!token) return null;
  if (token.startsWith("mock:")) {
    return token.split(":")[1] || null;
  }
  const parts = token.split(".");
  if (parts.length === 3) {
    try {
      const payload = JSON.parse(
        Buffer.from(parts[1], "base64url").toString("utf8")
      ) as { user_id?: string; sub?: string };
      return payload.user_id || payload.sub || null;
    } catch {
      return null;
    }
  }
  return null;
}

function withPlan(sub: MockSubscription): MockSubscription {
  return {
    ...sub,
    plan: plans.find((p) => p.id === sub.plan_id) ?? plans[0],
  };
}

function findUserProfile(userId: string): MockUserProfile | undefined {
  for (const profile of profiles.values()) {
    if (profile.user_id === userId) return profile;
  }
  return undefined;
}

function findUserSubscriptions(userId: string): MockSubscription[] {
  return Array.from(subscriptions.values())
    .filter((s) => s.user_id === userId && !s.deleted_at)
    .sort((a, b) => b.created_at.localeCompare(a.created_at))
    .map(withPlan);
}

function normalizeHost(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, "")
    .split("/")[0]
    .split(":")[0];
}

function buildPortalDomainStatus(domain: string) {
  return {
    domain,
    configured: true,
    registered: true,
    portal_reachable: true,
    host_state: "HOST_ACTIVE",
    ownership_state: "OWNERSHIP_ACTIVE",
    cert_state: "CERT_ACTIVE",
    message: "Domínio configurado no ambiente local.",
    records: [],
    steps: [],
    issues: [],
  };
}

export async function executeMockGraphQL(
  reqBody: Partial<GraphQLQuery>,
  context?: { userId?: string | null }
): Promise<GraphQLResponse<any>> {
  const query = reqBody.query || "";
  const variables = reqBody.variables || {};
  const authUserId = context?.userId ?? null;

  // Plans
  if (query.includes("plan(")) {
    return {
      data: {
        plan: plans.filter((p) => p.is_public && !p.deleted_at),
      },
    };
  }

  // GetUserCompleteData
  if (query.includes("GetUserCompleteData")) {
    const id = String(variables.id || authUserId || "");
    const user = users.get(id) ?? null;
    const profile = findUserProfile(id);
    const userSubs = findUserSubscriptions(id).slice(0, 1);
    return {
      data: {
        user_by_pk: user,
        user_profile: profile ? [profile] : [],
        subscription: userSubs,
      },
    };
  }

  // GetUser
  if (query.includes("user_by_pk(")) {
    const id = String(variables.id || authUserId || "");
    return { data: { user_by_pk: users.get(id) ?? null } };
  }

  // LoadUsersPaginated
  if (query.includes("user_aggregate")) {
    const limit = Number(variables.limit ?? 10);
    const offset = Number(variables.offset ?? 0);
    const all = Array.from(users.values()).map((u) => ({
      ...u,
      user_profile: findUserProfile(u.id) ?? null,
    }));
    return {
      data: {
        user: all.slice(offset, offset + limit),
        user_aggregate: { aggregate: { count: all.length } },
      },
    };
  }

  // InsertUser
  if (query.includes("insert_user_one")) {
    const now = nowIso();
    const user: MockUser = {
      id: String(variables.id),
      email: String(variables.email || ""),
      first_name: variables.first_name,
      last_name: variables.last_name,
      preferred_locale: variables.preferred_locale,
      created_at: now,
      updated_at: now,
    };
    users.set(user.id, user);
    return { data: { insert_user_one: user } };
  }

  // GetProfile
  if (query.includes("GetProfile")) {
    const userId = String(variables.user_id || "");
    const profile = findUserProfile(userId);
    return { data: { user_profile: profile ? [profile] : [] } };
  }

  // InsertProfile
  if (query.includes("insert_user_profile_one")) {
    const now = nowIso();
    const profile: MockUserProfile = {
      id: nextProfileId++,
      user_id: String(variables.user_id),
      name: String(variables.name),
      date_of_birth: String(variables.date_of_birth),
      picture: variables.picture ?? null,
      created_at: now,
      updated_at: now,
    };
    profiles.set(profile.id, profile);
    return { data: { insert_user_profile_one: profile } };
  }

  // UpdateUserProfile
  if (query.includes("update_user_profile_by_pk")) {
    const id = Number(variables.id);
    const existing = profiles.get(id);
    if (!existing) {
      return { errors: [{ message: "Profile not found" }] };
    }
    const updated: MockUserProfile = {
      ...existing,
      ...(variables._set || {}),
      updated_at: nowIso(),
    };
    profiles.set(id, updated);
    return { data: { update_user_profile_by_pk: updated } };
  }

  // Actions: afterSignupDashboard, getRoles
  if (query.includes("afterSignupDashboard")) {
    return { data: { afterSignupDashboard: { success: true } } };
  }

  if (query.includes("getRoles")) {
    return {
      data: {
        getRoles: {
          all_roles: ["user"],
          role: "user",
        },
      },
    };
  }

  // Action: generateSessionUrl -> activate mock subscription & redirect to success page
  if (query.includes("generateSessionUrl")) {
    const planId = Number(variables.planId ?? 1);
    const plan = plans.find((p) => p.id === planId) ?? plans[0];
    const userId =
      authUserId ||
      Array.from(users.keys())[0] ||
      "mock-user";
    const now = new Date();
    const periodEnd = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
    const existing = findUserSubscriptions(userId).find((s) =>
      ["active", "trialing"].includes(s.status)
    );
    if (!existing) {
      const id = nextSubscriptionId++;
      subscriptions.set(id, {
        id,
        created_at: now.toISOString(),
        updated_at: now.toISOString(),
        user_id: userId,
        plan_id: plan.id,
        status: "active",
        current_period_start: now.toISOString(),
        current_period_end: periodEnd.toISOString(),
        canceled_at: null,
        cancel_at_period_end: false,
        quantity: 1,
        stripe_subscription_id: `sub_mock_${id}`,
        raw: {},
        deleted_at: null,
      });
    }
    return {
      data: {
        generateSessionUrl: `/dashboard/subscription/success?session_id=mock_session_${plan.id}`,
      },
    };
  }

  // Action: createBillingPortalSession
  if (query.includes("createBillingPortalSession")) {
    const flow = String(variables.flow || "invoices");
    return {
      data: {
        createBillingPortalSession: `/dashboard/billing?portal=${encodeURIComponent(flow)}`,
      },
    };
  }

  // Subscriptions
  if (query.includes("GetActiveSubscription")) {
    const userId = String(variables.userId || authUserId || "");
    const activeSubs = findUserSubscriptions(userId).filter(
      (s) =>
        ["active", "trialing"].includes(s.status) &&
        new Date(s.current_period_end) > new Date()
    );
    return { data: { subscription: activeSubs.slice(0, 1) } };
  }

  if (query.includes("GetSubscription")) {
    const userId = String(variables.userId || authUserId || "");
    return { data: { subscription: findUserSubscriptions(userId).slice(0, 1) } };
  }

  // Portal Domain actions
  if (query.includes("assertPortalDomainAvailable")) {
    const domain = normalizeHost(String(variables.domain || ""));
    const appId = variables.appId ? Number(variables.appId) : null;
    for (const app of apps.values()) {
      if (
        !app.deleted_at &&
        app.dynamic_link_domain &&
        normalizeHost(app.dynamic_link_domain) === domain &&
        app.id !== appId
      ) {
        return {
          errors: [{ message: "Este domínio já está em uso por outro app." }],
        };
      }
    }
    return { data: { assertPortalDomainAvailable: { success: true } } };
  }

  if (query.includes("configurePortalDomain")) {
    const appId = Number(variables.appId);
    const app = apps.get(appId);
    const domain = app?.dynamic_link_domain || "";
    return {
      data: {
        configurePortalDomain: buildPortalDomainStatus(domain),
      },
    };
  }

  if (query.includes("checkPortalDomain")) {
    const appId = Number(variables.appId);
    const app = apps.get(appId);
    const domain = app?.dynamic_link_domain || "";
    return {
      data: {
        checkPortalDomain: buildPortalDomainStatus(domain),
      },
    };
  }

  // Apps CRUD
  if (query.includes("PlatformsForHost")) {
    const pattern = String(variables.pattern || "").replace(/%/g, "").toLowerCase();
    const matching = Array.from(apps.values())
      .filter(
        (app) =>
          !app.deleted_at &&
          app.is_active &&
          app.dynamic_link_domain &&
          app.dynamic_link_domain.toLowerCase().includes(pattern)
      )
      .map((app) => ({
        dynamic_link_domain: app.dynamic_link_domain,
        app_platforms: Array.from(appPlatforms.values()).filter(
          (p) => p.app_id === app.id
        ),
      }));
    return { data: { app: matching } };
  }

  if (query.includes("ListApps")) {
    const userId = String(variables.userId || "");
    const list = Array.from(apps.values())
      .filter((a) => a.owner_user_id === userId && !a.deleted_at)
      .sort((a, b) => b.created_at.localeCompare(a.created_at));
    return { data: { app: list } };
  }

  if (query.includes("insert_app_one(")) {
    const obj = variables.object || {};
    const now = nowIso();
    const app: MockApp = {
      id: nextAppId++,
      created_at: now,
      updated_at: now,
      owner_user_id: String(obj.owner_user_id || authUserId || ""),
      name: String(obj.name),
      slug: String(obj.slug),
      description: obj.description ?? null,
      is_active: true,
      deleted_at: null,
      dynamic_link_domain: obj.dynamic_link_domain ?? null,
    };
    apps.set(app.id, app);
    return { data: { insert_app_one: app } };
  }

  if (query.includes("update_app_by_pk(")) {
    const id = Number(variables.id);
    const existing = apps.get(id);
    if (!existing) {
      return { errors: [{ message: "App not found" }] };
    }
    const updates = variables.updates || (query.includes("deleted_at") ? { deleted_at: nowIso() } : {});
    const updated: MockApp = {
      ...existing,
      ...updates,
      updated_at: nowIso(),
    };
    apps.set(id, updated);
    return { data: { update_app_by_pk: updated } };
  }

  if (query.includes("app_by_pk(")) {
    const id = Number(variables.id);
    const app = apps.get(id);
    return { data: { app_by_pk: app && !app.deleted_at ? app : null } };
  }

  // App Platforms CRUD
  if (query.includes("app_platform(")) {
    const appId = Number(variables.appId);
    const list = Array.from(appPlatforms.values())
      .filter((p) => p.app_id === appId)
      .sort((a, b) => b.created_at.localeCompare(a.created_at));
    return { data: { app_platform: list } };
  }

  if (query.includes("insert_app_platform_one")) {
    const obj = variables.object || {};
    const now = nowIso();
    const item: MockAppPlatform = {
      id: nextPlatformId++,
      created_at: now,
      updated_at: now,
      app_id: Number(obj.app_id),
      platform: String(obj.platform),
      package_name: String(obj.package_name || ""),
      android_sha256_cert_fingerprint: String(obj.android_sha256_cert_fingerprint || ""),
      ios_bundle_id: String(obj.ios_bundle_id || ""),
      apple_app_team_id: String(obj.apple_app_team_id || ""),
      android_store_link: String(obj.android_store_link || ""),
      ios_store_link: String(obj.ios_store_link || ""),
    };
    appPlatforms.set(item.id, item);
    return { data: { insert_app_platform_one: item } };
  }

  if (query.includes("update_app_platform_by_pk")) {
    const id = Number(variables.id);
    const existing = appPlatforms.get(id);
    if (!existing) {
      return { errors: [{ message: "App platform not found" }] };
    }
    const updated: MockAppPlatform = {
      ...existing,
      ...(variables.updates || {}),
      updated_at: nowIso(),
    };
    appPlatforms.set(id, updated);
    return { data: { update_app_platform_by_pk: updated } };
  }

  if (query.includes("delete_app_platform_by_pk")) {
    const id = Number(variables.id);
    appPlatforms.delete(id);
    return { data: { delete_app_platform_by_pk: { id } } };
  }

  // Dynamic Links CRUD & Public Portal queries
  if (query.includes("update_dynamic_link_by_pk(")) {
    const id = Number(variables.id);
    const existing = dynamicLinks.get(id);
    if (!existing) {
      return { errors: [{ message: "Dynamic link not found" }] };
    }
    const updated: MockDynamicLink = {
      ...existing,
      ...(variables.updates || {}),
      updated_at: nowIso(),
    };
    dynamicLinks.set(id, updated);
    return { data: { update_dynamic_link_by_pk: updated } };
  }

  if (query.includes("delete_dynamic_link_by_pk(")) {
    const id = Number(variables.id);
    dynamicLinks.delete(id);
    return { data: { delete_dynamic_link_by_pk: { id } } };
  }

  if (query.includes("dynamic_link_by_pk(")) {
    const id = Number(variables.id);
    const link = dynamicLinks.get(id);
    if (!link) return { data: { dynamic_link_by_pk: null } };
    const app = apps.get(link.app_id);
    return {
      data: {
        dynamic_link_by_pk: {
          ...link,
          app: app
            ? {
                id: app.id,
                name: app.name,
                slug: app.slug,
                dynamic_link_domain: app.dynamic_link_domain,
              }
            : null,
        },
      },
    };
  }

  if (query.includes("ListAllDynamicLinks")) {
    const userId = String(variables.userId || "");
    const list = Array.from(dynamicLinks.values())
      .filter((link) => {
        const app = apps.get(link.app_id);
        return app && !app.deleted_at && app.owner_user_id === userId;
      })
      .sort((a, b) => b.created_at.localeCompare(a.created_at))
      .map((link) => {
        const app = apps.get(link.app_id)!;
        return {
          ...link,
          app: {
            id: app.id,
            name: app.name,
            slug: app.slug,
            dynamic_link_domain: app.dynamic_link_domain,
          },
        };
      });
    return { data: { dynamic_link: list } };
  }

  if (query.includes("ListDynamicLinks")) {
    const appId = Number(variables.appId);
    const list = Array.from(dynamicLinks.values())
      .filter((link) => link.app_id === appId)
      .sort((a, b) => b.created_at.localeCompare(a.created_at))
      .map((link) => {
        const app = apps.get(link.app_id);
        return {
          ...link,
          app: app
            ? {
                id: app.id,
                name: app.name,
                slug: app.slug,
                dynamic_link_domain: app.dynamic_link_domain,
              }
            : null,
        };
      });
    return { data: { dynamic_link: list } };
  }

  if (query.includes("dynamic_link(") && variables.slug) {
    const slug = String(variables.slug);
    const found = Array.from(dynamicLinks.values()).find((l) => l.slug === slug);
    if (!found) {
      return { data: { dynamic_link: [] } };
    }
    const app = apps.get(found.app_id);
    const platformsForApp = app
      ? Array.from(appPlatforms.values())
          .filter((p) => p.app_id === app.id)
          .map((p) => ({
            android_store_link: p.android_store_link,
            ios_store_link: p.ios_store_link,
          }))
      : [];
    return {
      data: {
        dynamic_link: [
          {
            ...found,
            app: app
              ? {
                  dynamic_link_domain: app.dynamic_link_domain,
                  app_platforms: platformsForApp,
                }
              : null,
          },
        ],
      },
    };
  }

  if (query.includes("createDynamicLink")) {
    const obj = variables.arg?.object || {};
    const slug = String(obj.slug || "").trim();
    for (const existing of dynamicLinks.values()) {
      if (existing.slug === slug) {
        return {
          errors: [{ message: `Slug "${slug}" já está em uso.` }],
        };
      }
    }
    const now = nowIso();
    const link: MockDynamicLink = {
      id: nextLinkId++,
      created_at: now,
      updated_at: now,
      app_id: Number(obj.app_id),
      name: String(obj.name),
      slug,
      target_url: String(obj.target_url),
      platform_overrides: obj.platform_overrides ?? null,
      expiration: obj.expiration ?? null,
      usage_limit: obj.usage_limit ?? null,
    };
    dynamicLinks.set(link.id, link);
    return { data: { createDynamicLink: link } };
  }

  // Link Events (recordClick & recover)
  if (query.includes("insert_link_event_one")) {
    const obj = variables.object || {};
    const event: MockLinkEvent = {
      id: nextEventId++,
      created_at: nowIso(),
      dynamic_link_id: Number(obj.dynamic_link_id),
      event_type: String(obj.event_type || "click"),
      platform: String(obj.platform || "web"),
      ip: String(obj.ip || ""),
      user_agent: String(obj.user_agent || ""),
      referer: obj.referer ?? null,
    };
    linkEvents.push(event);
    return { data: { insert_link_event_one: { id: event.id } } };
  }

  if (query.includes("RecoverLinkByClient")) {
    const ip = String(variables.ip || "");
    const userAgent = String(variables.userAgent || "");
    const since = String(variables.since || "");
    const matches = linkEvents
      .filter(
        (ev) =>
          ev.ip === ip &&
          ev.user_agent === userAgent &&
          ev.event_type === "click" &&
          ev.created_at >= since
      )
      .sort((a, b) => b.created_at.localeCompare(a.created_at));
    const latest = matches[0];
    if (!latest) {
      return { data: { link_event: [] } };
    }
    const link = dynamicLinks.get(latest.dynamic_link_id);
    return {
      data: {
        link_event: [
          {
            id: latest.id,
            dynamic_link: link
              ? {
                  slug: link.slug,
                  name: link.name,
                  target_url: link.target_url,
                  platform_overrides: link.platform_overrides,
                }
              : null,
          },
        ],
      },
    };
  }

  return { data: {} };
}
