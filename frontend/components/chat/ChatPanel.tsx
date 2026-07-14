"use client";

import { useState, useEffect, useRef, useCallback, type FormEvent, type ChangeEvent, type KeyboardEvent } from "react";
import { connectSocket } from "@/lib/socket";
import { fetchAPI } from "@/lib/api";
import { formatTime } from "@/lib/utils";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { useUser } from "@/components/dashboard/UserContext";

interface Sender {
  _id: string;
  name: string;
  email: string;
}

interface ChatMessage {
  _id: string;
  content: string;
  sender: Sender;
  receiver?: Sender | string | null;
  createdAt: string;
}

interface TeamMember {
  _id: string;
  name: string;
  email: string;
  role: string;
}

type Tab = "general" | "direct";

const chatIcon = (
  <svg
    className="h-6 w-6"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    strokeWidth={2}
    aria-hidden="true"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
    />
  </svg>
);

const closeIcon = (
  <svg
    className="h-5 w-5"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    strokeWidth={2}
    aria-hidden="true"
  >
    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
  </svg>
);

const backIcon = (
  <svg
    className="h-4 w-4"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    strokeWidth={2}
    aria-hidden="true"
  >
    <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
  </svg>
);

const sendIcon = (
  <svg
    className="w-4 h-4"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    strokeWidth={2}
    aria-hidden="true"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"
    />
  </svg>
);

const searchIcon = (
  <svg
    className="w-4 h-4"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    strokeWidth={2}
    aria-hidden="true"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
    />
  </svg>
);

const spinnerIcon = (
  <svg
    className="h-3 w-3 animate-spin"
    xmlns="http://www.w3.org/2000/svg"
    fill="none"
    viewBox="0 0 24 24"
    aria-hidden="true"
  >
    <circle
      className="opacity-25"
      cx="12"
      cy="12"
      r="10"
      stroke="currentColor"
      strokeWidth="4"
    />
    <path
      className="opacity-75"
      fill="currentColor"
      d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
    />
  </svg>
);

const emptyChatIcon = (
  <svg
    className="w-10 h-10"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    strokeWidth={1.2}
    aria-hidden="true"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
    />
  </svg>
);

function StatusPill({ live }: { live: boolean }) {
  return (
    <span
      className={[
        "inline-flex items-center gap-1.5 h-6 px-2 rounded-full text-[10px] font-bold uppercase tracking-wider ring-1 ring-inset",
        live
          ? "bg-emerald-50 text-emerald-700 ring-emerald-600/20"
          : "bg-zinc-100 text-zinc-500 ring-zinc-500/15",
      ].join(" ")}
    >
      <span
        aria-hidden="true"
        className={[
          "h-1.5 w-1.5 rounded-full",
          live ? "bg-emerald-500" : "bg-zinc-400",
        ].join(" ")}
      />
      {live ? "Live" : "Offline"}
    </span>
  );
}

