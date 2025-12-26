"use client";

import { useMemo, useState } from "react";
import type { AgentResponse } from "@/lib/agent";

type FocusOption = {
  value: "steals" | "balanced" | "low-risk";
  label: string;
  description: string;
};

const focusOptions: FocusOption[] = [
  {
    value: "steals",
    label: "Max Savings",
    description: "Aggressive hunt for the deepest discounts available now.",
  },
  {
    value: "balanced",
    label: "Balanced",
    description: "Mix of savings, condition, and seller reliability.",
  },
  {
    value: "low-risk",
    label: "Low Risk",
    description: "Prioritize verified sellers and excellent condition.",
  },
];

type FormFilters = {
  category: string;
  maxPrice: string;
  maxDistance: string;
  minSellerRating: string;
  conditions: Record<string, boolean>;
};

const defaultFilters: FormFilters = {
  category: "",
  maxPrice: "1200",
  maxDistance: "25",
  minSellerRating: "4.3",
  conditions: {
    "like new": true,
    good: true,
    new: false,
    fair: false,
    poor: false,
  },
};

export default function Home() {
  const [query, setQuery] = useState(
    "Peloton bike with accessories or premium home cardio"
  );
  const [focus, setFocus] = useState<"steals" | "balanced" | "low-risk">(
    "balanced"
  );
  const [filters, setFilters] = useState<FormFilters>(defaultFilters);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AgentResponse | null>(null);

  const resolvedConditions = useMemo(
    () =>
      Object.entries(filters.conditions)
        .filter(([, enabled]) => enabled)
        .map(([condition]) => condition),
    [filters.conditions]
  );

  const handleCheckbox = (condition: string) => {
    setFilters((prev) => ({
      ...prev,
      conditions: {
        ...prev.conditions,
        [condition]: !prev.conditions[condition],
      },
    }));
  };

  const analyze = async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/agent", {
        method: "POST",
        headers: {
          "content-type": "application/json",
        },
        body: JSON.stringify({
          query,
          focus,
          filters: {
            category: filters.category || undefined,
            maxPrice: filters.maxPrice ? Number(filters.maxPrice) : undefined,
            maxDistance: filters.maxDistance
              ? Number(filters.maxDistance)
              : undefined,
            minSellerRating: filters.minSellerRating
              ? Number(filters.minSellerRating)
              : undefined,
            conditions: resolvedConditions,
          },
        }),
      });

      if (!response.ok) {
        throw new Error("Agent failed to produce recommendations.");
      }

      const payload = (await response.json()) as AgentResponse;
      setResult(payload);
    } catch (agentError) {
      setError(
        agentError instanceof Error
          ? agentError.message
          : "Unexpected agent error."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <div className="mx-auto flex max-w-6xl flex-col gap-10 px-4 pb-24 pt-16 sm:px-6 lg:px-8">
        <header>
          <div className="flex flex-col gap-3">
            <p className="text-xs uppercase tracking-widest text-slate-400">
              Marketplace Radar
            </p>
            <h1 className="text-3xl font-semibold sm:text-4xl">
              AI deal scout for Facebook Marketplace
            </h1>
            <p className="max-w-2xl text-sm leading-6 text-slate-300 sm:text-base">
              Drop in what you&apos;re hunting for and the agent ranks the top
              buys, explains why they&apos;re undervalued, and hands you a
              negotiation playbook &mdash; all without leaving your browser.
            </p>
          </div>
        </header>

        <section className="grid gap-6 lg:grid-cols-[2fr,3fr] lg:gap-10">
          <div className="rounded-3xl border border-white/10 bg-slate-900/40 p-6 shadow-2xl shadow-black/40 backdrop-blur">
            <div className="flex flex-col gap-5">
              <label className="space-y-2">
                <span className="text-sm font-medium text-slate-200">
                  What are we scouting?
                </span>
                <textarea
                  className="h-32 w-full rounded-2xl border border-white/10 bg-slate-950/60 p-4 text-sm text-slate-100 outline-none transition focus:border-teal-400/70 focus:ring-2 focus:ring-teal-400/20"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="e.g. Peloton Bike+ with accessories under $1k, ideally close to downtown"
                />
              </label>

              <div className="space-y-3">
                <span className="text-sm font-medium text-slate-200">
                  Deal focus
                </span>
                <div className="grid gap-3 md:grid-cols-3">
                  {focusOptions.map((option) => (
                    <button
                      key={option.value}
                      onClick={() => setFocus(option.value)}
                      className={`rounded-2xl border px-4 py-3 text-left text-sm transition ${
                        focus === option.value
                          ? "border-teal-400/80 bg-teal-400/10 text-teal-200 shadow-lg shadow-teal-500/20"
                          : "border-white/10 bg-slate-950/40 text-slate-300 hover:border-white/20"
                      }`}
                    >
                      <span className="block text-sm font-medium text-slate-100">
                        {option.label}
                      </span>
                      <span className="mt-1 block text-xs text-slate-300">
                        {option.description}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid gap-4 rounded-2xl border border-white/10 bg-slate-950/40 p-4">
                <h2 className="text-sm font-semibold text-slate-200">
                  Precision filters
                </h2>
                <div className="grid gap-3">
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <label className="text-xs uppercase tracking-wide text-slate-400">
                      Category
                      <select
                        className="mt-1 w-full rounded-xl border border-white/10 bg-slate-900/60 p-2 text-sm text-slate-100 focus:border-teal-400/80 focus:outline-none focus:ring-2 focus:ring-teal-400/20"
                        value={filters.category}
                        onChange={(event) =>
                          setFilters((prev) => ({
                            ...prev,
                            category: event.target.value,
                          }))
                        }
                      >
                        <option value="">Any</option>
                        <option value="Electronics">Electronics</option>
                        <option value="Furniture">Furniture</option>
                        <option value="Fitness">Fitness</option>
                        <option value="Gaming">Gaming</option>
                        <option value="Home Appliances">Home Appliances</option>
                        <option value="Outdoors">Outdoors</option>
                      </select>
                    </label>

                    <label className="text-xs uppercase tracking-wide text-slate-400">
                      Max price ($)
                      <input
                        type="number"
                        min={0}
                        className="mt-1 w-full rounded-xl border border-white/10 bg-slate-900/60 p-2 text-sm text-slate-100 focus:border-teal-400/80 focus:outline-none focus:ring-2 focus:ring-teal-400/20"
                        value={filters.maxPrice}
                        onChange={(event) =>
                          setFilters((prev) => ({
                            ...prev,
                            maxPrice: event.target.value,
                          }))
                        }
                      />
                    </label>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <label className="text-xs uppercase tracking-wide text-slate-400">
                      Max distance (miles)
                      <input
                        type="number"
                        min={1}
                        className="mt-1 w-full rounded-xl border border-white/10 bg-slate-900/60 p-2 text-sm text-slate-100 focus:border-teal-400/80 focus:outline-none focus:ring-2 focus:ring-teal-400/20"
                        value={filters.maxDistance}
                        onChange={(event) =>
                          setFilters((prev) => ({
                            ...prev,
                            maxDistance: event.target.value,
                          }))
                        }
                      />
                    </label>

                    <label className="text-xs uppercase tracking-wide text-slate-400">
                      Min seller rating
                      <input
                        type="number"
                        min={0}
                        max={5}
                        step={0.1}
                        className="mt-1 w-full rounded-xl border border-white/10 bg-slate-900/60 p-2 text-sm text-slate-100 focus:border-teal-400/80 focus:outline-none focus:ring-2 focus:ring-teal-400/20"
                        value={filters.minSellerRating}
                        onChange={(event) =>
                          setFilters((prev) => ({
                            ...prev,
                            minSellerRating: event.target.value,
                          }))
                        }
                      />
                    </label>
                  </div>

                  <fieldset className="grid gap-2">
                    <legend className="text-xs uppercase tracking-wide text-slate-400">
                      Acceptable condition
                    </legend>
                    <div className="flex flex-wrap items-center gap-2">
                      {Object.keys(filters.conditions).map((condition) => (
                        <button
                          type="button"
                          key={condition}
                          onClick={() => handleCheckbox(condition)}
                          className={`rounded-full border px-3 py-1 text-xs font-medium capitalize transition ${
                            filters.conditions[condition]
                              ? "border-teal-300/60 bg-teal-300/15 text-teal-100"
                              : "border-white/10 bg-transparent text-slate-400 hover:border-white/20"
                          }`}
                        >
                          {condition}
                        </button>
                      ))}
                    </div>
                  </fieldset>
                </div>
              </div>

              <button
                onClick={analyze}
                disabled={loading}
                className="inline-flex items-center justify-center gap-2 rounded-2xl bg-teal-400 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-teal-300 disabled:opacity-70"
              >
                {loading ? "Scanning live deals…" : "Scout the best deals"}
                <span aria-hidden className="text-lg">
                  →
                </span>
              </button>

              {error ? (
                <p className="rounded-xl border border-red-500/40 bg-red-500/10 p-3 text-sm text-red-200">
                  {error}
                </p>
              ) : null}
            </div>
          </div>

          <div className="flex flex-col gap-6">
            <div className="rounded-3xl border border-white/10 bg-slate-900/60 p-6 shadow-2xl shadow-black/50">
              <h2 className="text-sm font-semibold uppercase tracking-wide text-teal-200">
                Agent telemetry
              </h2>
              <div className="mt-4 flex flex-col gap-4">
                {result ? (
                  result.steps.map((step) => (
                    <div
                      key={step.title}
                      className="rounded-2xl border border-white/10 bg-black/20 p-4"
                    >
                      <p className="text-xs uppercase tracking-wider text-slate-400">
                        {step.title}
                      </p>
                      <p className="mt-1 text-sm text-slate-100">
                        {step.detail}
                      </p>
                    </div>
                  ))
                ) : (
                  <div className="rounded-2xl border border-dashed border-white/10 bg-black/20 p-6 text-sm text-slate-400">
                    Launch a scan to watch the agent interpret intent, filter
                    listings, and surface verified opportunities.
                  </div>
                )}
              </div>
            </div>

            <div className="rounded-3xl border border-white/10 bg-slate-900/60 p-6 shadow-2xl shadow-black/50">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold uppercase tracking-wide text-teal-200">
                  Top marketplace steals
                </h2>
                {result ? (
                  <span className="text-xs uppercase tracking-wider text-slate-400">
                    {result.topPicks.length} matches
                  </span>
                ) : null}
              </div>

              {result && result.topPicks.length === 0 ? (
                <div className="mt-6 rounded-2xl border border-dashed border-white/10 bg-black/20 p-6 text-sm text-slate-300">
                  No listings matched the current filters. Loosen the price cap,
                  include more conditions, or widen the radius, then scan again.
                </div>
              ) : null}

              <div className="mt-6 grid gap-4">
                {result
                  ? result.topPicks.map((deal) => (
                      <article
                        key={deal.id}
                        className="group grid gap-4 rounded-2xl border border-white/10 bg-black/30 p-4 transition hover:border-teal-400/40 hover:shadow-lg hover:shadow-teal-500/20 sm:grid-cols-[120px,1fr]"
                      >
                        <div className="relative h-28 overflow-hidden rounded-xl border border-white/10 bg-slate-800 sm:h-full">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={deal.image}
                            alt={deal.title}
                            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                            loading="lazy"
                          />
                        </div>
                        <div className="flex flex-col gap-3">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div>
                              <h3 className="text-base font-semibold text-slate-100">
                                {deal.title}
                              </h3>
                              <p className="text-xs uppercase tracking-wide text-slate-400">
                                {deal.category} · {deal.condition}
                              </p>
                            </div>
                            <span className="rounded-full bg-teal-400/15 px-3 py-1 text-xs font-semibold text-teal-200">
                              Score {deal.score}
                            </span>
                          </div>

                          <div className="grid grid-cols-2 gap-2 text-xs text-slate-300 sm:grid-cols-4">
                            <span>
                              <strong className="text-slate-100">
                                ${deal.price.toLocaleString()}
                              </strong>
                              <br />
                              Asking price
                            </span>
                            <span>
                              <strong className="text-slate-100">
                                {Math.round(deal.discount * 100)}% off
                              </strong>
                              <br />
                              vs market ${deal.marketValue.toLocaleString()}
                            </span>
                            <span>
                              <strong className="text-slate-100">
                                {deal.sellerRating.toFixed(1)}/5
                              </strong>
                              <br />
                              Seller · {deal.location}
                            </span>
                            <span>
                              <strong className="text-slate-100">
                                {deal.distanceMiles} mi
                              </strong>
                              <br />
                              {deal.confidence === "high"
                                ? "High confidence"
                                : deal.confidence === "medium"
                                  ? "Worth a look"
                                  : "Emerging"}
                            </span>
                          </div>

                          <ul className="grid gap-1 text-xs text-slate-300">
                            {deal.rationale.slice(0, 3).map((note) => (
                              <li key={note} className="flex gap-2">
                                <span aria-hidden>•</span>
                                <span>{note}</span>
                              </li>
                            ))}
                          </ul>

                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <a
                              href={deal.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-xs font-semibold text-teal-300 underline-offset-4 hover:text-teal-200 hover:underline"
                            >
                              Open listing ↗
                            </a>
                            <span className="text-[11px] uppercase tracking-wider text-slate-500">
                              Views {deal.views} · Saves {deal.saves}
                            </span>
                          </div>
                        </div>
                      </article>
                    ))
                  : null}
              </div>
            </div>

            <div className="grid gap-4 rounded-3xl border border-white/10 bg-slate-900/60 p-6 shadow-2xl shadow-black/50 md:grid-cols-2">
              <div className="rounded-2xl border border-white/10 bg-black/30 p-5">
                <h3 className="text-sm font-semibold uppercase tracking-wide text-teal-200">
                  Market pulse
                </h3>
                {result ? (
                  <ul className="mt-4 space-y-2 text-sm text-slate-200">
                    <li>
                      Average discount:{" "}
                      <strong>
                        {Math.round(result.marketSummary.averageDiscount * 100)}%
                      </strong>
                    </li>
                    <li>
                      Typical price point: $
                      {Math.round(
                        result.marketSummary.averagePrice
                      ).toLocaleString()}
                    </li>
                    <li>
                      Hot category: {result.marketSummary.bestCategory ?? "—"}
                    </li>
                    <li>
                      Freshness trend: {result.marketSummary.freshnessTrend}
                    </li>
                  </ul>
                ) : (
                  <p className="mt-4 text-sm text-slate-400">
                    Run a scan to see pricing benchmarks and discover which
                    categories are popping.
                  </p>
                )}
              </div>

              <div className="rounded-2xl border border-white/10 bg-black/30 p-5">
                <h3 className="text-sm font-semibold uppercase tracking-wide text-teal-200">
                  Negotiation playbook
                </h3>
                {result ? (
                  <ul className="mt-4 space-y-3 text-sm text-slate-200">
                    {result.negotiationPlaybook.map((tip) => (
                      <li
                        key={tip}
                        className="rounded-xl border border-white/10 bg-white/5 p-3 text-xs leading-relaxed text-slate-100"
                      >
                        {tip}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-4 text-sm text-slate-400">
                    Hit scan and the agent will tailor outreach talking points
                    to today&apos;s inventory.
                  </p>
                )}
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
