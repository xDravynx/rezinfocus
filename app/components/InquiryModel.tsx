"use client";

import React, { useEffect, useState } from "react";
import { X, CheckCircle2 } from "lucide-react";

const SERVICES = [
  "General Inquiry",
  "Commercial & Branding",
  "Event & Wedding Coverage",
  "Creative Portraiture",
  "Minis",
];

type Status = "idle" | "sending" | "success" | "error";

interface InquiryModalProps {
  initialService: string;
  onClose: () => void;
}

const inputClass =
  "w-full bg-zinc-950 border border-zinc-700 rounded-sm px-4 py-2.5 text-stone-200 focus:outline-none focus:border-purple-600 focus:ring-1 focus:ring-purple-600 transition-colors";

// Render this only while open ({isModalOpen && <InquiryModal ... />}),
// so the form state resets every time it's reopened.
export default function InquiryModal({ initialService, onClose }: InquiryModalProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [service, setService] = useState(initialService);
  const [details, setDetails] = useState("");
  const [website, setWebsite] = useState(""); // honeypot
  const [status, setStatus] = useState<Status>("idle");
  const [errorMessage, setErrorMessage] = useState("");

  // Close on Escape
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (status === "sending") return;

    setStatus("sending");
    setErrorMessage("");

    try {
      const res = await fetch("/api/inquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, service, details, website }),
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setErrorMessage(data.error || "Something went wrong. Please try again.");
        setStatus("error");
        return;
      }
      setStatus("success");
    } catch {
      setErrorMessage("Network error. Check your connection and try again.");
      setStatus("error");
    }
  };

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="inquiry-title"
        className="bg-zinc-900 border border-zinc-800 w-full max-w-lg rounded-sm shadow-2xl relative animate-in fade-in zoom-in duration-200 max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute top-4 right-4 text-stone-400 hover:text-white transition-colors"
        >
          <X className="h-6 w-6" />
        </button>

        <div className="p-8">
          {status === "success" ? (
            <div className="text-center py-8 space-y-4" role="status">
              <CheckCircle2 className="h-12 w-12 text-purple-500 mx-auto" />
              <h3 id="inquiry-title" className="text-2xl font-bold text-stone-100">
                Inquiry sent
              </h3>
              <p className="text-stone-400 text-sm">
                Thanks, {name.split(" ")[0]}. I'll reply to {email} within 48 hours.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-4 bg-stone-100 hover:bg-stone-300 text-zinc-950 px-6 py-2.5 rounded-sm font-bold tracking-wide transition-colors"
              >
                Close
              </button>
            </div>
          ) : (
            <>
              <h3 id="inquiry-title" className="text-2xl font-bold text-stone-100 mb-2">
                Start a Project
              </h3>
              <p className="text-stone-400 mb-6 text-sm">
                Fill out the form below and I'll get back to you within 48 hours.
              </p>

              <form className="space-y-4" onSubmit={handleSubmit}>
                <div>
                  <label htmlFor="inq-name" className="block text-sm font-medium text-stone-300 mb-1">
                    Name
                  </label>
                  <input
                    id="inq-name"
                    name="name"
                    type="text"
                    required
                    maxLength={100}
                    autoComplete="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className={inputClass}
                    placeholder="Jane Doe"
                  />
                </div>

                <div>
                  <label htmlFor="inq-email" className="block text-sm font-medium text-stone-300 mb-1">
                    Email
                  </label>
                  <input
                    id="inq-email"
                    name="email"
                    type="email"
                    required
                    maxLength={200}
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className={inputClass}
                    placeholder="jane@example.com"
                  />
                </div>

                <div>
                  <label htmlFor="inq-service" className="block text-sm font-medium text-stone-300 mb-1">
                    Service of Interest
                  </label>
                  <select
                    id="inq-service"
                    name="service"
                    value={service}
                    onChange={(e) => setService(e.target.value)}
                    className={`${inputClass} appearance-none`}
                  >
                    {SERVICES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="inq-details" className="block text-sm font-medium text-stone-300 mb-1">
                    Project Details
                  </label>
                  <textarea
                    id="inq-details"
                    name="details"
                    rows={4}
                    required
                    maxLength={5000}
                    value={details}
                    onChange={(e) => setDetails(e.target.value)}
                    className={`${inputClass} resize-none`}
                    placeholder="Tell me about your vision, timeline, and goals..."
                  />
                </div>

                {/* Honeypot: hidden from people, bots fill it in */}
                <div className="absolute -left-[9999px] h-0 w-0 overflow-hidden" aria-hidden="true">
                  <label htmlFor="inq-website">Website</label>
                  <input
                    id="inq-website"
                    name="website"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={website}
                    onChange={(e) => setWebsite(e.target.value)}
                  />
                </div>

                {status === "error" && (
                  <p role="alert" className="text-sm text-red-400">
                    {errorMessage}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={status === "sending"}
                  className="w-full bg-purple-800 hover:bg-purple-700 disabled:opacity-60 disabled:cursor-not-allowed text-stone-50 py-3 rounded-sm font-bold tracking-wide transition-colors mt-4"
                >
                  {status === "sending" ? "Sending..." : "Send Inquiry"}
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
