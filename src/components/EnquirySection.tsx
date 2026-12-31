"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
} from "lucide-react";
import {
  hasAddress,
  hasAnyContact,
  hasEmail,
  hasEnquiryEndpoint,
  hasPhone,
  hasWhatsApp,
  siteConfig,
} from "@/config/site";
import { allServices } from "@/data/services";

interface EnquirySectionProps {
  selectedEventType: string;
  onEventTypeChange: (value: string) => void;
}

type SubmitState = "idle" | "submitting" | "unconfigured" | "success" | "error";

export function EnquirySection({
  selectedEventType,
  onEventTypeChange,
}: EnquirySectionProps) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [eventLocation, setEventLocation] = useState("");
  const [message, setMessage] = useState("");
  const [submitState, setSubmitState] = useState<SubmitState>("idle");
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    if (submitState === "success" || submitState === "error") {
      setSubmitState("idle");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedEventType]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage("");

    if (!hasEnquiryEndpoint) {
      setSubmitState("unconfigured");
      return;
    }

    setSubmitState("submitting");
    try {
      const response = await fetch(siteConfig.enquiryEndpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          name,
          phone,
          eventType: selectedEventType,
          eventDate,
          eventLocation,
          message,
        }),
      });

      if (!response.ok) {
        throw new Error("We could not send your enquiry right now.");
      }

      setSubmitState("success");
      setName("");
      setPhone("");
      setEventDate("");
      setEventLocation("");
      setMessage("");
      onEventTypeChange("");
    } catch (err) {
      setSubmitState("error");
      setErrorMessage(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again later."
      );
    }
  }

  const whatsappMessageLines = [
    `Hello ${siteConfig.name}, I would like to enquire about ${
      selectedEventType || "an upcoming event"
    }.`,
    name.trim() ? `Name: ${name.trim()}` : "",
    phone.trim() ? `Phone: ${phone.trim()}` : "",
    eventDate ? `Event Date: ${eventDate}` : "",
    eventLocation.trim() ? `Location: ${eventLocation.trim()}` : "",
    message.trim() ? `Details: ${message.trim()}` : "",
  ].filter(Boolean);

  const whatsappHref = hasWhatsApp
    ? `https://wa.me/${siteConfig.contact.whatsappNumber}?text=${encodeURIComponent(
        whatsappMessageLines.join("\n")
      )}`
    : "";

  return (
    <section
      id="contact"
      className="relative border-t border-gold-500/15 bg-navy-900 py-20 sm:py-28"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-32 bottom-0 h-96 w-96 rounded-full bg-maroon-800/20 blur-3xl"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Left column: Intro & conditional contact options */}
          <div className="lg:col-span-5">
            <p className="text-xs font-semibold tracking-[0.26em] text-gold-400 uppercase sm:text-sm">
              Contact &amp; Enquiry
            </p>
            <h2 className="mt-3 font-serif text-3xl font-bold leading-tight text-ivory-50 sm:text-4xl">
              Tell Us About Your Upcoming Celebration
            </h2>
            <div className="mt-5 h-0.5 w-20 bg-gradient-to-r from-gold-400 to-maroon-700" />
            <p className="mt-6 text-base leading-relaxed text-ivory-200">
              Share your event type, preferred date, location, and ideas using
              the enquiry form. Whether it&apos;s an intimate traditional
              ceremony or a grand celebration, we&apos;d love to hear what you
              are planning.
            </p>

            {hasAnyContact ? (
              <div className="mt-8 space-y-4">
                {hasPhone && (
                  <a
                    href={`tel:${siteConfig.contact.phoneHref}`}
                    className="royal-card flex items-center gap-4 rounded-xl p-4 text-ivory-100"
                  >
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gold-500/15 text-gold-300">
                      <Phone className="h-5 w-5" />
                    </span>
                    <div>
                      <p className="text-xs font-medium tracking-wider text-gold-400 uppercase">
                        Call Us
                      </p>
                      <p className="font-medium">
                        {siteConfig.contact.phoneDisplay ||
                          siteConfig.contact.phoneHref}
                      </p>
                    </div>
                  </a>
                )}

                {hasWhatsApp && (
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="royal-card flex items-center gap-4 rounded-xl p-4 text-ivory-100"
                  >
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gold-500/15 text-gold-300">
                      <MessageCircle className="h-5 w-5" />
                    </span>
                    <div>
                      <p className="text-xs font-medium tracking-wider text-gold-400 uppercase">
                        WhatsApp
                      </p>
                      <p className="font-medium">Chat on WhatsApp</p>
                    </div>
                  </a>
                )}

                {hasEmail && (
                  <a
                    href={`mailto:${siteConfig.contact.email}`}
                    className="royal-card flex items-center gap-4 rounded-xl p-4 text-ivory-100"
                  >
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gold-500/15 text-gold-300">
                      <Mail className="h-5 w-5" />
                    </span>
                    <div>
                      <p className="text-xs font-medium tracking-wider text-gold-400 uppercase">
                        Email
                      </p>
                      <p className="font-medium">{siteConfig.contact.email}</p>
                    </div>
                  </a>
                )}

                {hasAddress && (
                  <div className="royal-card flex items-start gap-4 rounded-xl p-4 text-ivory-100">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gold-500/15 text-gold-300">
                      <MapPin className="h-5 w-5" />
                    </span>
                    <div>
                      <p className="text-xs font-medium tracking-wider text-gold-400 uppercase">
                        Address
                      </p>
                      <p className="font-medium">{siteConfig.contact.address}</p>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="mt-8 rounded-2xl border border-gold-500/25 bg-navy-950/60 p-5 text-sm leading-relaxed text-ivory-300">
                <p className="font-semibold text-gold-300">
                  Direct contact options coming soon
                </p>
                <p className="mt-1.5">
                  Phone, WhatsApp, email, and address links are kept in{" "}
                  <code className="rounded bg-navy-800 px-1.5 py-0.5 text-xs text-ivory-100">
                    src/config/site.ts
                  </code>{" "}
                  and will appear here automatically once confirmed.
                </p>
              </div>
            )}
          </div>

          {/* Right column: Enquiry form */}
          <div className="lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              className="rounded-3xl border border-gold-500/25 bg-navy-950/85 p-6 shadow-2xl shadow-black/40 sm:p-8 lg:p-10"
            >
              {!hasEnquiryEndpoint && (
                <div
                  role="note"
                  className="mb-6 flex items-start gap-3 rounded-xl border border-gold-400/35 bg-maroon-900/35 p-4 text-sm text-ivory-100"
                >
                  <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-gold-300" />
                  <p>
                    <strong className="font-semibold text-gold-300">
                      Form setup pending:
                    </strong>{" "}
                    This enquiry form is ready for use once a submission
                    endpoint is connected in{" "}
                    <code className="rounded bg-navy-900 px-1.5 py-0.5 text-xs">
                      src/config/site.ts
                    </code>
                    .
                  </p>
                </div>
              )}

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="enquiry-name"
                    className="mb-2 block text-sm font-medium text-ivory-200"
                  >
                    Name <span className="text-gold-400">*</span>
                  </label>
                  <input
                    id="enquiry-name"
                    name="name"
                    type="text"
                    required
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    placeholder="Your full name"
                    className="w-full rounded-xl border border-gold-500/25 bg-navy-900 px-4 py-3 text-sm text-ivory-50 placeholder-ivory-400/60 transition-colors focus:border-gold-400 focus:outline-none focus:ring-2 focus:ring-gold-400/30"
                  />
                </div>

                <div>
                  <label
                    htmlFor="enquiry-phone"
                    className="mb-2 block text-sm font-medium text-ivory-200"
                  >
                    Phone number <span className="text-gold-400">*</span>
                  </label>
                  <input
                    id="enquiry-phone"
                    name="phone"
                    type="tel"
                    required
                    value={phone}
                    onChange={(event) => setPhone(event.target.value)}
                    placeholder="Your contact number"
                    className="w-full rounded-xl border border-gold-500/25 bg-navy-900 px-4 py-3 text-sm text-ivory-50 placeholder-ivory-400/60 transition-colors focus:border-gold-400 focus:outline-none focus:ring-2 focus:ring-gold-400/30"
                  />
                </div>

                <div>
                  <label
                    htmlFor="enquiry-event-type"
                    className="mb-2 block text-sm font-medium text-ivory-200"
                  >
                    Event type <span className="text-gold-400">*</span>
                  </label>
                  <select
                    id="enquiry-event-type"
                    name="eventType"
                    required
                    value={selectedEventType}
                    onChange={(event) => onEventTypeChange(event.target.value)}
                    className="w-full rounded-xl border border-gold-500/25 bg-navy-900 px-4 py-3 text-sm text-ivory-50 transition-colors focus:border-gold-400 focus:outline-none focus:ring-2 focus:ring-gold-400/30"
                  >
                    <option value="">Select an event type</option>
                    {allServices.map((service) => (
                      <option key={service.id} value={service.name}>
                        {service.name}
                      </option>
                    ))}
                    <option value="Multiple Services / Custom Celebration">
                      Multiple Services / Custom Celebration
                    </option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="enquiry-date"
                    className="mb-2 block text-sm font-medium text-ivory-200"
                  >
                    Event date <span className="text-gold-400">*</span>
                  </label>
                  <input
                    id="enquiry-date"
                    name="eventDate"
                    type="date"
                    required
                    value={eventDate}
                    onChange={(event) => setEventDate(event.target.value)}
                    className="w-full rounded-xl border border-gold-500/25 bg-navy-900 px-4 py-3 text-sm text-ivory-50 transition-colors focus:border-gold-400 focus:outline-none focus:ring-2 focus:ring-gold-400/30 [color-scheme:dark]"
                  />
                </div>
              </div>

              <div className="mt-5">
                <label
                  htmlFor="enquiry-location"
                  className="mb-2 block text-sm font-medium text-ivory-200"
                >
                  Event location <span className="text-gold-400">*</span>
                </label>
                <input
                  id="enquiry-location"
                  name="eventLocation"
                  type="text"
                  required
                  value={eventLocation}
                  onChange={(event) => setEventLocation(event.target.value)}
                  placeholder="City, venue, or neighbourhood"
                  className="w-full rounded-xl border border-gold-500/25 bg-navy-900 px-4 py-3 text-sm text-ivory-50 placeholder-ivory-400/60 transition-colors focus:border-gold-400 focus:outline-none focus:ring-2 focus:ring-gold-400/30"
                />
              </div>

              <div className="mt-5">
                <label
                  htmlFor="enquiry-message"
                  className="mb-2 block text-sm font-medium text-ivory-200"
                >
                  Requirements or message
                </label>
                <textarea
                  id="enquiry-message"
                  name="message"
                  rows={4}
                  value={message}
                  onChange={(event) => setMessage(event.target.value)}
                  placeholder="Share themes, special arrangements, guest count, or anything you have in mind..."
                  className="w-full resize-y rounded-xl border border-gold-500/25 bg-navy-900 px-4 py-3 text-sm text-ivory-50 placeholder-ivory-400/60 transition-colors focus:border-gold-400 focus:outline-none focus:ring-2 focus:ring-gold-400/30"
                />
              </div>

              <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
                <button
                  type="submit"
                  disabled={submitState === "submitting"}
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-gold-600 via-gold-400 to-gold-500 px-8 py-3.5 text-sm font-semibold tracking-wide text-navy-950 shadow-lg shadow-gold-500/20 transition-all hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60 sm:text-base"
                >
                  <Send className="h-4 w-4" />
                  <span>
                    {submitState === "submitting"
                      ? "Sending..."
                      : "Send Enquiry"}
                  </span>
                </button>
                {hasWhatsApp && (
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 rounded-full border border-emerald-400/50 bg-emerald-600/20 px-6 py-3.5 text-sm font-semibold tracking-wide text-emerald-200 transition-all hover:border-emerald-300 hover:bg-emerald-600/35 sm:text-base"
                  >
                    <MessageCircle className="h-4 w-4" />
                    <span>WhatsApp</span>
                  </a>
                )}
                {hasPhone && (
                  <a
                    href={`tel:${siteConfig.contact.phoneHref}`}
                    className="inline-flex items-center justify-center gap-2 rounded-full border border-gold-400/45 px-6 py-3.5 text-sm font-semibold tracking-wide text-gold-300 transition-all hover:border-gold-300 hover:bg-gold-500/10 sm:text-base"
                  >
                    <Phone className="h-4 w-4" />
                    <span>Call Now</span>
                  </a>
                )}
              </div>

              {submitState === "unconfigured" && (
                <div
                  role="alert"
                  className="mt-5 flex items-start gap-3 rounded-xl border border-amber-400/40 bg-amber-950/40 p-4 text-sm text-amber-100"
                >
                  <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-300" />
                  <div>
                    <p className="font-semibold text-amber-200">
                      Your enquiry was not sent yet
                    </p>
                    <p className="mt-1 text-amber-100/90">
                      No enquiry backend or contact channel is configured yet.
                      Please connect{" "}
                      <code className="rounded bg-black/30 px-1.5 py-0.5 text-xs">
                        enquiryEndpoint
                      </code>{" "}
                      or add the official phone/email details in{" "}
                      <code className="rounded bg-black/30 px-1.5 py-0.5 text-xs">
                        src/config/site.ts
                      </code>
                      .
                    </p>
                  </div>
                </div>
              )}

              {submitState === "success" && (
                <div
                  role="status"
                  className="mt-5 flex items-start gap-3 rounded-xl border border-emerald-400/40 bg-emerald-950/40 p-4 text-sm text-emerald-100"
                >
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-300" />
                  <p>
                    Thank you for reaching out to {siteConfig.name}. Your
                    enquiry has been submitted successfully.
                  </p>
                </div>
              )}

              {submitState === "error" && (
                <div
                  role="alert"
                  className="mt-5 flex items-start gap-3 rounded-xl border border-red-400/40 bg-red-950/40 p-4 text-sm text-red-100"
                >
                  <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-300" />
                  <p>{errorMessage}</p>
                </div>
              )}
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
