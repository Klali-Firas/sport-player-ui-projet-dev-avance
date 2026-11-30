"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Loader2, Trophy } from "lucide-react";
import { Team, CreateTeamRequest } from "@/types";
import { TeamApi } from "@/lib/api";

export default function TeamManager() {
    const [teams, setTeams] = useState<Team[]>([]);
    const [name, setName] = useState("");
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const loadTeams = async () => {
        setLoading(true);
        try {
            setTeams(await TeamApi.getAll());
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { loadTeams(); }, []);

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!name.trim()) return;
        setSaving(true);
        try {
            const req: CreateTeamRequest = { name: name.trim(), sportCategoryId: null };
            await TeamApi.create(req);
            setName("");
            await loadTeams();
        } finally {
            setSaving(false);
        }
    };

    return (
        <div>
            <form onSubmit={handleCreate} className="flex gap-2 mb-5">
                <input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Team name (e.g. Paris Saint-Germain)"
                    className="flex-1 rounded-xl bg-white/5 border border-white/10 px-4 py-2.5 text-sm
                     placeholder:text-slate-500 outline-none transition
                     focus:border-indigo-400/60 focus:bg-white/10 focus:ring-2 focus:ring-indigo-500/20"
                />
                <motion.button
                    type="submit"
                    whileHover={{ scale: 1.04 }}
                    whileTap={{ scale: 0.96 }}
                    disabled={saving}
                    className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-cyan-400
                     px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/30
                     disabled:opacity-60"
                >
                    {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
                    Add
                </motion.button>
            </form>

            {loading ? (
                <SkeletonList />
            ) : teams.length === 0 ? (
                <EmptyState />
            ) : (
                <ul className="space-y-2">
                    <AnimatePresence initial={false}>
                        {teams.map((team, i) => (
                            <motion.li
                                key={team.id}
                                layout
                                initial={{ opacity: 0, y: 12 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, x: -20 }}
                                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                                className="flex items-center justify-between rounded-xl bg-white/5
                           border border-white/10 px-4 py-3 hover:bg-white/10
                           hover:border-indigo-400/30 transition-colors"
                            >
                                <div className="flex items-center gap-3">
                                    <span className="grid place-items-center h-8 w-8 rounded-lg bg-indigo-500/15 text-indigo-300">
                                        <Trophy className="h-4 w-4" />
                                    </span>
                                    <span className="font-medium text-slate-100">{team.name}</span>
                                </div>
                                <span className="text-xs text-slate-500 tabular-nums">#{team.id}</span>
                            </motion.li>
                        ))}
                    </AnimatePresence>
                </ul>
            )}
        </div>
    );
}

function SkeletonList() {
    return (
        <ul className="space-y-2">
            {[0, 1, 2].map((i) => (
                <li key={i} className="shimmer h-12 rounded-xl" style={{ animationDelay: `${i * 0.1}s` }} />
            ))}
        </ul>
    );
}

function EmptyState() {
    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="rounded-xl border border-dashed border-white/10 py-8 text-center"
        >
            <Trophy className="mx-auto h-6 w-6 text-slate-600 mb-2" />
            <p className="text-sm text-slate-500">No teams yet. Add one above.</p>
        </motion.div>
    );
}