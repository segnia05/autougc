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
      colorPrimary: "#171717",
      colorText: "#171717",
      colorBackground: "transparent",
      colorInputBackground: "#FFFFFF",
      colorInputText: "#171717",
      borderRadius: "0.875rem",
      fontFamily: "inherit",
    },
    elements: {
      rootBox: "w-full",
      cardBox: "w-full shadow-none",
      card: "w-full shadow-none bg-transparent p-0 border-none",
      header: "items-start text-left p-0 mb-6",
      headerTitle: "text-3xl font-semibold tracking-tight text-neutral-950 font-sans text-left",
      headerSubtitle: "text-sm text-neutral-500 font-sans text-left mt-1",
      socialButtonsBlockButton:
        "w-full h-11 rounded-xl border border-[#E2DFD8] bg-white text-sm font-medium text-neutral-800",
      socialButtonsBlockButtonText: "font-medium text-sm text-neutral-800",
      dividerRow: "my-6",
      dividerText: "text-xs text-neutral-400 font-mono uppercase tracking-widest bg-[#F7F7F5] px-3",
      dividerLine: "bg-[#E5E2DC]",
      formFieldLabel: "text-xs font-medium text-neutral-700 tracking-wide mb-1.5",
      formFieldInput:
        "h-11 w-full rounded-xl bg-white border border-[#E5E2DC] px-4 text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:border-neutral-900 focus:ring-1 focus:ring-neutral-900 transition-all",
      formButtonPrimary:
        "w-full h-11 rounded-xl bg-[#1A1918] text-sm font-medium text-white",
      footer: "!hidden",
      footerAction: "!hidden",
      identityPreviewText: "text-sm font-medium text-neutral-900",
      identityPreviewEditButton:
        "text-xs font-mono text-[#6D5CE7] hover:underline cursor-pointer",
      formFieldErrorText: "text-xs text-red-600 mt-1 font-mono",
      alertText: "text-xs text-red-700 font-mono",
    },
  };

  return (
    <div className="w-full min-h-screen bg-[#F7F7F5] flex flex-col justify-between p-6 sm:p-10 lg:p-12">
      {/* Top Bar: Brand Logo & Segmented Pill Toggle */}
      <header className="flex items-center justify-between w-full">
        <AutoUGCLogo
          className="flex items-center gap-2.5"
          textClassName="text-xl font-medium tracking-tight text-neutral-900 font-serif"
        />

        {/* Pill Segmented Control: [ Sign in | Create account ] */}
        <nav
          aria-label="Authentication mode"
          className="flex items-center bg-[#E7E7E4] p-1 rounded-full border border-[#E5E2DC]"
        >
          <Link
            href={mode === "sign-in" ? "#" : toggleSignInUrl}
            className={`px-4 py-1.5 rounded-full text-xs font-medium transition-all ${
              mode === "sign-in"
                ? "bg-white text-neutral-900 shadow-xs"
                : "text-neutral-500 hover:text-neutral-900"
            }`}
          >
            Sign in
          </Link>
          <Link
            href={mode === "sign-up" ? "#" : toggleSignUpUrl}
            className={`px-4 py-1.5 rounded-full text-xs font-medium transition-all ${
              mode === "sign-up"
                ? "bg-white text-neutral-900 shadow-xs"
                : "text-neutral-500 hover:text-neutral-900"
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
          By continuing you agree to AutoUGC&apos;s{" "}
          <Link
            href="/terms"
            className="underline underline-offset-2 hover:text-neutral-900 transition-colors"
          >
            Terms
          </Link>{" "}
          and{" "}
          <Link
            href="/privacy"
            className="underline underline-offset-2 hover:text-neutral-900 transition-colors"
          >
            Privacy policy
          </Link>
          .
        </p>
      </main>

      {/* Footer Support Info */}
      <footer className="w-full flex items-center justify-between text-xs text-neutral-400 font-mono pt-4 border-t border-[#E7E7E4]">
        <span>AutoUGC Studio</span>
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
