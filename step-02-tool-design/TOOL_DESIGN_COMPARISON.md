
# MCP Tool Design Comparison

## Good Design: Notes MCP Server

The production server uses four focused tools:

- `list_notes`: Lists all saved notes.
- `get_note`: Retrieves one note by its exact ID.
- `create_note`: Creates a note with a title, content, and optional tags.
- `delete_note`: Deletes a note using its exact ID.

### Why this is good design

1. Each tool has one clear responsibility.
2. Tool names explain the action.
3. Input schemas validate required information.
4. Descriptions explain when each tool should be used.
5. Read-only tools include read-only annotations.
6. Delete operations include a destructive annotation.
7. Structured output makes results easier for clients to process.
8. Errors explain what went wrong.

## Bad Design: do_stuff

The example in `examples/bad-tools.ts` deliberately combines
multiple operations into one vague tool.

### Problems

1. The name `do_stuff` does not explain its purpose.
2. The description is vague.
3. The action field accepts unclear instructions.
4. Most inputs are optional, even when needed.
5. There is no proper structured output schema.
6. Delete operations have no destructive annotation.
7. Errors and success responses are ambiguous.
8. The tool is difficult for an AI client to select reliably.

## Conclusion

Focused tools with clear names, precise descriptions,
validated inputs, structured outputs, and appropriate
annotations are easier and safer for AI clients to use.
