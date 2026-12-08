import { useEffect, useRef, useState } from 'react';
import type { FormEvent, KeyboardEvent, RefObject } from 'react';
import ReactMarkdown from 'react-markdown';
import {
  AlertCircle,
  ArrowUpRight,
  Compass,
  MessageSquarePlus,
  RotateCcw,
  Send,
  Trash2,
} from 'lucide-react';
import { FEATURED_DESTINATIONS, SUGGESTED_QUESTIONS } from '../data/travelData';
import { DestinationImage } from './DestinationImage';

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: string;
  isWelcome?: boolean;
}

interface ChatWorkspaceProps {
  inputRef: RefObject<HTMLTextAreaElement | null>;
}

const WELCOME_MESSAGE_TEXT =
  'Hello! Welcome to TourMate AI. Your smart travel companion!\n\nAsk me about tourist places, famous landmarks, day-by-day trip plans, local foods, best seasons to visit, travel tips, or approximate budgets. Pick a suggested question on the left or type your own below.';

function formatCurrentTime(): string {
  return new Date().toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });
}

function createWelcomeMessage(): ChatMessage {
  return {
    id: `welcome-${Date.now()}`,
    role: 'model',
    text: WELCOME_MESSAGE_TEXT,
    timestamp: formatCurrentTime(),
    isWelcome: true,
  };
}

