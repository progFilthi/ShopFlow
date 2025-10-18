import express from "express";
import cors from "cors";

const app = express();

app.use(
  cors({
    origin: "http://localhost:3000",
    methods: ["GET", "POST", "PUT", "DELETE"],
    credentials: true,
  })
);

app.use(express.json());

app.get("/", (_, res) => {
  res.status(200).json({ Msg: "shopFlow api is healthy ..." });
});

import { authRoutes } from "./routes/auth.routes";
app.use("/api/auth", authRoutes);

const port = process.env.PORT || 8000;

app.listen(port, () => {
  console.log(`API is running on http://localhost:${port}`);
});
