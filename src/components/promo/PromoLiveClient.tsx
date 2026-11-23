"use client";

import { CalculatorApp } from "@/app/HomeClient";
import { PromoIntroScreen } from "@/components/promo/PromoIntroScreen";
import { PromoLoginSimulation } from "@/components/promo/PromoLoginSimulation";
import { useEffect, useState } from "react";

export type PromoLivePhase = "intro" | "login" | "app";

function resetDemoStorage() {
  if (typeof window === "undefined") return;
  for (const key of Object.keys(localStorage)) {
    if (key.startsWith("llp:")) {
      localStorage.removeItem(key);
    }
  }
  localStorage.setItem("llp:ui-theme", "bank");
}

function seedBalloonDemo() {
  resetDemoStorage();
  localStorage.setItem("llp:home:mode", JSON.stringify("paymentPlan"));
  const termMonths = 24;
  const monthModes = Array.from({ length: termMonths }, (_, i) =>
    i < 3 ? "grace" : "paying",
  );
  const balloons = Array.from({ length: termMonths }, () => 0);
  balloons[11] = 15_000;
  balloons[23] = 20_000;
  localStorage.setItem(
    "llp:v2:grace-balloon-plan",
    JSON.stringify({
      firma: "Demo Lojistik A.Ş.",
      makine: "MT 1840",
      machinePrice: 100_000,
      targetCustomerTotal: 0,
      downPayment: 20_000,
      annualRate: 8.5,
      termMonths,
      startDate: "2026-04-01",
      currency: "EUR",
      financingSupport: 3_000,
      fileFee: 450,
      totalInsurance: 2_800,
      importCost: 350,
      attachmentCost: 4_500,
      extraCostModes: {
        fileFee: "cash",
        totalInsurance: "cash",
        importCost: "cash",
        attachmentCost: "cash",
      },
      monthModes,
      balloons,
    }),
  );
}

let balloonSeeded = false;

export function PromoLiveClient(props: { start?: string }) {
  const skipToBalloon = props.start === "balloon";
  if (typeof window !== "undefined" && skipToBalloon && !balloonSeeded) {
    seedBalloonDemo();
    balloonSeeded = true;
  }

  const [phase, setPhase] = useState<PromoLivePhase>(
    skipToBalloon ? "app" : "intro",
  );

  useEffect(() => {
    document.body.dataset.promoPhase = phase;
    return () => {
      delete document.body.dataset.promoPhase;
    };
  }, [phase]);

  const enterApp = () => {
    resetDemoStorage();
    balloonSeeded = false;
    setPhase("app");
    document.body.dataset.promoTourDone = "false";
  };

  if (phase === "intro") {
    return <PromoIntroScreen onStart={() => setPhase("login")} />;
  }

  if (phase === "login") {
    return <PromoLoginSimulation onSuccess={enterApp} />;
  }

  return (
    <CalculatorApp
      userEmail="finans@demo-kurumsal.com"
      canEditCatalog={false}
      onSignOut={async () => {
        balloonSeeded = false;
        setPhase("intro");
      }}
      isSigningOut={false}
    />
  );
}
