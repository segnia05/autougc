import { Metadata } from "next";
import { AuthSplitLayout } from "@/components/auth/AuthSplitLayout";

export const metadata: Metadata = {
  title: "Create account · AutoUGC",
  description: "Create an account to use the reaction library and Studio.",
};

export default function SignUpPage() {
  return <AuthSplitLayout mode="sign-up" />;
}
