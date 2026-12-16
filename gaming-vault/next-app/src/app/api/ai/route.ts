import { NextRequest, NextResponse } from "next/server";
import {
  DEFAULT_AI_RATE_LIMIT_POLICY,
  getGeminiServerEnv,
  validateAiAssistantRequest,
  type AiAssistantRequest,
  type AiAssistantResponse,
  type AiIntent,
  type AiRateLimitDecision,
  type AiRateLimitKey,
  type AiRateLimitPolicy,
} from "@/lib/ai/gemini";
import { getCurrentUserOptional } from "@/lib/auth/server";
import {
  formatInrFromPaise,
  getAvailableGenres,
  getCatalogGames,
  getGameById,
  parsePriceFilter,
  type PriceFilter,
} from "@/services/gameService";
import type { Game } from "@/types/game";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface RateLimitBucket {
  count: number;
  resetAtMs: number;
}

const rateLimitStore = new Map<AiRateLimitKey, RateLimitBucket>();
const MAX_RATE_LIMIT_BUCKETS = 2000;

function checkAndConsumeRateLimit(
  key: AiRateLimitKey,
  policy: AiRateLimitPolicy = DEFAULT_AI_RATE_LIMIT_POLICY
): AiRateLimitDecision {
  const now = Date.now();

  if (rateLimitStore.size > MAX_RATE_LIMIT_BUCKETS) {
    for (const [entryKey, bucket] of rateLimitStore.entries()) {
      if (bucket.resetAtMs <= now) {
        rateLimitStore.delete(entryKey);
      }
    }
  }

  const existing = rateLimitStore.get(key);
  if (!existing || existing.resetAtMs <= now) {
    const resetAtMs = now + policy.windowMs;
    rateLimitStore.set(key, { count: 1, resetAtMs });
    return {
      allowed: true,
      remaining: Math.max(0, policy.maxRequests - 1),
      resetAtIso: new Date(resetAtMs).toISOString(),
      retryAfterSeconds: Math.ceil(policy.windowMs / 1000),
    };
  }

  if (existing.count >= policy.maxRequests) {
    return {
      allowed: false,
      remaining: 0,
      resetAtIso: new Date(existing.resetAtMs).toISOString(),
      retryAfterSeconds: Math.max(
        1,
        Math.ceil((existing.resetAtMs - now) / 1000)
      ),
    };
  }

  existing.count += 1;
  return {
    allowed: true,
    remaining: Math.max(0, policy.maxRequests - existing.count),
    resetAtIso: new Date(existing.resetAtMs).toISOString(),
    retryAfterSeconds: Math.max(
      1,
      Math.ceil((existing.resetAtMs - now) / 1000)
    ),
  };
}

function getClientIp(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;
  return "unknown";
}

interface ParsedAiFilters {
  genre?: string;
  priceFilter?: PriceFilter;
  maxPricePaise?: number;
}

function parseOptionalFilters(raw: unknown): ParsedAiFilters {
  if (typeof raw !== "object" || raw === null) {
    return {};
  }
  const record = raw as Record<string, unknown>;
  const filters: ParsedAiFilters = {};

  if (typeof record.genre === "string" && record.genre.trim().length > 0) {
    const cleaned = record.genre.trim();
    if (cleaned.toLowerCase() !== "all") {
      filters.genre = cleaned;
    }
  }

  if (typeof record.priceFilter === "string") {
    const parsed = parsePriceFilter(record.priceFilter);
    if (parsed !== "all") {
      filters.priceFilter = parsed;
    }
  }

  if (
    typeof record.maxPricePaise === "number" &&
    Number.isFinite(record.maxPricePaise) &&
    record.maxPricePaise >= 0
  ) {
    filters.maxPricePaise = Math.trunc(record.maxPricePaise);
  }

  return filters;
}

interface QueryCues {
  keywords: string[];
  matchedGenres: string[];
  maxPricePaise?: number;
  freeOnly: boolean;
  discountedOnly: boolean;
  wantsComparison: boolean;
  wantsHardware: boolean;
}

const STOP_WORDS = new Set([
  "a",
  "an",
  "and",
  "are",
  "best",
  "budget",
  "can",
  "compare",
  "deal",
  "deals",
  "for",
  "game",
  "games",
  "good",
  "have",
  "how",
  "i",
  "in",
  "inr",
  "is",
  "like",
  "me",
  "my",
  "of",
  "on",
  "or",
  "pc",
  "play",
  "please",
  "recommend",
  "requirements",
  "rs",
  "run",
  "should",
  "show",
  "specs",
  "suggest",
  "the",
  "to",
  "under",
  "below",
  "what",
  "which",
  "with",
]);

