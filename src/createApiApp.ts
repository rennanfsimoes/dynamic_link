import express, { Application } from "express";
import Server from "./index";
import {
  executeMockGraphQL,
  extractUserIdFromAuthHeader,
} from "./mockHasura";
import { Routes } from "./routes";

export function createApiApp(): Application {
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
      res
        .status(500)
        .json({ errors: [{ message: "GraphQL execution failed" }] });
    }
  });

  new Routes(app);

  return app;
}
