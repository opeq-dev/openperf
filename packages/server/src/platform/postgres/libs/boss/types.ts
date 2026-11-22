import type { Queue } from "pg-boss";

export type QueueOptions = Omit<Queue, "name">;