function extractQueryCues(
  text: string,
  intent: AiIntent,
  availableGenres: readonly string[],
  filters: ParsedAiFilters
): QueryCues {
  const lower = text.toLowerCase();

  let freeOnly = filters.priceFilter === "free" || /\bfree\b/.test(lower);
  let discountedOnly =
    filters.priceFilter === "discounted" ||
    intent === "deals" ||
    /\b(discount|sale|deal|deals|offer|off)\b/.test(lower);

  let maxPricePaise = filters.maxPricePaise;
  if (maxPricePaise === undefined && filters.priceFilter) {
    if (filters.priceFilter === "free") maxPricePaise = 0;
    else if (filters.priceFilter === "under-1000") maxPricePaise = 100_000;
    else if (filters.priceFilter === "under-2500") maxPricePaise = 250_000;
    else if (filters.priceFilter === "under-5000") maxPricePaise = 500_000;
  }

  if (maxPricePaise === undefined) {
    const budgetMatch = lower.match(
      /(?:under|below|less than|max|within|around|budget(?:\s+of)?)\s*(?:₹|rs\.?|inr)?\s*([\d,]+)/
    );
    if (budgetMatch?.[1]) {
      const rupees = Number(budgetMatch[1].replace(/,/g, ""));
      if (Number.isFinite(rupees) && rupees > 0 && rupees <= 100_000) {
        maxPricePaise = Math.trunc(rupees * 100);
      }
    }
  }

  if (maxPricePaise === 0) {
    freeOnly = true;
  }

  const matchedGenres: string[] = [];
  if (filters.genre) {
    const exact = availableGenres.find(
      (g) => g.toLowerCase() === filters.genre!.toLowerCase()
    );
    if (exact) matchedGenres.push(exact);
  }
  for (const genre of availableGenres) {
    if (
      lower.includes(genre.toLowerCase()) &&
      !matchedGenres.includes(genre)
    ) {
      matchedGenres.push(genre);
    }
  }

  const tokens = lower
    .replace(/[^a-z0-9\s-]/g, " ")
    .split(/\s+/)
    .filter((token) => token.length >= 2 && !STOP_WORDS.has(token));

  const wantsComparison = /\b(compare|vs|versus|difference|better)\b/.test(
    lower
  );
  const wantsHardware =
    intent === "hardware_check" ||
    /\b(ram|gpu|cpu|gtx|rtx|rx|intel|amd|ryzen|gb|specs|requirements|run|hardware)\b/.test(
      lower
    );

  return {
    keywords: Array.from(new Set(tokens)),
    matchedGenres,
    maxPricePaise,
    freeOnly,
    discountedOnly,
    wantsComparison,
    wantsHardware,
  };
}

function scoreGameForQuery(
  game: Game,
  cues: QueryCues,
  fullTextLower: string,
  contextGameId?: number
): number {
  let score = 0;

  if (contextGameId && game.id === contextGameId) {
    score += 100;
  }

  const titleLower = game.title.toLowerCase();
  if (fullTextLower.includes(titleLower)) {
    score += 80;
  }

  if (cues.matchedGenres.length > 0) {
    const matchesGenre = game.genre.some((g) =>
      cues.matchedGenres.some((mg) => mg.toLowerCase() === g.toLowerCase())
    );
    if (matchesGenre) {
      score += 30;
    } else {
      score -= 10;
    }
  }

  if (cues.freeOnly) {
    if (game.price.isFree || game.price.amountPaise === 0) {
      score += 35;
    } else {
      score -= 40;
    }
  } else if (cues.maxPricePaise !== undefined) {
    if (game.price.amountPaise <= cues.maxPricePaise) {
      score += 25;
    } else {
      score -= 35;
    }
  }

  if (cues.discountedOnly) {
    if (game.price.discountPercent > 0) {
      score += 20 + Math.min(20, game.price.discountPercent / 2);
    } else {
      score -= 10;
    }
  }

  const searchable = [
    titleLower,
    game.description.toLowerCase(),
    ...game.genre.map((g) => g.toLowerCase()),
    ...game.tags.map((t) => t.toLowerCase()),
    game.developer?.toLowerCase() ?? "",
    game.minRequirements?.cpu?.toLowerCase() ?? "",
    game.minRequirements?.gpu?.toLowerCase() ?? "",
    game.minRequirements?.ram?.toLowerCase() ?? "",
  ].join(" ");

  for (const kw of cues.keywords) {
    if (titleLower.includes(kw)) {
      score += 18;
    } else if (searchable.includes(kw)) {
      score += 8;
    }
  }

  // Gentle quality/popularity tie-breaker
  score += game.rating * 1.5 + Math.log10(game.ratingCount + 10);

  return score;
}

