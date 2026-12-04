"use client";


import { T } from "@/components/tr";
import React, { useSyncExternalStore } from "react";
import Link from "next/link";
import { DEMO_COURSES } from "@/lib/mock-data";
import {
  getStoredProgress,
  subscribeToProgress,
  getServerProgressSnapshot,
  calculateCourseProgressMetrics,
} from "@/lib/progress";
import { PlayCircle, ArrowRight, Sparkles } from "lucide-react";

interface ResumeLearningBannerProps {
  locale: "pt-BR" | "en" | "es";
}

export function ResumeLearningBanner({ locale }: ResumeLearningBannerProps) {
  const progressStore = useSyncExternalStore(
    subscribeToProgress,
    getStoredProgress,
    getServerProgressSnapshot
  );

  // Encontra o curso acessado mais recentemente que não esteja 100% concluído
  const activeCourseData = React.useMemo(() => {
    let bestCourse = null;
    let bestTimestamp = "";
    let bestMetrics = null;

    for (const course of DEMO_COURSES) {
      const record = progressStore[course.id];
      if (!record || !record.lastAccessedAt) continue;

      const metrics = calculateCourseProgressMetrics(course, record);
      // Se já está 100% concluído, prioriza cursos ainda em andamento
      if (metrics.isFullyCompleted) continue;

      if (!bestTimestamp || new Date(record.lastAccessedAt) > new Date(bestTimestamp)) {
        bestTimestamp = record.lastAccessedAt;
        bestCourse = course;
        bestMetrics = metrics;
      }
    }

    if (!bestCourse || !bestMetrics) return null;

    const record = progressStore[bestCourse.id];
    const resumeLessonId =
      record.lastAccessedLessonId ||
      bestCourse.modules?.[0]?.lessons?.[0]?.id ||
      "";

    return {
      course: bestCourse,
      metrics: bestMetrics,
      resumeLessonId,
    };
  }, [progressStore]);

  if (!activeCourseData) {
    return null;
  }

  const { course, metrics, resumeLessonId } = activeCourseData;
  const targetUrl = resumeLessonId
    ? `/aprender/${course.id}/${resumeLessonId}`
    : `/catalogo/${course.id}`;

  return (
    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-emerald-950 via-slate-900 to-slate-900 border border-emerald-800/50 p-4 sm:p-5 shadow-sm mb-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative z-10">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-emerald-600/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shrink-0">
            <PlayCircle className="w-6 h-6 text-amber-400" />
          </div>

          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30 flex items-center gap-1">
                <Sparkles className="w-3 h-3" />
                <T>Continuar de Onde Parou</T>
              </span>
              <span className="text-xs font-semibold text-slate-400">
                {metrics.progressPercent}% Concluído
              </span>
            </div>

            <h3 className="text-sm sm:text-base font-bold text-white line-clamp-1">
              {course.title[locale]}
            </h3>
          </div>
        </div>

        <Link
          href={targetUrl}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs sm:text-sm font-bold transition-all shadow-md shrink-0 cursor-pointer self-start sm:self-auto group"
        >
          <span><T>Retomar Treinamento</T></span>
          <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
        </Link>
      </div>

      {/* Barra de Progresso Fina no Rodapé do Banner */}
      <div className="absolute bottom-0 left-0 right-0 h-1 bg-slate-800">
        <div
          className="h-full bg-gradient-to-r from-amber-500 to-emerald-500 transition-all duration-300"
          style={{ width: `${metrics.progressPercent}%` }}
        />
      </div>
    </div>
  );
}
