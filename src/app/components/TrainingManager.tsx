"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CalendarClock, Clock3, Dumbbell, Loader2, Plus } from "lucide-react";
import { toast } from "sonner";
import { Player, TrainingResponse, TrainingType, Intensity } from "@/types";
import { PlayerApi, TrainingApi } from "@/lib/api";

const TRAINING_TYPES: TrainingType[] = ["CARDIO", "STRENGTH", "TACTICAL", "RECOVERY"];
const INTENSITIES: Intensity[] = ["LOW", "MEDIUM", "HIGH"];

export default function TrainingManager() {
    const [players, setPlayers] = useState<Player[]>([]);
    const [sessions, setSessions] = useState<TrainingResponse[]>([]);
    const [playerId, setPlayerId] = useState(0);
    const [type, setType] = useState<TrainingType>("CARDIO");
    const [intensity, setIntensity] = useState<Intensity>("MEDIUM");
    const [durationMinutes, setDurationMinutes] = useState(60);
    const [scheduledDate, setScheduledDate] = useState("");
    const [notes, setNotes] = useState("");
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState<"create" | "schedule" | null>(null);

    useEffect(() => {
        const loadPlayers = async () => {
            try {
                const data = await PlayerApi.getAll();
                setPlayers(data);
                if (data.length > 0) setPlayerId(data[0].id);
            } catch (error) {
                console.error(error);
                toast.error(error instanceof Error ? error.message : "Could not load players.");
            }
        };
        void loadPlayers();
    }, []);

    useEffect(() => {
        if (playerId === 0) {
            return;
        }

        let cancelled = false;
        const loadSessions = async () => {
            try {
                const data = await TrainingApi.getByPlayer(playerId);
                if (!cancelled) setSessions(data);
            } catch (error) {
                if (!cancelled) {
                    setSessions([]);
                    console.error(error);
                    toast.error(error instanceof Error ? error.message : "Could not load trainings.");
                }
            } finally {
                if (!cancelled) setLoading(false);
            }
        };

        void loadSessions();
        return () => { cancelled = true; };
    }, [playerId]);

    const handleCreate = async () => {
        setSaving("create");
        try {
            await TrainingApi.create({ type, intensity, durationMinutes, notes: notes.trim() });
            toast.success("Training created successfully.");
            setNotes("");
        } catch (error) {
            toast.error(error instanceof Error ? error.message : "Could not create training.");
        } finally {
            setSaving(null);
        }
    };

    const handleSchedule = async (event: React.FormEvent) => {
        event.preventDefault();
        if (playerId === 0 || !scheduledDate) return;

        setSaving("schedule");
        try {
            await TrainingApi.schedule({
                playerId,
                type,
                intensity,
                durationMinutes,
                scheduledDate,
                notes: notes.trim(),
            });
            toast.success("Training scheduled successfully.");
            setScheduledDate("");
            setNotes("");
            try {
                setSessions(await TrainingApi.getByPlayer(playerId));
            } catch (error) {
                console.error(error);
                toast.error("Training was scheduled, but the list could not be refreshed.");
            }
        } catch (error) {
            toast.error(error instanceof Error ? error.message : "Could not schedule training.");
        } finally {
            setSaving(null);
        }
    };

    const field =
        "rounded-xl bg-white/5 border border-white/10 px-3 py-2.5 text-sm outline-none transition " +
        "placeholder:text-slate-500 focus:border-cyan-400/60 focus:bg-white/10 focus:ring-2 focus:ring-cyan-500/20";

    return (
        <div>
            <form onSubmit={handleSchedule} className="space-y-3 mb-5">
                <select
                    value={playerId}
                    onChange={(event) => {
                        setLoading(true);
                        setSessions([]);
                        setPlayerId(Number(event.target.value));
                    }}
                    onFocus={async () => {
                        try {
                            const data = await PlayerApi.getAll();
                            setPlayers(data);
                            if (!data.some((player) => player.id === playerId)) {
                                setPlayerId(data[0]?.id ?? 0);
                            }
                        } catch (error) {
                            console.error(error);
                            toast.error(error instanceof Error ? error.message : "Could not load players.");
                        }
                    }}
                    className={`${field} w-full`}
                    aria-label="Player"
                >
                    <option value={0} className="bg-slate-900">Select a player...</option>
                    {players.map((player) => (
                        <option key={player.id} value={player.id} className="bg-slate-900">
                            {player.firstName} {player.lastName}
                        </option>
                    ))}
                </select>
                <div className="grid grid-cols-2 gap-2">
                    <select value={type} onChange={(event) => setType(event.target.value as TrainingType)} className={field}>
                        {TRAINING_TYPES.map((trainingType) => (
                            <option key={trainingType} value={trainingType} className="bg-slate-900">{trainingType}</option>
                        ))}
                    </select>
                    <select value={intensity} onChange={(event) => setIntensity(event.target.value as Intensity)} className={field}>
                        {INTENSITIES.map((value) => (
                            <option key={value} value={value} className="bg-slate-900">{value}</option>
                        ))}
                    </select>
                </div>
                <div className="grid grid-cols-2 gap-2">
                    <input
                        type="number"
                        min={1}
                        value={durationMinutes}
                        onChange={(event) => setDurationMinutes(Number(event.target.value))}
                        className={field}
                        aria-label="Duration in minutes"
                        placeholder="Duration (minutes)"
                        required
                    />
                    <input
                        type="datetime-local"
                        value={scheduledDate}
                        onChange={(event) => setScheduledDate(event.target.value)}
                        className={field}
                        aria-label="Scheduled date and time"
                        required
                    />
                </div>
                <textarea
                    value={notes}
                    onChange={(event) => setNotes(event.target.value)}
                    placeholder="Notes (optional)"
                    className={`${field} min-h-16 w-full resize-y`}
                />
                <motion.button
                    type="submit"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    disabled={saving !== null || playerId === 0 || players.length === 0}
                    className="flex w-full items-center justify-center gap-2 rounded-xl
                     bg-gradient-to-r from-cyan-500 to-teal-400 px-4 py-2.5
                     text-sm font-semibold text-white shadow-lg shadow-cyan-500/30
                     disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    {saving === "schedule" ? <Loader2 className="h-4 w-4 animate-spin" /> : <CalendarClock className="h-4 w-4" />}
                    {players.length === 0 ? "Add a player first" : "Schedule Training"}
                </motion.button>
                <button
                    type="button"
                    onClick={handleCreate}
                    disabled={saving !== null || durationMinutes < 1}
                    className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/10
                     bg-white/5 px-4 py-2.5 text-sm font-semibold text-cyan-200 transition
                     hover:bg-white/10 disabled:opacity-50"
                >
                    {saving === "create" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
                    Create Training
                </button>
            </form>

            {playerId !== 0 && (
                loading ? (
                    <ul className="space-y-2">
                        {[0, 1, 2].map((index) => (
                            <li key={index} className="shimmer h-16 rounded-xl" style={{ animationDelay: `${index * 0.1}s` }} />
                        ))}
                    </ul>
                ) : sessions.length === 0 ? (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                        className="rounded-xl border border-dashed border-white/10 py-8 text-center">
                        <Dumbbell className="mx-auto mb-2 h-6 w-6 text-slate-600" />
                        <p className="text-sm text-slate-500">No trainings for this player yet.</p>
                    </motion.div>
                ) : (
                    <ul className="max-h-[22rem] space-y-2 overflow-y-auto pr-1">
                        <AnimatePresence initial={false}>
                            {sessions.map((session) => (
                                <motion.li
                                    key={session.id}
                                    layout
                                    initial={{ opacity: 0, y: 12 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, x: -20 }}
                                    transition={{ duration: 0.35 }}
                                    className="rounded-xl border border-white/10 bg-white/5 px-4 py-3 transition-colors hover:bg-white/10"
                                >
                                    <div className="flex items-center justify-between gap-2">
                                        <span className="font-semibold text-slate-100">{session.type}</span>
                                        <span className="rounded-md bg-cyan-500/15 px-2 py-1 text-[10px] font-bold tracking-wider text-cyan-300">
                                            {session.intensity}
                                        </span>
                                    </div>
                                    <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-400">
                                        <span className="flex items-center gap-1">
                                            <Clock3 className="h-3 w-3" /> {session.durationMinutes} min
                                        </span>
                                        {session.scheduledDate && (
                                            <span className="flex items-center gap-1">
                                                <CalendarClock className="h-3 w-3" />
                                                {session.scheduledDate.replace("T", " ").slice(0, 16)}
                                            </span>
                                        )}
                                    </div>
                                    {session.notes && <p className="mt-2 text-xs text-slate-400">{session.notes}</p>}
                                </motion.li>
                            ))}
                        </AnimatePresence>
                    </ul>
                )
            )}
        </div>
    );
}
