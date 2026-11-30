"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Loader2, Trophy } from "lucide-react";
import { toast } from "sonner";
import { SportCategory, Team, CreateTeamRequest } from "@/types";
import { SportCategoryApi, TeamApi } from "@/lib/api";

export default function TeamManager() {
    const [teams, setTeams] = useState<Team[]>([]);
    const [categories, setCategories] = useState<SportCategory[]>([]);
    const [name, setName] = useState("");
    const [sportCategoryId, setSportCategoryId] = useState("0");
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const loadTeams = async () => {
        try {
            const [teamData, categoryData] = await Promise.all([TeamApi.getAll(), SportCategoryApi.getAll()]);
            setTeams(teamData);
            setCategories(categoryData);
        } catch (error) {
            console.error(error);
            toast.error(error instanceof Error ? error.message : "Could not load teams and categories.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        let cancelled = false;
        Promise.all([TeamApi.getAll(), SportCategoryApi.getAll()])
            .then(([teamData, categoryData]) => {
                if (!cancelled) {
                    setTeams(teamData);
                    setCategories(categoryData);
                }
            })
            .catch((error: unknown) => {
                if (!cancelled) {
                    console.error(error);
                    toast.error(error instanceof Error ? error.message : "Could not load teams and categories.");
                }
            })
            .finally(() => {
                if (!cancelled) setLoading(false);
            });
        return () => { cancelled = true; };
    }, []);

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!name.trim()) return;
        setSaving(true);
        try {
            const req: CreateTeamRequest = {
                name: name.trim(),
                sportCategoryId: sportCategoryId === "0" ? null : Number(sportCategoryId),
            };
            await TeamApi.create(req);
            setName("");
            setSportCategoryId("0");
            await loadTeams();
            toast.success("Team created.");
        } catch (error) {
            toast.error(error instanceof Error ? error.message : "Could not create team.");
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
                <select
                    value={sportCategoryId}
                    onChange={(event) => setSportCategoryId(event.target.value)}
                    onFocus={() => {
                        void SportCategoryApi.getAll()
                            .then(setCategories)
                            .catch((error: unknown) => {
                                toast.error(error instanceof Error ? error.message : "Could not load sport categories.");
                            });
                    }}
                    aria-label="Sport category"
                    className="max-w-40 rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-sm outline-none
                     focus:border-indigo-400/60 focus:ring-2 focus:ring-indigo-500/20"
                >
                    <option value="0" className="bg-slate-900">No category</option>
                    {categories.map((category) => (
                        <option key={category.id} value={category.id} className="bg-slate-900">{category.name}</option>
                    ))}
                </select>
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
                        {teams.map((team) => (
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
                                    <span>
                                        <span className="block font-medium text-slate-100">{team.name}</span>
                                        {team.sportCategoryId !== null && (
                                            <span className="block text-xs text-slate-400">
                                                {categories.find((category) => category.id === team.sportCategoryId)?.name ?? `Category #${team.sportCategoryId}`}
                                            </span>
                                        )}
                                    </span>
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