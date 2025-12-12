// Utility to mock realtime token data and derive UI color hints from thresholds
// This module exposes two helpers:
// - generateInitialTokens(count, { category }) -> base list for a column
// - useRealtimeMock(tokens, options) -> React hook that streams updates in-place

"use client";

import { useEffect, useMemo, useRef, useState } from "react";

const CHAINS = ["solana", "ethereum", "base", "bsc"];
const DEXES = ["raydium", "pump", "uniswap", "sushiswap"];

function rand(min, max) {
    return Math.random() * (max - min) + min;
}

function sample(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
}

function shortAddr() {
    const a = Array.from({ length: 44 }, () => sample("ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz123456789".split(""))).join("");
    return a;
}

function tokenName(i) {
    const nouns = ["NICO", "TRUMP", "KIND", "BLAZE", "VISA", "NVIDIA", "COWALON", "KNS", "TDU", "DEGEN"];
    const suffix = ["X", "AI", "PRO", "MEME", "DUCK", "SOUL", "LABS", "COIN", "TOKEN", "CAT"];
    return `${sample(nouns)} ${sample(suffix)}`;
}

export function generateInitialTokens(count = 6, { category = "new" } = {}) {
    const list = [];
    for (let i = 0; i < count; i++) {
        const mc = Math.floor(rand(1_000, 1_000_000));
        const vol = Math.floor(rand(500, 200_000));
        const price = rand(0.0001, 2).toFixed(6);
        const name = tokenName(i);
        const symbol = name.split(" ")[0].slice(0, 5).toUpperCase();
        list.push({
            id: `${category}-${i}-${shortAddr().slice(0, 5)}`,
            chainId: sample(CHAINS),
            dexId: sample(DEXES),
            pairAddress: shortAddr(),
            baseToken: { name, symbol, address: shortAddr() },
            priceUsd: String(price),
            ageSeconds: Math.floor(rand(5, 60 * 60 * 12)),
            marketCap: mc,
            marketCapPrev: mc,
            volumeNow: vol,
            volumePrev: vol,
            fee: (rand(0.01, 0.09)).toFixed(3),
            txCount: Math.floor(rand(1, 500)),
            holders: Math.floor(rand(0, 1000)),
            checksPassed: Math.floor(rand(0, 20)),
            checksTotal: 25,
            badges: { dsBadgeTime: `${Math.floor(rand(1, 48))}h`, sellPressurePct: Math.floor(rand(0, 100)), paid: Math.random() > 0.5 },
            tokenImage: null,
            // UI hints (will be maintained by updates)
            styleHints: {
                mcColorClass: "text-[#79c3ff]",
                volumeColorClass: "text-[#e7eef6]",
                ageColorClass: "text-[#06bd52]",
                progressGradient: { from: "#1db37b", to: "#ff6b6b" },
            },
        });
    }
    return list;
}

// Choose a text color class from change percent
function classFromDelta(pct) {
    if (pct > 8) return "text-emerald-400"; // strong up
    if (pct > 2) return "text-emerald-300"; // slight up
    if (pct < -8) return "text-rose-400"; // strong down
    if (pct < -2) return "text-rose-300"; // slight down
    return "text-[#79c3ff]"; // neutral (matches card default)
}

// Gradient based on decreasing/increasing thresholds
function gradientFromDelta(pct) {
    if (pct > 8) return { from: "#16a34a", to: "#1db37b" };
    if (pct < -8) return { from: "#f59e0b", to: "#ef4444" };
    return { from: "#1db37b", to: "#ff6b6b" };
}

export function useRealtimeMock(initialTokens, options = {}) {
    const { intervalMs = 1200, volatility = 0.08 } = options;
    const [tokens, setTokens] = useState(() => initialTokens || []);
    const timerRef = useRef(null);

    // When the seed changes (e.g., after client-only init), reset the stream state
    useEffect(() => {
        setTokens(initialTokens || []);
    }, [initialTokens]);

    useEffect(() => {
        // clean old
        if (timerRef.current) clearInterval(timerRef.current);
        timerRef.current = setInterval(() => {
            setTokens((prev) =>
                prev.map((t) => {
                    // random walk
                    const drift = (Math.random() - 0.5) * 2 * volatility; // -v..+v
                    const mc = Math.max(100, Math.round(t.marketCap * (1 + drift)));
                    const vol = Math.max(0, Math.round(t.volumeNow * (1 + (Math.random() - 0.5) * 2 * volatility)));
                    const tx = Math.max(0, t.txCount + Math.floor(rand(-3, 6)));
                    const ageSeconds = t.ageSeconds + Math.floor(intervalMs / 1000);

                    const mcDeltaPct = ((mc - (t.marketCapPrev ?? t.marketCap)) / (t.marketCapPrev ?? t.marketCap)) * 100;
                    const baseVol = t.volumePrev ?? t.volumeNow ?? 1;
                    const volDeltaPct = ((vol - baseVol) / baseVol) * 100;

                    return {
                        ...t,
                        ageSeconds,
                        marketCap: mc,
                        marketCapPrev: mc, // next baseline
                        volumeNow: vol,
                        volumePrev: vol,
                        txCount: tx,
                        priceUsd: (Math.max(0.000001, Number(t.priceUsd) * (1 + drift))).toFixed(6),
                        styleHints: {
                            mcColorClass: classFromDelta(mcDeltaPct),
                            volumeColorClass: classFromDelta(volDeltaPct).replace("[#79c3ff]", "[#e7eef6]"),
                            ageColorClass: ageSeconds < 300 ? "text-emerald-400" : ageSeconds > 86_400 ? "text-slate-400" : "text-[#06bd52]",
                            progressGradient: gradientFromDelta(mcDeltaPct),
                        },
                    };
                })
            );
        }, intervalMs);
        return () => timerRef.current && clearInterval(timerRef.current);
    }, [intervalMs, volatility]);

    return tokens;
}
