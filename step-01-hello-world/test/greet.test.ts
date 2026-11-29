
import { exports } from "cloudflare:workers";
import { describe, it, expect } from "vitest";

describe("stateless greet", () => {
  it(
    "20 concurrent calls each get their own name",
    async () => {
      const names = Array.from(
        { length: 20 },
        (_, i) => `User-${i + 1}`,
      );

      const responses = await Promise.all(
        names.map(async (name, index) => {
          const res = await exports.default.fetch(
            new Request("http://example.com/mcp", {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                Accept: "application/json, text/event-stream",
              },
              body: JSON.stringify({
                jsonrpc: "2.0",
                id: index + 1,
                method: "tools/call",
                params: {
                  name: "greet",
                  arguments: { name },
                },
              }),
            }),
          );

          expect(res.status).toBe(200);

          const responseText = await res.text();

          const dataLine = responseText
            .split("\n")
            .find((line) => line.startsWith("data:"));

          expect(dataLine).toBeDefined();

          const result = JSON.parse(
            dataLine!.slice(5).trim(),
          );

          return result;
        }),
      );

      responses.forEach((response, index) => {
        expect(response.id).toBe(index + 1);
        expect(response.error).toBeUndefined();
        expect(response.result.isError).not.toBe(true);

        expect(response.result.content[0].text).toBe(
          `Hello, ${names[index]}!`,
        );
      });
    },
    30_000,
  );
});