export function ChatWorkspace({ inputRef }: ChatWorkspaceProps) {
  const [messages, setMessages] = useState<ChatMessage[]>(() => [createWelcomeMessage()]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [failedPrompt, setFailedPrompt] = useState<string | null>(null);
  const [sessionNotice, setSessionNotice] = useState<string | null>(null);

  const messagesContainerRef = useRef<HTMLDivElement | null>(null);

  const hasConversation = messages.some((msg) => !msg.isWelcome);

  // Smoothly scroll the chat panel to the latest message without hijacking page scroll
  useEffect(() => {
    const container = messagesContainerRef.current;
    if (container) {
      container.scrollTo({
        top: container.scrollHeight,
        behavior: 'smooth',
      });
    }
  }, [messages, isLoading, errorMessage]);

  async function sendPrompt(rawText: string, isRetry = false) {
    const trimmed = rawText.trim();
    if (!trimmed || isLoading) return;

    setErrorMessage(null);
    setFailedPrompt(null);
    setSessionNotice(null);

    // Build history from real conversation turns (excluding the static greeting)
    const historyToSend = messages
      .filter((msg) => !msg.isWelcome)
      .slice(-14)
      .map((msg) => ({ role: msg.role, text: msg.text }));

    if (!isRetry) {
      const userMsg: ChatMessage = {
        id: `user-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        role: 'user',
        text: trimmed,
        timestamp: formatCurrentTime(),
      };
      setMessages((prev) => [...prev, userMsg]);
      setInputValue('');
    }

    setIsLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          history: isRetry ? historyToSend.slice(0, -1) : historyToSend,
        }),
      });

      const data = (await response.json().catch(() => ({}))) as {
        reply?: string;
        error?: string;
      };

      if (!response.ok || !data.reply) {
        throw new Error(
          data.error ||
            'TourMate AI could not complete your request right now. Please try again.'
        );
      }

      const botMsg: ChatMessage = {
        id: `model-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        role: 'model',
        text: data.reply,
        timestamp: formatCurrentTime(),
      };

      setMessages((prev) => [...prev, botMsg]);
    } catch (err: unknown) {
      const friendlyError =
        err instanceof Error
          ? err.message
          : 'Unable to reach TourMate AI. Please check your connection and try again.';
      setErrorMessage(friendlyError);
      setFailedPrompt(trimmed);
    } finally {
      setIsLoading(false);
    }
  }

  function handleFormSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void sendPrompt(inputValue);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      void sendPrompt(inputValue);
    }
  }

  function handleSuggestionClick(question: string) {
    if (isLoading) return;
    void sendPrompt(question);
    // On smaller viewports, bring the chat panel into view cleanly
    if (window.innerWidth < 1024) {
      const chatPanel = document.getElementById('tourmate-chat-panel');
      chatPanel?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  function handleNewConversation() {
    if (isLoading) return;
    setMessages([createWelcomeMessage()]);
    setInputValue('');
    setErrorMessage(null);
    setFailedPrompt(null);
    setSessionNotice('Started a new conversation.');
    inputRef.current?.focus();
  }

  function handleClearChat() {
    if (isLoading) return;
    setMessages([createWelcomeMessage()]);
    setInputValue('');
    setErrorMessage(null);
    setFailedPrompt(null);
    setSessionNotice('Chat history cleared.');
  }

  return (
    <section
      id="chat-section"
      aria-label="TourMate AI Tourism Chatbot Workspace"
      className="max-w-6xl mx-auto px-4 sm:px-6 -mt-12 sm:-mt-16 relative z-20 pb-16 sm:pb-20"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left Sidebar: Suggested Questions & Destination Spotlights */}
        <aside className="lg:col-span-4 flex flex-col gap-6 order-2 lg:order-1">
          {/* Suggested Questions Card */}
          <div className="bg-white border border-[#D4E6EA] rounded-2xl p-5 sm:p-6 shadow-xs">
            <div className="mb-4">
              <h2 className="text-base font-bold text-[#0F2429] tracking-tight">
                Suggested Questions
              </h2>
              <p className="text-sm text-[#4D6870] mt-1">
                Click any travel question below to ask TourMate AI right away.
              </p>
            </div>

            <div className="flex flex-col gap-2.5">
              {SUGGESTED_QUESTIONS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  disabled={isLoading}
                  onClick={() => handleSuggestionClick(item.question)}
                  className="group w-full text-left px-3.5 py-3 rounded-xl bg-[#F7FBFC] hover:bg-[#EBF6FA] border border-[#DCEBEF] hover:border-[#0E7C5B]/50 transition-all duration-150 flex items-center justify-between gap-3 cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E7C5B]"
                >
                  <div className="min-w-0">
                    <span className="block text-sm font-medium text-[#153138] group-hover:text-[#0B5D45] leading-snug">
                      {item.question}
                    </span>
                    <span className="block text-xs text-[#5E7A82] mt-0.5">
                      {item.category}
                    </span>
                  </div>
                  <ArrowUpRight
                    className="w-4 h-4 text-[#5D7E87] group-hover:text-[#0E7C5B] shrink-0 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    aria-hidden="true"
                  />
                </button>
              ))}
            </div>
          </div>

          {/* Curated Destination Spotlights */}
          <div className="bg-white border border-[#D4E6EA] rounded-2xl p-5 sm:p-6 shadow-xs">
            <div className="mb-4">
              <h2 className="text-base font-bold text-[#0F2429] tracking-tight">
                Explore Popular Spots
              </h2>
              <p className="text-sm text-[#4D6870] mt-1">
                Tap a destination card to start a guided conversation.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-3.5">
              {FEATURED_DESTINATIONS.map((spot) => (
                <button
                  key={spot.id}
                  type="button"
                  disabled={isLoading}
                  onClick={() => handleSuggestionClick(spot.prompt)}
                  className="group relative overflow-hidden rounded-xl border border-[#D8E9EE] text-left aspect-[16/9] sm:aspect-[4/3] lg:aspect-[16/9] cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E7C5B]"
                >
                  <DestinationImage
                    src={spot.image}
                    alt={spot.alt}
                    fallbackTitle={spot.name}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#081F25]/85 via-[#081F25]/30 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-3.5 flex items-end justify-between gap-2">
                    <div>
                      <p className="text-sm font-bold text-white leading-tight">
                        {spot.name}
                      </p>
                      <p className="text-xs text-[#D5EEF5] mt-0.5">
                        {spot.region} <span aria-hidden="true">&middot;</span> {spot.theme}
                      </p>
                    </div>
                    <ArrowUpRight
                      className="w-4 h-4 text-white/85 group-hover:text-white shrink-0"
                      aria-hidden="true"
                    />
                  </div>
                </button>
              ))}
            </div>
          </div>
        </aside>

        {/* Right Main Column: Interactive Chat Interface */}
        <div
          id="tourmate-chat-panel"
          className="lg:col-span-8 order-1 lg:order-2 flex flex-col bg-white border border-[#D4E6EA] rounded-2xl shadow-sm overflow-hidden min-h-[580px] lg:min-h-[760px] lg:max-h-[820px]"
        >
          {/* Chat Header Bar */}
          <div className="px-4 sm:px-6 py-4 bg-white border-b border-[#E1EEF1] flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-[#E8F6F1] text-[#0E7C5B] flex items-center justify-center shrink-0">
                <Compass className="w-5 h-5" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <h2 className="text-base font-bold text-[#0F2429] leading-tight truncate">
                  TourMate AI Assistant
                </h2>
                <p className="text-xs text-[#526E76] mt-0.5 truncate">
                  Destinations &middot; Itineraries &middot; Local Food &middot; Travel Tips
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleNewConversation}
                disabled={isLoading}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#0E7C5B] bg-[#EAF7F2] hover:bg-[#DCF1E9] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E7C5B]"
              >
                <MessageSquarePlus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>New Chat</span>
              </button>

              <button
                type="button"
                onClick={handleClearChat}
                disabled={isLoading || !hasConversation}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#4A656D] bg-[#F2F8FA] hover:bg-[#E5F1F5] hover:text-[#0F2429] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E7C5B]"
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Clear Chat</span>
              </button>
            </div>
          </div>

          {/* Optional subtle confirmation notice after reset/clear */}
          {sessionNotice && (
            <div
              role="status"
              className="px-4 sm:px-6 py-2 bg-[#EDF7FB] border-b border-[#D7EAF2] text-xs text-[#1B576E] flex items-center justify-between"
            >
              <span>{sessionNotice}</span>
              <button
                type="button"
                onClick={() => setSessionNotice(null)}
                className="text-xs font-medium text-[#1B576E] hover:underline cursor-pointer"
              >
                Dismiss
              </button>
            </div>
          )}

          {/* Chat Message Stream */}
          <div
            ref={messagesContainerRef}
            aria-live="polite"
            className="flex-1 overflow-y-auto chat-scroll px-4 sm:px-6 py-5 space-y-5 bg-[#F8FCFD]"
          >
            {messages.map((msg) => {
              const isUser = msg.role === 'user';
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`flex items-end gap-2.5 max-w-[92%] sm:max-w-[82%] ${
                      isUser ? 'flex-row-reverse' : 'flex-row'
                    }`}
                  >
                    {!isUser && (
                      <div
                        className="w-8 h-8 rounded-lg bg-[#0E7C5B] text-white flex items-center justify-center shrink-0 mb-0.5"
                        aria-hidden="true"
                      >
                        <Compass className="w-4 h-4" />
                      </div>
                    )}

                    <div
                      className={
                        isUser
                          ? 'bg-[#0E7C5B] text-white px-4 py-3 rounded-2xl rounded-br-sm shadow-xs text-[0.9375rem] leading-relaxed'
                          : 'bg-white border border-[#D4E7F0] text-[#0F2429] px-4 sm:px-5 py-3.5 rounded-2xl rounded-bl-sm shadow-xs'
                      }
                    >
                      {isUser ? (
                        <p className="whitespace-pre-wrap break-words">{msg.text}</p>
                      ) : (
                        <div className="tourmate-markdown break-words">
                          <ReactMarkdown>{msg.text}</ReactMarkdown>
                        </div>
                      )}
                    </div>
                  </div>

                  <span
                    className={`text-[11px] text-[#647F87] mt-1.5 tabular-nums ${
                      isUser ? 'pr-1' : 'pl-11'
                    }`}
                  >
                    {isUser ? 'You' : 'TourMate AI'} &middot; {msg.timestamp}
                  </span>
                </div>
              );
            })}

            {/* Typing Indicator */}
            {isLoading && (
              <div className="flex items-start gap-2.5" role="status" aria-label="TourMate AI is typing">
                <div
                  className="w-8 h-8 rounded-lg bg-[#0E7C5B] text-white flex items-center justify-center shrink-0"
                  aria-hidden="true"
                >
                  <Compass className="w-4 h-4" />
                </div>
                <div className="bg-[#EAF6FB] border border-[#D1E8F2] px-4 py-3 rounded-2xl rounded-bl-sm flex items-center gap-3">
                  <div className="flex items-center gap-1.5" aria-hidden="true">
                    <span className="typing-dot w-2 h-2 rounded-full bg-[#0E7C5B]" />
                    <span className="typing-dot w-2 h-2 rounded-full bg-[#0E7C5B]" />
                    <span className="typing-dot w-2 h-2 rounded-full bg-[#0E7C5B]" />
                  </div>
                  <span className="text-xs font-medium text-[#2A5969]">
                    TourMate AI is preparing your travel guide...
                  </span>
                </div>
              </div>
            )}

            {/* Friendly Error State */}
            {errorMessage && (
              <div
                role="alert"
                className="bg-[#FEF5F5] border border-[#F2C9C9] rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="flex items-start gap-2.5 text-[#8A2626]">
                  <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
                  <div className="text-sm leading-snug">
                    <p className="font-semibold">Unable to get a response</p>
                    <p className="text-[#9E3838] mt-0.5">{errorMessage}</p>
                  </div>
                </div>
                {failedPrompt && (
                  <button
                    type="button"
                    onClick={() => void sendPrompt(failedPrompt, true)}
                    className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#B83232] hover:bg-[#9B2626] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B83232]"
                  >
                    <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Try Again</span>
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Message Input Composer */}
          <form
            onSubmit={handleFormSubmit}
            className="p-3.5 sm:p-4 bg-white border-t border-[#E1EEF1]"
          >
            <div className="flex items-end gap-2.5 bg-[#F5FAFB] border border-[#CBE0E6] focus-within:border-[#0E7C5B] focus-within:ring-2 focus-within:ring-[#0E7C5B]/15 rounded-xl p-2 transition-all">
              <label htmlFor="tourmate-chat-input" className="sr-only">
                Ask TourMate AI a travel question
              </label>
              <textarea
                id="tourmate-chat-input"
                ref={inputRef}
                rows={1}
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={handleKeyDown}
                disabled={isLoading}
                placeholder="Ask about places, itineraries, food, best seasons, or budgets..."
                className="flex-1 resize-none bg-transparent px-2.5 py-2 text-sm sm:text-[0.9375rem] text-[#0F2429] placeholder:text-[#6B868E] focus:outline-none max-h-32 leading-relaxed disabled:opacity-60"
              />
              <button
                type="submit"
                disabled={isLoading || inputValue.trim().length === 0}
                aria-label="Send message"
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#0E7C5B] hover:bg-[#0A6449] text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E7C5B] focus-visible:ring-offset-1"
              >
                <span>Send</span>
                <Send className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
            <p className="text-xs text-[#617B83] mt-2 px-1">
              Press Enter to send &middot; Budgets and travel timings are approximate; please verify before booking.
            </p>
          </form>
        </div>
      </div>
    </section>
  );
}
