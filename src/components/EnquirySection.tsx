"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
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
    message.trim() ? `Requirements: ${message.trim()}` : "",
  ].filter(Boolean);

  const whatsappHref = hasWhatsApp
    ? `https://wa.me/${siteConfig.contact.whatsappNumber}?text=${encodeURIComponent(
        whatsappMessageLines.join("\n")
      )}`
    : "";

  const inputClass =
    "w-full border-b border-hairline bg-transparent px-0 py-3 text-sm font-light text-charcoal placeholder:text-warm-grey/60 transition-colors focus:border-antique-gold focus:outline-none";

  const labelClass =
    "block text-[10.5px] font-medium tracking-[0.2em] text-charcoal uppercase";

  return (
    <section
      id="contact"
      className="border-t border-hairline bg-cream py-24 sm:py-32 lg:py-36"
    >
      <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-12">
        <div className="grid gap-16 lg:grid-cols-12 lg:gap-20">
          {/* Left Column: Editorial Intro & Contact */}
          <div className="lg:col-span-5">
            <p className="editorial-label">Enquire &amp; Connect</p>
            <h2 className="mt-5 font-serif text-4xl font-normal leading-[1.12] text-charcoal sm:text-5xl">
              Begin Planning
              <span className="mt-1 block italic font-normal text-charcoal/90">
                Your Celebration
              </span>
            </h2>
            <div className="editorial-divider mt-7" />
            <p className="mt-7 text-[15px] font-light leading-[1.85] text-warm-grey">
              Share your occasion, preferred date, location, and ideas. You can
              also reach us directly on WhatsApp or by phone using the details
              below.
            </p>

            {hasAnyContact && (
              <div className="mt-10 divide-y divide-hairline border-y border-hairline">
                {hasPhone && (
                  <a
                    href={`tel:${siteConfig.contact.phoneHref}`}
                    className="group flex items-center gap-4 py-5 transition-colors hover:text-antique-gold-dark"
                  >
                    <Phone
                      className="h-4 w-4 shrink-0 text-antique-gold-dark"
                      strokeWidth={1.6}
                    />
                    <div>
                      <p className="text-[10px] font-medium tracking-[0.22em] text-warm-grey uppercase">
                        Telephone
                      </p>
                      <p className="mt-1 font-serif text-xl text-charcoal group-hover:text-antique-gold-dark">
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
                    className="group flex items-center gap-4 py-5 transition-colors hover:text-antique-gold-dark"
                  >
                    <MessageCircle
                      className="h-4 w-4 shrink-0 text-antique-gold-dark"
                      strokeWidth={1.6}
                    />
                    <div>
                      <p className="text-[10px] font-medium tracking-[0.22em] text-warm-grey uppercase">
                        WhatsApp
                      </p>
                      <p className="mt-1 font-serif text-xl text-charcoal group-hover:text-antique-gold-dark">
                        Message Us on WhatsApp
                      </p>
                    </div>
                  </a>
                )}

                {hasEmail && (
                  <a
                    href={`mailto:${siteConfig.contact.email}`}
                    className="group flex items-center gap-4 py-5 transition-colors hover:text-antique-gold-dark"
                  >
                    <Mail
                      className="h-4 w-4 shrink-0 text-antique-gold-dark"
                      strokeWidth={1.6}
                    />
                    <div>
                      <p className="text-[10px] font-medium tracking-[0.22em] text-warm-grey uppercase">
                        Email
                      </p>
                      <p className="mt-1 text-sm text-charcoal group-hover:text-antique-gold-dark">
                        {siteConfig.contact.email}
                      </p>
                    </div>
                  </a>
                )}

                {hasAddress && (
                  <div className="flex items-start gap-4 py-5">
                    <MapPin
                      className="mt-1 h-4 w-4 shrink-0 text-antique-gold-dark"
                      strokeWidth={1.6}
                    />
                    <div>
                      <p className="text-[10px] font-medium tracking-[0.22em] text-warm-grey uppercase">
                        Address
                      </p>
                      <p className="mt-1 text-sm leading-relaxed text-charcoal">
                        {siteConfig.contact.address}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Right Column: Minimal Editorial Form */}
          <div className="lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              className="border border-hairline bg-ivory p-7 sm:p-10 lg:p-12"
            >
              {!hasEnquiryEndpoint && (
                <div
                  role="note"
                  className="mb-8 flex items-start gap-3 border border-antique-gold/40 bg-cream px-4 py-3.5 text-xs leading-relaxed text-warm-grey"
                >
                  <AlertCircle
                    className="mt-0.5 h-4 w-4 shrink-0 text-antique-gold-dark"
                    strokeWidth={1.6}
                  />
                  <p>
                    Online form submission is ready to connect via{" "}
                    <code className="text-charcoal">src/config/site.ts</code>.
                    You can also send your filled details directly via the{" "}
                    <strong className="font-medium text-charcoal">
                      WhatsApp
                    </strong>{" "}
                    button below.
                  </p>
                </div>
              )}

              <div className="grid gap-7 sm:grid-cols-2">
                <div>
                  <label htmlFor="enquiry-name" className={labelClass}>
                    Full Name <span className="text-antique-gold-dark">*</span>
                  </label>
                  <input
                    id="enquiry-name"
                    name="name"
                    type="text"
                    required
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    placeholder="Your full name"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label htmlFor="enquiry-phone" className={labelClass}>
                    Phone Number <span className="text-antique-gold-dark">*</span>
                  </label>
                  <input
                    id="enquiry-phone"
                    name="phone"
                    type="tel"
                    required
                    value={phone}
                    onChange={(event) => setPhone(event.target.value)}
                    placeholder="Your contact number"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label htmlFor="enquiry-event-type" className={labelClass}>
                    Event Type <span className="text-antique-gold-dark">*</span>
                  </label>
                  <select
                    id="enquiry-event-type"
                    name="eventType"
                    required
                    value={selectedEventType}
                    onChange={(event) => onEventTypeChange(event.target.value)}
                    className={`${inputClass} bg-ivory`}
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
                  <label htmlFor="enquiry-date" className={labelClass}>
                    Event Date <span className="text-antique-gold-dark">*</span>
                  </label>
                  <input
                    id="enquiry-date"
                    name="eventDate"
                    type="date"
                    required
                    value={eventDate}
                    onChange={(event) => setEventDate(event.target.value)}
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="mt-7">
                <label htmlFor="enquiry-location" className={labelClass}>
                  Event Location <span className="text-antique-gold-dark">*</span>
                </label>
                <input
                  id="enquiry-location"
                  name="eventLocation"
                  type="text"
                  required
                  value={eventLocation}
                  onChange={(event) => setEventLocation(event.target.value)}
                  placeholder="City, venue, or neighbourhood"
                  className={inputClass}
                />
              </div>

              <div className="mt-7">
                <label htmlFor="enquiry-message" className={labelClass}>
                  Message or Requirements
                </label>
                <textarea
                  id="enquiry-message"
                  name="message"
                  rows={4}
                  value={message}
                  onChange={(event) => setMessage(event.target.value)}
                  placeholder="Share themes, special arrangements, or any details you have in mind..."
                  className={`${inputClass} resize-y`}
                />
              </div>

              <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
                <button
                  type="submit"
                  disabled={submitState === "submitting"}
                  className="inline-flex items-center justify-center bg-charcoal px-8 py-4 text-[11px] font-medium tracking-[0.22em] text-soft-white uppercase transition-colors hover:bg-antique-gold focus:outline-none focus-visible:ring-2 focus-visible:ring-antique-gold disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {submitState === "submitting" ? "Sending..." : "Send Enquiry"}
                </button>

                {hasWhatsApp && (
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 border border-antique-gold px-7 py-4 text-[11px] font-medium tracking-[0.2em] text-antique-gold-dark uppercase transition-colors hover:bg-antique-gold hover:text-soft-white focus:outline-none focus-visible:ring-1 focus-visible:ring-antique-gold"
                  >
                    <MessageCircle className="h-3.5 w-3.5" strokeWidth={1.7} />
                    <span>WhatsApp</span>
                  </a>
                )}

                {hasPhone && (
                  <a
                    href={`tel:${siteConfig.contact.phoneHref}`}
                    className="inline-flex items-center justify-center gap-2 border border-hairline px-7 py-4 text-[11px] font-medium tracking-[0.2em] text-charcoal uppercase transition-colors hover:border-charcoal focus:outline-none focus-visible:ring-1 focus-visible:ring-antique-gold"
                  >
                    <Phone className="h-3.5 w-3.5" strokeWidth={1.7} />
                    <span>Call Us</span>
                  </a>
                )}
              </div>

              {submitState === "unconfigured" && (
                <div
                  role="alert"
                  className="mt-6 flex items-start gap-3 border border-antique-gold/60 bg-cream p-4 text-xs leading-relaxed text-charcoal"
                >
                  <AlertCircle
                    className="mt-0.5 h-4 w-4 shrink-0 text-antique-gold-dark"
                    strokeWidth={1.6}
                  />
                  <div>
                    <p className="font-semibold uppercase tracking-[0.12em]">
                      Form not sent yet
                    </p>
                    <p className="mt-1 text-warm-grey">
                      No enquiry endpoint is connected in{" "}
                      <code className="text-charcoal">src/config/site.ts</code>.
                      Please tap <strong>WhatsApp</strong> or{" "}
                      <strong>Call Us</strong> above to share your details right
                      away.
                    </p>
                  </div>
                </div>
              )}

              {submitState === "success" && (
                <div
                  role="status"
                  className="mt-6 flex items-start gap-3 border border-emerald-700/35 bg-emerald-50 p-4 text-xs text-emerald-950"
                >
                  <CheckCircle2
                    className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700"
                    strokeWidth={1.6}
                  />
                  <p>
                    Thank you for reaching out to {siteConfig.name}. Your
                    enquiry has been submitted successfully.
                  </p>
                </div>
              )}

              {submitState === "error" && (
                <div
                  role="alert"
                  className="mt-6 flex items-start gap-3 border border-red-800/30 bg-red-50 p-4 text-xs text-red-950"
                >
                  <AlertCircle
                    className="mt-0.5 h-4 w-4 shrink-0 text-red-700"
                    strokeWidth={1.6}
                  />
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
