"use client";

import React from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { SignIn, SignUp } from "@clerk/nextjs";
import { AutoUGCLogo } from "@/components/auth/AutoUGCLogo";

interface AuthFormProps {
  mode: "sign-in" | "sign-up";
}

export function AuthForm({ mode }: AuthFormProps) {
  const searchParams = useSearchParams();

  // Extract redirect_url parameter (e.g. /onboarding?url=https%3A%2F%2Flinear.app)
  const redirectQuery = searchParams.get("redirect_url");
  const targetRedirect = redirectQuery || "/library";

  // Segmented toggle URLs preserving redirection
  const toggleSignInUrl = `/sign-in${
    redirectQuery ? `?redirect_url=${encodeURIComponent(redirectQuery)}` : ""
  }`;
  const toggleSignUpUrl = `/sign-up${
    redirectQuery ? `?redirect_url=${encodeURIComponent(redirectQuery)}` : ""
  }`;

  // Custom Luxury Appearance Configuration for Clerk
  const autougcClerkAppearance = {
    layout: {
      socialButtonsVariant: "blockButton" as const,
      logoPlacement: "none" as const,
    },
    variables: {
      colorPrimary: "#E7B66F",
      colorText: "#F5F6F7",
      colorBackground: "transparent",
      colorInputBackground: "#171A1E",
      colorInputText: "#F5F6F7",
      borderRadius: "0.875rem",
      fontFamily: "inherit",
    },
    elements: {
      rootBox: "w-full",
      cardBox: "w-full shadow-none",
      card: "w-full shadow-none bg-transparent p-0 border-none",
      header: "items-start text-left p-0 mb-6",
      headerTitle: "text-3xl font-semibold tracking-tight text-[#F5F6F7] font-sans text-left",
      headerSubtitle: "text-sm text-[#A4A9B1] font-sans text-left mt-1",
      socialButtonsBlockButton:
        "w-full h-11 rounded-xl border border-[#272B31] bg-[#171A1E] text-sm font-medium text-[#F5F6F7]",
      socialButtonsBlockButtonText: "font-medium text-sm text-[#F5F6F7]",
      dividerRow: "my-6",
      dividerText: "text-xs text-[#747B85] uppercase tracking-widest bg-[#0B0C0E] px-3",
      dividerLine: "bg-[#272B31]",
      formFieldLabel: "text-xs font-medium text-[#A4A9B1] tracking-wide mb-1.5",
      formFieldInput:
        "h-11 w-full rounded-xl bg-[#171A1E] border border-[#272B31] px-4 text-sm text-[#F5F6F7] placeholder:text-[#747B85] focus:outline-none focus:border-[#E7B66F] focus:ring-1 focus:ring-[#E7B66F] transition-all",
      formButtonPrimary:
        "w-full h-11 rounded-full bg-[#E7B66F] text-sm font-semibold text-[#1A1408]",
      footer: "!hidden",
      footerAction: "!hidden",
      identityPreviewText: "text-sm font-medium text-[#F5F6F7]",
      identityPreviewEditButton:
        "text-xs text-[#E7B66F] hover:underline cursor-pointer",
      formFieldErrorText: "text-xs text-red-600 mt-1 font-mono",
      alertText: "text-xs text-red-700 font-mono",
    },
  };

  return (
    <div className="w-full min-h-screen bg-[#0B0C0E] text-[#F5F6F7] flex flex-col justify-between p-6 sm:p-10 lg:p-12">
      {/* Top Bar: Brand Logo & Segmented Pill Toggle */}
      <header className="flex items-center justify-between w-full">
        <AutoUGCLogo
          className="flex items-center gap-2.5"
          textClassName="text-xl font-semibold tracking-tight text-[#F5F6F7]"
        />

        {/* Pill Segmented Control: [ Sign in | Create account ] */}
        <nav
          aria-label="Authentication mode"
          className="flex items-center bg-[#171A1E] p-1 rounded-full border border-[#272B31]"
        >
          <Link
            href={mode === "sign-in" ? "#" : toggleSignInUrl}
            className={`px-4 py-1.5 rounded-full text-xs font-medium transition-all ${
              mode === "sign-in"
                ? "bg-[#E7B66F] text-[#1A1408]"
                : "text-[#A4A9B1] hover:text-[#F5F6F7]"
            }`}
          >
            Sign in
          </Link>
          <Link
            href={mode === "sign-up" ? "#" : toggleSignUpUrl}
            className={`px-4 py-1.5 rounded-full text-xs font-medium transition-all ${
              mode === "sign-up"
                ? "bg-[#E7B66F] text-[#1A1408]"
                : "text-[#A4A9B1] hover:text-[#F5F6F7]"
            }`}
          >
            Create account
          </Link>
        </nav>
      </header>

      {/* Main Centered Form Container */}
      <main className="w-full max-w-[400px] mx-auto my-auto py-8">
        {mode === "sign-in" ? (
          <SignIn
            routing="path"
            path="/sign-in"
            signUpUrl={toggleSignUpUrl}
            fallbackRedirectUrl={targetRedirect}
            forceRedirectUrl={redirectQuery ? targetRedirect : undefined}
            appearance={autougcClerkAppearance}
          />
        ) : (
          <SignUp
            routing="path"
            path="/sign-up"
            signInUrl={toggleSignInUrl}
            fallbackRedirectUrl={targetRedirect}
            forceRedirectUrl={redirectQuery ? targetRedirect : undefined}
            appearance={autougcClerkAppearance}
          />
        )}

        {/* Terms & Privacy Notice */}
        <p className="text-center text-xs text-neutral-500 leading-relaxed mt-6">
          By continuing you agree to Tikreels&apos;{" "}
          <Link
            href="/terms"
            className="underline underline-offset-2 hover:text-[#F5F6F7] transition-colors"
          >
            Terms
          </Link>{" "}
          and{" "}
          <Link
            href="/privacy"
            className="underline underline-offset-2 hover:text-[#F5F6F7] transition-colors"
          >
            Privacy policy
          </Link>
          .
        </p>
      </main>

      {/* Footer Support Info */}
      <footer className="w-full flex items-center justify-between text-xs text-[#747B85] pt-4 border-t border-[#272B31]">
        <span>Tikreels</span>
        <div className="flex items-center gap-2">
          <span>Need help?</span>
          <a
            href="mailto:support@autougc.com"
            className="hover:text-neutral-800 transition-colors underline underline-offset-2"
          >
            support@autougc.com
          </a>
        </div>
      </footer>
    </div>
  );
}
