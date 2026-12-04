import { existsSync } from "node:fs";
import path from "node:path";
import type { Request, Response } from "express";
import { createApiApp } from "../src/createApiApp";

const app = createApiApp();

const indexCandidates = [
  path.resolve(process.cwd(), "dist/apps/dashboard/index.html"),
  path.resolve(__dirname, "../dist/apps/dashboard/index.html"),
];

app.get("*", (_req: Request, res: Response) => {
  const indexPath = indexCandidates.find((candidate) => existsSync(candidate));
  if (indexPath) {
    res.sendFile(indexPath);
    return;
  }
  res.status(404).send("Not found");
});

export default app;
