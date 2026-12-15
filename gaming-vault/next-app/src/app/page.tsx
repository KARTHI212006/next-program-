import { Cpu, Database, Lock, Sparkles } from "lucide-react";

const FOUNDATION_PILLARS = [
  {
    title: "Next.js App Router & React 19",
    description:
      "Strict TypeScript, Tailwind CSS v4 dark design tokens, and server-first rendering.",
    icon: Cpu,
    accent: "text-electric-blue border-electric-blue/30 bg-electric-blue/10",
  },
  {
    title: "INR-Normalized Catalog",
    description:
      "Canonical game schema with integer INR paise pricing and structured system requirements.",
    icon: Sparkles,
    accent: "text-electric-blue border-electric-blue/30 bg-electric-blue/10",
  },
  {
    title: "Supabase SSR & RLS Hardening",
    description:
      "Cookie-based SSR auth helpers paired with server-only fulfillment and strict row-level security.",
    icon: Database,
    accent: "text-crimson border-crimson/30 bg-crimson/10",
  },
  {
    title: "Server-Only Payment & AI Boundaries",
    description:
      "Razorpay HMAC verification and Gemini AI route contracts isolated from client bundles.",
    icon: Lock,
    accent: "text-crimson border-crimson/30 bg-crimson/10",
  },
] as const;

export default function HomePage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-20">
      <section
        id="store-preview"
        className="rounded-2xl border border-vault-border bg-vault-surface p-8 sm:p-12"
      >
        <div className="max-w-3xl">
          <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-electric-blue">
            Sprint 1 — Architecture &amp; Security Baseline
          </p>
          <h1 className="text-3xl font-bold tracking-tight text-white sm:text-5xl">
            GameVault <span className="text-electric-blue">2.0</span> Foundation
          </h1>
          <p className="mt-4 text-base leading-relaxed text-slate-300 sm:text-lg">
            A clean Next.js App Router workspace engineered alongside the
            legacy Vite storefront. Built for INR-first digital distribution,
            verified Supabase fulfillment, and low-overhead rendering.
          </p>
        </div>

        <div className="mt-8 flex flex-wrap gap-3">
          <span className="rounded-lg border border-electric-blue/40 bg-electric-blue/15 px-4 py-2 text-sm font-semibold text-electric-blue">
            #00f0ff Electric Blue
          </span>
          <span className="rounded-lg border border-crimson/40 bg-crimson/15 px-4 py-2 text-sm font-semibold text-crimson">
            #dc2626 Crimson Alert
          </span>
          <span className="rounded-lg border border-vault-border bg-vault-elevated px-4 py-2 text-sm font-medium text-slate-300">
            #0f1014 Vault Dark
          </span>
        </div>
      </section>

      <section
        id="architecture"
        className="mt-10 grid gap-6 sm:grid-cols-2"
        aria-label="Sprint 1 architecture pillars"
      >
        {FOUNDATION_PILLARS.map((pillar) => {
          const Icon = pillar.icon;
          return (
            <article
              key={pillar.title}
              className="rounded-xl border border-vault-border bg-vault-surface p-6 transition-colors hover:border-electric-blue/40"
            >
              <div
                className={`mb-4 inline-flex h-10 w-10 items-center justify-center rounded-lg border ${pillar.accent}`}
              >
                <Icon className="h-5 w-5" aria-hidden="true" />
              </div>
              <h2 className="text-lg font-semibold text-white">
                {pillar.title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">
                {pillar.description}
              </p>
            </article>
          );
        })}
      </section>
    </div>
  );
}