function selectRelevantGames(
  catalog: readonly Game[],
  cues: QueryCues,
  fullTextLower: string,
  contextGameId?: number
): Game[] {
  return [...catalog]
    .map((game) => ({
      game,
      score: scoreGameForQuery(game, cues, fullTextLower, contextGameId),
    }))
    .sort((a, b) => b.score - a.score)
    .map((entry) => entry.game);
}

function formatGameForPrompt(game: Game, detailed: boolean): string {
  const priceStr = game.price.isFree
    ? "Free"
    : `${formatInrFromPaise(game.price.amountPaise)}${
        game.price.discountPercent > 0
          ? ` (${game.price.discountPercent}% off from ${formatInrFromPaise(
              game.price.originalAmountPaise
            )})`
          : ""
      }`;

  if (!detailed) {
    return `[#${game.id}] ${game.title} | ${priceStr} | Genres: ${game.genre.join(
      ", "
    )} | Rating: ${game.rating.toFixed(1)} (${game.ratingCount})`;
  }

  const req = game.minRequirements;
  const reqStr = req
    ? `OS: ${req.os ?? "N/A"}, CPU: ${req.cpu ?? "N/A"}, RAM: ${
        req.ram ?? "N/A"
      }, GPU: ${req.gpu ?? "N/A"}, Storage: ${req.storage ?? "N/A"}`
    : "Not listed in catalog";

  return [
    `[#${game.id}] ${game.title}`,
    `  Price: ${priceStr}`,
    `  Genres: ${game.genre.join(", ")} | Tags: ${game.tags.slice(0, 6).join(", ")}`,
    `  Rating: ${game.rating.toFixed(1)}/5 (${game.ratingCount} ratings) | Release: ${
      game.releaseDate ?? game.releaseDateRaw ?? "N/A"
    }`,
    `  Developer: ${game.developer ?? "N/A"} | Publisher: ${game.publisher ?? "N/A"}`,
    `  Summary: ${game.description}`,
    `  Min Requirements: ${reqStr}`,
  ].join("\n");
}

export interface AssistantRecommendedGame {
  id: number;
  slug: string;
  title: string;
  price: Game["price"];
  rating: number;
  ratingCount: number;
  genre: string[];
  coverImage: string | null;
  minRequirements: Game["minRequirements"];
}

function toRecommendedGameSummary(game: Game): AssistantRecommendedGame {
  return {
    id: game.id,
    slug: game.slug,
    title: game.title,
    price: game.price,
    rating: game.rating,
    ratingCount: game.ratingCount,
    genre: game.genre,
    coverImage: game.media.coverImage,
    minRequirements: game.minRequirements,
  };
}

function buildCatalogFallback(
  rankedGames: readonly Game[],
  cues: QueryCues,
  intent: AiIntent,
  reason: string,
  contextGame: Game | null
): { reply: string; recommendedGameIds: number[] } {
  const filtered = rankedGames.filter((game) => {
    if (
      cues.matchedGenres.length > 0 &&
      !game.genre.some((g) =>
        cues.matchedGenres.some((mg) => mg.toLowerCase() === g.toLowerCase())
      )
    ) {
      return false;
    }
    if (cues.freeOnly && !(game.price.isFree || game.price.amountPaise === 0)) {
      return false;
    }
    if (
      cues.maxPricePaise !== undefined &&
      game.price.amountPaise > cues.maxPricePaise
    ) {
      return false;
    }
    if (cues.discountedOnly && game.price.discountPercent <= 0) {
      return false;
    }
    return true;
  });

  const picks = (filtered.length > 0 ? filtered : rankedGames).slice(0, 4);
  if (contextGame && !picks.some((g) => g.id === contextGame.id)) {
    picks.unshift(contextGame);
    if (picks.length > 4) picks.pop();
  }

  const filterNote =
    filtered.length === 0
      ? "No exact matches met every filter, so here are the closest catalog options:\n\n"
      : "";

  const lines = picks.map((game) => {
    const priceLabel = game.price.isFree
      ? "Free"
      : `${formatInrFromPaise(game.price.amountPaise)}${
          game.price.discountPercent > 0
            ? ` (${game.price.discountPercent}% off)`
            : ""
        }`;

    if (intent === "hardware_check" || cues.wantsHardware) {
      const req = game.minRequirements;
      const specLine = req
        ? `Min specs — RAM: ${req.ram ?? "N/A"}, GPU: ${req.gpu ?? "N/A"}, CPU: ${
            req.cpu ?? "N/A"
          }, Storage: ${req.storage ?? "N/A"}`
        : "Min specs: Not listed in catalog";
      return `• **${game.title}** (${priceLabel} • ★ ${game.rating.toFixed(
        1
      )})\n  ${specLine}`;
    }

    return `• **${game.title}** — ${priceLabel} | ${game.genre.join(
      ", "
    )} | ★ ${game.rating.toFixed(1)}\n  ${game.description}`;
  });

  const reply = `${reason}\n\n${filterNote}${lines.join("\n\n")}`;

  return {
    reply,
    recommendedGameIds: picks.map((g) => g.id),
  };
}

