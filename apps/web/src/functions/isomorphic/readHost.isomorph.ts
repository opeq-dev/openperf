import { readPublicEnv } from "./readPublicEnv.isomorph";

export const readHost = () => new URL(readPublicEnv().appOrigin).host;
