import { z } from "zod";

export const limitInputSchema = (max: number, fallback: number) =>
  z.number().int().min(1).max(max).default(fallback).describe("Maximum number of items to return.");
