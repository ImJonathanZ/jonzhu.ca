/* Cloudflare Workers entry. Secrets come from `wrangler secret put`, never from this repo. */
import { handle, type Env } from "./handler.ts";

export default {
  fetch: (request: Request, env: Env) => handle(request, env)
};
