"use client";

import React from "react";
import Link from "next/link";
import { Sparkles, ArrowRight } from "lucide-react";

export type OnboardingStep = "you" | "brand";

interface OnboardingHeaderProps {
  currentStep: OnboardingStep;
  onStepChange?: (step: OnboardingStep) => void;
}

export default function OnboardingHeader({
  currentStep,
}: OnboardingHeaderProps) {
  const isYouActive = currentStep === "you";
  const isBrandActive = currentStep === "brand";

  return (
    <header className="w-full flex items-center justify-between px-6 py-4 bg-[#171A1E]/90 border-b border-[#272B31] backdrop-blur-md select-none">
      {/* Left: Brand Identity */}
      <Link href="/" className="flex items-center gap-2 group focus:outline-none">
        <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-[#F0EEFF] border border-[#DDD8FB] text-[#E7B66F] shadow-2xs group-hover:scale-105 transition-transform">
          <Sparkles className="w-4 h-4 fill-[#E7B66F]" />
        </div>
        <span className="text-xs font-bold tracking-tight text-[#F5F6F7]">
          Auto<span className="text-[#E7B66F]">UGC</span>
        </span>
      </Link>

      {/* Center: Stepper (YOU ➔ YOUR BRAND) */}
      <div className="flex items-center gap-4 sm:gap-6">
        {/* Step 1: YOU */}
        <div className="flex flex-col items-center gap-1.5 cursor-default">
          <span
            className={`text-[11px] font-bold tracking-wider transition-colors ${
              isYouActive
                ? "text-[#E7B66F]"
                : "text-[#F5F6F7]"
            }`}
          >
            YOU
          </span>
          <span
            className={`h-0.5 rounded-full transition-all ${
              isYouActive
                ? "bg-[#E7B66F] w-8"
                : "bg-[#171717] w-6"
            }`}
          />
        </div>

        {/* Arrow Divider */}
        <div className="text-[#A4A9B1] flex items-center">
          <ArrowRight className="w-3.5 h-3.5" />
        </div>

        {/* Step 2: YOUR BRAND */}
        <div className="flex flex-col items-center gap-1.5 cursor-default">
          <span
            className={`text-[11px] font-bold tracking-wider transition-colors ${
              isBrandActive
                ? "text-[#E7B66F]"
                : "text-[#A4A9B1]"
            }`}
          >
            YOUR BRAND
          </span>
          <span
            className={`h-0.5 rounded-full transition-all ${
              isBrandActive
                ? "bg-[#E7B66F] w-8"
                : "bg-[#E7E7E4] w-6"
            }`}
          />
        </div>
      </div>

      {/* Right: Finish Later & Sign Out */}
      <div className="flex items-center gap-3">
        <Link
          href="/dashboard"
          className="btn-fastlane-white text-xs px-3.5 py-1.5 h-8 flex items-center justify-center font-semibold"
        >
          Finish later
        </Link>
        <Link
          href="/sign-in"
          className="text-xs text-[#A4A9B1] hover:text-[#F5F6F7] transition-colors font-medium px-2"
        >
          Log out
        </Link>
      </div>
    </header>
  );
}