interface GeminiParsedJson {
  reply?: unknown;
  recommendedGameIds?: unknown;
}

async function callGeminiGrounded(params: {
  apiKey: string;
  model: string;
  requestPayload: AiAssistantRequest;
  rankedGames: readonly Game[];
  contextGame: Game | null;
  availableGenres: readonly string[];
}): Promise<{ reply: string; recommendedGameIds: number[] }> {
  const {
    apiKey,
    model,
    requestPayload,
    rankedGames,
    contextGame,
    availableGenres,
  } = params;

  const detailedGames = rankedGames.slice(0, 22);
  const compactGames = rankedGames.slice(22);

  const systemInstruction = [
    "You are GameVault AI, the official storefront assistant for GameVault 2.0.",
    "STRICT GROUNDING RULES:",
    "1. You MUST ONLY recommend, compare, or reference games present in the canonical 59-game catalog below.",
    "2. NEVER invent game titles, prices, discounts, release dates, or system requirements. If `Min Requirements` says `Not listed in catalog`, state that honestly.",
    "3. All prices MUST be quoted in INR (`₹...` or `Free`) exactly as listed in the catalog.",
    "4. Keep responses concise, helpful, and tailored to the user's intent (" +
      (requestPayload.intent ?? "general") +
      ").",
    "5. Respond strictly as JSON with keys: `reply` (string) and `recommendedGameIds` (array of up to 5 integer game IDs from the catalog).",
    "",
    `Available Genres: ${availableGenres.join(", ")}`,
    contextGame
      ? `\nFocused Context Game:\n${formatGameForPrompt(contextGame, true)}`
      : "",
    "\nTop Relevant Catalog Games (Detailed):",
    detailedGames.map((g) => formatGameForPrompt(g, true)).join("\n\n"),
    compactGames.length > 0
      ? `\nRemaining Catalog Games (Compact):\n${compactGames
          .map((g) => formatGameForPrompt(g, false))
          .join("\n")}`
      : "",
  ]
    .filter(Boolean)
    .join("\n");

  const contents = requestPayload.messages.map((msg) => ({
    role: msg.role === "assistant" ? "model" : "user",
    parts: [{ text: msg.content }],
  }));

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 14_000);

  try {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      model
    )}:generateContent`;

    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
      },
      body: JSON.stringify({
        systemInstruction: {
          parts: [{ text: systemInstruction }],
        },
        contents,
        generationConfig: {
          temperature: 0.3,
          maxOutputTokens: 900,
          responseMimeType: "application/json",
          responseSchema: {
            type: "OBJECT",
            properties: {
              reply: { type: "STRING" },
              recommendedGameIds: {
                type: "ARRAY",
                items: { type: "INTEGER" },
              },
            },
            required: ["reply", "recommendedGameIds"],
          },
        },
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new Error(`Gemini API HTTP ${response.status}`);
    }

    const data = (await response.json()) as {
      candidates?: Array<{
        content?: {
          parts?: Array<{ text?: string }>;
        };
      }>;
    };

    const rawText =
      data.candidates?.[0]?.content?.parts
        ?.map((p) => p.text ?? "")
        .join("")
        .trim() ?? "";

    if (!rawText) {
      throw new Error("Gemini returned an empty response.");
    }

    const parsed = JSON.parse(rawText) as GeminiParsedJson;
    const reply =
      typeof parsed.reply === "string" && parsed.reply.trim().length > 0
        ? parsed.reply.trim()
        : "";

    if (!reply) {
      throw new Error("Gemini JSON did not contain a valid `reply`.");
    }

    const validIdSet = new Set(rankedGames.map((g) => g.id));
    const recommendedGameIds = Array.isArray(parsed.recommendedGameIds)
      ? Array.from(
          new Set(
            parsed.recommendedGameIds
              .filter(
                (id): id is number =>
                  typeof id === "number" &&
                  Number.isInteger(id) &&
                  validIdSet.has(id)
              )
              .slice(0, 6)
          )
        )
      : [];

    return { reply, recommendedGameIds };
  } finally {
    clearTimeout(timeout);
  }
}

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body." },
      { status: 400 }
    );
  }

  const validation = validateAiAssistantRequest(body);
  if (!validation.valid) {
    return NextResponse.json(
      { error: "Validation failed.", details: validation.errors },
      { status: 400 }
    );
  }

  const user = await getCurrentUserOptional();
  const rateLimitKey: AiRateLimitKey = user
    ? `user:${user.id}`
    : `ip:${getClientIp(request)}`;

  const rateLimitDecision = checkAndConsumeRateLimit(rateLimitKey);
  if (!rateLimitDecision.allowed) {
    return NextResponse.json(
      {
        error: `AI rate limit exceeded (${DEFAULT_AI_RATE_LIMIT_POLICY.maxRequests} requests per minute). Please try again shortly.`,
        rateLimit: {
          remaining: rateLimitDecision.remaining,
          resetAtIso: rateLimitDecision.resetAtIso,
        },
      },
      {
        status: 429,
        headers: {
          "Retry-After": String(rateLimitDecision.retryAfterSeconds),
        },
      }
    );
  }

  const aiRequest = body as AiAssistantRequest & { filters?: unknown };
  const intent: AiIntent = aiRequest.intent ?? "general";
  const filters = parseOptionalFilters(aiRequest.filters);

  const [catalog, availableGenres, contextGame] = await Promise.all([
    getCatalogGames(),
    getAvailableGenres(),
    aiRequest.contextGameId
      ? getGameById(aiRequest.contextGameId)
      : Promise.resolve(null),
  ]);

  const latestUserMsg =
    [...aiRequest.messages]
      .reverse()
      .find((msg) => msg.role === "user")
      ?.content.trim() ?? "";

  const cues = extractQueryCues(
    latestUserMsg,
    intent,
    availableGenres,
    filters
  );
  const rankedGames = selectRelevantGames(
    catalog,
    cues,
    latestUserMsg.toLowerCase(),
    contextGame?.id
  );

  let reply: string;
  let recommendedGameIds: number[];
  let modelUsed: string;
  let isFallback = false;

  try {
    const geminiEnv = getGeminiServerEnv();
    const geminiResult = await callGeminiGrounded({
      apiKey: geminiEnv.apiKey,
      model: geminiEnv.model,
      requestPayload: aiRequest,
      rankedGames,
      contextGame,
      availableGenres,
    });
    reply = geminiResult.reply;
    recommendedGameIds = geminiResult.recommendedGameIds;
    modelUsed = geminiEnv.model;
  } catch (err) {
    isFallback = true;
    modelUsed = "catalog-fallback";
    const errMsg = err instanceof Error ? err.message : "Unknown error";
    const isMissingKey = errMsg.includes("GEMINI_API_KEY");
    const reason = isMissingKey
      ? "Live Gemini AI is not configured on this server yet (`GEMINI_API_KEY` is unset). Here is an honest catalog-grounded match from GameVault's 59-game library:"
      : "Live Gemini AI is temporarily unavailable or rate-limited. Here is an honest catalog-grounded match from GameVault's 59-game library:";

    const fallbackResult = buildCatalogFallback(
      rankedGames,
      cues,
      intent,
      reason,
      contextGame
    );
    reply = fallbackResult.reply;
    recommendedGameIds = fallbackResult.recommendedGameIds;
  }

  const catalogById = new Map(catalog.map((g) => [g.id, g]));
  const recommendedGames = recommendedGameIds
    .map((id) => catalogById.get(id))
    .filter((g): g is Game => Boolean(g))
    .map(toRecommendedGameSummary);

  const responsePayload: AiAssistantResponse & {
    fallback: boolean;
    recommendedGames: AssistantRecommendedGame[];
  } = {
    reply,
    recommendedGameIds,
    model: modelUsed,
    rateLimit: {
      remaining: rateLimitDecision.remaining,
      resetAtIso: rateLimitDecision.resetAtIso,
    },
    fallback: isFallback,
    recommendedGames,
  };

  return NextResponse.json(responsePayload, { status: 200 });
}
