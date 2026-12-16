"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowUpRight,
  Bot,
  Cpu,
  Gamepad2,
  Loader2,
  RotateCcw,
  Send,
  Sparkles,
  Star,
  Tag,
  User,
} from "lucide-react";
import type { Game, PriceINR, SystemRequirements } from "@/types/game";

type ClientAiIntent = "recommend" | "hardware_check" | "deals" | "general";

interface RecommendedGameCard {
  id: number;
  slug: string;
  title: string;
  price: PriceINR;
  rating: number;
  ratingCount: number;
  genre: string[];
  coverImage: string | null;
  minRequirements: SystemRequirements | null;
}

interface ChatEntry {
  id: string;
  role: "user" | "assistant";
  content: string;
  model?: string;
  fallback?: boolean;
  recommendedGames?: RecommendedGameCard[];
}

interface RateLimitInfo {
  remaining: number;
  resetAtIso: string;
}

interface GameAssistantPanelProps {
  availableGenres: string[];
  totalCatalogGames: number;
  initialContextGame?: Game | null;
}

const INTENT_OPTIONS: ReadonlyArray<{
  value: ClientAiIntent;
  label: string;
  icon: typeof Sparkles;
  hint: string;
}> = [
  {
    value: "recommend",
    label: "Recommendations",
    icon: Sparkles,
    hint: "Find games by mood, genre, or favorites",
  },
  {
    value: "hardware_check",
    label: "Specs & Hardware",
    icon: Cpu,
    hint: "Check catalog minimum requirements",
  },
  {
    value: "deals",
    label: "INR Deals",
    icon: Tag,
    hint: "Budget picks, discounts & free titles",
  },
  {
    value: "general",
    label: "Compare & Q&A",
    icon: Bot,
    hint: "Compare titles & ask catalog questions",
  },
];

const BUDGET_OPTIONS = [
  { value: "all", label: "Any Budget" },
  { value: "free", label: "Free to Play" },
  { value: "under-1000", label: "Under ₹1,000" },
  { value: "under-2500", label: "Under ₹2,500" },
  { value: "under-5000", label: "Under ₹5,000" },
  { value: "discounted", label: "On Sale / Discounted" },
] as const;

const STARTER_PROMPTS: ReadonlyArray<{
  label: string;
  prompt: string;
  intent: ClientAiIntent;
}> = [
  {
    label: "Best RPGs under ₹2,500",
    prompt: "Recommend the best RPG games under ₹2,500 in INR.",
    intent: "recommend",
  },
  {
    label: "8GB RAM / GTX 1060 picks",
    prompt:
      "Which catalog games can run on 8GB RAM and a GTX 1060 based on listed minimum requirements?",
    intent: "hardware_check",
  },
  {
    label: "Top INR discounts",
    prompt: "What are the best discounted game deals in INR right now?",
    intent: "deals",
  },
  {
    label: "Compare top Action games",
    prompt: "Compare two top-rated Action games in the catalog by price and rating.",
    intent: "general",
  },
];

function formatInr(amountPaise: number): string {
  if (!Number.isFinite(amountPaise) || amountPaise <= 0) {
    return "Free";
  }
  const rupees = Math.round(amountPaise / 100);
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(rupees);
}

