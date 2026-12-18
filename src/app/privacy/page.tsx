import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata({
  title: "Tikreels Privacy Policy for Accounts",
  description: "What Tikreels stores for your account, projects, connected TikTok or Instagram account, and payments.",
  path: "/privacy",
});

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-[#0B0C0E] text-[#F5F6F7] flex flex-col">
      <Navbar />
      <main className="flex-1 max-w-4xl mx-auto px-4 sm:px-6 py-16">
        <p className="text-[12px] font-semibold uppercase tracking-[0.16em] text-[#E7B66F]">Privacy</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight">Privacy policy.</h1>
        <p className="mt-3 text-sm text-[#A4A9B1]">Last updated December 18, 2026.</p>

        <div className="mt-10 space-y-8 text-sm leading-7 text-[#A4A9B1]">
          <section>
            <h2 className="text-base font-semibold text-[#F5F6F7]">Account</h2>
            <p className="mt-2">Sign-in is handled by Clerk. Tikreels stores the account identifier, email, organization, plan, and weekly allowance needed to run the library and Studio.</p>
          </section>
          <section>
            <h2 className="text-base font-semibold text-[#F5F6F7]">Projects</h2>
            <p className="mt-2">When you edit a clip, Tikreels stores the project, the words you placed, and the export status. Studio does not create a voice track.</p>
          </section>
          <section>
            <h2 className="text-base font-semibold text-[#F5F6F7]">Connected accounts</h2>
            <p className="mt-2">If you connect TikTok or Instagram, Tikreels stores the connection required to schedule a post. YouTube posting from Tikreels is not available. You can disconnect an account from settings.</p>
          </section>
          <section>
            <h2 className="text-base font-semibold text-[#F5F6F7]">Payments</h2>
            <p className="mt-2">When checkout is configured, the payment provider processes the card. Tikreels stores the plan, the amount, and the payment event. It does not store card numbers. Opening the checkout page does not create a plan.</p>
          </section>
          <section>
            <h2 className="text-base font-semibold text-[#F5F6F7]">Contact</h2>
            <p className="mt-2">
              Privacy questions can go to{" "}
              <a className="text-[#E7B66F] underline" href="mailto:support@autougc.com">support@autougc.com</a>
              {" "}or the contact form. Tikreels does not sell account data.
            </p>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
}