export default function ChatPanel() {
  const [isOpen, setIsOpen] = useState(false);
  const [tab, setTab] = useState<Tab>("general");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [isConnected, setIsConnected] = useState(false);
  const [team, setTeam] = useState<TeamMember[]>([]);
  const [dmTarget, setDmTarget] = useState<TeamMember | null>(null);
  const [currentUser, setCurrentUser] = useState<{ id: string; name: string } | null>(null);
  const [unreadCount, setUnreadCount] = useState(0);
  const [tabUnread, setTabUnread] = useState<{ general: boolean; direct: boolean }>({ general: false, direct: false });
  const [dmUnreadIds, setDmUnreadIds] = useState<string[]>([]);
  const [dmSearch, setDmSearch] = useState("");
  const [mentionOpen, setMentionOpen] = useState(false);
  const [mentionQuery, setMentionQuery] = useState("");
  const [mentionIndex, setMentionIndex] = useState(0);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const isOpenRef = useRef(isOpen);
  const tabRef = useRef(tab);
  const otherUserId = dmTarget?._id;
  const otherUserIdRef = useRef<string | undefined>(otherUserId);
  const currentUserIdRef = useRef<string | null>(null);

  useEffect(() => {
    isOpenRef.current = isOpen;
  }, [isOpen]);
  useEffect(() => {
    tabRef.current = tab;
  }, [tab]);
  useEffect(() => {
    otherUserIdRef.current = otherUserId;
  }, [otherUserId]);
  useEffect(() => {
    currentUserIdRef.current = currentUser?.id || null;
  }, [currentUser?.id]);

  const fetchMessages = useCallback(async () => {
    try {
      let endpoint = "/messages?type=general&limit=30";
      if (tab === "direct" && otherUserId) {
        endpoint = `/messages?type=direct&with=${otherUserId}&limit=30`;
      }
      const data = await fetchAPI(endpoint);
      setMessages(data.messages || []);
    } catch {
      /* silent */
    }
  }, [tab, otherUserId]);

  const fetchTeam = useCallback(async () => {
    try {
      const data = await fetchAPI("/organization/team?limit=100");
      setTeam(data.team || []);
    } catch {
      /* silent */
    }
  }, []);

  const { user: ctxUser } = useUser();

  useEffect(() => {
    if (ctxUser) {
      setCurrentUser({ id: ctxUser.id, name: ctxUser.name });
    }
  }, [ctxUser]);

  useEffect(() => {
    if (!isOpen) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setUnreadCount(0);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void fetchMessages();
    if (tab === "direct") void fetchTeam();
  }, [isOpen, fetchMessages, fetchTeam, tab]);

  useEffect(() => {
    if (!isOpen) return;

    const socket = connectSocket();

    const onConnect = () => setIsConnected(true);
    const onDisconnect = () => setIsConnected(false);
    const onError = (err: { message: string }) => {
      console.error("Socket error:", err.message);
    };

    socket.on("connect", onConnect);
    socket.on("disconnect", onDisconnect);
    socket.on("error", onError);

    if (socket.connected) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setIsConnected(true);
    }

    return () => {
      socket.off("connect", onConnect);
      socket.off("disconnect", onDisconnect);
      socket.off("error", onError);
    };
  }, [isOpen, tab, otherUserId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "auto" });
  }, [messages]);

  useEffect(() => {
    const socket = connectSocket();

    const onMessage = (msg: ChatMessage) => {
      const isDm = !!msg.receiver;
      const isOpenNow = isOpenRef.current;
      const currentTab = tabRef.current;
      const currentTarget = otherUserIdRef.current;

      const receiverId = typeof msg.receiver === "object" && msg.receiver ? msg.receiver._id : msg.receiver;

      if (isDm) {
        const myId = currentUserIdRef.current;
        if (myId && msg.sender._id !== myId) {
          setDmUnreadIds((prev) => prev.includes(msg.sender._id) ? prev : [...prev, msg.sender._id]);
        }
      }

      if (!isOpenNow) {
        setUnreadCount((prev) => prev + 1);
        setTabUnread((prev) => ({ ...prev, [isDm ? "direct" : "general"]: true }));
      } else if (isDm && currentTab !== "direct") {
        setTabUnread((prev) => ({ ...prev, direct: true }));
      } else if (!isDm && currentTab !== "general") {
        setTabUnread((prev) => ({ ...prev, general: true }));
      }
      const matchesActive = isOpenNow && (
        (!isDm && currentTab === "general") ||
        (isDm && currentTab === "direct" && currentTarget &&
          (msg.sender._id === currentTarget || receiverId === currentTarget))
      );

      if (!matchesActive) return;

      setMessages((prev) => {
        const withoutTemp = prev.filter(
          (m) => !(m._id.startsWith("temp-") && m.content === msg.content)
        );
        return [...withoutTemp, msg];
      });
    };

    socket.on("message:new", onMessage);

    return () => {
      socket.off("message:new", onMessage);
    };
  }, []);

  const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    const cursorPos = e.target.selectionStart || val.length;

    const lastAtIndex = val.lastIndexOf("@", cursorPos - 1);
    if (lastAtIndex !== -1 && (lastAtIndex === 0 || val[lastAtIndex - 1] === " ")) {
      const afterAt = val.slice(lastAtIndex + 1, cursorPos);
      if (afterAt.length > 0 && !afterAt.includes(" ") && !afterAt.includes("@")) {
        setMentionQuery(afterAt);
        setMentionOpen(true);
        setMentionIndex(0);
      } else {
        setMentionOpen(false);
      }
    } else {
      setMentionOpen(false);
    }

    setInput(val);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Escape") {
      setMentionOpen(false);
      return;
    }
    if (mentionOpen && mentionFiltered.length > 0) {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setMentionIndex((i) => (i + 1) % mentionFiltered.length);
        return;
      }
      if (e.key === "ArrowUp") {
        e.preventDefault();
        setMentionIndex((i) => (i - 1 + mentionFiltered.length) % mentionFiltered.length);
        return;
      }
      if (e.key === "Enter" || e.key === "Tab") {
        e.preventDefault();
        selectMention(mentionFiltered[mentionIndex]);
        return;
      }
    }
  };

  const selectMention = (member: TeamMember) => {
    const cursorPos = inputRef.current?.selectionStart || input.length;
    const lastAtIndex = input.lastIndexOf("@", cursorPos - 1);
    if (lastAtIndex === -1) return;

    const before = input.slice(0, lastAtIndex);
    const after = input.slice(cursorPos);
    const mentionText = `@${member.name.split(" ")[0]}`;
    setInput(`${before}${mentionText} ${after}`);
    setMentionOpen(false);
    setMentionIndex(0);
    inputRef.current?.focus();
  };

  const handleSend = (e: FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    const socket = connectSocket();
    if (!socket.connected) return;

    const content = input.trim();
    const payload: Record<string, string> = { content };
    if (tab === "direct" && otherUserId) {
      payload.receiverId = otherUserId;
    }

    const optimisticMsg: ChatMessage = {
      _id: `temp-${Date.now()}`,
      content,
      sender: {
        _id: currentUser?.id || "",
        name: currentUser?.name || "You",
        email: "",
      },
      createdAt: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, optimisticMsg]);

    socket.emit("message:send", payload);
    setInput("");
    setMentionOpen(false);
    setMentionIndex(0);
  };

  const renderContent = (text: string) => {
    const parts = text.split(/(\B@\w+)/g);
    return parts.map((part, i) =>
      part.startsWith("@") ? (
        <span
          key={i}
          className="font-semibold text-zinc-900 bg-zinc-100 rounded px-0.5"
        >
          {part}
        </span>
      ) : (
        part
      ),
    );
  };

  const filteredTeam = team.filter(
    (m) => m._id !== currentUser?.id && m.name.toLowerCase().includes(dmSearch.toLowerCase()),
  );

  const mentionFiltered = team.filter(
    (m) => m._id !== currentUser?.id && m.name.toLowerCase().startsWith(mentionQuery.toLowerCase()),
  );

  return (
    <>
      <div className="fixed bottom-6 right-6 z-50">
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          aria-label={isOpen ? "Close chat" : "Open chat"}
          className="relative h-14 w-14 rounded-full bg-zinc-900 text-white shadow-lg shadow-zinc-900/20 hover:bg-zinc-800 transition-all flex items-center justify-center active:scale-95"
        >
          {unreadCount > 0 ? (
            <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] font-bold rounded-full h-5 min-w-5 px-1.5 flex items-center justify-center shadow-md ring-2 ring-zinc-50">
              {unreadCount > 9 ? "9+" : unreadCount}
            </span>
          ) : null}
          {isOpen ? closeIcon : chatIcon}
        </button>
      </div>

      {isOpen ? (
        <div className="fixed bottom-24 right-6 z-50 w-80 sm:w-96 h-[36rem] max-h-[calc(100vh-8rem)] bg-white rounded-2xl shadow-2xl ring-1 ring-zinc-200/80 flex flex-col overflow-hidden">
          <div className="px-4 py-3 border-b border-zinc-100 bg-zinc-50/30 flex items-center justify-between">
            <div className="min-w-0">
              <h3 className="font-bold text-zinc-900 text-sm tracking-tight">
                Team Chat
              </h3>
              <p className="text-[11px] text-zinc-500 mt-0.5">
                {tab === "general"
                  ? "Workspace-wide messages"
                  : dmTarget
                    ? `Direct message with ${dmTarget.name}`
                    : "Private messages"}
              </p>
            </div>
            <StatusPill live={isConnected} />
          </div>

          <div className="flex border-b border-zinc-100 px-3 py-2 gap-1">
            <TabButton
              active={tab === "general"}
              showUnread={tabUnread.general}
              onClick={() => {
                setTab("general");
                setDmTarget(null);
                setTabUnread((prev) => ({ ...prev, general: false }));
              }}
            >
              General
            </TabButton>
            <TabButton
              active={tab === "direct"}
              showUnread={tabUnread.direct}
              onClick={() => {
                setTab("direct");
                setTabUnread((prev) => ({ ...prev, direct: false }));
              }}
            >
              Direct
            </TabButton>
          </div>

          {tab === "direct" && !dmTarget ? (
            <div className="flex-1 overflow-y-auto p-3 space-y-1">
              <div className="relative mb-2">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-zinc-400 pointer-events-none">
                  {searchIcon}
                </span>
                <input
                  type="text"
                  value={dmSearch}
                  onChange={(e) => setDmSearch(e.target.value)}
                  placeholder="Search teammates…"
                  className="block w-full h-9 pl-9 pr-3 bg-white ring-1 ring-inset ring-zinc-200 rounded-lg text-sm text-zinc-900 placeholder:text-zinc-400 focus:ring-zinc-400 outline-none transition-shadow"
                />
              </div>
              {filteredTeam.length === 0 ? (
                <div className="flex flex-col items-center justify-center text-center py-12 px-4">
                  <div className="h-12 w-12 rounded-2xl bg-zinc-100 text-zinc-400 flex items-center justify-center mb-3">
                    {emptyChatIcon}
                  </div>
                  <p className="text-sm text-zinc-500">No team members found.</p>
                </div>
              ) : (
                filteredTeam.map((member) => (
                  <button
                    key={member._id}
                    type="button"
                    onClick={() => {
                      setDmTarget(member);
                      setDmUnreadIds((prev) =>
                        prev.filter((id) => id !== member._id),
                      );
                      setDmSearch("");
                    }}
                    className="w-full flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-zinc-50 transition-colors text-left relative"
                  >
                    {dmUnreadIds.includes(member._id) ? (
                      <span
                        aria-label="Unread"
                        className="absolute top-2 right-2 h-2 w-2 rounded-full bg-red-500"
                      />
                    ) : null}
                    <Avatar
                      name={member.name}
                      size="sm"
                      seed={member._id}
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-zinc-900 truncate">
                        {member.name}
                      </p>
                      <p className="text-xs text-zinc-500 truncate">
                        {member.email}
                      </p>
                    </div>
                    {member.role ? (
                      <Badge variant="role" value={member.role} />
                    ) : null}
                  </button>
                ))
              )}
            </div>
          ) : (
            <>
              {tab === "direct" && dmTarget ? (
                <div className="px-3 py-2.5 border-b border-zinc-100 bg-zinc-50/30 flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setDmTarget(null)}
                    className="inline-flex items-center justify-center h-7 w-7 rounded-lg text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 transition-colors"
                    aria-label="Back to team"
                  >
                    {backIcon}
                  </button>
                  <Avatar name={dmTarget.name} size="sm" seed={dmTarget._id} />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-zinc-900 truncate">
                      {dmTarget.name}
                    </p>
                    <p className="text-xs text-zinc-500 truncate">
                      Direct message
                    </p>
                  </div>
                  {dmTarget.role ? (
                    <Badge variant="role" value={dmTarget.role} />
                  ) : null}
                </div>
              ) : null}

              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {messages.length === 0 ? (
                  <div className="flex flex-col items-center justify-center text-center py-12">
                    <div className="h-12 w-12 rounded-2xl bg-zinc-100 text-zinc-400 flex items-center justify-center mb-3">
                      {emptyChatIcon}
                    </div>
                    <p className="text-sm font-semibold text-zinc-900">
                      No messages yet
                    </p>
                    <p className="text-xs text-zinc-500 mt-0.5">
                      Be the first to say hello.
                    </p>
                  </div>
                ) : (
                  messages.map((msg) => {
                    const isOptimistic = msg._id.startsWith("temp-");
                    const isMine =
                      msg.sender._id && msg.sender._id === currentUser?.id;
                    return (
                      <div
                        key={msg._id}
                        className={[
                          "flex gap-2.5 items-start",
                          isOptimistic ? "opacity-70" : "",
                        ].join(" ")}
                      >
                        <Avatar
                          name={msg.sender?.name || "?"}
                          size="sm"
                          seed={msg.sender?._id || msg._id}
                        />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-baseline gap-2 flex-wrap">
                            <span className="text-xs font-bold text-zinc-900">
                              {isMine ? "You" : msg.sender?.name || "Unknown"}
                            </span>
                            <span className="text-[10px] text-zinc-400 tabular-nums">
                              {formatTime(msg.createdAt)}
                            </span>
                            {isOptimistic ? (
                              <span className="inline-flex items-center gap-1 text-[10px] text-zinc-400">
                                {spinnerIcon} sending
                              </span>
                            ) : null}
                          </div>
                          <p className="text-sm text-zinc-700 break-words mt-0.5 leading-relaxed">
                            {renderContent(msg.content)}
                          </p>
                        </div>
                      </div>
                    );
                  })
                )}
                <div ref={messagesEndRef} />
              </div>
            </>
          )}

          {(tab !== "direct" || dmTarget) && (
            <form
              onSubmit={handleSend}
              className="px-3 py-3 border-t border-zinc-100 flex gap-2 relative"
            >
              {mentionOpen && mentionFiltered.length > 0 ? (
                <div className="absolute bottom-full left-0 right-0 mx-3 mb-1 bg-white rounded-xl shadow-xl ring-1 ring-zinc-200 max-h-40 overflow-y-auto">
                  {mentionFiltered.slice(0, 8).map((member, idx) => (
                    <button
                      key={member._id}
                      type="button"
                      onClick={() => selectMention(member)}
                      onMouseEnter={() => setMentionIndex(idx)}
                      className={[
                        "w-full flex items-center gap-2 px-3 py-2 text-sm text-left transition-colors",
                        idx === mentionIndex
                          ? "bg-zinc-50"
                          : "hover:bg-zinc-50",
                      ].join(" ")}
                    >
                      <Avatar
                        name={member.name}
                        size="xs"
                        seed={member._id}
                      />
                      <span className="font-semibold text-zinc-900 truncate">
                        {member.name}
                      </span>
                    </button>
                  ))}
                </div>
              ) : null}
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={handleInputChange}
                onKeyDown={handleKeyDown}
                placeholder={
                  tab === "direct" && dmTarget
                    ? `Message ${dmTarget.name.split(" ")[0]}…`
                    : "Type a message…"
                }
                className="flex-1 h-9 px-3 bg-white ring-1 ring-inset ring-zinc-200 rounded-lg text-sm text-zinc-900 placeholder:text-zinc-400 focus:ring-zinc-400 outline-none transition-shadow"
              />
              <Button
                type="submit"
                variant="primary"
                size="sm"
                disabled={!input.trim() || (tab === "direct" && !dmTarget)}
                leftIcon={sendIcon}
              >
                Send
              </Button>
            </form>
          )}
        </div>
      ) : null}
    </>
  );
}

interface TabButtonProps {
  active: boolean;
  showUnread: boolean;
  onClick: () => void;
  children: React.ReactNode;
}

function TabButton({ active, showUnread, onClick, children }: TabButtonProps) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={active}
      onClick={onClick}
      className={[
        "relative flex-1 inline-flex items-center justify-center gap-1.5 h-8 px-3 rounded-lg text-xs font-semibold transition-colors",
        active
          ? "bg-zinc-900 text-white"
          : "text-zinc-600 hover:text-zinc-900 hover:bg-zinc-50",
      ].join(" ")}
    >
      {children}
      {showUnread ? (
        <span
          aria-label="Unread"
          className={[
            "h-1.5 w-1.5 rounded-full",
            active ? "bg-white" : "bg-red-500",
          ].join(" ")}
        />
      ) : null}
    </button>
  );
}
