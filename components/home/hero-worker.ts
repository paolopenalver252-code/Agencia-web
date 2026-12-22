import { runHero, type HeroOrder, type HeroSetup } from "./hero-engine";

/** El 3D del hero fuera del hilo principal: ni su preparación ni sus fotogramas frenan la página. */

const scope = self as unknown as {
  onmessage: ((e: MessageEvent<HeroOrder | ({ type: "start"; canvas: OffscreenCanvas } & HeroSetup)>) => void) | null;
  postMessage(message: "live" | "fail"): void;
};

let engine: Awaited<ReturnType<typeof runHero>> | null = null;
const waiting: HeroOrder[] = [];

scope.onmessage = async ({ data }) => {
  if (data.type !== "start") {
    if (engine) engine.send(data);
    else waiting.push(data);
    return;
  }
  try {
    engine = await runHero(
      data.canvas,
      data,
      () => scope.postMessage("live"),
      () => scope.postMessage("fail"),
    );
    waiting.splice(0).forEach((order) => engine?.send(order));
  } catch {
    scope.postMessage("fail");
  }
};
