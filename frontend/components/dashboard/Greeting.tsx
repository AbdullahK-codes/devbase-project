"use client";

import { useEffect, useState } from "react";
import { useUser } from "./UserContext";

function getTimeOfDay(): string {
  const h = new Date().getHours();
  if (h < 5) return "Working late";
  if (h < 12) return "Good morning";
  if (h < 18) return "Good afternoon";
  return "Good evening";
}

function formatLongDate(): string {
  return new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
}

export function Greeting() {
  const { user } = useUser();
  const [greeting, setGreeting] = useState(() => getTimeOfDay());
  const [date] = useState(() => formatLongDate());

  useEffect(() => {
    const tick = window.setInterval(() => setGreeting(getTimeOfDay()), 60 * 60 * 1000);
    return () => window.clearInterval(tick);
  }, []);

  const firstName = user?.name?.split(" ")[0] ?? "there";
  const org = user?.organizationName;

  return (
    <div className="min-w-0 flex-1">
      <p className="text-eyebrow uppercase text-zinc-500 mb-3">{date}</p>
      <h1
        className="text-display text-zinc-900"
        style={{ fontSize: "clamp(2.25rem, 4vw, 3rem)" }}
      >
        {greeting}, {firstName}
      </h1>
      <p className="mt-3 text-base text-zinc-500 max-w-2xl leading-relaxed">
        {org
          ? `Here is what is happening across ${org} today.`
          : "Here is what is happening across your workspace today."}
      </p>
    </div>
  );
}
