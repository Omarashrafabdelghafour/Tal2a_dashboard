import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  ArrowLeft,
  BookOpen,
  CheckCheck,
  MessageSquare,
  MoreVertical,
  RotateCcw,
  Search,
  Send,
  Settings2,
  ShoppingBag,
  SlidersHorizontal,
  Sparkles,
  Tag,
  X,
} from "lucide-react";
import axios from "axios";

import { getAllBrandsAPI } from "@/pages/brands/features/getAllBrands/getAllBrandsAPI";
import { getChatOptionsAPI, sendChatMessageAPI } from "./aiAssistantAPI";
import { ChatLexiconTab } from "./components/ChatLexiconTab";
import { ChatOptionsTab } from "./components/ChatOptionsTab";
import { GarmentTypesTab } from "./components/GarmentTypesTab";
import { ProductModal } from "./components/ProductModal";
import { ProductsPopup } from "./components/ProductsPopup";
import {
  getChatProductId,
  type ChatMessage,
  type ChatProduct,
  type QuickAskOption,
} from "./types";

type AssistantTab = "chat" | "options" | "lexicon" | "garment-types";

const DEFAULT_QUICK_PROMPT_OPTIONS: QuickAskOption[] = [
  { label: "All products", query: "Show all products" },
  { label: "Top rated", query: "Top rated products" },
  { label: "Cheapest items", query: "Cheapest products" },
  { label: "بدلة سوداء", query: "بدلة سوداء" },
  { label: "Tie House", query: "Tie House products" },
  { label: "Wedding outfit", query: "Smart outfit for a wedding" },
];

const GREETING_ONLY_RE =
  /^(?:hi|hello|hey|yo|salam|marhaba|ahlan|اهلا|مرحبا|السلام عليكم|ازيك|thanks?|شكرا)[!?.،,\s]*$/i;

function formatTime(date = new Date()): string {
  return date.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
}

