
import { exports } from "cloudflare:workers";
import { describe, it, expect } from "vitest";

let requestId = 1;

const TEST_TIMEOUT = 30000;

async function callTool(name: string, args = {}) {
  const response = await exports.default.fetch(
    new Request("http://example.com/mcp", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json, text/event-stream",
      },
      body: JSON.stringify({
        jsonrpc: "2.0",
        id: requestId++,
        method: "tools/call",
        params: { name, arguments: args },
      }),
    }),
  );

  expect(response.status).toBe(200);

  const responseText = await response.text();
  const dataLine = responseText
    .split("\n")
    .find((line) => line.startsWith("data:"));

  expect(dataLine).toBeDefined();
  return JSON.parse(dataLine!.slice(5).trim());
}

describe("Notes MCP tools", () => {
  it("lists notes", async () => {
    const response = await callTool("list_notes");

    expect(response.error).toBeUndefined();
    expect(response.result.isError).not.toBe(true);
    expect(response.result.structuredContent.success).toBe(true);
  }, TEST_TIMEOUT);

  it("creates and retrieves a note", async () => {
    const created = await callTool("create_note", {
      title: "Test Note",
      content: "This is a test note.",
      tags: ["testing"],
    });

    expect(created.result.structuredContent.success).toBe(true);

    const id = created.result.structuredContent.note.id;

    const retrieved = await callTool("get_note", { id });

    expect(retrieved.result.structuredContent.note.title)
      .toBe("Test Note");
  }, TEST_TIMEOUT);

  it("deletes a note", async () => {
    const created = await callTool("create_note", {
      title: "Delete Test",
      content: "This note will be deleted.",
    });

    const id = created.result.structuredContent.note.id;

    const deleted = await callTool("delete_note", { id });

    expect(deleted.result.structuredContent.success).toBe(true);

    const retrieved = await callTool("get_note", { id });

    expect(retrieved.result.isError).toBe(true);
  }, TEST_TIMEOUT);
});
