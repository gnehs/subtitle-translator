import { createOpenAICompatible } from "@ai-sdk/openai-compatible";
import { httpFetch } from "../platform/host.ts";

let clientVersion = "dev";

export function setClientVersion(version: string): void {
  clientVersion = version;
}

export function getClientUserAgent(): string {
  return `subtitle-translator/${clientVersion}`;
}

export function createChatProvider({
  apiKey,
  apiHost,
}: {
  apiKey: string;
  apiHost: string;
}) {
  return createOpenAICompatible({
    name: "openai",
    apiKey,
    baseURL: apiHost,
    headers: {
      // OpenRouter app attribution
      "HTTP-Referer": "https://github.com/gnehs/subtitle-translator",
      "X-Title": "Subtitle Translator",
    },
    fetch: fetchWithClientUserAgent,
  });
}

// The AI SDK sets its own user-agent per call, overriding provider headers,
// so the app identity is prepended at the transport instead.
const fetchWithClientUserAgent: typeof fetch = (input, init) => {
  const headers = new Headers(init?.headers);
  headers.set(
    "user-agent",
    [getClientUserAgent(), headers.get("user-agent")].filter(Boolean).join(" ")
  );
  return httpFetch(input, { ...init, headers });
};
