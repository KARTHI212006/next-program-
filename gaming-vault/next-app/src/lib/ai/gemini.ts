/**
 * GameVault 2.0 — Server-Only Gemini AI Contract, Rate-Limit Interface & Env Guard
 *
 * SPRINT 1 BOUNDARY:
 * - Contracts, types, validation rules, and environment guards ONLY.
 * - Live Gemini API calls and `/api/ai` UI integration are deferred to Sprint 4.
 * - Never import this module from Client Components ("use client").
 * - Never expose `GEMINI_API_KEY` via `NEXT_PUBLIC_*`.
 */

if (typeof window !== "undefined") {
  throw new Error(
    "[Security] src/lib/ai/gemini.ts is server-only and cannot be imported in a client/browser bundle."
  );
}

/**
 * Ensures the caller is executing in a server runtime (Route Handler / Server Action),
 * never in a browser context.
 */
export function assertGeminiServerOnly(): void {
  if (typeof window !== "undefined") {
    throw new Error(
      "[Security] Gemini server module accessed from client runtime."
    );
  }
}

export interface GeminiServerEnv {
  readonly apiKey: string;
  readonly model: string;
}

export const DEFAULT_GEMINI_MODEL = "gemini-2.5-flash" as const;

/**
 * Validates that `GEMINI_API_KEY` is configured on the server.
 * Never logs or exposes the key value in thrown errors.
 */
export function getGeminiServerEnv(
  env: Record<string, string | undefined> = process.env
): GeminiServerEnv {
  assertGeminiServerOnly();

  const apiKey = env.GEMINI_API_KEY;
  if (typeof apiKey !== "string" || apiKey.trim().length === 0) {
    throw new Error(
      "[GeminiConfig] Missing required server-only environment variable: GEMINI_API_KEY"
    );
  }

  const configuredModel = env.GEMINI_MODEL?.trim();

  return {
    apiKey: apiKey.trim(),
    model:
      configuredModel && configuredModel.length > 0
        ? configuredModel
        : DEFAULT_GEMINI_MODEL,
  };
}

export type AiIntent =
  | "recommend"
  | "hardware_check"
  | "deals"
  | "general";

export type AiMessageRole = "user" | "assistant";

export interface AiChatMessage {
  readonly role: AiMessageRole;
  readonly content: string;
}

/**
 * Request body contract for the Sprint 4 `POST /api/ai` Route Handler.
 */
export interface AiAssistantRequest {
  readonly messages: readonly AiChatMessage[];
  readonly intent?: AiIntent;
  readonly contextGameId?: number;
}

export interface AiAssistantResponse {
  readonly reply: string;
  readonly recommendedGameIds?: readonly number[];
  readonly model: string;
  readonly rateLimit: {
    readonly remaining: number;
    readonly resetAtIso: string;
  };
}

/** Input validation bounds for `/api/ai` requests. */
export const AI_INPUT_LIMITS = {
  maxMessagesPerRequest: 12,
  maxMessageLengthChars: 1000,
  minMessageLengthChars: 1,
} as const;

export interface AiValidationResult {
  readonly valid: boolean;
  readonly errors: readonly string[];
}

/**
 * Pure structural validator for `POST /api/ai` payloads.
 * Enforces message count, role allowlist (`user` | `assistant` only, never `system`),
 * and per-message character bounds.
 */
export function validateAiAssistantRequest(
  payload: unknown
): AiValidationResult {
  assertGeminiServerOnly();

  if (typeof payload !== "object" || payload === null) {
    return { valid: false, errors: ["Request body must be a JSON object."] };
  }

  const record = payload as Record<string, unknown>;
  const errors: string[] = [];

  if (!Array.isArray(record.messages) || record.messages.length === 0) {
    errors.push("`messages` must be a non-empty array.");
  } else {
    if (record.messages.length > AI_INPUT_LIMITS.maxMessagesPerRequest) {
      errors.push(
        `\`messages\` exceeds maximum of ${AI_INPUT_LIMITS.maxMessagesPerRequest} items.`
      );
    }

    record.messages.forEach((msg, index) => {
      if (typeof msg !== "object" || msg === null) {
        errors.push(`messages[${index}] must be an object.`);
        return;
      }
      const m = msg as Record<string, unknown>;
      if (m.role !== "user" && m.role !== "assistant") {
        errors.push(
          `messages[${index}].role must be "user" or "assistant".`
        );
      }
      if (typeof m.content !== "string") {
        errors.push(`messages[${index}].content must be a string.`);
      } else {
        const trimmedLen = m.content.trim().length;
        if (trimmedLen < AI_INPUT_LIMITS.minMessageLengthChars) {
          errors.push(`messages[${index}].content must not be empty.`);
        }
        if (trimmedLen > AI_INPUT_LIMITS.maxMessageLengthChars) {
          errors.push(
            `messages[${index}].content exceeds ${AI_INPUT_LIMITS.maxMessageLengthChars} characters.`
          );
        }
      }
    });
  }

  if (
    record.contextGameId !== undefined &&
    (typeof record.contextGameId !== "number" ||
      !Number.isInteger(record.contextGameId) ||
      record.contextGameId <= 0)
  ) {
    errors.push("`contextGameId` must be a positive integer when provided.");
  }

  const allowedIntents: readonly AiIntent[] = [
    "recommend",
    "hardware_check",
    "deals",
    "general",
  ];
  if (
    record.intent !== undefined &&
    (typeof record.intent !== "string" ||
      !allowedIntents.includes(record.intent as AiIntent))
  ) {
    errors.push(
      `\`intent\` must be one of: ${allowedIntents.join(", ")}.`
    );
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

/**
 * Rate-limiting key strategy:
 * - Authenticated users are keyed by `user:${userId}`.
 * - Unauthenticated requests (if permitted) fall back to `ip:${clientIp}`.
 */
export type AiRateLimitKey = `user:${string}` | `ip:${string}`;

export interface AiRateLimitPolicy {
  readonly windowMs: number;
  readonly maxRequests: number;
}

export const DEFAULT_AI_RATE_LIMIT_POLICY: AiRateLimitPolicy = {
  windowMs: 60_000,
  maxRequests: 15,
};

export interface AiRateLimitDecision {
  readonly allowed: boolean;
  readonly remaining: number;
  readonly resetAtIso: string;
  readonly retryAfterSeconds: number;
}

/**
 * Rate limiter interface to be backed by Upstash/Redis or Supabase in Sprint 4.
 */
export interface AiRateLimiter {
  checkAndConsume(
    key: AiRateLimitKey,
    policy?: AiRateLimitPolicy
  ): Promise<AiRateLimitDecision>;
}

/**
 * Server-side Gemini service contract to be implemented in Sprint 4.
 */
export interface GeminiServiceContract {
  generateReply(
    request: AiAssistantRequest,
    userId: string | null
  ): Promise<AiAssistantResponse>;
}
