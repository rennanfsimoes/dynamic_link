import { readFileSync } from "fs";
import { join } from "path";

function escapeAttr(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;");
}

const TEMPLATES = {
  android: join(__dirname, "baseAndroidTemplate.html"),
  ios: join(__dirname, "baseIosTemplate.html"),
} as const;

export class HTMLRepo {
  getHTML(
    platform: "android" | "ios",
    deepLink: string,
    storeLink: string,
    clickToken = ""
  ) {
    const content = readFileSync(TEMPLATES[platform], "utf8");
    return content
      .replaceAll("%%%{deep_link}%%%", escapeAttr(deepLink))
      .replaceAll("%%%{store_link}%%%", escapeAttr(storeLink))
      .replaceAll("%%%{click_token}%%%", escapeAttr(clickToken));
  }
}
