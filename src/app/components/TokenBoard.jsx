"use client";

import React from "react";
import TokenMiniCard from "./TokenMiniCard";
import { generateInitialTokens, useRealtimeMock } from "../utils/mockRealtime";

function Section({ title, items }) {
    return (
        <section className="relative isolate overflow-hidden bg-[#0b0f12]/60 border border-white/5 rounded-xl p-3">
            <header className="flex items-center justify-between px-1 mb-3 border-b border-white/10 pb-2">
                <h2 className="text-sm font-semibold tracking-wide text-slate-300">
                    {title} <span className="text-xs text-slate-500">({items.length})</span>
                </h2>
                <div className="flex items-center gap-2 text-[11px] text-slate-400">
                    <span className="px-2 py-0.5 rounded-full bg-slate-800/50">P1</span>
                    <span className="px-2 py-0.5 rounded-full bg-slate-800/50">P2</span>
                    <span className="px-2 py-0.5 rounded-full bg-slate-800/50">P3</span>
                </div>
            </header>
            <div className="flex flex-col space-y-3">
                {items.map((t) => (
                    <TokenMiniCard
                        key={t.id}
                        data={t}
                        styleHints={t.styleHints}
                    />
                ))}
            </div>
        </section>
    );
}

export default function TokenBoard() {
    // Avoid SSR hydration mismatch: seed only on client
    const [seedNew, setSeedNew] = React.useState([]);
    const [seedFinal, setSeedFinal] = React.useState([]);
    const [seedMigrated, setSeedMigrated] = React.useState([]);
    React.useEffect(() => {
        // Build a pool, then explicitly assign ages to guarantee visible items in each section
        const pool = generateInitialTokens(18, { category: "pool" });
        const newer = pool.slice(0, 6).map((t) => ({ ...t, ageSeconds: 0 })); // <1s
        const finals = pool.slice(6, 12).map((t) => ({ ...t, ageSeconds: 450 })); // 7.5m ⇒ within 5–10m bucket
        const migratedRest = pool.slice(12).map((t) => ({ ...t, ageSeconds: 1200 })); // 20m ⇒ migrated bucket
        setSeedNew(newer);
        setSeedFinal(finals);
        setSeedMigrated(migratedRest);
    }, []);

    // Stream updates per section
    const newPairs = useRealtimeMock(seedNew, { intervalMs: 1200, volatility: 0.07 });
    const finalStretch = useRealtimeMock(seedFinal, { intervalMs: 1300, volatility: 0.07 });
    const migrated = useRealtimeMock(seedMigrated, { intervalMs: 1400, volatility: 0.06 });

    // Mobile: show tabs to switch sections, Desktop: show grid
    const [activeTab, setActiveTab] = React.useState("new");

    return (
        <div className="w-full max-w-screen-2xl mx-auto px-3 sm:px-4 lg:px-6 transition-all duration-300 ease-out">
            <div className="flex items-center justify-between py-4">
                <h1 className="text-xl font-semibold text-white flex items-center gap-2">
                    <span className="inline-block w-2.5 h-2.5 rounded-full bg-cyan-500" />
                    Pulse
                </h1>
                <div className="text-slate-400 text-sm">Display ▾</div>
            </div>

            {/* Mobile Tabs (below 1200px) */}
            <div className="flex xl:hidden items-center gap-2 mb-3">
                {[
                    { key: "new", label: "New Pairs" },
                    { key: "final", label: "Final Stretch" },
                    { key: "migrated", label: "Migrated" },
                ].map((t) => (
                    <button
                        key={t.key}
                        type="button"
                        onClick={() => setActiveTab(t.key)}
                        className={`px-3 py-1.5 rounded-full border text-sm transition-colors duration-200 ${activeTab === t.key ? "bg-slate-800/60 border-white/20 text-white" : "bg-transparent border-white/10 text-slate-300"}`}
                    >
                        {t.label}
                    </button>
                ))}
            </div>

            {/* Mobile (<1200px): single section; Desktop (>=1200px): 3-column grid */}
            <div className="xl:grid xl:grid-cols-3 xl:gap-6 xl:items-start transition-all duration-300 ease-out">
                <div className="xl:col-span-1 mb-4 xl:mb-0">
                    <div className={`${activeTab === "new" ? "block" : "hidden"} xl:block transition-opacity duration-200`}>
                        {/* Smooth show/hide on mobile */}
                        <Section
                            title="New Pairs"
                            items={newPairs}
                        />
                    </div>
                </div>
                <div className="xl:col-span-1 mb-4 xl:mb-0">
                    <div className={`${activeTab === "final" ? "block" : "hidden"} xl:block transition-opacity duration-200`}>
                        <Section
                            title="Final Stretch"
                            items={finalStretch}
                        />
                    </div>
                </div>
                <div className="xl:col-span-1">
                    <div className={`${activeTab === "migrated" ? "block" : "hidden"} xl:block transition-opacity duration-200`}>
                        <Section
                            title="Migrated"
                            items={migrated}
                        />
                    </div>
                </div>
            </div>
        </div>
    );
}
