"use client";
import React, { useState } from "react";

/* ---------- defaults ---------- */
const defaultData = {
    chainId: "solana",
    dexId: "raydium",
    pairAddress: "5LrRfERGV885eUGjNXQQ9Di5nErATUwyRB5rSJ6rjafK",
    baseToken: { name: "P-TOKEN", symbol: "P-TOKEN", address: "PLAYs3G..." },
    priceUsd: "0.005139",
    ageSeconds: 4,
    marketCap: 3890,
    volumeNow: 2390,
    fee: "0.024",
    txCount: 3,
    holders: 0,
    checksPassed: 0,
    checksTotal: 25,
    badges: { dsBadgeTime: "22h", sellPressurePct: 25, paid: true },
    tokenImage: null,
};

export default function TokenMiniCard({ data = defaultData, styleHints: propHints = {} }) {
    const d = { ...defaultData, ...data };
    const [copied, setCopied] = useState(false);

    const defaultHints = {
        mcColorClass: "text-[#79c3ff]",
        volumeColorClass: "text-[#e7eef6]",
        ageColorClass: "text-[#06bd52]",
        progressGradient: { from: "#1db37b", to: "#ff6b6b" },
    };
    const hints = { ...defaultHints, ...(d.styleHints || {}), ...propHints };

    const formatMC = (n) => {
        if (n == null) return "--";
        if (n >= 1e6) return `$${(n / 1e6).toFixed(2)}M`;
        if (n >= 1e3) return `$${(n / 1e3).toFixed(1)}K`;
        return `$${n}`;
    };

    const ageLabel = (() => {
        const s = Number(d.ageSeconds || 0);
        if (s < 60) return `${s}s`;
        if (s < 3600) return `${Math.floor(s / 60)}m`;
        if (s < 86400) return `${Math.floor(s / 3600)}h`;
        return `${Math.floor(s / 86400)}d`;
    })();

    const tokenImage = d.tokenImage || "data:image/svg+xml;utf8," + encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='512' height='512'><rect width='100%' height='100%' fill='#bbecff'/></svg>`);

    async function copyAddress() {
        try {
            await navigator.clipboard.writeText(d.pairAddress || "");
            setCopied(true);
            setTimeout(() => setCopied(false), 1200);
        } catch {
            setCopied(false);
        }
    }

    return (
        /* top-level 'group' used only for the image button visibility */
        <div className="group w-full max-w-180 min-h-27.5 bg-[#0b0f12] border border-white/10 rounded-xl p-3 lg:p-4 box-border text-[#d9e3ea] font-sans flex flex-col items-stretch mx-auto transition-all duration-300 ease-out">
            <div
                className="w-full box-border text-[#d9e3ea] font-sans flex items-stretch"
                aria-label={`${d.baseToken.name} token card`}
            >
                {/* LEFT: image + pair address */}
                <div className="shrink-0 w-16 md:w-18 flex flex-col items-start mb-0.5 relative">
                    <div className="w-14 h-14 md:w-16.25 md:h-16.25 rounded-lg  border-2 border-[#183235]">
                        <img
                            src={tokenImage}
                            alt={d.baseToken.name}
                            className="w-full h-full object-cover block"
                        />
                    </div>

                    <div className="text-[10px] text-[#6f7a80] break-all ml-1 mt-1">{d.pairAddress ? `${String(d.pairAddress).slice(0, 6)}...${String(d.pairAddress).slice(-4)}` : ""}</div>
                </div>

                {/* CENTER: three rows */}
                <div className="flex-1 flex flex-col justify-content-start gap-1">
                    <div className="flex items-center gap-1">
                        <div className="text-[16px] font-semibold text-[#eaf6f1]">{d.baseToken.name.split(" ")[0]}</div>
                        <div className="text-[15px] text-[#9aa6b0]">{d.baseToken.symbol}</div>

                        <button
                            onClick={copyAddress}
                            className="flex items-center gap-2 text-[13px] text-[#9aa6b0] bg-transparent hover:text-white"
                            aria-label="Copy pair address"
                            title="Copy pair address"
                            type="button"
                        >
                            <CopyIcon className="w-4 h-4 stroke-[#9aa6b0]" />
                        </button>
                        <div className={`text-xs ml-2 ${copied ? "text-green-400" : "text-transparent"}`}>{copied ? "Copied" : ""}</div>
                    </div>

                    <div className="flex items-center gap-2 text-[#9aa6b0]">
                        <div className={`flex items-center text-[14px] gap-2 ${hints.ageColorClass}`}>
                            <span>{ageLabel}</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <UserIcon className="w-3.5 h-3.5" />
                            <GlobeIcon className="w-3.5 h-3.5" />
                            <YouTubeIcon className="w-3.5 h-3.5" />
                            <TelegramIcon className="w-3.5 h-3.5" />
                            <SearchIcon className="w-3.5 h-3.5" />
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        <div className="flex items-center gap-1">
                            <UserIcon className="w-3.5 h-3.5" />
                            <span className="text-[13px] text-[#9aa6b0]">{d.holders + 32}</span>
                        </div>
                    </div>
                </div>

                {/* RIGHT: MC / F / v / TX */}
                <div className="shrink-0 w-30 md:w-35 flex flex-col items-end justify-start">
                    <div className="text-right flex items-center">
                        <div className="text-[14px] text-[#8aa1b2]">MC</div>
                        <div className={`text-[18px] font-semibold ${hints.mcColorClass}`}>{formatMC(d.marketCap)}</div>
                    </div>
                    <div className="flex flex-end items-center">
                        <div className="text-[12px] text-[#8aa1b2] ml-auto">V</div>
                        <div className={`font-semibold text-[16px] ${hints.volumeColorClass}`}>{formatMC(d.volumeNow)}</div>
                    </div>
                    <div className="flex justify-between items-center gap-1">
                        <div className="text-[14px] text-[#8aa1b2]">F</div>
                        <div className="text-[white] text-[12px]">{d.fee}</div>
                        <div className="text-[12px] text-[#8aa1b2]">TX</div>
                        <div className="text-[11px]">{d.txCount}</div>
                        <div
                            className="h-1 w-7 rounded-sm"
                            style={{
                                background: `linear-gradient(90deg, ${hints.progressGradient.from}, ${hints.progressGradient.to})`,
                            }}
                            aria-hidden
                        />
                    </div>
                </div>
            </div>

            {/* BOTTOM PILL ROW */}
            <div className="mt-0.5 flex items-center">
                {/* Pill uses 'peer' on the inner button; tooltip uses peer-hover so only this pill hover shows it */}
                <Pill
                    tooltip="Insiders Holding"
                    color="text-[#ff7b86]"
                >
                    <DangerPersonIcon className="w-2.5 h-2.5 md:w-3 md:h-3" /> <span className="text-[10px] md:text-xs">25%</span>
                </Pill>

                <Pill
                    tooltip="LP Locked"
                    color="text-[#6fe6b2]"
                >
                    <ShirtIcon className="w-3.5 h-3.5 md:w-4 md:h-4" /> <span className="text-[10px] md:text-xs">0%</span>
                </Pill>

                <Pill
                    tooltip="DS Badge"
                    color="text-[#bfe2ff]"
                >
                    <CircleCIcon className="w-3.5 h-3.5 md:w-4 md:h-4" /> <span className="text-[10px] md:text-xs">{d.badges.dsBadgeTime}</span>
                </Pill>

                <Pill
                    tooltip="Target"
                    color="text-[#7fbf9a]"
                >
                    <TargetIcon className="w-3.5 h-3.5 md:w-4 md:h-4" /> <span className="text-[10px] md:text-xs">0%</span>
                </Pill>

                <Pill
                    tooltip="Locked"
                    color="text-[#9aa6b0]"
                >
                    <LockIcon className="w-3.5 h-3.5 md:w-4 md:h-4" /> <span className="text-[10px] md:text-xs">1%</span>
                </Pill>

                <Pill
                    tooltip="Stacked"
                    color="text-[#6fe6b2]"
                >
                    <StackIcon className="w-3.5 h-3.5 md:w-4 md:h-4" /> <span className="text-[10px] md:text-xs">0%</span>
                </Pill>

                <Pill
                    tooltip="Paid"
                    color="text-[#bfe2ff]"
                >
                    <PaidIcon className="w-3.5 h-3.5 md:w-4 md:h-4" /> <span className="text-[10px] md:text-xs">Paid</span>
                </Pill>
            </div>
        </div>
    );
}

/* ----- Pill: uses peer for tooltip so only hovering the pill triggers it ----- */
function Pill({ children, tooltip, color = "text-white" }) {
    return (
        <div className="relative inline-flex items-center">
            {/* the clickable area gets 'peer' */}
            <button
                type="button"
                className="peer flex items-center gap-1  py-1 rounded-full bg-transparent border border-[rgba(255,255,255,0.03)]"
            >
                <div className={`flex items-center gap-1 text-xs ${color}`}>{children}</div>
            </button>

            {/* tooltip placed below the pill; visible only when peer (button) is hovered/focused */}
            <div
                className="pointer-events-none absolute top-full mt-2 left-1/2 -translate-x-1/2 py-1 rounded bg-[#111518] text-xs text-white/90 shadow opacity-0 scale-95 transition-all duration-150 peer-hover:opacity-100 peer-hover:scale-100 peer-focus:opacity-100"
                role="tooltip"
            >
                {tooltip}
            </div>
        </div>
    );
}

/* ---------------- small icons (unchanged) ------------------ */
const CopyIcon = ({ className = "" }) => (
    <svg
        className={className}
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden
    >
        <rect
            x="9"
            y="9"
            width="9"
            height="9"
            rx="1"
            stroke="#9aa6b0"
            strokeWidth="1.6"
        />
        <rect
            x="6"
            y="6"
            width="9"
            height="9"
            rx="1"
            stroke="#9aa6b0"
            strokeWidth="1.6"
        />
    </svg>
);

const UserIcon = ({ className = "" }) => (
    <svg
        className={className}
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden
    >
        <circle
            cx="12"
            cy="8"
            r="4"
            stroke="#9aa6b0"
            strokeWidth="1.6"
        />
        <path
            d="M4 20c0-4 4-6 8-6s8 2 8 6"
            stroke="#9aa6b0"
            strokeWidth="1.6"
            strokeLinecap="round"
        />
    </svg>
);

const DangerPersonIcon = ({ className = "" }) => (
    <svg
        className={className}
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden
    >
        <circle
            cx="12"
            cy="8"
            r="3"
            stroke="#ff7b86"
            strokeWidth="1.4"
        />
        <path
            d="M5 20c0-3 4-5 7-5s7 2 7 5"
            stroke="#ff7b86"
            strokeWidth="1.4"
            strokeLinecap="round"
        />
        <path
            d="M17 5l2-2"
            stroke="#ff7b86"
            strokeWidth="1.4"
            strokeLinecap="round"
        />
    </svg>
);

const ShirtIcon = ({ className = "" }) => (
    <svg
        className={className}
        viewBox="0 0 24 24"
        aria-hidden
    >
        <path
            d="M4 6l3 2 2-1 2 1 2-1 2 1 3-2v12H4z"
            fill="#06bd52"
        />
    </svg>
);

const CircleCIcon = ({ className = "" }) => (
    <svg
        className={className}
        viewBox="0 0 24 24"
        aria-hidden
    >
        <circle
            cx="12"
            cy="12"
            r="8"
            fill="#0EA5E9"
        />
        <path
            d="M9 12h6"
            stroke="#fff"
            strokeWidth="1.6"
            strokeLinecap="round"
        />
    </svg>
);

const TargetIcon = ({ className = "" }) => (
    <svg
        className={className}
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden
    >
        <circle
            cx="12"
            cy="12"
            r="6"
            stroke="#7fbf9a"
            strokeWidth="1.4"
        />
        <path
            d="M12 6v6l3 3"
            stroke="#7fbf9a"
            strokeWidth="1.4"
            strokeLinecap="round"
        />
    </svg>
);

const LockIcon = ({ className = "" }) => (
    <svg
        className={className}
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden
    >
        <rect
            x="6"
            y="11"
            width="12"
            height="9"
            rx="2"
            stroke="#9aa6b0"
            strokeWidth="1.4"
        />
        <path
            d="M8 11V8a4 4 0 0 1 8 0v3"
            stroke="#9aa6b0"
            strokeWidth="1.4"
            strokeLinecap="round"
        />
    </svg>
);

const StackIcon = ({ className = "" }) => (
    <svg
        className={className}
        viewBox="0 0 24 24"
        aria-hidden
    >
        <rect
            x="3"
            y="6"
            width="18"
            height="3"
            rx="1"
            fill="#6fe6b2"
        />
        <rect
            x="5"
            y="11"
            width="14"
            height="3"
            rx="1"
            fill="#6fe6b2"
        />
        <rect
            x="7"
            y="16"
            width="10"
            height="3"
            rx="1"
            fill="#6fe6b2"
        />
    </svg>
);

const PaidIcon = ({ className = "" }) => (
    <svg
        className={className}
        viewBox="0 0 24 24"
        aria-hidden
    >
        <rect
            x="3"
            y="6"
            width="18"
            height="12"
            rx="3"
            fill="#0f1724"
            stroke="#bfe2ff"
            strokeWidth="1"
        />
        <path
            d="M8 12h8"
            stroke="#bfe2ff"
            strokeWidth="1.6"
            strokeLinecap="round"
        />
    </svg>
);

const GlobeIcon = ({ className = "" }) => (
    <svg
        className={className}
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden
    >
        <circle
            cx="12"
            cy="12"
            r="9"
            stroke="#9aa6b0"
            strokeWidth="1.6"
        />
        <path
            d="M2 12h20M12 2c2 6 2 14 0 20"
            stroke="#9aa6b0"
            strokeWidth="1.6"
            strokeLinecap="round"
        />
    </svg>
);

const SearchIcon = ({ className = "" }) => (
    <svg
        className={className}
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden
    >
        <circle
            cx="11"
            cy="11"
            r="6"
            stroke="#9aa6b0"
            strokeWidth="1.6"
        />
        <path
            d="M21 21l-4.35-4.35"
            stroke="#9aa6b0"
            strokeWidth="1.6"
            strokeLinecap="round"
        />
    </svg>
);

const YouTubeIcon = ({ className = "" }) => (
    <svg
        className={className}
        viewBox="0 0 24 24"
        aria-hidden
    >
        <rect
            x="3"
            y="6"
            width="18"
            height="12"
            rx="3"
            fill="#ff3b2f"
        />
        <path
            d="M10 9l5 3-5 3V9z"
            fill="#fff"
        />
    </svg>
);

const TelegramIcon = ({ className = "" }) => (
    <svg
        className={className}
        viewBox="0 0 24 24"
        aria-hidden
    >
        <path
            d="M3 11l15-6-6 15-3-6-6-3z"
            fill="#2AABEE"
        />
    </svg>
);
