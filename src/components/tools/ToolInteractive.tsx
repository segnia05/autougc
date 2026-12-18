"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import {
  Sparkles,
  ArrowRight,
  Copy,
  Check,
} from "lucide-react";

export interface ToolConfig {
  slug: string;
  name: string;
  title: string;
  subtitle: string;
  metaDescription: string;
}

interface ToolInteractiveProps {
  slug: string;
  tool: ToolConfig;
}

export function ToolInteractive({ slug, tool }: ToolInteractiveProps) {
  // Calculator State
  const [monthlyAdsNeeded, setMonthlyAdsNeeded] = useState(20);
  const [agencyRatePerAd, setAgencyRatePerAd] = useState(250);

  // Hook Generator State
  const [productTopic, setProductTopic] = useState("AI cold email writer for B2B sales teams");
  const [generatedHooks, setGeneratedHooks] = useState<string[]>([
    "If your sales reps are still spending 2 hours writing cold emails in 2026, stop.",
    "The $40 tool B2B SDRs use to book 18 meetings a week on autopilot.",
    "Why 90% of cold email campaigns get instantly flagged as spam this year.",
  ]);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const agencyTotalCost = monthlyAdsNeeded * agencyRatePerAd;
  const autoUgcCost = 89; // Growth plan
  const netSavings = agencyTotalCost - autoUgcCost;

  const handleGenerateHooks = () => {
    if (!productTopic) return;
    setGeneratedHooks([
      `Stop doing ${productTopic} manually in 2026.`,
      `The simple hack for ${productTopic} nobody in your industry talks about.`,
      `The #1 reason your ${productTopic} isn't getting results yet.`,
    ]);
  };

  const copyToClipboard = (text: string, index: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  return (
    <div className="min-h-screen bg-[#171A1E] text-[#F5F6F7] selection:bg-[#E7B66F] selection:text-[#1A1408]">
      <Navbar />

      <div className="border-b border-[#272B31]/60 bg-[#171A1E] py-3 px-6">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs text-[#A4A9B1]">
            <Link href="/tools" className="hover:text-[#E7B66F] font-medium transition-colors">
              Tools
            </Link>
            <span>/</span>
            <span className="text-[#F5F6F7] font-semibold">{slug}</span>
          </div>

          <span className="text-[10px] font-semibold uppercase tracking-wider px-3 py-1 rounded-full bg-[#171A1E] text-[#E7B66F]">
            SaaS Marketing Utility
          </span>
        </div>
      </div>

      <main className="max-w-4xl mx-auto px-6 py-16 flex flex-col gap-10">
        <div className="flex flex-col gap-3 text-center items-center">
          <h1 className="text-3xl sm:text-5xl font-normal tracking-tight font-display font-semibold text-[#F5F6F7]">
            {tool.title}
          </h1>
          <p className="text-sm sm:text-base text-[#A4A9B1] max-w-2xl leading-relaxed">
            {tool.subtitle}
          </p>
        </div>

        {/* Interactive Tool Area */}
        {slug === "ugc-video-cost-calculator" ? (
          /* ROI Calculator Tool */
          <div className="bg-[#171A1E] border border-[#272B31]/70 rounded-3xl p-6 sm:p-10 flex flex-col gap-8 shadow-sm">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="flex flex-col gap-2">
                <label className="text-xs font-semibold uppercase tracking-wider text-[#A4A9B1]">
                  Videos Needed Per Month: <span className="text-[#E7B66F] font-bold">{monthlyAdsNeeded}</span>
                </label>
                <input
                  type="range"
                  min="5"
                  max="100"
                  step="5"
                  value={monthlyAdsNeeded}
                  onChange={(e) => setMonthlyAdsNeeded(Number(e.target.value))}
                  className="w-full accent-[#E7B66F] cursor-pointer"
                />
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-xs font-semibold uppercase tracking-wider text-[#A4A9B1]">
                  Traditional Agency Rate / Video: <span className="text-[#E7B66F] font-bold">${agencyRatePerAd}</span>
                </label>
                <input
                  type="range"
                  min="100"
                  max="600"
                  step="25"
                  value={agencyRatePerAd}
                  onChange={(e) => setAgencyRatePerAd(Number(e.target.value))}
                  className="w-full accent-[#E7B66F] cursor-pointer"
                />
              </div>
            </div>

            {/* Savings Comparison Card */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-[#272B31]/60">
              <div className="p-4 rounded-2xl bg-[#171A1E] border border-[#272B31]/60 flex flex-col gap-1">
                <span className="text-xs text-[#A4A9B1]">Traditional Agency Cost</span>
                <span className="text-2xl font-bold font-sans text-rose-600">
                  ${agencyTotalCost.toLocaleString()}
                  <span className="text-xs text-[#A4A9B1] font-normal">/mo</span>
                </span>
              </div>

              <div className="p-4 rounded-2xl bg-[#171A1E] border border-[#272B31]/60 flex flex-col gap-1">
                <span className="text-xs text-[#A4A9B1]">AutoUGC Growth Plan</span>
                <span className="text-2xl font-bold font-sans text-[#E7B66F]">
                  ${autoUgcCost}
                  <span className="text-xs text-[#A4A9B1] font-normal">/mo</span>
                </span>
              </div>

              <div className="p-4 rounded-2xl bg-[#FFF9F6] border border-[#F5E2DA] flex flex-col gap-1">
                <span className="text-xs text-[#E7B66F] font-bold">
                  Net Monthly Savings
                </span>
                <span className="text-2xl font-extrabold font-sans text-[#E7B66F]">
                  ${netSavings.toLocaleString()}
                  <span className="text-xs text-[#E7B66F]/80 font-normal">/mo</span>
                </span>
              </div>
            </div>

            <div className="flex justify-center pt-2">
              <Link href="/studio">
                <button className="px-8 py-3.5 rounded-full bg-[#E7B66F] hover:bg-[#F0C98F] text-[#1A1408] text-xs font-semibold uppercase tracking-widest transition-all shadow-sm cursor-pointer inline-flex items-center gap-2">
                  <span>Start Saving With AutoUGC Today</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </Link>
            </div>
          </div>
        ) : (
          /* Viral Hook & Script Generator Tool */
          <div className="bg-[#171A1E] border border-[#272B31]/70 rounded-3xl p-6 sm:p-10 flex flex-col gap-6 shadow-sm">
            <div className="flex flex-col gap-2">
              <label className="text-xs font-semibold uppercase tracking-wider text-[#A4A9B1]">
                Enter Your Product, Service or Value Proposition:
              </label>
              <div className="flex flex-col sm:flex-row gap-3">
                <input
                  type="text"
                  value={productTopic}
                  onChange={(e) => setProductTopic(e.target.value)}
                  className="flex-1 bg-[#171A1E] border border-[#272B31] rounded-full px-5 py-2.5 text-xs text-[#F5F6F7] focus:outline-none focus:border-[#E7B66F] transition-colors"
                  placeholder="e.g. Ergonomic lumbar desk chair for software engineers"
                />
                <button
                  onClick={handleGenerateHooks}
                  className="px-6 py-2.5 rounded-full bg-[#E7B66F] hover:bg-[#F0C98F] text-[#1A1408] text-xs font-semibold uppercase tracking-wider transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer shadow-xs shrink-0"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Generate</span>
                </button>
              </div>
            </div>

            {/* Generated Variations */}
            <div className="flex flex-col gap-3">
              <span className="text-xs font-bold uppercase tracking-wider text-[#F5F6F7]">
                Tested Viral Hooks:
              </span>
              <div className="flex flex-col gap-2.5">
                {generatedHooks.map((h, i) => (
                  <div
                    key={i}
                    className="p-4 rounded-2xl bg-[#171A1E] border border-[#272B31]/60 flex items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-3">
                      <span className="h-6 w-6 rounded-full bg-[#171A1E] text-[#E7B66F] text-xs font-bold flex items-center justify-center shrink-0">
                        {i + 1}
                      </span>
                      <p className="text-xs font-medium text-[#F5F6F7]">
                        &ldquo;{h}&rdquo;
                      </p>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <button
                        onClick={() => copyToClipboard(h, i)}
                        className="p-1.5 rounded-full hover:bg-[#171A1E] text-[#A4A9B1] hover:text-[#F5F6F7] transition-colors cursor-pointer"
                        aria-label="Copy hook"
                      >
                        {copiedIndex === i ? (
                          <Check className="h-4 w-4 text-[#E7B66F]" />
                        ) : (
                          <Copy className="h-4 w-4" />
                        )}
                      </button>
                      <Link
                        href={`/studio?hook=${encodeURIComponent(h)}`}
                        className="text-xs font-semibold text-[#E7B66F] hover:underline flex items-center gap-1"
                      >
                        <span>Animate in Studio</span>
                        <ArrowRight className="h-3 w-3" />
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
