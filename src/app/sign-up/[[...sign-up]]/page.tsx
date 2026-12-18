import { Metadata } from "next";
import { AuthSplitLayout } from "@/components/auth/AuthSplitLayout";

export const metadata: Metadata = {
  title: "Create Your Tikreels Account",
  description: "Create an account to post reaction videos for your SaaS, website, or app.",
  robots: { index: false, follow: false },
};

export default function SignUpPage() {
  return <AuthSplitLayout mode="sign-up" />;
}
