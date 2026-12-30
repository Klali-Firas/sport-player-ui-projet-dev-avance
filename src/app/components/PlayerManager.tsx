"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Loader2, UserRound } from "lucide-react";
import { toast } from "sonner";
import { Player, Team, CreatePlayerRequest } from "@/types";
import { PlayerApi, TeamApi } from "@/lib/api";
import { usePlayerEvents } from "./PlayerEventProvider";

const POSITIONS = ["GOALKEEPER", "DEFENDER", "MIDFIELDER", "FORWARD"];

export default function PlayerManager() {
    const [players, setPlayers] = useState<Player[]>([]);
    const [teams, setTeams] = useState<Team[]>([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [firstName, setFirstName] = useState("");
    const [lastName, setLastName] = useState("");
    const [dob, setDob] = useState("");
    const [position, setPosition] = useState("FORWARD");
    const [teamId, setTeamId] = useState<number>(0);
    const { latestEvent } = usePlayerEvents();

    const loadData = async () => {
        setLoading(true);
        try {
            const [p, t] = await Promise.all([PlayerApi.getAll(), TeamApi.getAll()]);
            setPlayers(p);
            setTeams(t);
            if (t.length > 0 && teamId === 0) setTeamId(t[0].id);
        } catch (error) {
            console.error(error);
            toast.error(error instanceof Error ? error.message : "Could not load players and teams.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        let cancelled = false;
        Promise.all([PlayerApi.getAll(), TeamApi.getAll()])
            .then(([playerData, teamData]) => {
                if (!cancelled) {
                    setPlayers(playerData);
                    setTeams(teamData);
                    if (teamData.length > 0) setTeamId((current) => current === 0 ? teamData[0].id : current);
                }
            })
            .catch((error: unknown) => {
                if (!cancelled) {
                    console.error(error);
                    toast.error(error instanceof Error ? error.message : "Could not load players and teams.");
                }
            })
            .finally(() => {
                if (!cancelled) setLoading(false);
            });
        return () => { cancelled = true; };
    }, []);

    useEffect(() => {
        if (!latestEvent) return;
        let cancelled = false;
        PlayerApi.getAll()
            .then((playerData) => {
                if (!cancelled) setPlayers(playerData);
            })
            .catch((error: unknown) => {
                if (!cancelled) {
                    console.error(error);
                    toast.error("Player created, but the live player list could not refresh.");
                }
            });
        return () => { cancelled = true; };
    }, [latestEvent]);

    const teamName = (id: number) => teams.find((t) => t.id === id)?.name ?? "—";

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!firstName || !lastName || !dob || teamId === 0) return;
        setSaving(true);
        try {
            const req: CreatePlayerRequest = {
                firstName: firstName.trim(),
                lastName: lastName.trim(),
                dateOfBirth: dob,
                position,
                teamId,
            };
            await PlayerApi.create(req);
            setFirstName(""); setLastName(""); setDob("");
            await loadData();
        } finally {
            setSaving(false);
        }
    };

    const field =
        "rounded-xl bg-white/5 border border-white/10 px-3 py-2.5 text-sm outline-none transition " +
        "placeholder:text-slate-500 focus:border-emerald-400/60 focus:bg-white/10 focus:ring-2 focus:ring-emerald-500/20";

    return (
        <div>
            <form onSubmit={handleCreate} className="space-y-3 mb-5">
                <div className="grid grid-cols-2 gap-2">
                    <input value={firstName} onChange={(e) => setFirstName(e.target.value)} placeholder="First name" className={field} />
                    <input value={lastName} onChange={(e) => setLastName(e.target.value)} placeholder="Last name" className={field} />
                </div>
                <div className="grid grid-cols-2 gap-2">
                    <input type="date" value={dob} onChange={(e) => setDob(e.target.value)} className={field} />
                    <select value={position} onChange={(e) => setPosition(e.target.value)} className={field}>
                        {POSITIONS.map((p) => <option key={p} value={p} className="bg-slate-900">{p}</option>)}
                    </select>
                </div>
                <select
                    value={teamId}
                    onChange={(e) => setTeamId(Number(e.target.value))}
                    onFocus={async () => {
                        try {
                            setTeams(await TeamApi.getAll());
                        } catch (error) {
                            console.error(error);
                            toast.error(error instanceof Error ? error.message : "Could not load teams.");
                        }
                    }}
                    className={`${field} w-full`}
                >
                    <option value={0} className="bg-slate-900">Select a team…</option>
                    {teams.map((t) => <option key={t.id} value={t.id} className="bg-slate-900">{t.name}</option>)}
                </select>
                <motion.button
                    type="submit"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    disabled={saving || teams.length === 0}
                    className="flex w-full items-center justify-center gap-2 rounded-xl
                     bg-gradient-to-r from-emerald-500 to-cyan-400 px-4 py-2.5
                     text-sm font-semibold text-white shadow-lg shadow-emerald-500/30
                     disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
                    {teams.length === 0 ? "Add a team first" : "Add Player"}
                </motion.button>
            </form>

            {loading ? (
                <ul className="space-y-2">
                    {[0, 1, 2].map((i) => <li key={i} className="shimmer h-16 rounded-xl" style={{ animationDelay: `${i * 0.1}s` }} />)}
                </ul>
            ) : players.length === 0 ? (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                    className="rounded-xl border border-dashed border-white/10 py-8 text-center">
                    <UserRound className="mx-auto h-6 w-6 text-slate-600 mb-2" />
                    <p className="text-sm text-slate-500">No players yet.</p>
                </motion.div>
            ) : (
                <ul className="space-y-2 max-h-[22rem] overflow-y-auto pr-1">
                    <AnimatePresence initial={false}>
                        {players.map((player) => (
                            <motion.li
                                key={player.id}
                                layout
                                initial={{ opacity: 0, y: 12 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, x: -20 }}
                                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                                className="rounded-xl bg-white/5 border border-white/10 px-4 py-3
                           hover:bg-white/10 hover:border-emerald-400/30 transition-colors"
                            >
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <span className="grid place-items-center h-9 w-9 rounded-full bg-gradient-to-br from-emerald-500/30 to-cyan-400/30 text-emerald-200 text-xs font-bold">
                                            {player.firstName[0]}{player.lastName[0]}
                                        </span>
                                        <div>
                                            <div className="font-semibold text-slate-100">{player.firstName} {player.lastName}</div>
                                            <div className="text-xs text-slate-400">
                                                <span className="text-emerald-300">{player.position}</span>
                                                <span className="mx-1.5 text-slate-600">·</span>
                                                {teamName(player.teamId)}
                                            </div>
                                        </div>
                                    </div>
                                    <span className="text-xs text-slate-500 tabular-nums">{player.dateOfBirth}</span>
                                </div>
                            </motion.li>
                        ))}
                    </AnimatePresence>
                </ul>
            )}
        </div>
    );
}