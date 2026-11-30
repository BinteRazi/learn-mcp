
import { McpServer } from "@modelcontextprotocol/server";
import { createMcpHandler } from "agents/mcp/server";
import { env } from "cloudflare:workers";
import { z } from "zod";

type Note = {
  id: string;
  title: string;
  content: string;
  tags: string[];
  createdAt: string;
};

const NOTES_KEY = "notes";

const noteSchema = z.object({
  id: z.string(),
  title: z.string(),
  content: z.string(),
  tags: z.array(z.string()),
  createdAt: z.string(),
});

const outputSchema = z.object({
  success: z.boolean(),
  message: z.string(),
  notes: z.array(noteSchema).optional(),
  note: noteSchema.optional(),
  count: z.number().optional(),
});

async function readNotes(): Promise<Note[]> {
  const notes = await env.NOTES.get(NOTES_KEY, "json") as Note[] | null;
  return notes ?? [];
}

async function saveNotes(notes: Note[]): Promise<void> {
  await env.NOTES.put(NOTES_KEY, JSON.stringify(notes));
}

function result(data: {
  success: boolean;
  message: string;
  notes?: Note[];
  note?: Note;
  count?: number;
}, isError = false) {
  return {
    content: [{ type: "text" as const, text: data.message }],
    structuredContent: data,
    ...(isError ? { isError: true } : {}),
  };
}

function createServer() {
  const server = new McpServer({
    name: "learn-mcp-step-02",
    version: "1.0.0",
  });

  // 1. LIST NOTES
  server.registerTool(
    "list_notes",
    {
      description:
        "List all saved notes. Use this when the user asks to see, browse, or find their saved notes.",
      inputSchema: z.object({}),
      outputSchema,
      annotations: {
        readOnlyHint: true,
      },
    },
    async () => {
      try {
        const notes = await readNotes();

        return result({
          success: true,
          message: `Found ${notes.length} note(s).`,
          notes,
          count: notes.length,
        });
      } catch {
        return result({
          success: false,
          message: "Could not read notes. Please try again.",
        }, true);
      }
    },
  );

  // 2. GET ONE NOTE
  server.registerTool(
    "get_note",
    {
      description:
        "Retrieve one saved note using its exact ID. Use list_notes first if the ID is unknown.",
      inputSchema: z.object({
        id: z.string().min(1).describe("The exact ID of the note to retrieve."),
      }),
      outputSchema,
      annotations: {
        readOnlyHint: true,
      },
    },
    async ({ id }) => {
      try {
        const notes = await readNotes();
        const note = notes.find((item) => item.id === id);

        if (!note) {
          return result({
            success: false,
            message: `No note found with ID: ${id}`,
          }, true);
        }

        return result({
          success: true,
          message: `Retrieved note: ${note.title}`,
          note,
        });
      } catch {
        return result({
          success: false,
          message: "Could not retrieve the note. Please try again.",
        }, true);
      }
    },
  );

  // 3. CREATE NOTE
  server.registerTool(
    "create_note",
    {
      description:
        "Create and permanently save a new note. Requires a clear title and note content. Tags are optional.",
      inputSchema: z.object({
        title: z.string().trim().min(1).max(120)
          .describe("A short, meaningful title for the note."),
        content: z.string().trim().min(1).max(10000)
          .describe("The full text or details to save in the note."),
        tags: z.array(z.string().trim().min(1).max(30))
          .optional()
          .describe("Optional labels to organize the note."),
      }),
      outputSchema,
    },
    async ({ title, content, tags }) => {
      try {
        const notes = await readNotes();

        const note: Note = {
          id: crypto.randomUUID(),
          title,
          content,
          tags: tags ?? [],
          createdAt: new Date().toISOString(),
        };

        notes.push(note);
        await saveNotes(notes);

        return result({
          success: true,
          message: `Note "${title}" created successfully. ID: ${note.id}`,
          note,
          count: notes.length,
        });
      } catch {
        return result({
          success: false,
          message: "Could not save the note. Please try again.",
        }, true);
      }
    },
  );

  // 4. DELETE NOTE
  server.registerTool(
    "delete_note",
    {
      description:
        "Permanently delete one saved note using its exact ID. Confirm the user's intention before deleting.",
      inputSchema: z.object({
        id: z.string().min(1).describe("The exact ID of the note to delete."),
      }),
      outputSchema,
      annotations: {
        destructiveHint: true,
      },
    },
    async ({ id }) => {
      try {
        const notes = await readNotes();
        const index = notes.findIndex((item) => item.id === id);

        if (index === -1) {
          return result({
            success: false,
            message: `No note found with ID: ${id}. Nothing was deleted.`,
          }, true);
        }

        const [deletedNote] = notes.splice(index, 1);
        await saveNotes(notes);

        return result({
          success: true,
          message: `Note "${deletedNote.title}" deleted successfully.`,
          note: deletedNote,
          count: notes.length,
        });
      } catch {
        return result({
          success: false,
          message: "Could not delete the note. Please try again.",
        }, true);
      }
    },
  );

  return server;
}

const handler = createMcpHandler(createServer);

export default {
  fetch(request: Request, env: unknown, ctx: ExecutionContext) {
    return handler(request, env, ctx);
  },
} satisfies ExportedHandler;
