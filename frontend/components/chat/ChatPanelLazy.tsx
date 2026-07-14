"use client";

import dynamic from "next/dynamic";

/**
 * Lazy-loaded ChatPanel. Heavy because it imports the socket client
 * at module scope. Pulls it out of the initial bundle so the
 * dashboard paints faster, especially on first load.
 *
 * No behavior change vs. importing ChatPanel directly — same export,
 * same props (none), same internal state.
 */
const ChatPanelLazy = dynamic(
  () => import("./ChatPanel").then((m) => m.default),
  {
    ssr: false,
    // While the JS chunk is loading, render nothing.
    // The FAB appears once the chunk arrives.
  },
);

export default ChatPanelLazy;
