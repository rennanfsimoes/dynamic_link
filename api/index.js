const { existsSync } = require("node:fs");
const path = require("node:path");
const { createApiApp } = require("../dist/portal/src/createApiApp");

const app = createApiApp();

const indexCandidates = [
  path.resolve(process.cwd(), "dist/apps/dashboard/index.html"),
  path.resolve(__dirname, "../dist/apps/dashboard/index.html"),
];

app.get("*", (_req, res) => {
  const indexPath = indexCandidates.find((candidate) => existsSync(candidate));
  if (indexPath) {
    res.sendFile(indexPath);
    return;
  }
  res.status(404).send("Not found");
});

module.exports = app;
