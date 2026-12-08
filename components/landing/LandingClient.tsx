"use client";

import { useState } from "react";
import { MotionConfig } from "framer-motion";
import { Navbar } from "./Navbar";
import { HeroSection } from "./HeroSection";
import { ServiceSections } from "./ServiceSections";
import { ServicesCarousel, PublicServiceItem } from "./ServicesCarousel";
import { HowWeWork } from "./HowWeWork";
import { ReviewsSection } from "./ReviewsSection";
import { LocationSection } from "./LocationSection";
import { InquiryStepper } from "./InquiryStepper";
import { FooterAndFloating } from "./FooterAndFloating";
import { ScrollProgressBar } from "./MotionPrimitives";

export function LandingClient({ services }: { services: PublicServiceItem[] }) {
  const [preselectedService, setPreselectedService] = useState<string | null>(null);

  const handleSelectService = (serviceName: string) => {
    setPreselectedService(serviceName);
    const el = document.getElementById("consultar");
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  const handleQuickConsult = () => {
    const el = document.getElementById("consultar");
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <ScrollProgressBar />
      <Navbar onQuickConsult={handleQuickConsult} />
      <main>
        <HeroSection />
        <ServiceSections onSelectService={handleSelectService} />
        <ServicesCarousel services={services} onSelectService={handleSelectService} />
        <HowWeWork />
        <ReviewsSection />
        <LocationSection />
        <InquiryStepper preselectedService={preselectedService} extraServices={services} />
      </main>
      <FooterAndFloating onQuickConsult={handleQuickConsult} />
    </MotionConfig>
  );
}
