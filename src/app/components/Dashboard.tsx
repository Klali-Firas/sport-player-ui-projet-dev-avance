"use client";

import { useEffect, useState } from "react";
import { Activity, BarChart3, Building2, ClipboardList, Medal, Package, Users } from "lucide-react";
import { toast } from "sonner";
import { DashboardOverview, TeamRosterRow } from "@/types";
import { DashboardApi } from "@/lib/api";
import { usePlayerEvents } from "./PlayerEventProvider";

const METRICS: {
    key: keyof DashboardOverview;
    label: string;
    icon: typeof Users;
    color: string;
}[] = [
    { key: "players", label: "Players", icon: Users, color: "text-emerald-300 bg-emerald-500/15" },
    { key: "teams", label: "Teams", icon: Activity, color: "text-indigo-300 bg-indigo-500/15" },
    { key: "staff", label: "Staff", icon: Users, color: "text-cyan-300 bg-cyan-500/15" },
    { key: "equipment", label: "Equipment", icon: Package, color: "text-orange-300 bg-orange-500/15" },
    { key: "facilities", label: "Facilities", icon: Building2, color: "text-blue-300 bg-blue-500/15" },
    { key: "achievements", label: "Achievements", icon: Medal, color: "text-yellow-300 bg-yellow-500/15" },
    { key: "regulations", label: "Regulations", icon: ClipboardList, color: "text-purple-300 bg-purple-500/15" },
];

export default function Dashboard() {
    const [overview, setOverview] = useState<DashboardOverview | null>(null);
    const [roster, setRoster] = useState<TeamRosterRow[]>([]);
    const [loading, setLoading] = useState(true);
    const { events, latestEvent, status } = usePlayerEvents();

    useEffect(() => {
        let cancelled = false;
        const loadDashboard = async () => {
            const [overviewResult, rosterResult] = await Promise.allSettled([
                DashboardApi.getOverview(),
                DashboardApi.getTeamRoster(),
            ]);

            if (cancelled) return;
            if (overviewResult.status === "fulfilled") {
                setOverview(overviewResult.value);
            } else {
                console.error(overviewResult.reason);
                toast.error(overviewResult.reason instanceof Error ? overviewResult.reason.message : "Could not load dashboard totals.");
            }
            if (rosterResult.status === "fulfilled") {
                setRoster(rosterResult.value);
            } else {
                console.error(rosterResult.reason);
                toast.error(rosterResult.reason instanceof Error ? rosterResult.reason.message : "Could not load team roster data.");
            }
            setLoading(false);
        };

        void loadDashboard();
        return () => { cancelled = true; };
    }, []);

    useEffect(() => {
        if (!latestEvent) return;

        toast.success(`${latestEvent.payload.firstName} ${latestEvent.payload.lastName} was added.`);
        let cancelled = false;
        const refreshDashboard = async () => {
            const [overviewResult, rosterResult] = await Promise.allSettled([
                DashboardApi.getOverview(),
                DashboardApi.getTeamRoster(),
            ]);

            if (cancelled) return;
            if (overviewResult.status === "fulfilled") {
                setOverview(overviewResult.value);
            } else {
                console.error(overviewResult.reason);
                toast.error("Live event received, but dashboard totals could not refresh.");
            }
            if (rosterResult.status === "fulfilled") {
                setRoster(rosterResult.value);
            } else {
                console.error(rosterResult.reason);
                toast.error("Live event received, but team roster data could not refresh.");
            }
        };

        void refreshDashboard();
        return () => { cancelled = true; };
    }, [latestEvent]);

    const maxPlayers = Math.max(1, ...roster.map((team) => team.playerCount));

    return (
        <section className="glass mb-6 rounded-2xl p-6">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                    <BarChart3 className="h-5 w-5 text-cyan-300" />
                    <h2 className="text-lg font-semibold">Club dashboard</h2>
                </div>
                <div className="flex items-center gap-2 text-xs text-slate-400" role="status" aria-live="polite">
                    <span className={`h-2 w-2 rounded-full ${
                        status === "connected" ? "bg-emerald-400" : status === "reconnecting" ? "bg-amber-400" : "bg-slate-500"
                    }`} />
                    {status === "connected" ? "Live updates connected" : status === "reconnecting" ? "Reconnecting to live updates…" : "Live updates disconnected"}
                </div>
            </div>

            {loading ? (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 xl:grid-cols-7">
                    {METRICS.map((metric) => <div key={metric.key} className="shimmer h-20 rounded-xl" />)}
                </div>
            ) : (
                <>
                    {overview ? (
                        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 xl:grid-cols-7">
                            {METRICS.map(({ key, label, icon: Icon, color }) => (
                                <div key={key} className="rounded-xl border border-white/10 bg-white/5 p-3">
                                    <div className={`mb-2 grid h-8 w-8 place-items-center rounded-lg ${color}`}>
                                        <Icon className="h-4 w-4" />
                                    </div>
                                    <p className="text-xl font-bold tabular-nums text-slate-100">{overview[key]}</p>
                                    <p className="text-xs text-slate-400">{label}</p>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="rounded-xl border border-dashed border-white/10 py-5 text-center text-sm text-slate-500">
                            Dashboard totals are unavailable.
                        </p>
                    )}

                    <div className="mt-5 border-t border-white/10 pt-5">
                        <h3 className="mb-3 text-sm font-semibold text-slate-200">Players by team</h3>
                        {roster.length === 0 ? (
                            <p className="text-sm text-slate-500">No team roster data available.</p>
                        ) : (
                            <ul className="space-y-3">
                                {roster.map((team) => (
                                    <li key={team.teamId} className="grid grid-cols-[minmax(5rem,10rem)_1fr_auto] items-center gap-3">
                                        <span className="truncate text-xs text-slate-300">{team.teamName}</span>
                                        <div
                                            className="h-2 overflow-hidden rounded-full bg-white/5"
                                            role="img"
                                            aria-label={`${team.playerCount} players in ${team.teamName}`}
                                        >
                                            <div
                                                className="h-full rounded-full bg-gradient-to-r from-indigo-400 to-cyan-300 transition-all"
                                                style={{ width: `${(Math.max(0, team.playerCount) / maxPlayers) * 100}%` }}
                                            />
                                        </div>
                                        <span className="min-w-6 text-right text-xs tabular-nums text-slate-400">{team.playerCount}</span>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>

                    <div className="mt-5 border-t border-white/10 pt-5">
                        <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-200">
                            <Activity className="h-4 w-4 text-emerald-300" />
                            Live player activity
                        </h3>
                        {events.length === 0 ? (
                            <p className="text-sm text-slate-500">Create a player to see a Kafka event arrive here.</p>
                        ) : (
                            <ul className="space-y-2" aria-live="polite">
                                {events.map((event) => (
                                    <li key={event.eventId} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-emerald-400/15 bg-emerald-400/5 px-3 py-2">
                                        <span className="text-sm text-slate-200">
                                            <span className="font-medium text-emerald-200">
                                                {event.payload.firstName} {event.payload.lastName}
                                            </span>
                                            <span className="ml-2 text-xs text-slate-400">{event.payload.position} · player #{event.payload.id}</span>
                                        </span>
                                        <time className="text-xs text-slate-500" dateTime={event.occurredAt}>
                                            {new Date(event.occurredAt).toLocaleTimeString()}
                                        </time>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>
                </>
            )}
        </section>
    );
}
