import { Application, NextFunction, Request, Response } from "express";
import {
  appleAppSiteAssociationDocument,
  assetLinksDocument,
} from "./associationFiles";
import { PublicDynamicLink } from "./models";
import { DynamicLinksRepo, HTMLRepo } from "./repos";

const RESERVED_SPA_SLUGS = new Set([
  "login",
  "dashboard",
  "assets",
  "src",
  "favicon.ico",
  "@vite",
  "@react-refresh",
  "@fs",
  "@id",
  "node_modules",
]);

export class Routes {
  private _dynamicLinksRepo: DynamicLinksRepo;
  private _htmlRepo: HTMLRepo;

  constructor(app: Application) {
    this._dynamicLinksRepo = new DynamicLinksRepo();
    this._htmlRepo = new HTMLRepo();

    app.get("/.well-known/assetlinks.json", (req, res) =>
      this.assetLinks(req, res)
    );
    app.get("/.well-known/apple-app-site-association", (req, res) =>
      this.appleAppSiteAssociation(req, res)
    );
    app.get("/links/open/:slug", (req, res) => this.openLink(req, res));
    app.get("/links/recover", (req, res) => this.recoverLinkInfo(req, res));
    // Public URL shown in the dashboard: https://<PUBLIC_LINK_DOMAIN>/<slug>
    app.get("/:slug", (req, res, next) => this.openLink(req, res, next));
  }

  async assetLinks(req: Request, res: Response) {
    try {
      const platforms = await this.platformsForRequest(req, res);
      if (!platforms) return;
      this.sendAssociation(res, assetLinksDocument(platforms));
    } catch (error) {
      console.error("Error assetLinks", error);
      if (!res.headersSent) {
        res.status(500).send("Unexpected error occurred");
      }
    }
  }

  async appleAppSiteAssociation(req: Request, res: Response) {
    try {
      const platforms = await this.platformsForRequest(req, res);
      if (!platforms) return;
      this.sendAssociation(res, appleAppSiteAssociationDocument(platforms));
    } catch (error) {
      console.error("Error appleAppSiteAssociation", error);
      if (!res.headersSent) {
        res.status(500).send("Unexpected error occurred");
      }
    }
  }

  async openLink(req: Request, res: Response, next?: NextFunction) {
    try {
      if (
        next &&
        (RESERVED_SPA_SLUGS.has(req.params.slug) ||
          req.params.slug.includes("."))
      ) {
        next();
        return;
      }
      await this.renderOpenLink(req, res, next);
    } catch (error) {
      console.error("Error openLink", error);
      if (!res.headersSent) {
        res.status(500).send("Unexpected error occurred");
      }
    }
  }

  private async renderOpenLink(
    req: Request,
    res: Response,
    next?: NextFunction
  ) {
    const { slug } = req.params;
    const clientIp = this.clientIp(req) || "127.0.0.1";
    const clientUserAgent = req.headers["user-agent"] || "unknown";

    if (Array.isArray(clientUserAgent)) {
      res.status(400).send("Cant open link without user agent");
      return;
    }

    const foundLink = await this._dynamicLinksRepo.getBySlug(slug);
    if (!foundLink || "errors" in foundLink) {
      if (next) {
        next();
        return;
      }
      res.status(404).send("Link not found");
      return;
    }
    const link = foundLink.data.dynamic_link[0];
    if (!link || !this.hostCanServe(req, link)) {
      if (next && !link) {
        next();
        return;
      }
      console.error("Link not found", {
        slug,
        hosts: this.candidateHosts(req),
      });
      res.status(404).send("Link not found");
      return;
    }

    const platform = this.platformOf(clientUserAgent);
    const recorded = await this._dynamicLinksRepo.recordClick({
      dynamic_link_id: link.id,
      platform,
      ip: clientIp,
      user_agent: clientUserAgent,
      referer: this.headerValue(req.headers.referer),
    });
    if (!recorded || "errors" in recorded) {
      console.error("Error InsertLinkEvent", recorded);
      res.status(500).send("Unexpected error occurred");
      return;
    }

    const clickToken = String(recorded.data.insert_link_event_one.id);
    const platforms = link.app?.app_platforms ?? [];
    const overrides = link.platform_overrides ?? {};

    if (platform === "ios") {
      res.send(
        this._htmlRepo.getHTML(
          "ios",
          this.deepLink(overrides, "ios"),
          this.storeLink(platforms, "ios_store_link"),
          clickToken
        )
      );
      return;
    }
    if (platform === "android") {
      res.send(
        this._htmlRepo.getHTML(
          "android",
          this.deepLink(overrides, "android"),
          this.storeLink(platforms, "android_store_link")
        )
      );
      return;
    }

    res.redirect(link.target_url);
  }

