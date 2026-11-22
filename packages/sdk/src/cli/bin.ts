#!/usr/bin/env node
import { runCli } from "./libs/command";

process.exitCode = await runCli({ args: process.argv.slice(2), env: process.env });
