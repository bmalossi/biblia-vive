import { useState, useEffect, useCallback, useRef } from "react";
import readingPlansData from "@/data/bible/reading-plans.json";
import {
    savePlanProgressToCloud,
    loadPlanProgressesFromCloud,
    mergePlanProgresses,
    deletePlanProgressFromCloud,
    getStorageKey,
    getLastPlanKey,
    type PlanProgress,
} from "@/lib/readingPlanSync";
import type { ReadingPlan, ReadingPlanDay } from "@/lib/readingPlanTypes";
import { trackEvent, slugify } from "@/lib/analytics";
import {
    calcCurrentDayIndex,
    getDayRefs,
    isDayCompleted,
    calcProgressPct,
    calcDiasConcluidos,
} from "@/lib/progressCalculator";



// Re-export types for callers that imported them from here previously
export type { ReadingPlan, ReadingPlanDay } from "@/lib/readingPlanTypes";

function readLocal(userId: string | null): Record<string, PlanProgress> {
    try {
        const stored = localStorage.getItem(getStorageKey(userId));
        if (!stored) return {};
        const raw = JSON.parse(stored);

        // Handle migration for returning users with old single-plan format
        if (raw.planId) {
            return {
                [raw.planId]: {
                    ...raw,
                    readRefs: raw.readRefs ?? [],
                },
            };
        }

        return raw;
    } catch {
        return {};
    }
}

function writeLocal(userId: string | null, progresses: Record<string, PlanProgress>) {
    localStorage.setItem(getStorageKey(userId), JSON.stringify(progresses));
}

