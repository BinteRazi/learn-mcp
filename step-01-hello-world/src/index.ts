
import { McpServer } from "@modelcontextprotocol/server";
import { createMcpHandler } from "agents/mcp/server";
import { z } from "zod";

function createServer() {
  const server = new McpServer({ name: "learn-mcp-step-01", version: "1.0.0" });

  server.registerTool(
    "greet",
    {
      description: "Greet a user by name when they introduce themselves or request a greeting.",
      inputSchema: z.object({
        name: z.string().describe("The name of the person to greet"),
      }),
    },
    async ({ name }) => ({
      content: [{ type: "text", text: `Hello, ${name}!` }],
    }),
  );

  server.registerTool(
    "get_time",
    {
      description: "Get the current time, optionally in a specified IANA timezone.",
      inputSchema: z.object({
        timezone: z.string()
          .optional()
          .describe("Optional IANA timezone, for example Asia/Karachi or America/New_York"),
      }),
    },
    async ({ timezone }) => {
      try {
        const currentTime = new Date().toLocaleString("en-US", {
          timeZone: timezone,
        });

        return {
          content: [
            {
              type: "text",
              text: `Current time${timezone ? ` in ${timezone}` : ""}: ${currentTime}`,
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: "text",
              text: `Invalid timezone "${timezone}". Please provide a valid IANA timezone, for example Asia/Karachi.`,
            },
          ],
          isError: true,
        };
      }
    },
  );

  return server;
}

const handler = createMcpHandler(createServer);

export default {
  fetch(request: Request, env: unknown, ctx: any) {
    return handler(request, env, ctx);
  },
} satisfies ExportedHandler;
