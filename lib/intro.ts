/** Evento que lanza el script de la intro (components/layout/intro.tsx) al abrirse hacia el hero. */
export const INTRO_REVEAL = "intro:reveal";

/**
 * Llama a `fn` cuando el hero puede empezar a entrar: enseguida si no hay
 * intro (o ya se ha abierto) o, si la hay, cuando se abre (`html.intro-hold`
 * desaparece). `waited` dice si tuvo que esperar. Devuelve la cancelación.
 */
export function afterIntro(fn: (waited: boolean) => void): () => void {
  if (!document.documentElement.classList.contains("intro-hold")) {
    fn(false);
    return () => {};
  }
  const go = () => fn(true);
  document.addEventListener(INTRO_REVEAL, go, { once: true });
  return () => document.removeEventListener(INTRO_REVEAL, go);
}
