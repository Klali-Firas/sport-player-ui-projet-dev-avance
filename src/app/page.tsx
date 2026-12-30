"use client";

import { motion } from "framer-motion";
import { Sparkles, Users, UserRound, Trophy, Dumbbell, Award, Building2, ClipboardList, Package } from "lucide-react";
import TeamManager from "./components/TeamManager";
import PlayerManager from "./components/PlayerManager";
import CompetitionManager from "./components/CompetitionManager";
import TrainingManager from "./components/TrainingManager";
import Dashboard from "./components/Dashboard";
import { PlayerEventProvider } from "./components/PlayerEventProvider";
import {
  AchievementManager,
  EquipmentManager,
  FacilityManager,
  RegulationManager,
  SportCategoryManager,
  StaffManager,
} from "./components/DomainManagers";

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12, delayChildren: 0.1 } },
};

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] as const } },
};

export default function Home() {
  return (
    <>
      <div className="aurora" />

      <main className="min-h-screen px-6 py-12 md:px-12">
        <motion.div
          variants={container}
          initial="hidden"
          animate="show"
          className="mx-auto max-w-7xl" // Increased max-width for 3 columns
        >
          {/* Header */}
          <motion.header variants={fadeUp} className="mb-12">
            <div className="flex items-center gap-3">
              <span className="grid place-items-center h-11 w-11 rounded-xl bg-gradient-to-br from-indigo-500 to-cyan-400 shadow-lg shadow-indigo-500/30">
                <Sparkles className="h-5 w-5 text-white" />
              </span>
              <div>
                <h1 className="text-2xl md:text-3xl font-bold tracking-tight bg-gradient-to-r from-white via-slate-200 to-slate-400 bg-clip-text text-transparent">
                  Sport Player — Ubiquitous Language
                </h1>
                <p className="text-sm text-slate-400">
                  Domain-Driven Design · Spring Boot · Next.js · PostgreSQL
                </p>
              </div>
            </div>
          </motion.header>

          <PlayerEventProvider>
          <Dashboard />

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 2xl:grid-cols-3">
            <motion.section variants={fadeUp} className="glass rounded-2xl p-6 relative overflow-hidden group">
              <div className="absolute -top-16 -right-16 h-40 w-40 rounded-full bg-indigo-500/20 blur-3xl transition-all duration-700 group-hover:bg-indigo-500/30" />
              <div className="flex items-center gap-2 mb-5">
                <Users className="h-5 w-5 text-indigo-400" />
                <h2 className="text-lg font-semibold">Teams</h2>
              </div>
              <TeamManager />
            </motion.section>

            <motion.section variants={fadeUp} className="glass rounded-2xl p-6 relative overflow-hidden group">
              <div className="absolute -top-16 -right-16 h-40 w-40 rounded-full bg-emerald-500/20 blur-3xl transition-all duration-700 group-hover:bg-emerald-500/30" />
              <div className="flex items-center gap-2 mb-5">
                <UserRound className="h-5 w-5 text-emerald-400" />
                <h2 className="text-lg font-semibold">Players</h2>
              </div>
              <PlayerManager />
            </motion.section>

            <motion.section variants={fadeUp} className="glass rounded-2xl p-6 relative overflow-hidden group">
              <div className="absolute -top-16 -right-16 h-40 w-40 rounded-full bg-violet-500/20 blur-3xl transition-all duration-700 group-hover:bg-violet-500/30" />
              <div className="flex items-center gap-2 mb-5">
                <Trophy className="h-5 w-5 text-violet-400" />
                <h2 className="text-lg font-semibold">Competitions</h2>
              </div>
              <CompetitionManager />
            </motion.section>

            <motion.section variants={fadeUp} className="glass rounded-2xl p-6 relative overflow-hidden group">
              <div className="absolute -top-16 -right-16 h-40 w-40 rounded-full bg-cyan-500/20 blur-3xl transition-all duration-700 group-hover:bg-cyan-500/30" />
              <div className="flex items-center gap-2 mb-5">
                <Dumbbell className="h-5 w-5 text-cyan-400" />
                <h2 className="text-lg font-semibold">Trainings</h2>
              </div>
              <TrainingManager />
            </motion.section>

            <motion.section variants={fadeUp} className="glass rounded-2xl p-6 relative overflow-hidden group">
              <div className="absolute -top-16 -right-16 h-40 w-40 rounded-full bg-amber-500/20 blur-3xl transition-all duration-700 group-hover:bg-amber-500/30" />
              <div className="flex items-center gap-2 mb-5">
                <Dumbbell className="h-5 w-5 text-amber-300" />
                <h2 className="text-lg font-semibold">Sport Categories</h2>
              </div>
              <SportCategoryManager />
            </motion.section>

            <motion.section variants={fadeUp} className="glass rounded-2xl p-6 relative overflow-hidden group">
              <div className="absolute -top-16 -right-16 h-40 w-40 rounded-full bg-teal-500/20 blur-3xl transition-all duration-700 group-hover:bg-teal-500/30" />
              <div className="flex items-center gap-2 mb-5">
                <Users className="h-5 w-5 text-teal-300" />
                <h2 className="text-lg font-semibold">Staff</h2>
              </div>
              <StaffManager />
            </motion.section>

            <motion.section variants={fadeUp} className="glass rounded-2xl p-6 relative overflow-hidden group">
              <div className="absolute -top-16 -right-16 h-40 w-40 rounded-full bg-orange-500/20 blur-3xl transition-all duration-700 group-hover:bg-orange-500/30" />
              <div className="flex items-center gap-2 mb-5">
                <Package className="h-5 w-5 text-orange-300" />
                <h2 className="text-lg font-semibold">Equipment</h2>
              </div>
              <EquipmentManager />
            </motion.section>

            <motion.section variants={fadeUp} className="glass rounded-2xl p-6 relative overflow-hidden group">
              <div className="absolute -top-16 -right-16 h-40 w-40 rounded-full bg-blue-500/20 blur-3xl transition-all duration-700 group-hover:bg-blue-500/30" />
              <div className="flex items-center gap-2 mb-5">
                <Building2 className="h-5 w-5 text-blue-300" />
                <h2 className="text-lg font-semibold">Facilities</h2>
              </div>
              <FacilityManager />
            </motion.section>

            <motion.section variants={fadeUp} className="glass rounded-2xl p-6 relative overflow-hidden group">
              <div className="absolute -top-16 -right-16 h-40 w-40 rounded-full bg-yellow-500/20 blur-3xl transition-all duration-700 group-hover:bg-yellow-500/30" />
              <div className="flex items-center gap-2 mb-5">
                <Award className="h-5 w-5 text-yellow-300" />
                <h2 className="text-lg font-semibold">Achievements</h2>
              </div>
              <AchievementManager />
            </motion.section>

            <motion.section variants={fadeUp} className="glass rounded-2xl p-6 relative overflow-hidden group">
              <div className="absolute -top-16 -right-16 h-40 w-40 rounded-full bg-purple-500/20 blur-3xl transition-all duration-700 group-hover:bg-purple-500/30" />
              <div className="flex items-center gap-2 mb-5">
                <ClipboardList className="h-5 w-5 text-purple-300" />
                <h2 className="text-lg font-semibold">Regulations</h2>
              </div>
              <RegulationManager />
            </motion.section>
          </div>
          </PlayerEventProvider>
        </motion.div>
      </main>
    </>
  );
}