function cleanTextWhenCardsPresent(
  text: string,
  products?: ChatProduct[],
): string {
  if (!products || products.length === 0) return text;
  let cleaned = text;
  for (const product of products) {
    for (const url of product.image_urls ?? []) {
      const escaped = url.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      cleaned = cleaned
        .replace(new RegExp(`!\\[[^\\]]*\\]\\(${escaped}\\)`, "g"), "")
        .replace(new RegExp(`\\[[^\\]]*\\]\\(${escaped}\\)`, "g"), "")
        .replace(new RegExp(escaped, "g"), "");
    }
  }
  return cleaned
    .replace(/^[ \t]*[-*]?\s*image(?:_urls?|s)?\s*:[^\n]*$/gim, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function createWelcomeMessage(): ChatMessage {
  return {
    id: "welcome",
    sender: "ai",
    text: "Hello! Welcome to Tal2a AI. Use the filter dropdowns below or type what outfit, brand, or price range you're looking for.",
    timestamp: formatTime(),
  };
}

export const AIAssistantPage = () => {
  const [activeTab, setActiveTab] = useState<AssistantTab>("chat");

  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    createWelcomeMessage(),
  ]);
  const [input, setInput] = useState("");
  const [threadId, setThreadId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<ChatProduct | null>(
    null,
  );
  const [popupState, setPopupState] = useState<{
    products: ChatProduct[];
    timestamp: string;
  } | null>(null);
  const [showMenu, setShowMenu] = useState(false);
  const [avatarFailed, setAvatarFailed] = useState(false);

  // Dynamic options loaded from backend (/chat/options + /brand)
  const [quickPromptOptions, setQuickPromptOptions] = useState<
    QuickAskOption[]
  >(DEFAULT_QUICK_PROMPT_OPTIONS);
  const [brandOptions, setBrandOptions] = useState<string[]>([]);
  const [sizeOptions, setSizeOptions] = useState<string[]>([]);
  const [genderOptions, setGenderOptions] = useState<string[]>([
    "male",
    "female",
  ]);

  // Persistent filter dropdown states
  const [selectedBrand, setSelectedBrand] = useState("");
  const [selectedGender, setSelectedGender] = useState("");
  const [selectedSize, setSelectedSize] = useState("");
  const [selectedMaxPrice, setSelectedMaxPrice] = useState("");
  const [selectedQuickPrompt, setSelectedQuickPrompt] = useState("");

  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    Promise.allSettled([
      getChatOptionsAPI(controller.signal),
      getAllBrandsAPI({}, controller.signal),
    ])
      .then(([optionsResult, brandsResult]) => {
        if (!active) return;

        if (optionsResult.status === "fulfilled" && optionsResult.value) {
          const opts = optionsResult.value;
          if (Array.isArray(opts.quickAsks) && opts.quickAsks.length > 0) {
            setQuickPromptOptions(opts.quickAsks);
          }
          if (Array.isArray(opts.sizes)) {
            setSizeOptions(opts.sizes);
          }
          if (Array.isArray(opts.genders) && opts.genders.length > 0) {
            setGenderOptions(opts.genders);
          }
          if (Array.isArray(opts.brands)) {
            setBrandOptions(opts.brands);
          }
        }

        if (brandsResult.status === "fulfilled" && brandsResult.value) {
          const brandNames = Array.from(
            new Set(
              brandsResult.value
                .map((b) => (typeof b?.name === "string" ? b.name.trim() : ""))
                .filter(Boolean),
            ),
          ).sort((a, b) => a.localeCompare(b));

          if (brandNames.length > 0) {
            setBrandOptions(brandNames);
          }
        }
      })
      .catch((err) => {
        console.warn("Could not load chat options/brands:", err);
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, []);

  const resetChat = () => {
    setThreadId(null);
    setMessages([createWelcomeMessage()]);
    setPopupState(null);
    setShowMenu(false);
    inputRef.current?.focus();
  };

  const buildFilteredQuery = (
    baseText: string,
    brand = selectedBrand,
    gender = selectedGender,
    size = selectedSize,
    maxPrice = selectedMaxPrice,
  ) => {
    const trimmed = baseText.trim();
    if (trimmed && GREETING_ONLY_RE.test(trimmed)) {
      return trimmed;
    }

    const parts: string[] = [];
    if (trimmed) {
      parts.push(trimmed);
    } else {
      parts.push("Show");
    }

    if (brand && !trimmed.toLowerCase().includes(brand.toLowerCase())) {
      parts.push(brand);
    }

    if (gender && !/\b(?:male|female|men|women)\b|رجالي|حريمي/i.test(trimmed)) {
      parts.push(trimmed ? `for ${gender}` : `${gender} products`);
    } else if (!trimmed && !brand) {
      parts.push("products");
    }

    if (size && !/(?:size|sizes|مقاس)\s*:?\s*/i.test(trimmed)) {
      parts.push(`size ${size}`);
    }

    if (maxPrice && !/(?:under|less than|below|<)\s*\d+/i.test(trimmed)) {
      parts.push(`under ${maxPrice} EGP`);
    }

    return parts.join(" ").trim();
  };

  const sendMessage = async (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed || isLoading) return;

    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: "user",
      text: trimmed,
      timestamp: formatTime(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);

    try {
      const data = await sendChatMessageAPI(trimmed, threadId);
      if (data.threadId && !threadId) {
        setThreadId(data.threadId);
      }

      const products = Array.isArray(data.products) ? data.products : [];
      const fallbackText =
        products.length > 0
          ? "Here are the matching products from Tal2a:"
          : "I couldn't find any matching products.";

      const timestamp = formatTime();
      const aiMessage: ChatMessage = {
        id: `ai-${Date.now()}`,
        sender: "ai",
        text:
          cleanTextWhenCardsPresent(data.response || fallbackText, products) ||
          fallbackText,
        timestamp,
        products,
      };

      setMessages((prev) => [...prev, aiMessage]);
      if (products.length > 0) {
        setPopupState({ products, timestamp });
      }
    } catch (err) {
      let errorMsg = "Failed to connect to Tal2a AI server.";
      if (axios.isAxiosError(err)) {
        errorMsg = err.response
          ? `Server responded with ${err.response.status}`
          : err.message;
      } else if (err instanceof Error) {
        errorMsg = err.message;
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          sender: "ai",
          text: `Could not reach the Tal2a backend (${errorMsg}). Please try again.`,
          timestamp: formatTime(),
          isError: true,
        },
      ]);
    } finally {
      setIsLoading(false);
      inputRef.current?.focus();
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const query = buildFilteredQuery(input);
    void sendMessage(query);
  };

  const handleApplyFilters = () => {
    const query = buildFilteredQuery(input);
    void sendMessage(query);
  };

  const clearFilters = () => {
    setSelectedBrand("");
    setSelectedGender("");
    setSelectedSize("");
    setSelectedMaxPrice("");
  };

  const hasActiveFilters = Boolean(
    selectedBrand || selectedGender || selectedSize || selectedMaxPrice,
  );

  const handleRunQuickAskFromOptions = (query: string) => {
    setActiveTab("chat");
    void sendMessage(query);
  };

  const renderAvatar = (size: "header" | "small") => {
    const sizeClass = size === "header" ? "size-10" : "size-8";
    return (
      <div className={`relative shrink-0 ${sizeClass}`}>
        {!avatarFailed ? (
          <img
            src={`${import.meta.env.BASE_URL}tal2a-avatar.jpg`}
            alt="Tal2a AI"
            className="h-full w-full rounded-full border border-white/25 bg-white object-cover object-top"
            onError={() => setAvatarFailed(true)}
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center rounded-full bg-emerald-700 text-sm font-bold text-white">
            T
          </div>
        )}
        {size === "header" && (
          <span
            aria-label="Online"
            className="absolute bottom-0 right-0 size-2.5 rounded-full border-2 border-[#064E36] bg-emerald-400"
          />
        )}
      </div>
    );
  };

  const selectBaseClass =
    "h-8 cursor-pointer rounded-lg border border-gray-200 bg-white px-2.5 text-xs font-medium text-gray-700 transition-colors focus:border-[#064E36] focus:outline-none disabled:opacity-60";

  const tabs: Array<{
    id: AssistantTab;
    label: string;
    icon: typeof MessageSquare;
  }> = [
    { id: "chat", label: "AI Chat", icon: MessageSquare },
    { id: "options", label: "Chat Options", icon: Settings2 },
    { id: "lexicon", label: "AI Lexicon", icon: BookOpen },
    { id: "garment-types", label: "Garment Types", icon: Tag },
  ];

  return (
    <div className="mx-auto w-full max-w-5xl space-y-4">
      {/* Sub-tabs under AI Assistant */}
      <div
        role="tablist"
        aria-label="AI Assistant sections"
        className="inline-flex flex-wrap gap-1.5 rounded-xl border border-gray-200 bg-white p-1 shadow-xs"
      >
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex cursor-pointer items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors sm:text-sm ${
                isActive
                  ? "bg-[#064E36] text-white shadow-xs"
                  : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
              }`}
            >
              <Icon size={15} aria-hidden="true" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {activeTab === "options" && (
        <ChatOptionsTab onRunQuickAsk={handleRunQuickAskFromOptions} />
      )}

      {activeTab === "lexicon" && <ChatLexiconTab />}

      {activeTab === "garment-types" && <GarmentTypesTab />}

      {activeTab === "chat" && (
        <div className="flex h-[calc(100vh-12rem)] min-h-[520px] flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
          {/* Top Chat Bar */}
          <header className="flex items-center justify-between bg-[#064E36] px-4 py-3 text-white sm:px-5">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={resetChat}
                title="Start new conversation"
                aria-label="New conversation"
                className="inline-flex size-9 cursor-pointer items-center justify-center rounded-full text-white/90 transition-colors hover:bg-white/10 hover:text-white"
              >
                <ArrowLeft size={20} />
              </button>

              {renderAvatar("header")}

              <div>
                <div className="flex items-center gap-1.5">
                  <h1 className="text-base font-bold leading-tight">
                    Tal2a AI
                  </h1>
                  <Sparkles size={15} className="text-emerald-300" />
                </div>
                <span className="text-xs text-emerald-100/90">
                  {isLoading ? "Searching catalog..." : "Online"}
                </span>
              </div>
            </div>

            <div className="relative">
              <button
                type="button"
                onClick={() => setShowMenu((prev) => !prev)}
                aria-label="More options"
                className="inline-flex size-9 cursor-pointer items-center justify-center rounded-full text-white/90 transition-colors hover:bg-white/10 hover:text-white"
              >
                <MoreVertical size={19} />
              </button>

              {showMenu && (
                <div className="absolute right-0 top-11 z-20 w-48 overflow-hidden rounded-xl border border-gray-200 bg-white py-1 text-gray-800 shadow-lg">
                  <button
                    type="button"
                    onClick={resetChat}
                    className="flex w-full cursor-pointer items-center gap-2 px-3.5 py-2 text-left text-xs font-medium hover:bg-gray-50"
                  >
                    <RotateCcw size={14} />
                    <span>New Conversation</span>
                  </button>
                </div>
              )}
            </div>
          </header>

          {/* Chat Messages */}
          <main
            className="flex-1 space-y-4 overflow-y-auto bg-[#F4F6F5] p-4 sm:p-5"
            onClick={() => showMenu && setShowMenu(false)}
          >
            {messages.map((msg) => {
              if (msg.sender === "user") {
                return (
                  <div key={msg.id} className="flex justify-end">
                    <div className="max-w-[82%] rounded-2xl rounded-br-sm bg-[#064E36] px-4 py-2.5 text-sm text-white shadow-xs sm:max-w-[70%]">
                      <p
                        className="whitespace-pre-wrap leading-relaxed"
                        dir="auto"
                      >
                        {msg.text}
                      </p>
                      <div className="mt-1 flex items-center justify-end gap-1 text-[10px] text-emerald-100/80">
                        <span>{msg.timestamp}</span>
                        <CheckCheck size={13} />
                      </div>
                    </div>
                  </div>
                );
              }

              return (
                <div key={msg.id} className="space-y-2">
                  <div className="flex items-end gap-2.5">
                    {renderAvatar("small")}
                    <div
                      className={`max-w-[82%] rounded-2xl rounded-bl-sm px-4 py-2.5 text-sm shadow-xs sm:max-w-[70%] ${
                        msg.isError
                          ? "border border-red-200 bg-red-50 text-red-700"
                          : "border border-gray-200/80 bg-white text-gray-800"
                      }`}
                    >
                      <p
                        className="whitespace-pre-wrap leading-relaxed"
                        dir="auto"
                      >
                        {msg.text}
                      </p>
                      <div className="mt-1 text-right text-[10px] text-gray-400">
                        <span>{msg.timestamp}</span>
                      </div>
                    </div>
                  </div>

                  {msg.products && msg.products.length > 0 && (
                    <div className="pl-10">
                      <button
                        type="button"
                        onClick={() =>
                          setPopupState({
                            products: msg.products!,
                            timestamp: msg.timestamp,
                          })
                        }
                        className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-emerald-700/25 bg-white px-3.5 py-2 text-xs font-semibold text-[#064E36] shadow-xs transition-colors hover:bg-emerald-50"
                      >
                        <ShoppingBag size={14} aria-hidden="true" />
                        <span>
                          Open {msg.products.length}{" "}
                          {msg.products.length === 1 ? "Product" : "Products"}{" "}
                          Popup
                        </span>
                      </button>
                    </div>
                  )}
                </div>
              );
            })}

            {isLoading && (
              <div className="flex items-end gap-2.5">
                {renderAvatar("small")}
                <div className="flex items-center gap-1.5 rounded-2xl rounded-bl-sm border border-gray-200/80 bg-white px-4 py-3 shadow-xs">
                  <span className="size-2 animate-bounce rounded-full bg-emerald-700/60 [animation-delay:0ms]" />
                  <span className="size-2 animate-bounce rounded-full bg-emerald-700/60 [animation-delay:150ms]" />
                  <span className="size-2 animate-bounce rounded-full bg-emerald-700/60 [animation-delay:300ms]" />
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </main>

          {/* Persistent Filter & Quick-Ask Bar */}
          <div
            aria-label="Product filters"
            className="flex flex-wrap items-center gap-2 border-t border-gray-200 bg-gray-50 px-3 py-2.5 sm:px-4"
          >
            <select
              className={selectBaseClass}
              aria-label="Quick prompts"
              value={selectedQuickPrompt}
              disabled={isLoading}
              onChange={(e) => {
                const val = e.target.value;
                setSelectedQuickPrompt("");
                if (val) {
                  const query = hasActiveFilters ? buildFilteredQuery(val) : val;
                  void sendMessage(query);
                }
              }}
            >
              <option value="">Quick Ask</option>
              {quickPromptOptions.map((opt) => (
                <option key={`${opt.label}-${opt.query}`} value={opt.query}>
                  {opt.label}
                </option>
              ))}
            </select>

            {brandOptions.length > 0 && (
              <select
                className={`${selectBaseClass} ${
                  selectedBrand
                    ? "border-[#064E36] bg-emerald-50 text-[#064E36]"
                    : ""
                }`}
                aria-label="Brand filter"
                value={selectedBrand}
                disabled={isLoading}
                onChange={(e) => setSelectedBrand(e.target.value)}
              >
                <option value="">Brand: All</option>
                {brandOptions.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            )}

            <select
              className={`${selectBaseClass} ${
                selectedGender
                  ? "border-[#064E36] bg-emerald-50 text-[#064E36]"
                  : ""
              }`}
              aria-label="Gender filter"
              value={selectedGender}
              disabled={isLoading}
              onChange={(e) => setSelectedGender(e.target.value)}
            >
              <option value="">Gender: All</option>
              {genderOptions.map((g) => (
                <option key={g} value={g}>
                  {g.charAt(0).toUpperCase() + g.slice(1)}
                </option>
              ))}
            </select>

            {sizeOptions.length > 0 && (
              <select
                className={`${selectBaseClass} ${
                  selectedSize
                    ? "border-[#064E36] bg-emerald-50 text-[#064E36]"
                    : ""
                }`}
                aria-label="Size filter"
                value={selectedSize}
                disabled={isLoading}
                onChange={(e) => setSelectedSize(e.target.value)}
              >
                <option value="">Size: All</option>
                {sizeOptions.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            )}

            <select
              className={`${selectBaseClass} ${
                selectedMaxPrice
                  ? "border-[#064E36] bg-emerald-50 text-[#064E36]"
                  : ""
              }`}
              aria-label="Max price filter"
              value={selectedMaxPrice}
              disabled={isLoading}
              onChange={(e) => setSelectedMaxPrice(e.target.value)}
            >
              <option value="">Price: Any</option>
              <option value="1000">Under 1,000 EGP</option>
              <option value="3000">Under 3,000 EGP</option>
              <option value="5000">Under 5,000 EGP</option>
              <option value="10000">Under 10,000 EGP</option>
            </select>

            <button
              type="button"
              disabled={isLoading}
              onClick={handleApplyFilters}
              title="Search with selected filters"
              className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg bg-[#064E36] px-3 text-xs font-semibold text-white transition-colors hover:bg-emerald-800 disabled:opacity-50"
            >
              <Search size={13} />
              <span>Find</span>
            </button>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearFilters}
                title="Clear filters"
                aria-label="Clear filters"
                className="inline-flex size-8 cursor-pointer items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-800"
              >
                <X size={13} />
              </button>
            )}
          </div>

          {/* Bottom Composer */}
          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-2.5 border-t border-gray-200 bg-white p-3 sm:px-4"
          >
            <div className="flex flex-1 items-center gap-2.5 rounded-full border border-gray-200 bg-gray-50 px-3.5 py-2 focus-within:border-[#064E36] focus-within:bg-white focus-within:ring-2 focus-within:ring-emerald-700/15">
              <span className="text-gray-400" aria-hidden="true">
                <SlidersHorizontal size={17} />
              </span>
              <input
                ref={inputRef}
                type="text"
                placeholder="Type a message..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                disabled={isLoading}
                dir="auto"
                className="w-full bg-transparent text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none disabled:opacity-60"
              />
            </div>

            <button
              type="submit"
              disabled={isLoading || (!input.trim() && !hasActiveFilters)}
              aria-label="Send message"
              className="inline-flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#064E36] text-white transition-colors hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Send size={17} />
            </button>
          </form>
        </div>
      )}

      <ProductsPopup
        products={popupState?.products ?? null}
        timestamp={popupState?.timestamp ?? ""}
        onClose={() => setPopupState(null)}
        onViewProduct={setSelectedProduct}
      />

      <ProductModal
        key={selectedProduct ? getChatProductId(selectedProduct) : "none"}
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
      />
    </div>
  );
};
