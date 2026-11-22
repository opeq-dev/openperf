import { COMPOSE_FILE } from "../../constants";

export const runCompose = (args: string[]) => Bun.$`docker compose --file ${COMPOSE_FILE} ${args}`;
