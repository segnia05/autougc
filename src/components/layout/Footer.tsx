import { SiteFooter } from "@/components/marketing/site-footer";
import { CookiePreferencesFooterButton } from "@/components/compliance/CookiePreferencesFooterButton";

export function Footer() {
  return (
    <div className="bg-[#0B0C0E]">
      <SiteFooter />
      <div className="mx-auto flex max-w-[1440px] justify-end px-5 pb-6 md:px-7 lg:px-10 xl:px-14">
        <CookiePreferencesFooterButton />
      </div>
    </div>
  );
}
