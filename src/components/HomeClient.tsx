"use client";

import { useCallback, useState } from "react";
import { Services } from "@/components/Services";
import { WhyChooseUs } from "@/components/WhyChooseUs";
import { Gallery } from "@/components/Gallery";
import { HowItWorks } from "@/components/HowItWorks";
import { EnquirySection } from "@/components/EnquirySection";

export function HomeClient() {
  const [selectedEventType, setSelectedEventType] = useState("");

  const handleEnquire = useCallback((serviceName: string) => {
    setSelectedEventType(serviceName);
    const contactEl = document.getElementById("contact");
    if (contactEl) {
      contactEl.scrollIntoView({ behavior: "smooth", block: "start" });
      window.setTimeout(() => {
        const nameInput = document.getElementById("enquiry-name");
        if (nameInput instanceof HTMLInputElement) {
          nameInput.focus({ preventScroll: true });
        }
      }, 650);
    }
  }, []);

  return (
    <>
      <Services onEnquire={handleEnquire} />
      <WhyChooseUs />
      <Gallery />
      <HowItWorks />
      <EnquirySection
        selectedEventType={selectedEventType}
        onEventTypeChange={setSelectedEventType}
      />
    </>
  );
}
