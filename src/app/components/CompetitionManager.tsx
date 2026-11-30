"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Loader2, Trophy, Calendar, Users, ChevronDown, X } from "lucide-react";
import { Competition, Team, CreateCompetitionRequest, CompetitionType } from "@/types";
import { CompetitionApi, TeamApi } from "@/lib/api";
import { toast } from "sonner";
const TYPES: CompetitionType[] = ["INTERNATIONAL", "REGIONAL", "NATIONAL"];

export default function CompetitionManager() {
    const [competitions, setCompetitions] = useState<Competition[]>([]);
    const [teams, setTeams] = useState<Team[]>([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [registeringId, setRegisteringId] = useState<number | null>(null);
    const [selectedTeamId, setSelectedTeamId] = useState<number>(0);
    const [registering, setRegistering] = useState(false);

    // Form state
    const [name, setName] = useState("");
    const [startDate, setStartDate] = useState("");
    const [endDate, setEndDate] = useState("");
    const [type, setType] = useState<CompetitionType>("INTERNATIONAL");

    const loadData = async () => {
        setLoading(true);
        try {
            const [comps, teamsData] = await Promise.all([
                CompetitionApi.getAll(),
                TeamApi.getAll(),
            ]);
            setCompetitions(comps);
            setTeams(teamsData);
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { loadData(); }, []);

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!name || !startDate || !endDate) return;
        setSaving(true);
        try {
            await CompetitionApi.create({ name, startDate, endDate, type });
            toast.success("Competition created successfully!"); // <-- Success Toast
            setName(""); setStartDate(""); setEndDate("");
            await loadData();
        } catch (error: any) {
            toast.error(error.message); // <-- Error Toast (reads the Spring Boot message)
        } finally {
            setSaving(false);
        }
    };
    const handleRegister = async (compId: number) => {
        if (selectedTeamId === 0) return;
        setRegistering(true);
        try {
            await CompetitionApi.registerTeam(compId, { teamId: selectedTeamId });
            toast.success("Team registered successfully!");
            setRegisteringId(null);
            setSelectedTeamId(0);
        } catch (error: any) {
            toast.error(error.message); // <-- This will now show: "Cannot register: The competition has already started."
        } finally {
            setRegistering(false);
        }
    };

    const field =
        "rounded-xl bg-white/5 border border-white/10 px-3 py-2.5 text-sm outline-none transition " +
        "placeholder:text-slate-500 focus:border-violet-400/60 focus:bg-white/10 focus:ring-2 focus:ring-violet-500/20";

    return (
        <div>
            {/* Create Competition Form */}
            <form onSubmit={handleCreate} className="space-y-3 mb-5">
                <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Competition Name (e.g. World Cup)" className={`${field} w-full`} />
                <div className="grid grid-cols-2 gap-2">
                    <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className={field} />
                    <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className={field} />
                </div>
                <select value={type} onChange={(e) => setType(e.target.value as CompetitionType)} className={`${field} w-full`}>
                    {TYPES.map((t) => <option key={t} value={t} className="bg-slate-900">{t}</option>)}
                </select>
                <motion.button
                    type="submit"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    disabled={saving}
                    className="flex w-full items-center justify-center gap-2 rounded-xl
                     bg-gradient-to-r from-violet-500 to-purple-500 px-4 py-2.5
                     text-sm font-semibold text-white shadow-lg shadow-violet-500/30
                     disabled:opacity-50"
                >
                    {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
                    Add Competition
                </motion.button>
            </form>

            {/* Competitions List */}
            {loading ? (
                <ul className="space-y-2">
                    {[0, 1, 2].map((i) => <li key={i} className="shimmer h-20 rounded-xl" style={{ animationDelay: `${i * 0.1}s` }} />)}
                </ul>
            ) : competitions.length === 0 ? (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                    className="rounded-xl border border-dashed border-white/10 py-8 text-center">
                    <Trophy className="mx-auto h-6 w-6 text-slate-600 mb-2" />
                    <p className="text-sm text-slate-500">No competitions yet.</p>
                </motion.div>
            ) : (
                <ul className="space-y-3 max-h-[22rem] overflow-y-auto pr-1">
                    <AnimatePresence initial={false}>
                        {competitions.map((comp) => (
                            <motion.li
                                key={comp.id}
                                layout
                                initial={{ opacity: 0, y: 12 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, x: -20 }}
                                transition={{ duration: 0.35 }}
                                className="rounded-xl bg-white/5 border border-white/10 p-4 hover:bg-white/10 transition-colors"
                            >
                                <div className="flex items-start justify-between mb-2">
                                    <div>
                                        <h3 className="font-semibold text-slate-100">{comp.name}</h3>
                                        <div className="flex items-center gap-2 mt-1 text-xs text-slate-400">
                                            <Calendar className="h-3 w-3" />
                                            <span>{comp.startDate} → {comp.endDate}</span>
                                        </div>
                                    </div>
                                    <span className="px-2 py-1 rounded-md bg-violet-500/15 text-violet-300 text-[10px] font-bold tracking-wider">
                                        {comp.type}
                                    </span>
                                </div>

                                {/* Inline Team Registration */}
                                {registeringId === comp.id ? (
                                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} className="mt-3 pt-3 border-t border-white/10 flex gap-2">
                                        <select value={selectedTeamId} onChange={(e) => setSelectedTeamId(Number(e.target.value))} className={`${field} flex-1`}>
                                            <option value={0} className="bg-slate-900">Select Team...</option>
                                            {teams.map((t) => <option key={t.id} value={t.id} className="bg-slate-900">{t.name}</option>)}
                                        </select>
                                        <button onClick={() => handleRegister(comp.id)} disabled={registering || selectedTeamId === 0}
                                            className="rounded-lg bg-violet-600 px-3 py-2 text-xs font-semibold text-white hover:bg-violet-500 disabled:opacity-50">
                                            {registering ? <Loader2 className="h-3 w-3 animate-spin" /> : "Confirm"}
                                        </button>
                                        <button onClick={() => setRegisteringId(null)} className="rounded-lg bg-white/5 px-2 text-slate-400 hover:text-white">
                                            <X className="h-4 w-4" />
                                        </button>
                                    </motion.div>
                                ) : (
                                    <button onClick={() => setRegisteringId(comp.id)}
                                        className="mt-2 flex items-center gap-1.5 text-xs text-violet-300 hover:text-violet-200 transition-colors">
                                        <Users className="h-3 w-3" /> Register Team <ChevronDown className="h-3 w-3" />
                                    </button>
                                )}
                            </motion.li>
                        ))}
                    </AnimatePresence>
                </ul>
            )}
        </div>
    );
}