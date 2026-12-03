"use client";

import React, { useState } from "react";
import { Bot, X, Send, Sparkles } from "lucide-react";

interface ChatMsg {
  role: "user" | "assistant";
  text: string;
}

export function AiAssistantWidget() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      role: "assistant",
      text: "สวัสดีครับ! ผมคือผู้ช่วย AI ของ Punisa Resident 🏠 ถามเรื่องห้องว่าง งบประมาณ รายวัน/รายเดือน หรือขั้นตอนการจองได้เลยครับ",
    },
  ]);

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;
    const userText = input.trim();
    setInput("");
    setMessages((prev) => [...prev, { role: "user", text: userText }]);
    setLoading(true);

    try {
      const budgetMatch = userText.match(/\d{3,5}/);
      const res = await fetch("/api/ai/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: userText,
          budget: budgetMatch ? Number(budgetMatch[0]) : undefined,
        }),
      });
      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        { role: "assistant", text: data.reply || "ขออภัย ไม่สามารถประมวลผลได้ในขณะนี้" },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", text: "เกิดข้อผิดพลาดในการเชื่อมต่อ กรุณาลองใหม่อีกครั้งครับ" },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-5 right-5 z-50">
      {open ? (
        <div className="w-80 sm:w-96 bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[500px]">
          <div className="bg-[#1C3A79] text-white px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-300" />
              <span className="font-semibold text-sm">Punisa AI Assistant</span>
            </div>
            <button type="button" onClick={() => setOpen(false)} className="hover:text-blue-200">
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="flex-1 p-3 overflow-y-auto space-y-3 bg-slate-50">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`text-xs leading-relaxed p-2.5 rounded-xl whitespace-pre-line ${
                  m.role === "user"
                    ? "bg-[#1C3A79] text-white ml-8"
                    : "bg-white border border-slate-200 text-slate-700 mr-8"
                }`}
              >
                {m.text}
              </div>
            ))}
            {loading && <div className="text-xs text-slate-400">กำลังค้นหาข้อมูล...</div>}
          </div>
          <form onSubmit={sendMessage} className="p-2.5 border-t border-slate-200 bg-white flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="พิมพ์คำถาม เช่น แนะนำห้องงบ 4000..."
              className="flex-1 text-xs border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:border-[#1C3A79]"
            />
            <button
              type="submit"
              disabled={loading}
              className="bg-[#1C3A79] hover:bg-[#073763] text-white p-2 rounded-lg transition disabled:opacity-50"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="flex items-center gap-2 bg-[#1C3A79] hover:bg-[#073763] text-white px-4 py-3 rounded-full shadow-lg transition hover:scale-105"
        >
          <Bot className="w-5 h-5" />
          <span className="text-sm font-medium hidden sm:inline">ผู้ช่วยแนะนำห้องพัก AI</span>
        </button>
      )}
    </div>
  );
}
