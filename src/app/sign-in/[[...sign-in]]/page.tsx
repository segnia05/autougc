import { Metadata } from "next";
import { AuthSplitLayout } from "@/components/auth/AuthSplitLayout";

export const metadata: Metadata = {
  title: "Sign in to Your Tikreels Account",
  description: "Sign in to pick a reaction clip, add your offer, and export a video.",
  robots: { index: false, follow: false },
};

export default function SignInPage() {
  return <AuthSplitLayout mode="sign-in" />;
}
