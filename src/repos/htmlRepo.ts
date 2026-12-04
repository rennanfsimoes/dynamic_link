import { existsSync, readFileSync } from "fs";
import { join, resolve } from "path";

function escapeAttr(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;");
}

function readTemplate(file: string): string {
  const candidates = [
    join(__dirname, file),
    resolve(process.cwd(), "src/repos", file),
    resolve(process.cwd(), "dist/portal/src/repos", file),
  ];
  const resolved = candidates.find((candidate) => existsSync(candidate));
  if (!resolved) {
    throw new Error(`Template not found: ${file}`);
  }
  return readFileSync(resolved, "utf8");
}

export class HTMLRepo {
  getHTML(
    platform: "android" | "ios",
    deepLink: string,
    storeLink: string,
    clickToken = ""
  ) {
    const file =
      platform === "android"
        ? "baseAndroidTemplate.html"
        : "baseIosTemplate.html";
    const content = readTemplate(file);
    return content
      .replaceAll("%%%{deep_link}%%%", escapeAttr(deepLink))
      .replaceAll("%%%{store_link}%%%", escapeAttr(storeLink))
      .replaceAll("%%%{click_token}%%%", escapeAttr(clickToken));
  }
}
