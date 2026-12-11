"use client";

import { useRef, useState } from "react";
import {
  CATEGORY_LABELS,
  COMPLAINT_CATEGORIES,
} from "@/lib/complaint-config";

const fieldClass =
  "mt-1.5 w-full rounded-lg border border-[#d9d8cf] bg-white px-3 py-2.5 text-sm text-[#242824] outline-none transition focus:border-[#176b45] focus:ring-2 focus:ring-[#176b45]/10 sm:mt-2 sm:py-3";

export function ComplaintSubmissionForm({ locale }: { locale: "en" | "bn" }) {
  const formRef = useRef<HTMLFormElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [referenceId, setReferenceId] = useState("");
  const [started, setStarted] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setReferenceId("");

    const form = event.currentTarget;

    setBusy(true);
    try {
      const response = await fetch("/api/complaints", {
        method: "POST",
        body: new FormData(form),
      });
      const result = (await response.json()) as { referenceId?: string; error?: string };
      if (!response.ok || !result.referenceId) {
        throw new Error(result.error || "Unable to submit your complaint.");
      }
      setReferenceId(result.referenceId);
      formRef.current?.reset();
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (submissionError) {
      setError(
        submissionError instanceof Error
          ? submissionError.message
          : "Unable to submit your complaint.",
      );
    } finally {
      setBusy(false);
    }
  }

  if (referenceId) {
    return (
      <section className="rounded-xl border border-[#b8d3c2] bg-[#f4faf6] p-4 sm:p-8" aria-live="polite">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#176b45]">
          Submission complete
        </p>
        <h2 className="mt-3 font-heading text-2xl text-[#124c36] sm:text-3xl">
          Thank You for Sharing Your Concern
        </h2>
        <p className="mt-4 max-w-2xl text-sm leading-7 text-[#4f5952]">
          Your complaint has been successfully submitted for administrative review.
          We appreciate you taking the time to bring this matter to our attention.
        </p>
        <div className="mt-6 border-l-4 border-[#176b45] bg-white px-5 py-4">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#69716b]">
            Complaint reference ID
          </p>
          <p className="mt-2 select-all font-mono text-lg font-semibold text-[#124c36]">
            {referenceId}
          </p>
          <p className="mt-2 text-xs leading-5 text-[#69716b]">
            Please keep this reference ID for your records. It does not reveal your identity.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setReferenceId("")}
          className="mt-6 rounded-lg border border-[#176b45] px-4 py-2 text-sm font-semibold text-[#176b45]"
        >
          Submit another complaint
        </button>
      </section>
    );
  }

  if (!started) {
    return (
      <section className="space-y-4 sm:space-y-6" aria-labelledby="complaint-terms-heading">
        <div className="rounded-xl border border-[#d9d8cf] bg-[#f7f5ef] p-4 sm:p-6">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#176b45]">
            Review before continuing
          </p>
          <h2 id="complaint-terms-heading" className="mt-2 font-heading text-xl text-[#124c36] sm:text-2xl">
            Reporting Rules and Terms
          </h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-xs leading-6 text-[#59615b] sm:mt-4 sm:space-y-3 sm:text-sm sm:leading-7">
            <li>Describe what happened clearly, factually, and in your own words.</li>
            <li>Include the date, location, and relevant roles when you know them.</li>
            <li className="hidden sm:list-item">Clearly distinguish your personal experience from information you heard from others.</li>
            <li className="hidden sm:list-item">Do not include unsupported accusations, insults, offensive language, or unnecessary personal information.</li>
            <li className="hidden sm:list-item">Formal language and supporting evidence are not required.</li>
            <li className="hidden sm:list-item">Do not submit a complaint on behalf of someone else without clearly stating that fact.</li>
          </ul>
        </div>

        <div className="rounded-xl border border-[#e2d7b6] bg-[#fffaf0] p-4 sm:p-6">
          <h3 className="font-heading text-lg text-[#684e16] sm:text-xl">Privacy and submission terms</h3>
          <p className="mt-2 text-xs leading-6 text-[#6b6047] sm:mt-3 sm:text-sm sm:leading-7">
            This form does not request your name, phone number, email address,
            account identity, student ID, or registration ID. Complaint records
            are available only to authorized administrators. Standard hosting and
            security systems may process technical request data to protect the
            service, but that data is not added to the complaint record. Absolute
            anonymity cannot be guaranteed across every external network or device.
          </p>
          <p className="mt-2 hidden text-sm leading-7 text-[#6b6047] sm:block sm:mt-3">
            By continuing, you confirm that the information you provide is accurate
            to the best of your knowledge and that you will avoid unnecessary
            personal information.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setStarted(true)}
          className="min-h-12 w-full rounded-lg bg-[#176b45] px-5 py-3 text-sm font-semibold text-white sm:w-auto sm:px-6"
        >
          I Understand — Start Anonymous Complaint
        </button>
      </section>
    );
  }

  return (
    <form ref={formRef} onSubmit={submit} className="space-y-4 sm:space-y-6" noValidate={false}>
      <div className="hidden" aria-hidden="true">
        <label>
          Website
          <input name="website" type="text" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 sm:gap-5">
        <label className="text-sm font-medium text-[#303830]">
          Complaint Category <span className="text-[#9a2f24]">*</span>
          <select name="category" required defaultValue="" className={fieldClass}>
            <option value="" disabled>Select a category</option>
            {COMPLAINT_CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {CATEGORY_LABELS[category]}
              </option>
            ))}
          </select>
        </label>

        <label className="text-sm font-medium text-[#303830]">
          Complaint Subject <span className="text-[#9a2f24]">*</span>
          <input name="subject" required minLength={5} maxLength={160} className={fieldClass} />
        </label>
      </div>

      <label className="block text-sm font-medium text-[#303830]">
        Detailed Description <span className="text-[#9a2f24]">*</span>
        <textarea
          name="description"
          required
          minLength={20}
          maxLength={5000}
          rows={6}
          className={fieldClass}
          aria-describedby="description-help"
        />
        <span id="description-help" className="mt-2 block text-xs font-normal leading-5 text-[#69716b]">
          Describe the incident factually. A minimum of 20 characters is required.
        </span>
      </label>

      <div className="grid gap-4 sm:grid-cols-2 sm:gap-5">
        <label className="text-sm font-medium text-[#303830]">
          Location / Department
          <input name="locationDepartment" maxLength={180} className={fieldClass} />
        </label>
        <label className="text-sm font-medium text-[#303830]">
          Date of Incident
          <input
            name="incidentDate"
            type="date"
            max={new Date().toISOString().slice(0, 10)}
            className={fieldClass}
          />
        </label>
      </div>

      <label className="block text-sm font-medium text-[#303830]">
        Relevant People or Positions Involved
        <textarea name="involvedPeople" maxLength={1000} rows={3} className={fieldClass} />
      </label>

      <label className="block text-sm font-medium text-[#303830]">
        Additional Information
        <textarea name="additionalInfo" maxLength={2000} rows={4} className={fieldClass} />
      </label>

      {error ? (
        <p role="alert" className="rounded-lg border border-[#e5bcb5] bg-[#fff7f5] px-4 py-3 text-sm text-[#82291f]">
          {error}
        </p>
      ) : null}

      <div className="border-t border-[#d9d8cf] pt-5 sm:pt-6">
        <button
          type="submit"
          disabled={busy}
          className="min-h-11 w-full rounded-lg bg-[#176b45] px-5 py-3 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto sm:px-6"
        >
          {busy ? "Submitting securely…" : "Submit Anonymous Complaint"}
        </button>
        <p className="mt-3 text-xs leading-5 text-[#69716b]">
          No account or contact information is required. Please avoid including unnecessary personal information.
        </p>
      </div>
    </form>
  );
}
