import { FastifyInstance } from "fastify";
import { SolanaAdapter } from "../../solana/SolanaAdapter";

const solanaAdapter = new SolanaAdapter();

export async function loginRoutes(fastify: FastifyInstance) {
  fastify.post("/login", async (request, reply) => {
    const { public_key, message, signature } = request.body as {
      public_key: string;
      message: string;
      signature: string;
    };
    const isValide = solanaAdapter.verifySignature(public_key, message, signature);
    console.log("Received:", { public_key, message, signature, isValide });

    reply.send({ isValide });
  });
}
