import Fastify from "fastify";
import multipart from "@fastify/multipart";
import cors from "@fastify/cors";
import { transcribeRoute } from "./routes/transcribe";

const app = Fastify({ logger: true });

app.register(cors, {
  origin: process.env.FRONTEND_URL || "http://localhost:5173",
});

app.register(multipart, {
  limits: { fileSize: 100 * 1024 * 1024 }, // 100 MB
});

app.register(transcribeRoute);

app.listen(
  { port: Number(process.env.PORT) || 3001, host: "0.0.0.0" },
  (err) => {
    if (err) {
      app.log.error(err);
      process.exit(1);
    }
  }
);
