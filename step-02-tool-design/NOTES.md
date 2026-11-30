https://learn-mcp-step-02.my-mcp-lap.workers.dev/mcp

# MCP Step 02 — Tool Design

## Project
Notes MCP Server built with TypeScript, Cloudflare Workers, MCP SDK, and Cloudflare KV.

## Live Deployment
- Worker: learn-mcp-step-02
- MCP Endpoint: https://learn-mcp-step-02.my-mcp-lap.workers.dev/mcp
- Storage: Cloudflare KV
- KV Binding: NOTES

## Implemented Tools
1. list_notes — List all saved notes.
2. get_note — Retrieve a note by its exact ID.
3. create_note — Create and save a note.
4. delete_note — Permanently delete a note by its exact ID.

## Tool Design Features
- Clear, focused tool names and descriptions.
- Validated input schemas using Zod.
- Structured output schemas.
- Read-only annotations for read tools.
- Destructive annotation for delete_note.
- Recoverable error responses.
- Persistent note storage using Cloudflare KV.

## Verification
- TypeScript check: Passed
- Automated tests: 3 passed
- Cloudflare deployment: Successful
- MCP initialization: Passed
- tools/list: Passed
- create_note: Passed
- get_note: Passed
- delete_note: Passed
- Deleted-note verification: Passed

## Bad Tool Design Example
See `examples/bad-tools.ts`.

## Good vs Bad Design Comparison
See `TOOL_DESIGN_COMPARISON.md`.