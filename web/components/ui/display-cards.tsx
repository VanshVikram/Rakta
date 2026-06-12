"use client";

import React from "react";
import { cn } from "@/lib/utils";
import { AlertTriangle, TrendingUp, Navigation } from "lucide-react";

interface DisplayCardProps {
  className?: string;
  icon?: React.ReactNode;
  title?: string;
  description?: string;
  date?: string;
  iconClassName?: string;
  titleClassName?: string;
}

function DisplayCard({
  className,
  icon = <TrendingUp className="size-4 text-blue-300" />,
  title = "Featured",
  description = "Discover amazing content",
  date = "Just now",
  iconClassName = "text-blue-500",
  titleClassName = "text-blue-500",
}: DisplayCardProps) {
  return (
    <div
      className={cn(
        "relative flex h-36 w-[22rem] -skew-y-[8deg] select-none flex-col justify-between rounded-xl border-2 border-white/10 bg-muted/70 backdrop-blur-sm px-4 py-3 transition-all duration-700",
        "after:absolute after:-right-1 after:top-[-5%] after:h-[110%] after:w-[20rem] after:bg-gradient-to-l after:from-background after:to-transparent after:content-['']",
        "hover:border-white/20 hover:bg-muted [&>*]:flex [&>*]:items-center [&>*]:gap-2",
        className
      )}
    >
      <div>
        <span className="relative inline-block rounded-full bg-[#0B3A8D]/10 border border-[#0B3A8D]/20 p-1">
          {icon}
        </span>
        <p className={cn("text-lg font-semibold font-heading", titleClassName)}>{title}</p>
      </div>
      <p className="whitespace-nowrap text-sm text-slate-700">{description}</p>
      <p className="text-muted-foreground text-xs">{date}</p>
    </div>
  );
}

interface DisplayCardsProps {
  cards?: DisplayCardProps[];
}

const defaultRaktaCards: DisplayCardProps[] = [
  {
    icon: <AlertTriangle className="size-4 text-[#B1121A]" />,
    title: "72h Risk Window",
    description: "Know the shortage risk before it becomes critical.",
    date: "District-level · Real-time",
    titleClassName: "text-[#B1121A]",
    iconClassName: "text-[#B1121A]",
    className:
      "[grid-area:stack] hover:-translate-y-10 before:absolute before:w-full before:h-full before:rounded-xl before:bg-background/50 before:content-[''] before:left-0 before:top-0 grayscale-[100%] hover:grayscale-0 before:transition-opacity before:duration-700 hover:before:opacity-0",
  },
  {
    icon: <TrendingUp className="size-4 text-[#0B3A8D]" />,
    title: "7-Day Forecast",
    description: "Plan for the week, not just today.",
    date: "ML-powered · Daily refresh",
    titleClassName: "text-[#0B3A8D]",
    iconClassName: "text-[#0B3A8D]",
    className:
      "[grid-area:stack] translate-x-16 translate-y-10 hover:-translate-y-1 before:absolute before:w-full before:h-full before:rounded-xl before:bg-background/50 before:content-[''] before:left-0 before:top-0 grayscale-[100%] hover:grayscale-0 before:transition-opacity before:duration-700 hover:before:opacity-0",
  },
  {
    icon: <Navigation className="size-4 text-safe-green" />,
    title: "Driving ETA",
    description: "Find the fastest donor hospital nearby.",
    date: "Google Maps · Cached",
    titleClassName: "text-[#16A34A]",
    iconClassName: "text-[#16A34A]",
    className: "[grid-area:stack] translate-x-32 translate-y-20 hover:translate-y-10",
  },
];

export default function DisplayCards({ cards }: DisplayCardsProps) {
  const displayCards = cards ?? defaultRaktaCards;

  return (
    <div className="grid [grid-template-areas:'stack'] place-items-center opacity-100 animate-in fade-in-0 duration-700">
      {displayCards.map((cardProps, index) => (
        <DisplayCard key={index} {...cardProps} />
      ))}
    </div>
  );
}
