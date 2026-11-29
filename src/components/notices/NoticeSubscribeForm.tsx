"use client";

import { useState, type FormEvent } from "react";
import type { Locale } from "@/i18n/config";

type Props = {
  locale: Locale;
};

const COPY = {
  en: {
    eyebrow: "Stay informed",
    heading: "Get new notices by email",
    description:
      "Subscribe for official school notices and important updates. Unsubscribe at any time.",
    email: "Email address",
    consent: "I agree to receive notice emails from K C Model School & College.",
    button: "Subscribe",
    submitting: "Subscribing…",
    success:
      "You are subscribed. A confirmation email is on its way; use its unsubscribe button if you change your mind.",
    confirmationError:
      "Your subscription is active, but we couldn't send the confirmation email. Please try again later.",
    error: "Subscription is temporarily unavailable. Please try again later.",
    invalid: "Enter a valid email address and agree to receive notices.",
  },
  bn: {
    eyebrow: "সর্বশেষ খবর জানুন",
    heading: "ইমেইলে নতুন নোটিশ পান",
    description:
      "প্রতিষ্ঠানের গুরুত্বপূর্ণ নোটিশ ও আপডেট পেতে সাবস্ক্রাইব করুন। যেকোনো সময় আনসাবস্ক্রাইব করতে পারবেন।",
    email: "ইমেইল ঠিকানা",
    consent: "আমি কে সি মডেল স্কুল অ্যান্ড কলেজের নোটিশ ইমেইল পেতে সম্মত।",
    button: "সাবস্ক্রাইব",
    submitting: "সাবস্ক্রাইব হচ্ছে…",
    success:
      "আপনার সাবস্ক্রিপশন সম্পন্ন হয়েছে। নিশ্চিতকরণ ইমেইল পাঠানো হয়েছে; পরে চাইলে সেখানকার আনসাবস্ক্রাইব বোতাম ব্যবহার করুন।",
    confirmationError:
      "আপনার সাবস্ক্রিপশন সক্রিয় হয়েছে, কিন্তু নিশ্চিতকরণ ইমেইল পাঠানো যায়নি। অনুগ্রহ করে পরে আবার চেষ্টা করুন।",
    error: "এই মুহূর্তে সাবস্ক্রিপশন সম্ভব হচ্ছে না। অনুগ্রহ করে পরে আবার চেষ্টা করুন।",
    invalid: "সঠিক ইমেইল ঠিকানা দিন এবং নোটিশ পাওয়ার সম্মতি দিন।",
  },
} as const;

export function NoticeSubscribeForm({ locale }: Props) {
  const copy = COPY[locale];
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  const [failed, setFailed] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    setPending(true);
    setMessage("");
    setFailed(false);

    try {
      const response = await fetch("/api/notices/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: formData.get("email"),
          consent: formData.get("consent") === "on",
        }),
      });
      const result = (await response.json()) as {
        error?: string;
        subscriptionSaved?: boolean;
        confirmationEmailSent?: boolean;
      };
      if (!response.ok) {
        setFailed(true);
        setMessage(
          response.status === 400
            ? copy.invalid
            : result.subscriptionSaved
              ? copy.confirmationError
              : result.error || copy.error,
        );
        return;
      }

      if (!result.confirmationEmailSent) {
        setFailed(true);
        setMessage(copy.error);
        return;
      }

      form.reset();
      setMessage(copy.success);
    } catch {
      setFailed(true);
      setMessage(copy.error);
    } finally {
      setPending(false);
    }
  }

  return (
    <section
      aria-labelledby="notice-subscribe-heading"
      className="mt-10 rounded-2xl border border-[#d6e1d7] bg-[#edf3ed] p-5 sm:p-7"
    >
      <div className="grid gap-6 md:grid-cols-[1fr_auto] md:items-center">
        <div>
          <p className="text-xs font-bold uppercase tracking-[.17em] text-[#176b45]">
            {copy.eyebrow}
          </p>
          <h2
            id="notice-subscribe-heading"
            className="mt-2 font-heading text-2xl leading-tight text-[#173c2e] sm:text-3xl"
          >
            {copy.heading}
          </h2>
          <p className="mt-2 max-w-xl text-sm leading-6 text-[#5d6c63]">
            {copy.description}
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="grid w-full gap-3 md:max-w-[430px]"
        >
          <label className="grid gap-1.5 text-xs font-semibold text-[#46564b]">
            {copy.email}
            <input
              type="email"
              name="email"
              autoComplete="email"
              maxLength={254}
              required
              className="min-h-11 rounded-md border border-[#c7d3c8] bg-white px-3 text-sm text-[#24352c] outline-none focus:border-[#176b45] focus:ring-2 focus:ring-[#176b45]/15"
            />
          </label>
          <label className="flex items-start gap-2 text-xs leading-5 text-[#53645a]">
            <input
              type="checkbox"
              name="consent"
              required
              className="mt-1 accent-[#176b45]"
            />
            <span>{copy.consent}</span>
          </label>
          <button
            type="submit"
            disabled={pending}
            className="min-h-11 w-fit rounded-md bg-[#176b45] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#125438] disabled:cursor-wait disabled:opacity-60"
          >
            {pending ? copy.submitting : copy.button}
          </button>
          <p
            aria-live="polite"
            className={`min-h-5 text-sm ${failed ? "text-red-700" : "text-[#176b45]"}`}
          >
            {message}
          </p>
        </form>
      </div>
    </section>
  );
}
