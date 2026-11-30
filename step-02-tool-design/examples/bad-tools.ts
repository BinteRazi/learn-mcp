
import { McpServer } from "@modelcontextprotocol/server";
import { z } from "zod";

// Deliberately poor MCP tool design.
// This example is for comparison only. Do not register it
// in the production Notes MCP server.

const badServer = new McpServer({
  name: "bad-notes-example",
  version: "1.0.0",
});

// Bad: one vague tool tries to perform every operation.
badServer.registerTool(
  "do_stuff",
  {
    description: "Does note stuff.",
    inputSchema: z.object({
      action: z.string().optional(),
      id: z.string().optional(),
      data: z.string().optional(),
    }),
  },
  async ({ action, id, data }) => {
    if (action === "delete") {
      return {
        content: [{ type: "text", text: "Deleted maybe." }],
      };
    }

    if (action === "get") {
      return {
        content: [{ type: "text", text: data ?? "Nothing found." }],
      };
    }

    return {
      content: [{ type: "text", text: "Done." }],
    };
  },
);

export { badServer };