export function useReadingPlan(userId: string | null = null, activePlanId: string | null = null) {
    const plans = readingPlansData as ReadingPlan[];
    const [progresses, setProgresses] = useState<Record<string, PlanProgress>>({});
    const [isLoading, setIsLoading] = useState(true);
    // Track the previous userId to detect login events
    const prevUserIdRef = useRef<string | null | undefined>(undefined);

    // ── Initial load + re-load whenever userId changes (login/logout) ──────────
    useEffect(() => {
        let cancelled = false;
        const prevUserId = prevUserIdRef.current;
        prevUserIdRef.current = userId;

        async function init() {
            setIsLoading(true);

            // On logout: clear progresses and local cache
            if (prevUserId !== undefined && !userId && prevUserId) {
                setProgresses({});
                // Don't clear localStorage — we want to keep local progress for
                // anonymous use, but a fresh load from cloud on next login will merge
                setIsLoading(false);
                return;
            }

            const local = readLocal(userId);

            // Always try to load from cloud when authenticated.
            // If the network stalls, fallback to {} after 8 seconds so the UI unblocks.
            const cloudObj = userId
                ? await Promise.race([
                    loadPlanProgressesFromCloud(userId),
                    new Promise<Record<string, PlanProgress>>(resolve => setTimeout(() => resolve({}), 8000))
                ])
                : {};

            if (cancelled) return;

            const merged = mergePlanProgresses(local, cloudObj);
            setProgresses(merged);
            writeLocal(userId, merged);

            // Re-sync ONLY diverged or local-only progress up to cloud
            if (userId) {
                for (const [planId, plan] of Object.entries(merged)) {
                    const cloudPlan = cloudObj[planId];
                    const hasLocalDiff = !cloudPlan ||
                        (plan.completedDays.length > (cloudPlan.completedDays?.length ?? 0)) ||
                        ((plan.readRefs?.length ?? 0) > (cloudPlan.readRefs?.length ?? 0));

                    if (hasLocalDiff) {
                        savePlanProgressToCloud(userId, plan).catch(console.warn);
                    }
                }
            }

            setIsLoading(false);
        }

        init();
        return () => {
            cancelled = true;
        };
    }, [userId]); // Re-runs on every userId change — key to restoring after login

    // ── Persist lastActivePlanId when a specific plan is selected ─────────────
    useEffect(() => {
        if (activePlanId) {
            localStorage.setItem(getLastPlanKey(userId), activePlanId);
        }
    }, [activePlanId, userId]);

    // ── Derived active state ───────────────────────────────────────────────────
    const effectivePlanId = activePlanId ?? localStorage.getItem(getLastPlanKey(userId)) ?? null;
    const progress = effectivePlanId ? (progresses[effectivePlanId] ?? null) : null;
    const activePlan = effectivePlanId ? (plans.find((p) => p.id === effectivePlanId) ?? null) : null;

    const todayDayIndex = progress ? calcCurrentDayIndex(progress, new Date()) : 1;
    const todayRefs = activePlan ? getDayRefs(activePlan, todayDayIndex) : [];

    // Which refs for today have been individually marked as read
    const readRefs = progress?.readRefs ?? [];
    const todayReadRefs = todayRefs.filter((r) => readRefs.includes(r));

    const isTodayCompleted = progress ? isDayCompleted(progress, todayDayIndex) : false;
    // "Dias Concluídos" — see CONTEXT.md: contagem acumulada, nunca consecutiva
    const diasConcluidos = progress ? calcDiasConcluidos(progress) : 0;
    const progressPct = activePlan && progress ? calcProgressPct(activePlan, progress) : 0;

    // ── Actions ────────────────────────────────────────────────────────────────
    const startPlan = useCallback(
        (planId: string) => {
            // GA4 (8A): início de plano. plan_duration_days vem de totalDays.
            const plan = plans.find((p) => p.id === planId);
            trackEvent("plan_start", {
                plan_id: planId,
                plan_duration_days: plan?.totalDays ?? 0,
                plan_name_slug: slugify(plan?.name ?? planId),
            });
            const newPlan: PlanProgress = {
                planId,
                startDate: Date.now(),
                completedDays: [],
                readRefs: [],
            };
            setProgresses((prev) => {
                const next = { ...prev, [planId]: newPlan };
                writeLocal(userId, next);
                if (userId) savePlanProgressToCloud(userId, newPlan).catch(console.warn);
                return next;
            });
            localStorage.setItem(getLastPlanKey(userId), planId);
        },
        [userId, plans]
    );

    const abandonPlan = useCallback(
        (planId: string) => {
            setProgresses((prev) => {
                const next = { ...prev };
                delete next[planId];
                writeLocal(userId, next);
                if (userId) deletePlanProgressFromCloud(userId, planId).catch(console.warn);
                return next;
            });
            // Clear the last active plan if it was this one
            if (localStorage.getItem(getLastPlanKey(userId)) === planId) {
                localStorage.removeItem(getLastPlanKey(userId));
            }
        },
        [userId]
    );

    /**
     * Marks a single ref (e.g. "sl/1") as read on the effective active plan.
     */
    const markRefRead = useCallback(
        (ref: string) => {
            const targetId = effectivePlanId;
            if (!targetId) return;

            // GA4 (8A): o dia só é dado como concluído quando a leitura
            // desta referência completa o dia. O cálculo é feito aqui, fora
            // do atualizador de estado, para o evento disparar uma vez.
            const planForEvent = plans.find((p) => p.id === targetId);
            const dayForEvent = planForEvent?.days.find((d) => d.day === todayDayIndex);
            const completesDay =
                !!dayForEvent &&
                dayForEvent.refs.includes(ref) &&
                dayForEvent.refs.every((r) => r === ref || progress?.readRefs.includes(r)) &&
                !(progress?.completedDays.includes(todayDayIndex));
            const refParts = ref.split("/");
            const completedCountAfter = (progress?.completedDays.length ?? 0) + (completesDay ? 1 : 0);

            setProgresses((prevRecord) => {
                const prev = prevRecord[targetId];
                if (!prev) return prevRecord;

                // Prevent duplicate entries
                if (prev.readRefs.includes(ref)) return prevRecord;

                const newReadRefs = [...prev.readRefs, ref];

                // Check if every ref for today is now read → mark day as complete
                const plan = plans.find((p) => p.id === targetId);
                const day = plan?.days.find((d) => d.day === todayDayIndex);
                const allRead = day ? day.refs.every((r) => newReadRefs.includes(r)) : false;

                const newCompletedDays =
                    allRead && !prev.completedDays.includes(todayDayIndex)
                        ? [...prev.completedDays, todayDayIndex]
                        : prev.completedDays;

                const updatedPlan: PlanProgress = {
                    ...prev,
                    readRefs: newReadRefs,
                    completedDays: newCompletedDays,
                };

                const nextDict = {
                    ...prevRecord,
                    [targetId]: updatedPlan,
                };

                writeLocal(userId, nextDict);
                if (userId) savePlanProgressToCloud(userId, updatedPlan).catch(console.warn);

                return nextDict;
            });

            if (completesDay) {
                trackEvent("plan_day_complete", {
                    plan_id: targetId,
                    day_number: todayDayIndex,
                    book: refParts[0] ?? "",
                    chapter: Number(refParts[1]) || 0,
                });
                if (planForEvent && completedCountAfter >= planForEvent.totalDays) {
                    trackEvent("plan_complete", {
                        plan_id: targetId,
                        plan_duration_days: planForEvent.totalDays,
                        total_days_completed: completedCountAfter,
                    });
                }
            }
        },
        [plans, todayDayIndex, effectivePlanId, userId, progress]
    );

    /**
     * Advances the active plan to the next day manually by shifting startDate back 1 day.
     * This is useful when the user completes reading early and wants to skip to tomorrow's reading.
     */
    const advanceToNextDay = useCallback(() => {
        const targetId = effectivePlanId;
        if (!targetId) return;

        setProgresses((prevRecord) => {
            const prev = prevRecord[targetId];
            if (!prev) return prevRecord;

            const ONE_DAY_MS = 24 * 60 * 60 * 1000;
            const updatedPlan: PlanProgress = {
                ...prev,
                startDate: prev.startDate - ONE_DAY_MS,
            };

            const nextDict = {
                ...prevRecord,
                [targetId]: updatedPlan,
            };

            writeLocal(userId, nextDict);
            if (userId) savePlanProgressToCloud(userId, updatedPlan).catch(console.warn);

            return nextDict;
        });
    }, [effectivePlanId, userId]);

    /**
     * Conclui atomicamente um dia de leitura e avança imediatamente para o próximo dia na sequência.
     * Atualiza as leituras lidas, marca o dia como concluído e desbloqueia o dia seguinte.
     */
    const completeDayAndAdvance = useCallback(
        (dayIndex: number, lastRef?: string) => {
            const targetId = effectivePlanId;
            if (!targetId) return;

            // GA4 (8A): conclusão explícita do dia. Calculado antes da
            // atualização, para não disparar duas vezes se o dia já estava
            // concluído.
            const planForEvent = plans.find((p) => p.id === targetId);
            const alreadyCompleted = progress?.completedDays.includes(dayIndex) ?? false;
            const completedCountAfter = (progress?.completedDays.length ?? 0) + (alreadyCompleted ? 0 : 1);
            const lastRefParts = (lastRef ?? "").split("/");

            setProgresses((prevRecord) => {
                const prev = prevRecord[targetId];
                if (!prev) return prevRecord;

                const ONE_DAY_MS = 24 * 60 * 60 * 1000;
                const newReadRefs = lastRef && !prev.readRefs.includes(lastRef)
                    ? [...prev.readRefs, lastRef]
                    : prev.readRefs;

                const newCompletedDays = !prev.completedDays.includes(dayIndex)
                    ? [...prev.completedDays, dayIndex].sort((a, b) => a - b)
                    : prev.completedDays;

                // Garante que o índice do dia atual avance imediatamente para dayIndex + 1
                const now = Date.now();
                const currentCalendarDay = Math.floor(Math.abs(now - prev.startDate) / ONE_DAY_MS) + 1;
                const neededShiftDays = Math.max(0, (dayIndex + 1) - currentCalendarDay);
                const newStartDate = prev.startDate - (neededShiftDays * ONE_DAY_MS);

                const updatedPlan: PlanProgress = {
                    ...prev,
                    startDate: newStartDate,
                    readRefs: newReadRefs,
                    completedDays: newCompletedDays,
                };

                const nextDict = {
                    ...prevRecord,
                    [targetId]: updatedPlan,
                };

                writeLocal(userId, nextDict);
                if (userId) savePlanProgressToCloud(userId, updatedPlan).catch(console.warn);

                return nextDict;
            });

            if (!alreadyCompleted) {
                trackEvent("plan_day_complete", {
                    plan_id: targetId,
                    day_number: dayIndex,
                    book: lastRefParts[0] ?? "",
                    chapter: Number(lastRefParts[1]) || 0,
                });
                if (planForEvent && completedCountAfter >= planForEvent.totalDays) {
                    trackEvent("plan_complete", {
                        plan_id: targetId,
                        plan_duration_days: planForEvent.totalDays,
                        total_days_completed: completedCountAfter,
                    });
                }
            }
        },
        [effectivePlanId, userId, plans, progress]
    );

    return {
        plans,
        progresses,
        isLoading,

        // Active Plan scoped fields
        activePlan,
        progress,
        todayDayIndex,
        todayRefs,
        todayReadRefs,
        isTodayCompleted,
        diasConcluidos,
        /** @deprecated use diasConcluidos — aligns with CONTEXT.md domain term */
        streak: diasConcluidos,
        progressPct,

        startPlan,
        abandonPlan,
        markRefRead,
        advanceToNextDay,
        completeDayAndAdvance,
    };
}
