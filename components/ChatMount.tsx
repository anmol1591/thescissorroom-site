"use client";

import dynamic from "next/dynamic";

const ChatWindow = dynamic(() => import("./ChatWindow").then((mod) => mod.ChatWindow), {
  ssr: false,
});

export function ChatMount() {
  return <ChatWindow />;
}
