import { readFileSync } from "fs";
import { join } from "path";

function escapeAttr(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;");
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
    const content = readFileSync(join(__dirname, file)).toString();
    return content
      .replaceAll("%%%{deep_link}%%%", escapeAttr(deepLink))
      .replaceAll("%%%{store_link}%%%", escapeAttr(storeLink))
      .replaceAll("%%%{click_token}%%%", escapeAttr(clickToken));
  }
}
