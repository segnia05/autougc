import { Metadata } from "next";
import { AuthSplitLayout } from "@/components/auth/AuthSplitLayout";

export const metadata: Metadata = {
  title: "Sign in · AutoUGC",
  description: "Sign in to your reaction library and Studio.",
};

export default function SignInPage() {
  return <AuthSplitLayout mode="sign-in" />;
}
