import { Header } from "@/components/landing/Header";
import { HeroSection } from "@/components/landing/HeroSection";
import { DisplayCardsSection } from "@/components/landing/DisplayCardsSection";
import { AboutSection } from "@/components/landing/AboutSection";
import { FeaturesSection } from "@/components/landing/FeaturesSection";
import { TimelineSection } from "@/components/landing/TimelineSection";
import { DashboardPreviewSection } from "@/components/landing/DashboardPreviewSection";
import { PilotSection } from "@/components/landing/PilotSection";
import { CTABandSection } from "@/components/landing/CTABandSection";
import { ContactSection } from "@/components/landing/ContactSection";
import { Footer } from "@/components/landing/Footer";
import { SmokeBackground } from "@/components/ui/spooky-smoke-animation";

export default function LandingPage() {
  return (
    <>
      <div className="fixed inset-0 z-[-1] pointer-events-none bg-[#F7F8FA]">
        <SmokeBackground smokeColor="#B1121A" className="absolute inset-0 -z-20" />
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_20%_10%,rgba(177,18,26,0.18),transparent_45%),radial-gradient(circle_at_80%_30%,rgba(177,18,26,0.12),transparent_50%),linear-gradient(to_bottom,rgba(255,255,255,0.95),rgba(255,255,255,0.88),rgba(247,248,250,0.98))]" />
      </div>
      <Header />
      <main className="relative z-10 bg-transparent">
        <HeroSection />
        <DisplayCardsSection />
        <AboutSection />
        <FeaturesSection />
        <TimelineSection />
        <DashboardPreviewSection />
        <PilotSection />
        <CTABandSection />
        <ContactSection />
      </main>
      <Footer />
    </>
  );
}
