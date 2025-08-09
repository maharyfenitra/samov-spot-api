import Fastify from "fastify";
import { loginRoutes } from "./modules/auth/routes";

const server = Fastify();

server.register(loginRoutes);

const start = async () => {
  try {
    await server.listen({ port: 8001 });
    console.log("Server listening on http://localhost:8001");
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

start();
