"use client";

import React, { useState } from "react";
import { SiteHeader } from "@/components/marketing/site-header";
import { SiteFooter } from "@/components/marketing/site-footer";

const categories = [
  { id: "ad_strategy", label: "Library" },
  { id: "custom_creator", label: "Studio" },
  { id: "enterprise_bulk", label: "Publishing" },
  { id: "billing", label: "Billing" },
  { id: "feedback", label: "Something else" },
] as const;

type InquiryCategory = (typeof categories)[number]["id"];

export default function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [category, setCategory] = useState<InquiryCategory>("billing");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setIsSubmitting(true);
    setErrorMessage(null);
    setSuccess(null);

    try {
      const response = await fetch("/api/v1/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          category,
          subject: subject.trim(),
          message: message.trim(),
        }),
      });
      const data = await response.json();
      if (!response.ok || !data.success) {
        setErrorMessage(data.error || "The message could not be sent.");
        return;
      }
      setSuccess(data.message || "Message received.");
      setSubject("");
      setMessage("");
    } catch {
      setErrorMessage("The message could not be sent. Email support@autougc.com.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#0B0C0E] text-[#F5F6F7]">
      <SiteHeader />
      <main className="mx-auto w-full max-w-3xl flex-1 px-6 py-16">
        <p className="text-[12px] font-semibold uppercase tracking-[0.16em] text-[#E7B66F]">Contact</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight">Contact Tikreels.</h1>
        <p className="mt-3 max-w-xl text-sm leading-7 text-[#A4A9B1]">
          Questions about a plan, a clip, Studio, or a publish. This form records the message. It does not change your plan or your allowance.
        </p>

        <form onSubmit={handleSubmit} className="mt-10 space-y-5 rounded-[16px] border border-[#272B31] bg-[#171A1E] p-6 sm:p-8">
          <div className="grid gap-5 sm:grid-cols-2">
            <label className="block text-sm">
              <span className="text-[#A4A9B1]">Name</span>
              <input required minLength={2} value={name} onChange={(event) => setName(event.target.value)} className="mt-2 h-11 w-full rounded-[10px] border border-[#272B31] bg-[#111316] px-3 text-[#F5F6F7] outline-none focus:border-[#E7B66F]" />
            </label>
            <label className="block text-sm">
              <span className="text-[#A4A9B1]">Email</span>
              <input required type="email" value={email} onChange={(event) => setEmail(event.target.value)} className="mt-2 h-11 w-full rounded-[10px] border border-[#272B31] bg-[#111316] px-3 text-[#F5F6F7] outline-none focus:border-[#E7B66F]" />
            </label>
          </div>
          <label className="block text-sm">
            <span className="text-[#A4A9B1]">Topic</span>
            <select value={category} onChange={(event) => setCategory(event.target.value as InquiryCategory)} className="mt-2 h-11 w-full rounded-[10px] border border-[#272B31] bg-[#111316] px-3 text-[#F5F6F7] outline-none focus:border-[#E7B66F]">
              {categories.map((item) => (
                <option key={item.id} value={item.id}>{item.label}</option>
              ))}
            </select>
          </label>
          <label className="block text-sm">
            <span className="text-[#A4A9B1]">Subject</span>
            <input required minLength={3} value={subject} onChange={(event) => setSubject(event.target.value)} className="mt-2 h-11 w-full rounded-[10px] border border-[#272B31] bg-[#111316] px-3 text-[#F5F6F7] outline-none focus:border-[#E7B66F]" />
          </label>
          <label className="block text-sm">
            <span className="text-[#A4A9B1]">Message</span>
            <textarea required minLength={10} rows={6} value={message} onChange={(event) => setMessage(event.target.value)} className="mt-2 w-full rounded-[10px] border border-[#272B31] bg-[#111316] px-3 py-3 text-[#F5F6F7] outline-none focus:border-[#E7B66F]" />
          </label>
          {errorMessage ? <p className="text-sm text-[#E07A6A]" role="alert">{errorMessage}</p> : null}
          {success ? <p className="text-sm text-[#7DCEA0]" role="status">{success}</p> : null}
          <button type="submit" disabled={isSubmitting} className="inline-flex h-12 items-center rounded-full bg-[#E7B66F] px-6 text-sm font-semibold text-[#1A1408] disabled:opacity-60">
            {isSubmitting ? "Sending" : "Send message"}
          </button>
        </form>
      </main>
      <SiteFooter />
    </div>
  );
}
