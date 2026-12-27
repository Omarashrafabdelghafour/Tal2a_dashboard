import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ExternalLink, Gift } from "lucide-react";
import type { Order } from "../types";

type GiftInfo = Pick<
  Order,
  "recipient_name" | "recipient_phone" | "gift_video_url" | "gift_message"
>;

const MENU_WIDTH = 288;

// Only http(s) links are clickable, so a bad value can't run script
const isSafeUrl = (value: string) => {
  try {
    return ["http:", "https:"].includes(new URL(value).protocol);
  } catch {
    return false;
  }
};

export function GiftHoverMenu({ gift }: { gift: GiftInfo }) {
  const menuId = useId();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const closeTimer = useRef<number | undefined>(undefined);
  const [pos, setPos] = useState<{ top: number; left: number } | null>(null);

  const cancelClose = () => window.clearTimeout(closeTimer.current);

  const MENU_HEIGHT = 288;
  const MENU_GAP = 6;

  const open = () => {
    cancelClose();

    const rect = triggerRef.current?.getBoundingClientRect();
    if (!rect) return;

    const spaceBelow = window.innerHeight - rect.bottom;
    const spaceAbove = rect.top;

    const showAbove =
      spaceBelow < MENU_HEIGHT + MENU_GAP && spaceAbove > spaceBelow;

    const top = showAbove
      ? Math.max(8, rect.top - MENU_HEIGHT - MENU_GAP)
      : rect.bottom + MENU_GAP;

    const left = Math.max(
      8,
      Math.min(rect.left, window.innerWidth - MENU_WIDTH - 8),
    );

    setPos({ top, left });
  };

  // Small delay so the mouse can travel from the icon into the menu
  const scheduleClose = () => {
    cancelClose();
    closeTimer.current = window.setTimeout(() => setPos(null), 120);
  };

  useEffect(() => {
    if (!pos) return;

    const close = () => setPos(null);
    const onScroll = (e: Event) => {
      if (menuRef.current?.contains(e.target as Node)) return; // scrolling inside the menu
      close();
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();

    window.addEventListener("scroll", onScroll, true); // capture: also catches the table's scroll box
    window.addEventListener("resize", close);
    document.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("scroll", onScroll, true);
      window.removeEventListener("resize", close);
      document.removeEventListener("keydown", onKey);
    };
  }, [pos]);

  useEffect(() => cancelClose, []); // clear the timer on unmount

  const rows: { label: string; value: React.ReactNode }[] = [
    { label: "Recipient", value: gift.recipient_name || "—" },
    { label: "Phone", value: gift.recipient_phone || "—" },
    {
      label: "Video",
      value:
        gift.gift_video_url && isSafeUrl(gift.gift_video_url) ? (
          <a
            href={gift.gift_video_url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-emerald-700 hover:underline"
          >
            Open video <ExternalLink size={12} aria-hidden="true" />
          </a>
        ) : (
          "—"
        ),
    },
    {
      label: "Message",
      value: gift.gift_message ? (
        <span dir="auto" className="whitespace-pre-wrap break-words">
          {gift.gift_message}
        </span>
      ) : (
        "—"
      ),
    },
  ];

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        aria-label="Gift details"
        aria-expanded={!!pos}
        aria-controls={pos ? menuId : undefined}
        onMouseEnter={open}
        onMouseLeave={scheduleClose}
        onFocus={open}
        onBlur={scheduleClose}
        onClick={() => (pos ? setPos(null) : open())} // tap support on touch screens
        className="inline-flex size-6 shrink-0 items-center justify-center rounded-md bg-rose-50 text-rose-600 hover:bg-rose-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
      >
        <Gift size={14} aria-hidden="true" />
      </button>

      {pos &&
        createPortal(
          <div
            ref={menuRef}
            id={menuId}
            role="group"
            aria-label="Gift details"
            onMouseEnter={cancelClose}
            onMouseLeave={scheduleClose}
            style={{ top: pos.top, left: pos.left, width: MENU_WIDTH }}
            className="fixed z-50 max-h-72 overflow-y-auto rounded-xl border border-gray-200 bg-white p-4 text-sm shadow-xl"
          >
            <p className="mb-3 flex items-center gap-1.5 font-semibold text-gray-900">
              <Gift size={14} aria-hidden="true" className="text-rose-600" />
              Gift details
            </p>
            <dl className="space-y-2">
              {rows.map((row) => (
                <div key={row.label}>
                  <dt className="text-xs text-gray-400">{row.label}</dt>
                  <dd className="text-gray-900">{row.value}</dd>
                </div>
              ))}
            </dl>
          </div>,
          document.body,
        )}
    </>
  );
}