  async recoverLinkInfo(req: Request, res: Response) {
    try {
      await this.renderRecoveredLink(req, res);
    } catch (error) {
      console.error("Error recoverLinkInfo", error);
      if (!res.headersSent) {
        res.status(500).send("Unexpected error occurred");
      }
    }
  }

  private async renderRecoveredLink(req: Request, res: Response) {
    const clientIp = this.clientIp(req);
    const clientUserAgent = req.headers["user-agent"];

    if (!clientIp) {
      res.status(400).send("Cant open link without client ip");
      return;
    }
    if (!clientUserAgent || Array.isArray(clientUserAgent)) {
      res.status(400).send("Cant open link without user agent");
      return;
    }

    const found = await this._dynamicLinksRepo.recover(
      clientIp,
      clientUserAgent
    );
    if (!found || "errors" in found) {
      console.error("Error RecoverLink", found);
      res.status(500).send("Unexpected error occurred");
      return;
    }

    const click = found.data.link_event[0];
    if (!click?.dynamic_link) {
      res.status(200).json({ link: null });
      return;
    }

    res.status(200).json({
      link: {
        click_id: click.id,
        ...click.dynamic_link,
      },
    });
  }

  private async platformsForRequest(req: Request, res: Response) {
    const found = await this._dynamicLinksRepo.platformsForHost(
      this.requestHost(req)
    );
    if (!found || "errors" in found) {
      console.error("Error platformsForHost", found);
      res.status(500).send("Unexpected error occurred");
      return null;
    }
    return found.data.platforms;
  }

  private sendAssociation(res: Response, body: unknown) {
    res.set("Cache-Control", "public, max-age=300");
    res.status(200).json(body);
  }

  // App Hosting rewrites Host to *.run.app and keeps the public host in
  // X-Forwarded-Host. The phone verifies the domain it actually requested.
  private requestHost(req: Request) {
    const forwarded = this.headerValue(req.headers["x-forwarded-host"]);
    const raw = (
      forwarded ||
      req.hostname ||
      this.headerValue(req.headers.host) ||
      ""
    ).split(",")[0];
    return this.normalizeHost(raw);
  }

  private clientIp(req: Request) {
    const forwarded = req.headers["x-forwarded-for"];
    if (typeof forwarded === "string" && forwarded.trim()) {
      return forwarded.split(",")[0].trim();
    }
    return req.ip || "";
  }

  private headerValue(value: string | string[] | undefined) {
    if (!value) return null;
    return Array.isArray(value) ? value[0] : value;
  }

  private platformOf(userAgent: string) {
    if (/android/i.test(userAgent)) return "android";
    if (/iphone|ipad|ipod/i.test(userAgent)) return "ios";
    return "web";
  }

  private deepLink(overrides: Record<string, any>, platform: string) {
    const entry = overrides[platform] ?? {};
    return String(entry.deep_link || entry.url || "");
  }

  private storeLink(
    platforms: NonNullable<PublicDynamicLink["app"]>["app_platforms"],
    field: "android_store_link" | "ios_store_link"
  ) {
    return platforms.find((platform) => platform[field])?.[field] || "";
  }

  private hostCanServe(req: Request, link: PublicDynamicLink) {
    const requestHosts = this.candidateHosts(req);
    const domain = link.app?.dynamic_link_domain;
    const domains = domain ? [this.normalizeHost(domain)] : [];

    if (!domains.length || !requestHosts.length) return true;
    return requestHosts.some(
      (host) => domains.includes(host) || this.isDefaultHost(host)
    );
  }

  // App Hosting rewrites Host to *.run.app and keeps the public host in
  // X-Forwarded-Host. Either one can identify the request.
  private candidateHosts(req: Request) {
    return [
      this.headerValue(req.headers["x-forwarded-host"]),
      req.hostname,
      this.headerValue(req.headers.host),
    ]
      .flatMap((value) => (value ? value.split(",") : []))
      .map((value) => this.normalizeHost(value))
      .filter((host) => host.length > 0);
  }

  private isDefaultHost(host: string) {
    if (host === "localhost" || host === "127.0.0.1") return true;
    if (host.endsWith(".run.app")) return true;
    const configured = process.env.PUBLIC_LINK_DOMAIN;
    if (!configured) return true;
    return host === this.normalizeHost(configured);
  }

  private normalizeHost(value: string) {
    return value
      .trim()
      .toLowerCase()
      .replace(/^https?:\/\//, "")
      .split("/")[0]
      .split(":")[0];
  }
}
