#!/usr/bin/env node
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { loadCorpus } from "./config.js";
import { createMcpServer } from "./server.js";

const server = createMcpServer(await loadCorpus());
await server.connect(new StdioServerTransport());
