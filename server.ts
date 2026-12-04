import express, { Application } from "express";
import Server from "./src";
import { Routes } from "./src/routes";
import { config } from 'dotenv';
config();

const app: Application = express();
app.set("trust proxy", 1);
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()}: ${req.method} - ${req.path}`);
  next();
});

const server: Server = new Server(app);
const routes: Routes = new Routes(app);
const PORT: number = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;

app
  .listen(PORT, "0.0.0.0", function () {
    console.log(`Server is running on port ${PORT}.`);
  })
  .on("error", (err: any) => {
    if (err.code === "EADDRINUSE") {
      console.log("Error: address already in use");
    } else {
      console.log(err);
    }
  });