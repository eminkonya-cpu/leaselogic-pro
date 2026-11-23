"use client";

import { PromoShell } from "@/components/promo/PromoShell";
import {
  PROMO_SCENES,
  PROMO_TOTAL_SEC,
  type PromoScene,
} from "@/components/promo/promoScenes";
import { PromoBalloonStage } from "@/components/promo/stages/PromoBalloonStage";
import { PromoForwardStage } from "@/components/promo/stages/PromoForwardStage";
import { PromoReportsStage } from "@/components/promo/stages/PromoReportsStage";
import { PromoReverseStage } from "@/components/promo/stages/PromoReverseStage";
import { BankUiProvider } from "@/components/finance/ui/BankUiProvider";
import { CatalogProvider } from "@/contexts/CatalogContext";
import { cn } from "@/lib/utils";
import { useEffect, useMemo, useState } from "react";

function sceneAtElapsed(elapsedSec: number): {
  scene: PromoScene;
  index: number;
  sceneElapsed: number;
} {
  let cursor = 0;
  for (let i = 0; i < PROMO_SCENES.length; i++) {
    const scene = PROMO_SCENES[i]!;
    const next = cursor + scene.durationSec;
    if (elapsedSec < next) {
      return { scene, index: i, sceneElapsed: elapsedSec - cursor };
    }
    cursor = next;
  }
  const last = PROMO_SCENES[PROMO_SCENES.length - 1]!;
  return {
    scene: last,
    index: PROMO_SCENES.length - 1,
    sceneElapsed: last.durationSec,
  };
}

function IntroOutro(props: { variant: "intro" | "outro"; headline: string; subline: string }) {
  return (
    <div
      className={cn(
        "flex min-h-[70vh] flex-col items-center justify-center rounded-2xl border border-[#c3c6d7] px-6 text-center shadow-lg",
        props.variant === "intro"
          ? "bg-gradient-to-br from-[#0b1c30] via-[#0c2e53] to-[#004ac6]"
          : "bg-gradient-to-br from-[#004ac6] to-[#0f766e]",
      )}
    >
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#99f6e4]">
        LeaseLogic Pro
      </p>
      <h2 className="mt-3 max-w-xl font-serif text-3xl font-bold leading-tight text-white md:text-4xl">
        {props.headline}
      </h2>
      <p className="mt-4 max-w-lg text-base font-medium leading-relaxed text-white/90">
        {props.subline}
      </p>
      {props.variant === "intro" ? (
        <p className="mt-8 text-sm text-white/70">Banka modu · 3 dakikalık tur</p>
      ) : null}
    </div>
  );
}

export function PromoVideoPlayer() {
  const [elapsedSec, setElapsedSec] = useState(0);
  const { scene, index, sceneElapsed } = useMemo(
    () => sceneAtElapsed(elapsedSec),
    [elapsedSec],
  );

  const reportsPhase = useMemo((): 0 | 1 | 2 => {
    if (scene.mode !== "reports") return 0;
    if (sceneElapsed < 9) return 0;
    if (sceneElapsed < 18) return 1;
    return 2;
  }, [scene.mode, sceneElapsed]);

  useEffect(() => {
    const started = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const sec = (now - started) / 1000;
      if (sec >= PROMO_TOTAL_SEC) {
        setElapsedSec(PROMO_TOTAL_SEC);
        return;
      }
      setElapsedSec(sec);
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    if (scene.mode === "none" || scene.mode === "reports") return;
    window.scrollTo({ top: 0, behavior: "instant" });
    const id = window.setInterval(() => {
      window.scrollBy({ top: 80, behavior: "smooth" });
    }, 2800);
    return () => window.clearInterval(id);
  }, [index, scene.mode]);

  const progressPct = Math.min(100, (elapsedSec / PROMO_TOTAL_SEC) * 100);

  const body = (() => {
    if (scene.id === "intro") {
      return (
        <IntroOutro variant="intro" headline={scene.headline} subline={scene.subline} />
      );
    }
    if (scene.id === "outro") {
      return (
        <IntroOutro variant="outro" headline={scene.headline} subline={scene.subline} />
      );
    }
    if (scene.mode === "forward" && scene.forwardTab) {
      return <PromoForwardStage activeTab={scene.forwardTab} />;
    }
    if (scene.mode === "reverse") {
      return <PromoReverseStage />;
    }
    if (scene.mode === "paymentPlan") {
      return <PromoBalloonStage />;
    }
    if (scene.mode === "reports") {
      return <PromoReportsStage phase={reportsPhase} />;
    }
    return null;
  })();

  return (
    <BankUiProvider forceTheme="bank">
      <CatalogProvider>
        <div
          className="promo-video-root relative min-h-dvh bg-[#f8f9ff]"
          data-promo-scene={scene.id}
          data-promo-elapsed={Math.floor(elapsedSec)}
        >
          <PromoShell mode={scene.mode}>{body}</PromoShell>

          <div
            className="pointer-events-none fixed inset-x-0 bottom-0 z-[100] border-t border-[#0b1c30]/20 bg-gradient-to-t from-[#0b1c30]/95 via-[#0b1c30]/88 to-transparent px-4 pb-5 pt-10"
            aria-hidden
          >
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#99f6e4]">
              {scene.headline}
            </p>
            <p className="mt-1 max-w-3xl text-sm font-medium leading-snug text-white">
              {scene.subline}
            </p>
            <div className="mt-3 h-1 overflow-hidden rounded-full bg-white/20">
              <div
                className="h-full rounded-full bg-[#0f766e] transition-[width] duration-300 ease-linear"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <p className="mt-1 text-[10px] tabular-nums text-white/60">
              {Math.floor(elapsedSec)} / {PROMO_TOTAL_SEC} sn
            </p>
          </div>

        </div>
      </CatalogProvider>
    </BankUiProvider>
  );
}
