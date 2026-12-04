"use client";

import { useEffect, useRef, useState } from "react";
import { Bot, Send, Sparkles } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";

const QUICK_QUESTIONS = [
  "Size / အရွယ်အစား ဘယ်လောက်ရှိလဲ?",
  "ပို့ဆောင်ရေး (Delivery) ဘယ်လိုလဲ?",
  "ငွေပေးချေမှု ဘယ်လိုရှင်းရမလဲ?",
  "ပစ္စည်း လက်ရှိရှိသေးလား?",
];

export function ProductFaqAssistant({
  productSlug,
  shopName,
}: {
  productSlug: string;
  shopName: string;
}) {
  const [question, setQuestion] = useState("");
  const [activeQuestion, setActiveQuestion] = useState<string | null>(null);
  const [displayedAnswer, setDisplayedAnswer] = useState<string>("");
  const [isWaiting, setIsWaiting] = useState(false);
  const [isTyping, setIsTyping] = useState(false);

  const requestIdRef = useRef(0);
  const typingTimerRef = useRef<number | null>(null);

  function stopTypingTimer() {
    if (typingTimerRef.current !== null) {
      window.clearInterval(typingTimerRef.current);
      typingTimerRef.current = null;
    }
  }

  useEffect(() => {
    return () => stopTypingTimer();
  }, []);

  function startTypewriter(answer: string, reqId: number) {
    stopTypingTimer();
    const chars = Array.from(answer);
    let idx = 0;
    setDisplayedAnswer("");
    setIsTyping(true);

    typingTimerRef.current = window.setInterval(() => {
      if (reqId !== requestIdRef.current) {
        stopTypingTimer();
        return;
      }
      idx = Math.min(chars.length, idx + 3);
      setDisplayedAnswer(chars.slice(0, idx).join(""));
      if (idx >= chars.length) {
        stopTypingTimer();
        setIsTyping(false);
      }
    }, 22);
  }

  async function ask(rawQuestion: string) {
    const trimmed = rawQuestion.trim();
    if (trimmed.length < 2) {
      toast.error("မေးခွန်း ရေးသားပေးပါ။");
      return;
    }

    stopTypingTimer();
    const reqId = ++requestIdRef.current;

    // Replace previous Q&A immediately and show live typing indicator
    setActiveQuestion(trimmed);
    setDisplayedAnswer("");
    setIsTyping(false);
    setQuestion("");
    setIsWaiting(true);

    try {
      const res = await fetch("/api/ai/product-faq", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productSlug, question: trimmed }),
      });

      const json = (await res.json()) as {
        answer?: string;
        source?: "instant" | "ai";
        error?: string;
      };

      if (reqId !== requestIdRef.current) return;

      if (!res.ok || !json.answer) {
        setIsWaiting(false);
        setActiveQuestion(null);
        toast.error(json.error || "AI ပြန်ကြားရာတွင် အမှားဖြစ်ပွားပါသည်။");
        return;
      }

      // Brief natural typing pause for instant replies so it feels like a live chat
      if (json.source === "instant") {
        await new Promise((r) => window.setTimeout(r, 340));
      }

      if (reqId !== requestIdRef.current) return;

      setIsWaiting(false);
      startTypewriter(json.answer, reqId);
    } catch {
      if (reqId !== requestIdRef.current) return;
      setIsWaiting(false);
      setActiveQuestion(null);
      toast.error("ကွန်ရက်ချိတ်ဆက်မှု မအောင်မြင်ပါ။");
    }
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    void ask(question);
  }

  return (
    <Card className="border-primary/25 bg-muted/20">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <Bot className="size-4 text-primary" />
          <span>AI အမေးအဖြေ လက်ထောက် (Auto-Reply)</span>
        </CardTitle>
        <CardDescription>
          {shopName} ၏ ဤပစ္စည်းနှင့်ပတ်သက်ပြီး Size, Delivery, ငွေပေးချေမှု စသည်တို့ကို
          ချက်ချင်း မေးမြန်းနိုင်ပါသည်။
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-3">
        {/* Quick FAQ Chips */}
        <div className="flex flex-wrap gap-1.5">
          {QUICK_QUESTIONS.map((q) => (
            <button
              key={q}
              type="button"
              disabled={isWaiting}
              onClick={() => void ask(q)}
              className="rounded-full border bg-background px-2.5 py-1 text-xs text-muted-foreground transition hover:border-primary/50 hover:text-foreground disabled:opacity-50"
            >
              {q}
            </button>
          ))}
        </div>

        {/* Live Single-Turn Chat Bubble Window */}
        {activeQuestion && (
          <div className="space-y-2.5 rounded-xl border bg-background p-3">
            {/* Buyer Bubble (Right) */}
            <div className="flex justify-end">
              <div className="max-w-[85%] rounded-2xl rounded-br-sm bg-primary px-3 py-2 text-xs text-primary-foreground sm:text-sm">
                {activeQuestion}
              </div>
            </div>

            {/* Shop AI Bubble (Left) */}
            <div className="flex items-start gap-2">
              <div className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary/15 text-primary">
                <Sparkles className="size-3.5" />
              </div>

              <div className="max-w-[85%] rounded-2xl rounded-bl-sm bg-muted/70 px-3 py-2 text-xs text-foreground sm:text-sm">
                {isWaiting ? (
                  <span className="inline-flex items-center gap-1 text-muted-foreground">
                    <span>typing</span>
                    <span className="inline-flex gap-0.5">
                      <span className="size-1 animate-bounce rounded-full bg-primary [animation-delay:0ms]" />
                      <span className="size-1 animate-bounce rounded-full bg-primary [animation-delay:150ms]" />
                      <span className="size-1 animate-bounce rounded-full bg-primary [animation-delay:300ms]" />
                    </span>
                  </span>
                ) : (
                  <p className="whitespace-pre-line leading-relaxed">
                    {displayedAnswer}
                    {isTyping && (
                      <span className="ml-0.5 inline-block h-3.5 w-1 animate-pulse bg-primary align-middle" />
                    )}
                  </p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Custom Question Input */}
        <form onSubmit={handleSubmit} className="flex gap-2">
          <Input
            id="faq-question"
            name="question"
            placeholder="သိလိုသည်များ မေးမြန်းပါ..."
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            disabled={isWaiting}
            className="bg-background"
          />
          <Button
            type="submit"
            size="sm"
            disabled={isWaiting}
            className="h-9 shrink-0 px-3"
          >
            <Send className="size-4" />
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
