"use client";

import { useState } from "react";
import { Bot, Loader2, Send, Sparkles } from "lucide-react";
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

interface QaMessage {
  id: string;
  question: string;
  answer: string;
}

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
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState<QaMessage[]>([]);

  async function ask(rawQuestion: string) {
    const trimmed = rawQuestion.trim();
    if (trimmed.length < 2) {
      toast.error("မေးခွန်း ရေးသားပေးပါ။");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/ai/product-faq", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productSlug, question: trimmed }),
      });

      const json = (await res.json()) as { answer?: string; error?: string };
      if (!res.ok || !json.answer) {
        toast.error(json.error || "AI ပြန်ကြားရာတွင် အမှားဖြစ်ပွားပါသည်။");
        return;
      }

      setHistory((prev) => [
        ...prev,
        { id: `${Date.now()}`, question: trimmed, answer: json.answer! },
      ]);
      setQuestion("");
    } catch {
      toast.error("ကွန်ရက်ချိတ်ဆက်မှု မအောင်မြင်ပါ။");
    } finally {
      setLoading(false);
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
              disabled={loading}
              onClick={() => void ask(q)}
              className="rounded-full border bg-background px-2.5 py-1 text-xs text-muted-foreground transition hover:border-primary/50 hover:text-foreground disabled:opacity-50"
            >
              {q}
            </button>
          ))}
        </div>

        {/* Q&A History */}
        {history.length > 0 && (
          <div className="space-y-2.5 rounded-lg border bg-background p-3">
            {history.map((item) => (
              <div key={item.id} className="space-y-1.5 text-xs sm:text-sm">
                <p className="font-medium text-foreground">
                  မေး: {item.question}
                </p>
                <div className="flex items-start gap-2 rounded-md bg-primary/5 p-2.5 text-muted-foreground">
                  <Sparkles className="mt-0.5 size-3.5 shrink-0 text-primary" />
                  <p className="whitespace-pre-line text-foreground/90">
                    {item.answer}
                  </p>
                </div>
              </div>
            ))}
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
            disabled={loading}
            className="bg-background"
          />
          <Button type="submit" size="sm" disabled={loading} className="h-9 shrink-0 px-3">
            {loading ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Send className="size-4" />
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
