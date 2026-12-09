const GEMINI_INTERACTIONS_URL = "https://generativelanguage.googleapis.com/v1/interactions";

type JsonSchema = Record<string, unknown>;

interface GenerateGeminiJsonOptions {
  model: string;
  systemInstruction: string;
  input: string;
  schema: JsonSchema;
  thinkingLevel: "low" | "medium";
  maxOutputTokens: number;
  timeoutMs: number;
}

interface GeminiInteractionResponse {
  status?: unknown;
  steps?: Array<{
    type?: unknown;
    content?: Array<{
      type?: unknown;
      text?: unknown;
    }>;
  }>;
}

export class GeminiApiError extends Error {
  constructor(readonly status: number) {
    super(`Gemini API request failed with status ${status}.`);
    this.name = "GeminiApiError";
  }
}

export class GeminiResponseError extends Error {
  constructor(readonly responseStatus: string, readonly stepTypes: string[]) {
    super("Gemini returned an empty response.");
    this.name = "GeminiResponseError";
  }
}

export async function generateGeminiJson({
  model,
  systemInstruction,
  input,
  schema,
  thinkingLevel,
  maxOutputTokens,
  timeoutMs,
}: GenerateGeminiJsonOptions): Promise<string> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error("Gemini is not configured. Set GEMINI_API_KEY in .env.local.");

  const response = await fetch(GEMINI_INTERACTIONS_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-goog-api-key": apiKey,
    },
    body: JSON.stringify({
      model,
      input,
      system_instruction: systemInstruction,
      generation_config: { thinking_level: thinkingLevel, max_output_tokens: maxOutputTokens },
      response_format: { type: "text", mime_type: "application/json", schema },
      store: false,
    }),
    signal: AbortSignal.timeout(timeoutMs),
  });

  if (!response.ok) throw new GeminiApiError(response.status);

  const result = (await response.json()) as GeminiInteractionResponse;
  const outputText = result.steps
    ?.filter((step) => step.type === "model_output")
    .flatMap((step) => step.content ?? [])
    .filter((content) => content.type === "text")
    .map((content) => content.text)
    .find((text): text is string => typeof text === "string" && text.length > 0);

  if (result.status !== "completed" || !outputText) {
    const responseStatus = typeof result.status === "string" ? result.status : "unknown";
    const stepTypes = (result.steps ?? []).map((step) => typeof step.type === "string" ? step.type : "unknown");
    throw new GeminiResponseError(responseStatus, stepTypes);
  }

  return outputText;
}
