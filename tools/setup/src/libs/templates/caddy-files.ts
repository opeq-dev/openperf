import caddyCompose from "../../../templates/compose.caddy.yml" with { type: "text" };
import caddyfile from "../../../templates/config/caddy/Caddyfile" with { type: "text" };
import { CADDY_COMPOSE_FILE } from "../../constants";
import { toText } from "./to-text";

export const caddyFiles = {
  [CADDY_COMPOSE_FILE]: toText(caddyCompose),
  "config/caddy/Caddyfile": caddyfile,
};
