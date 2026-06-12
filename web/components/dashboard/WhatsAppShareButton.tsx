"use client";

import { MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

interface WhatsAppShareButtonProps {
  hospitalName: string;
  bloodGroup: string;
  units: number;
  priority: "Normal" | "Emergency";
  eta?: string;
  mapsLink?: string | null;
}

export function WhatsAppShareButton({
  hospitalName,
  bloodGroup,
  units,
  priority,
  eta,
  mapsLink,
}: WhatsAppShareButtonProps) {
  const handleShare = () => {
    const text = `*Blood Transfer Request*\n\n*Hospital:* ${hospitalName}\n*Requirement:* ${units} Units of ${bloodGroup}\n*Priority:* ${
      priority === "Emergency" ? "🚨 EMERGENCY" : "Normal"
    }\n${eta ? `*ETA Needed:* ${eta}\n` : ""}${mapsLink ? `*Route:* ${mapsLink}` : ""}`;

    const url = `https://wa.me/?text=${encodeURIComponent(text)}`;
    window.open(url, "_blank");
  };

  return (
    <Button
      variant="outline"
      size="sm"
      className="text-emerald-700 border-emerald-200 bg-emerald-50 hover:bg-emerald-100 hover:text-emerald-800"
      onClick={handleShare}
    >
      <MessageCircle className="w-4 h-4 mr-2" />
      Share Request
    </Button>
  );
}
