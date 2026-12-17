import assert from "node:assert/strict";
import test from "node:test";
import {
  createChatProvider,
  setClientVersion,
} from "../backend/utils/ai-provider.ts";

test("chat requests carry the app user agent", async (t) => {
  setClientVersion("2.0.2");
  let captured: Headers | undefined;
  t.mock.method(globalThis, "fetch", async (_url: unknown, init?: RequestInit) => {
    captured = new Headers(init?.headers);
    return new Response(
      JSON.stringify({
        id: "c",
        created: 0,
        model: "glm-5.3",
        choices: [
          { index: 0, message: { role: "assistant", content: "ok" }, finish_reason: "stop" },
        ],
      }),
      { headers: { "Content-Type": "application/json" } }
    );
  });

  const { generateText } = await import("ai");
  const provider = createChatProvider({
    apiKey: "test-key",
    apiHost: "https://openrouter.ai/api/v1",
  });
  await generateText({ model: provider("glm-5.3"), prompt: "hi" });

  assert.match(captured?.get("user-agent") ?? "", /^subtitle-translator\/2\.0\.2\b/);
});
