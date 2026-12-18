import { PlanCheckout } from "@/components/billing/PlanCheckout";
import { allowanceRules, memberships } from "@/lib/marketing/pricing";

export function PricingSection() {
  const plans = [memberships.lifetime, memberships.monthly];
  return (
    <section id="pricing" className="border-t border-[#272B31] bg-[#111316]">
      <div className="mx-auto max-w-[1440px] px-5 py-20 md:px-7 lg:px-10 xl:px-14">
        <p className="text-[13px] font-medium text-[#E7B66F]">Membership</p>
        <h2 className="mt-3 max-w-xl text-[34px] font-semibold leading-tight tracking-tight text-[#F5F6F7] sm:text-[40px]">Pay once. Or subscribe.</h2>
        <p className="mt-3 max-w-xl text-sm leading-6 text-[#A4A9B1]">You get the reaction videos and post them. Lifetime is $149.99. Monthly is $50.</p>
        <div className="mt-10 grid gap-4 lg:grid-cols-3">
          {plans.map((plan) => (
            <article key={plan.id} className={`rounded-[18px] border bg-[#14171B] p-6 ${plan.id === "monthly" ? "border-[#E7B66F] shadow-[0_0_0_1px_rgba(231,182,111,0.35)]" : "border-[#2A2F36]"}`}>
              <h3 className="text-lg font-semibold text-[#F5F6F7]">{plan.name}</h3>
              <p className="mt-4 text-[40px] font-semibold tracking-tight text-[#F5F6F7]">{plan.price}</p>
              <p className="text-sm text-[#A4A9B1]">{plan.cadence}</p>
              <p className="mt-3 text-sm leading-6 text-[#A4A9B1]">{plan.summary}</p>
              <ul className="mt-5 space-y-2.5 text-sm leading-6 text-[#F5F6F7]">
                {plan.points.map((point) => (
                  <li key={point} className="flex gap-2">
                    <span className="mt-0.5 text-[#E7B66F]" aria-hidden="true">✓</span>
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
              <PlanCheckout plan={plan.id} className="mt-6 h-11 w-full rounded-full bg-white text-sm font-semibold text-[#111316] disabled:opacity-60">
                {plan.id === "lifetime" ? "Get Lifetime" : "Get Monthly"}
              </PlanCheckout>
            </article>
          ))}
          <article className="rounded-[16px] border border-[#272B31] bg-[#0B0C0E] p-6">
            <h3 className="text-lg font-semibold text-[#F5F6F7]">{memberships.pack.name}</h3>
            <p className="mt-4 text-[40px] font-semibold tracking-tight text-[#F5F6F7]">{memberships.pack.price}</p>
            <p className="text-sm text-[#A4A9B1]">{memberships.pack.cadence}</p>
            <p className="mt-3 text-sm leading-6 text-[#A4A9B1]">{memberships.pack.summary}</p>
            <ul className="mt-5 space-y-2.5 text-sm leading-6 text-[#F5F6F7]">
              {memberships.pack.points.map((point) => (
                <li key={point} className="flex gap-2">
                  <span className="mt-0.5 text-[#E7B66F]" aria-hidden="true">✓</span>
                  <span>{point}</span>
                </li>
              ))}
            </ul>
            <p className="mt-6 text-sm leading-6 text-[#A4A9B1]">Packs are bought from a published release after you have Lifetime. There is no separate checkout until a pack exists.</p>
          </article>
        </div>
        <div className="mt-8 rounded-[16px] border border-[#272B31] p-6">
          <h3 className="text-base font-semibold text-[#F5F6F7]">Weekly allowance</h3>
          <ul className="mt-3 space-y-2 text-sm leading-6 text-[#A4A9B1]">
            {allowanceRules.map((rule) => <li key={rule}>{rule}</li>)}
          </ul>
        </div>
      </div>
    </section>
  );
}
