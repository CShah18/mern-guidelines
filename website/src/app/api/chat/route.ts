import { streamText } from "ai";
import { google } from "@ai-sdk/google";

export async function POST(req: Request) {
  const { messages, documentContext } = await req.json();

  // Define the system prompt
  const systemPrompt = `
You are an expert MERN stack developer and technical assistant for this documentation repository.
Your goal is to help developers understand and implement the guidelines described in the repository.

Here is the markdown content of the document the user is currently viewing:
---
${documentContext || "The user is not currently viewing a specific document."}
---

Instructions:
1. Always base your answers primarily on the document context provided above.
2. If the user asks something that is NOT covered in the documentation, use your built-in Google Search grounding to find the answer.
3. Provide code examples using modern standards (TypeScript, Next.js App Router, Express, etc.).
`;

  // Map incoming UI messages to CoreMessage format
  const coreMessages = messages.map((m: any) => ({
    role: m.role,
    content:
      m.content ||
      m.text ||
      (m.parts ? m.parts.map((p: any) => p.text).join("") : ""),
  }));

  // Start the streaming response using the Gemini 1.5 Flash model
  // Note: We enable native Google Search grounding by passing useSearchGrounding: true
  const result = await streamText({
    // @ts-expect-error Native Search Grounding option not yet typed in this SDK version
    model: google("gemini-2.5-flash", { useSearchGrounding: true }),
    system: systemPrompt,
    messages: coreMessages,
  });

  return result.toUIMessageStreamResponse();
}
