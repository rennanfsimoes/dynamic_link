import express, { Application } from "express";
import path from "node:path";
import { config } from "dotenv";
import Server from "./src";
import {
  executeMockGraphQL,
  extractUserIdFromAuthHeader,
} from "./src/mockHasura";
import { Routes } from "./src/routes";

config();

async function startServer() {
  const app: Application = express();
  app.set("trust proxy", 1);
  app.use((req, _res, next) => {
    console.log(`${new Date().toISOString()}: ${req.method} - ${req.path}`);
    next();
  });

  new Server(app);

  app.post("/v1/graphql", async (req, res) => {
    try {
      const userId = extractUserIdFromAuthHeader(req.headers.authorization);
      const result = await executeMockGraphQL(req.body, { userId });
      res.json(result);
    } catch (error) {
      console.error("Error /v1/graphql", error);
      res.status(500).json({ errors: [{ message: "GraphQL execution failed" }] });
    }
  });

  new Routes(app);

  if (process.env.NODE_ENV === "production") {
    const distDir = path.resolve(process.cwd(), "dist/apps/dashboard");
    app.use(express.static(distDir));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distDir, "index.html"));
    });
  } else {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      configFile: path.resolve(
        process.cwd(),
        "apps/dashboard/vite.config.ts"
      ),
      server: {
        middlewareMode: true,
        hmr: false,
      },
      appType: "spa",
    });
    app.use(vite.middlewares);
  }

  const PORT: number = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;

  app
    .listen(PORT, "0.0.0.0", function () {
      console.log(`Server is running on port ${PORT}.`);
    })
    .on("error", (err: NodeJS.ErrnoException) => {
      if (err.code === "EADDRINUSE") {
        console.log("Error: address already in use");
      } else {
        console.log(err);
      }
    });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});