export function GameAssistantPanel({
  availableGenres,
  totalCatalogGames,
  initialContextGame = null,
}: GameAssistantPanelProps) {
  const [intent, setIntent] = useState<ClientAiIntent>("recommend");
  const [selectedGenre, setSelectedGenre] = useState<string>("all");
  const [selectedBudget, setSelectedBudget] = useState<string>("all");
  const [input, setInput] = useState<string>("");
  const [messages, setMessages] = useState<ChatEntry[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [rateLimit, setRateLimit] = useState<RateLimitInfo | null>(null);

  async function sendPrompt(
    promptText: string,
    overrideIntent?: ClientAiIntent
  ) {
    const trimmed = promptText.trim();
    if (!trimmed || isLoading) return;

    const activeIntent = overrideIntent ?? intent;
    if (overrideIntent) {
      setIntent(overrideIntent);
    }

    setErrorMessage(null);
    const userEntry: ChatEntry = {
      id: `user-${Date.now()}`,
      role: "user",
      content: trimmed,
    };

    const nextMessages = [...messages, userEntry];
    setMessages(nextMessages);
    setInput("");
    setIsLoading(true);

    try {
      // Keep last 12 messages to respect AI_INPUT_LIMITS.maxMessagesPerRequest
      const payloadMessages = nextMessages.slice(-12).map((m) => ({
        role: m.role,
        content: m.content,
      }));

      const res = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: payloadMessages,
          intent: activeIntent,
          contextGameId: initialContextGame?.id,
          filters: {
            genre: selectedGenre !== "all" ? selectedGenre : undefined,
            priceFilter: selectedBudget !== "all" ? selectedBudget : undefined,
          },
        }),
      });

      const data = (await res.json()) as {
        reply?: string;
        model?: string;
        fallback?: boolean;
        rateLimit?: RateLimitInfo;
        recommendedGames?: RecommendedGameCard[];
        error?: string;
        details?: string[];
      };

      if (data.rateLimit) {
        setRateLimit(data.rateLimit);
      }

      if (!res.ok) {
        const detailText =
          data.details && data.details.length > 0
            ? ` (${data.details.join(" ")})`
            : "";
        setErrorMessage(
          (data.error ?? "Failed to get a response from GameVault AI.") +
            detailText
        );
        return;
      }

      const assistantEntry: ChatEntry = {
        id: `assistant-${Date.now()}`,
        role: "assistant",
        content: data.reply ?? "No response generated.",
        model: data.model,
        fallback: Boolean(data.fallback),
        recommendedGames: data.recommendedGames ?? [],
      };

      setMessages((prev) => [...prev, assistantEntry]);
    } catch {
      setErrorMessage(
        "Network error while contacting GameVault AI. Please try again."
      );
    } finally {
      setIsLoading(false);
    }
  }

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    void sendPrompt(input);
  }

  function handleClear() {
    setMessages([]);
    setErrorMessage(null);
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[300px_1fr]">
      {/* Left Sidebar: Intent & Catalog Filters */}
      <aside className="flex flex-col gap-5 rounded-xl border border-[#262936] bg-[#14151b] p-5 h-fit">
        <div>
          <h2 className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
            Assistant Mode
          </h2>
          <div className="mt-3 grid gap-2">
            {INTENT_OPTIONS.map((opt) => {
              const Icon = opt.icon;
              const active = intent === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setIntent(opt.value)}
                  className={`flex items-start gap-3 rounded-lg border px-3 py-2.5 text-left transition-colors ${
                    active
                      ? "border-[#547CFF] bg-[#547CFF]/15 text-[#F5F5F5]"
                      : "border-[#262936] bg-[#1c1e26]/60 text-neutral-300 hover:border-neutral-600"
                  }`}
                >
                  <Icon
                    className={`mt-0.5 h-4 w-4 shrink-0 ${
                      active ? "text-[#547CFF]" : "text-neutral-400"
                    }`}
                    aria-hidden="true"
                  />
                  <div>
                    <div className="text-sm font-medium">{opt.label}</div>
                    <div className="text-xs text-neutral-400">{opt.hint}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="border-t border-[#262936] pt-4">
          <label
            htmlFor="ai-genre-filter"
            className="block text-xs font-semibold uppercase tracking-wider text-neutral-400"
          >
            Genre Focus
          </label>
          <select
            id="ai-genre-filter"
            value={selectedGenre}
            onChange={(e) => setSelectedGenre(e.target.value)}
            className="mt-2 w-full rounded-lg border border-[#262936] bg-[#08090d] px-3 py-2 text-sm text-[#F5F5F5] focus:border-[#547CFF] focus:outline-none"
          >
            <option value="all">All Genres</option>
            {availableGenres.map((genre) => (
              <option key={genre} value={genre}>
                {genre}
              </option>
            ))}
          </select>

          <label
            htmlFor="ai-budget-filter"
            className="mt-4 block text-xs font-semibold uppercase tracking-wider text-neutral-400"
          >
            INR Budget
          </label>
          <select
            id="ai-budget-filter"
            value={selectedBudget}
            onChange={(e) => setSelectedBudget(e.target.value)}
            className="mt-2 w-full rounded-lg border border-[#262936] bg-[#08090d] px-3 py-2 text-sm text-[#F5F5F5] focus:border-[#547CFF] focus:outline-none"
          >
            {BUDGET_OPTIONS.map((b) => (
              <option key={b.value} value={b.value}>
                {b.label}
              </option>
            ))}
          </select>
        </div>

        <div className="border-t border-[#262936] pt-4 text-xs text-neutral-400 space-y-1.5">
          <p>
            Grounded in{" "}
            <span className="font-semibold text-[#F5F5F5]">
              {totalCatalogGames} verified games
            </span>{" "}
            with canonical INR pricing.
          </p>
          {rateLimit && (
            <p>
              Quota remaining:{" "}
              <span className="font-semibold text-[#547CFF]">
                {rateLimit.remaining}
              </span>{" "}
              requests
            </p>
          )}
        </div>
      </aside>

      {/* Right Main Chat Area */}
      <section className="flex flex-col rounded-xl border border-[#262936] bg-[#14151b] overflow-hidden min-h-[560px]">
        {/* Header Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#262936] bg-[#1c1e26]/60 px-5 py-3.5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#547CFF]/20 text-[#547CFF]">
              <Bot className="h-4 w-4" aria-hidden="true" />
            </div>
            <div>
              <div className="text-sm font-semibold text-[#F5F5F5]">
                GameVault AI Discovery
              </div>
              <div className="text-xs text-neutral-400">
                {initialContextGame
                  ? `Focused on: ${initialContextGame.title}`
                  : "Recommendations, INR deals, comparisons & specs"}
              </div>
            </div>
          </div>

          {messages.length > 0 && (
            <button
              type="button"
              onClick={handleClear}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#262936] bg-[#08090d] px-3 py-1.5 text-xs font-medium text-neutral-300 hover:border-neutral-600 hover:text-[#F5F5F5]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>New Chat</span>
            </button>
          )}
        </div>

        {/* Messages Area */}
        <div className="flex-1 space-y-5 overflow-y-auto p-5">
          {messages.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center py-8 text-center">
              <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full border border-[#262936] bg-[#1c1e26] text-[#547CFF]">
                <Sparkles className="h-6 w-6" aria-hidden="true" />
              </div>
              <h3 className="text-lg font-semibold text-[#F5F5F5]">
                Ask anything about the GameVault catalog
              </h3>
              <p className="mt-1 max-w-md text-sm text-neutral-400">
                Every recommendation, INR price, and minimum hardware spec is
                grounded strictly in our {totalCatalogGames}-game catalog.
              </p>

              <div className="mt-6 grid w-full max-w-xl gap-2.5 sm:grid-cols-2">
                {STARTER_PROMPTS.map((starter) => (
                  <button
                    key={starter.label}
                    type="button"
                    onClick={() =>
                      void sendPrompt(starter.prompt, starter.intent)
                    }
                    className="rounded-lg border border-[#262936] bg-[#1c1e26]/70 px-3.5 py-2.5 text-left text-xs text-neutral-200 transition-colors hover:border-[#547CFF] hover:bg-[#1c1e26]"
                  >
                    <div className="font-semibold text-[#547CFF]">
                      {starter.label}
                    </div>
                    <div className="mt-0.5 line-clamp-2 text-neutral-400">
                      {starter.prompt}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex gap-3 ${
                  msg.role === "user" ? "justify-end" : "justify-start"
                }`}
              >
                {msg.role === "assistant" && (
                  <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#547CFF]/15 text-[#547CFF]">
                    <Bot className="h-4 w-4" aria-hidden="true" />
                  </div>
                )}

                <div
                  className={`max-w-[85%] space-y-3 ${
                    msg.role === "user" ? "items-end" : "items-start"
                  }`}
                >
                  <div
                    className={`rounded-xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                      msg.role === "user"
                        ? "bg-[#547CFF] text-white"
                        : "border border-[#262936] bg-[#1c1e26] text-[#F5F5F5]"
                    }`}
                  >
                    {msg.content}

                    {msg.role === "assistant" && msg.model && (
                      <div className="mt-2.5 flex items-center gap-2 border-t border-[#262936] pt-2 text-[11px] text-neutral-400">
                        <span
                          className={`inline-flex items-center rounded px-1.5 py-0.5 font-medium ${
                            msg.fallback
                              ? "bg-amber-500/15 text-amber-300"
                              : "bg-[#547CFF]/15 text-[#547CFF]"
                          }`}
                        >
                          {msg.fallback ? "Catalog Fallback" : msg.model}
                        </span>
                      </div>
                    )}
                  </div>

                  {msg.recommendedGames && msg.recommendedGames.length > 0 && (
                    <div className="grid gap-2.5 sm:grid-cols-2">
                      {msg.recommendedGames.map((game) => (
                        <Link
                          key={game.id}
                          href={`/games/${game.id}`}
                          className="group flex items-center gap-3 rounded-lg border border-[#262936] bg-[#08090d] p-2.5 transition-colors hover:border-[#547CFF]"
                        >
                          {game.coverImage ? (
                            <img
                              src={game.coverImage}
                              alt={game.title}
                              className="h-14 w-20 shrink-0 rounded object-cover bg-[#1c1e26]"
                              loading="lazy"
                            />
                          ) : (
                            <div className="flex h-14 w-20 shrink-0 items-center justify-center rounded bg-[#1c1e26] text-neutral-500">
                              <Gamepad2
                                className="h-5 w-5"
                                aria-hidden="true"
                              />
                            </div>
                          )}

                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-1">
                              <span className="truncate text-sm font-semibold text-[#F5F5F5] group-hover:text-[#547CFF]">
                                {game.title}
                              </span>
                              <ArrowUpRight
                                className="h-3.5 w-3.5 shrink-0 text-neutral-500 group-hover:text-[#547CFF]"
                                aria-hidden="true"
                              />
                            </div>

                            <div className="mt-0.5 flex items-center gap-2 text-xs text-neutral-400">
                              <span className="inline-flex items-center gap-0.5 text-amber-400">
                                <Star
                                  className="h-3 w-3 fill-current"
                                  aria-hidden="true"
                                />
                                {game.rating.toFixed(1)}
                              </span>
                              <span className="truncate">
                                {game.genre.slice(0, 2).join(", ")}
                              </span>
                            </div>

                            <div className="mt-1 flex items-center gap-2 text-xs">
                              <span className="font-semibold text-[#F5F5F5]">
                                {formatInr(game.price.amountPaise)}
                              </span>
                              {game.price.discountPercent > 0 && (
                                <span className="rounded bg-[#E63946]/20 px-1.5 py-0.5 text-[10px] font-semibold text-[#E63946]">
                                  -{game.price.discountPercent}%
                                </span>
                              )}
                            </div>
                          </div>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>

                {msg.role === "user" && (
                  <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#262936] text-neutral-200">
                    <User className="h-4 w-4" aria-hidden="true" />
                  </div>
                )}
              </div>
            ))
          )}

          {isLoading && (
            <div className="flex items-center gap-3 text-sm text-neutral-400">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#547CFF]/15 text-[#547CFF]">
                <Loader2
                  className="h-4 w-4 animate-spin"
                  aria-hidden="true"
                />
              </div>
              <span>Searching GameVault catalog and generating reply...</span>
            </div>
          )}
        </div>

        {/* Error Banner */}
        {errorMessage && (
          <div className="mx-5 mb-3 flex items-start gap-2.5 rounded-lg border border-[#E63946]/40 bg-[#E63946]/10 px-3.5 py-2.5 text-xs text-[#F5F5F5]">
            <AlertCircle
              className="mt-0.5 h-4 w-4 shrink-0 text-[#E63946]"
              aria-hidden="true"
            />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Composer */}
        <form
          onSubmit={handleSubmit}
          className="border-t border-[#262936] bg-[#08090d]/80 p-4"
        >
          <div className="flex gap-2.5">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask for game recommendations, INR deals, comparisons, or PC specs..."
              maxLength={1000}
              disabled={isLoading}
              aria-label="Ask GameVault AI"
              className="flex-1 rounded-lg border border-[#262936] bg-[#14151b] px-4 py-2.5 text-sm text-[#F5F5F5] placeholder-neutral-500 focus:border-[#547CFF] focus:outline-none disabled:opacity-60"
            />
            <button
              type="submit"
              disabled={isLoading || input.trim().length === 0}
              className="inline-flex items-center gap-2 rounded-lg bg-[#547CFF] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#4368e6] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isLoading ? (
                <Loader2
                  className="h-4 w-4 animate-spin"
                  aria-hidden="true"
                />
              ) : (
                <Send className="h-4 w-4" aria-hidden="true" />
              )}
              <span className="hidden sm:inline">Ask</span>
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
