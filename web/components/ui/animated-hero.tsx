"use client";

import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { MoveRight, PhoneCall } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import Image from "next/image";

export function AnimatedHero() {
  const [titleNumber, setTitleNumber] = useState(0);
  const titles = useMemo(
    () => ["faster", "smarter", "proactive", "district-ready", "emergency-proof"],
    []
  );

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      setTitleNumber((prev) => (prev === titles.length - 1 ? 0 : prev + 1));
    }, 2200);
    return () => clearTimeout(timeoutId);
  }, [titleNumber, titles]);

  return (
    <div className="flex gap-4 flex-col items-start max-w-xl">
      {/* Badge */}
      <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/80 backdrop-blur border border-[#0B3A8D]/20 shadow-sm">
        <Image src="/brand/rakta-logo.png" alt="Rakta" width={22} height={22} className="object-contain" />
        <span className="text-xs font-semibold tracking-widest text-[#0B3A8D] uppercase">Rakta</span>
      </div>

      {/* Animated heading */}
      <h1 className="text-5xl md:text-[68px] leading-[1.05] tracking-tight font-heading font-bold text-[#0F172A]">
        Make blood
        <br />
        availability
        <span className="relative flex overflow-hidden h-[1.1em]">
          {titles.map((title, index) => (
            <motion.span
              key={index}
              className="absolute font-extrabold text-[#0B3A8D]"
              initial={{ opacity: 0, y: 80 }}
              transition={{ type: "spring", stiffness: 50, damping: 14 }}
              animate={
                titleNumber === index
                  ? { y: 0, opacity: 1 }
                  : { y: titleNumber > index ? -80 : 80, opacity: 0 }
              }
            >
              {title}
            </motion.span>
          ))}
        </span>
      </h1>

      <p className="text-lg text-slate-600 leading-relaxed max-w-lg">
        Rakta forecasts district demand and helps hospital admins coordinate inventory and
        transfers—before shortages hit.
      </p>

      {/* Trust chips */}
      <div className="flex flex-wrap gap-2 text-xs font-medium">
        {["Whole blood · 8 blood groups", "Driving ETA recommendations", "Bengaluru + Mangaluru pilot"].map(
          (chip) => (
            <span
              key={chip}
              className="px-3 py-1.5 rounded-full bg-[#0B3A8D]/6 text-[#0B3A8D] border border-[#0B3A8D]/15"
            >
              {chip}
            </span>
          )
        )}
      </div>

      {/* CTAs */}
      <div className="flex flex-row gap-3 mt-2">
        <a
          href="#contact"
          className={buttonVariants({
            size: "lg",
            className:
              "gap-2 rounded-full bg-[#0B3A8D] hover:bg-[#0B3A8D]/90 shadow-md shadow-[#0B3A8D]/20 transition-all hover:-translate-y-0.5",
          })}
        >
          Request a Pilot <PhoneCall className="w-4 h-4" />
        </a>
        <a
          href="/app/overview"
          className={buttonVariants({
            size: "lg",
            variant: "outline",
            className:
              "gap-2 rounded-full border-[#0B3A8D]/30 text-[#0B3A8D] hover:bg-[#0B3A8D]/5 transition-all hover:-translate-y-0.5",
          })}
        >
          View Dashboard <MoveRight className="w-4 h-4" />
        </a>
      </div>
    </div>
  );
}
