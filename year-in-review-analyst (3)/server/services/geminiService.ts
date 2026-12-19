import { GoogleGenAI } from '@google/genai';

const MODEL = 'gemini-helium';

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

export function extractApiError(err: unknown): { status: number; message: string } {
  const anyErr = err as { status?: number; statusCode?: number; message?: string };
  const rawMessage = anyErr?.message || 'Unexpected error communicating with Gemini API.';
  const status =
    typeof anyErr?.status === 'number'
      ? anyErr.status
      : typeof anyErr?.statusCode === 'number'
        ? anyErr.statusCode
        : 500;

  if (!process.env.GEMINI_API_KEY) {
    return {
      status: 503,
      message: 'GEMINI_API_KEY is not configured. Please add it in Settings > Secrets.',
    };
  }
  if (
    rawMessage.includes('API_KEY_INVALID') ||
    status === 403 ||
    rawMessage.includes('PERMISSION_DENIED')
  ) {
    return {
      status: 403,
      message:
        'The configured GEMINI_API_KEY was rejected or lacks permission. Please verify it in Settings > Secrets.',
    };
  }
  if (status === 429 || rawMessage.includes('RESOURCE_EXHAUSTED')) {
    return {
      status: 429,
      message: 'Rate limit or quota reached on the Gemini API. Please wait a moment and try again.',
    };
  }
  return { status: status >= 400 && status < 600 ? status : 500, message: rawMessage };
}

export function parseJsonResponse<T>(text: string | undefined): T {
  if (!text) {
    throw new Error('Gemini returned an empty response.');
  }
  const cleaned = text.trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '');
  return JSON.parse(cleaned) as T;
}

export async function runWithRetry<T>(fn: () => Promise<T>, retries = 2): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastError = err;
      const status = (err as { status?: number })?.status;
      if (status === 400 || status === 403 || status === 404 || attempt === retries) {
        throw err;
      }
      await new Promise((resolve) => setTimeout(resolve, 600 * (attempt + 1)));
    }
  }
  throw lastError;
}

export async function createStructuredInteraction<T>(params: {
  systemInstruction: string;
  input: string;
  schema: Record<string, unknown>;
}): Promise<T> {
  const interaction = await runWithRetry(() =>
    ai.interactions.create({
      model: MODEL,
      input: params.input,
      system_instruction: params.systemInstruction,
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: params.schema,
      },
    })
  );

  return parseJsonResponse<T>(interaction.output_text);
}
