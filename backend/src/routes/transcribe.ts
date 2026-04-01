import { FastifyInstance } from "fastify";
import { HfInference } from "@huggingface/inference";

const MODEL = "Lingalingeswaran/whisper-small-sinhala";

export async function transcribeRoute(fastify: FastifyInstance) {
  fastify.post("/transcribe", async (request, reply) => {
    const data = await request.file();
    if (!data) return reply.status(400).send({ error: "No file uploaded" });

    const buffer = await data.toBuffer();

    try {
      const transcript = await runInference(buffer);
      return reply.send({ transcript });
    } catch (err) {
      return reply
        .status(500)
        .send({ error: "Transcription failed", detail: String(err) });
    }
  });
}

async function runInference(audioBuffer: Buffer): Promise<string> {
  const hf = new HfInference(process.env.HF_TOKEN);
  const result = await hf.automaticSpeechRecognition({
    model: MODEL,
    data: audioBuffer,
  });
  return result.text;
}
