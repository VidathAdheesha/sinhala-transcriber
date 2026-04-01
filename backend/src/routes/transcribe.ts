import { FastifyInstance } from "fastify";
import { spawn } from "child_process";
import path from "path";
import fs from "fs";

export async function transcribeRoute(fastify: FastifyInstance) {
  fastify.post("/transcribe", async (request, reply) => {
    const data = await request.file();
    if (!data) return reply.status(400).send({ error: "No file uploaded" });

    const uploadsDir = path.join(__dirname, "../../uploads");
    await fs.promises.mkdir(uploadsDir, { recursive: true });

    const uploadPath = path.join(uploadsDir, data.filename);
    await fs.promises.writeFile(uploadPath, await data.toBuffer());

    try {
      const transcript = await runWhisper(uploadPath);
      await fs.promises.unlink(uploadPath);
      return reply.send({ transcript });
    } catch (err) {
      await fs.promises.unlink(uploadPath).catch(() => {});
      return reply
        .status(500)
        .send({ error: "Transcription failed", detail: String(err) });
    }
  });
}

function runWhisper(audioPath: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const scriptPath = path.join(
      __dirname,
      "../../../whisper-service/transcribe.py"
    );
    const python = spawn("python3", [scriptPath, audioPath]);

    let output = "";
    let errorOutput = "";

    python.stdout.on("data", (d) => (output += d.toString()));
    python.stderr.on("data", (d) => (errorOutput += d.toString()));

    python.on("close", (code) => {
      if (code === 0) {
        resolve(output.trim());
      } else {
        reject(new Error(errorOutput || `Process exited with code ${code}`));
      }
    });

    python.on("error", (err) => {
      reject(new Error(`Failed to spawn python3: ${err.message}`));
    });
  });
}
