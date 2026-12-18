import { AuthenticateWithRedirectCallback } from "@clerk/nextjs";

export default function SSOCallbackPage() {
  return (
    <div className="min-h-screen bg-[#171A1E] flex flex-col items-center justify-center p-4">
      <div className="flex flex-col items-center gap-3">
        <div className="w-8 h-8 rounded-full border-2 border-[#272B31] border-t-[#E7B66F] animate-spin" />
        <p className="text-xs font-medium text-[#A4A9B1] uppercase tracking-wider">
          Authenticating with Tikreels...
        </p>
      </div>
      <AuthenticateWithRedirectCallback />
    </div>
  );
}
