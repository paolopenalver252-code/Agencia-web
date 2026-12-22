import { Mark } from "@/components/brand/mark";
import { INTRO_REVEAL } from "@/lib/intro";

/**
 * Intro de la marca, a partir del preloader de lusion.co (por petición del
 * propietario, 2026-12-05), con el símbolo y el nombre de Potenaris.
 *
 * Fondo `mist`, claro, para que el logotipo conserve sus colores. Mientras carga la portada, una barra en el centro se llena y
 * un contador grande abajo a la izquierda va de 000 a 100 con dígitos que
 * ruedan. El progreso es real: lo marcan DOMContentLoaded, las fuentes y el
 * evento `load` (con un mínimo de 1,8 s para que se lea, y a los 6 s se da por
 * cargada). Al llegar a 100, la barra se inclina a 30° y se convierte en la
 * franja de la pieza superior del símbolo (components/brand/mark.tsx), que se
 * completa; la pieza azul entra deslizándose por su diagonal y encaja debajo.
 * El símbolo se aparta y sale «Potenaris». Después la pantalla se abre por una
 * diagonal a 30°, la de las piezas, y entra el hero. Unos 4,6 s en total; no se
 * puede saltar.
 *
 * Cada vez que alguien entra en la portada, pero no al recargarla; nunca con
 * movimiento reducido ni sin JS. Todo lo decide y lo mueve `INTRO_SCRIPT`, en
 * el <head>, sin esperar a React:
 * - `intro-on`: muestra la capa.
 * - `intro-hold`: bloquea el scroll y deja en pausa la entrada del hero; al
 *   quitarlo lanza el evento `intro:reveal` (lo espera MaskedHeading).
 * - `intro-done`: llegó a 100; arranca el resto (CSS, bloque «INTRO» de
 *   globals.css).
 * El progreso va en variables CSS de #intro (--ip barra, --iu/--it/--ih
 * posición de cada rodillo del contador): por eso #intro no avisa de la
 * diferencia de `style` al hidratar.
 *
 * También decide la versión del hero: `hero-3d` (objeto 3D y recorrido de scroll) o,
 * sin ella, imagen fija: movimiento reducido, ahorro de datos, equipos con menos de
 * 4 GB o 4 núcleos y `?3d=off` (para probarla). En teléfono nunca: va por piezas.
 *
 * El mismo script marca `mh-js` y `js` en todas las páginas: MaskedHeading y la
 * consola de servicios lo usan antes de pintar. Va en el <head> y no en el
 * cuerpo: un script a mitad del hero provocaba un pintado parcial (y un salto
 * de contenido) en móviles lentos.
 */

/** Segundos que tarda, como mínimo, el contador en llegar a 100. */
const COUNT_MIN = 1.8;
/** Segundos tras los que se da la carga por terminada aunque falte algo. */
const COUNT_MAX = 6;
/** Milisegundos tras llegar a 100 en que la pantalla se abre (coincide con el CSS). */
const REVEAL_MS = 1800;
/** Milisegundos tras llegar a 100 en que la capa desaparece. */
const END_MS = 2850;

export const INTRO_SCRIPT = `(function(){try{
var d=document.documentElement,c=d.classList;
c.add("mh-js","js");
var k=navigator,q=k.connection||{};
if(!matchMedia("(prefers-reduced-motion: reduce)").matches&&!q.saveData&&(k.deviceMemory||8)>=4&&(k.hardwareConcurrency||8)>=4&&matchMedia("(min-width: 48rem)").matches&&location.search.indexOf("3d=off")<0)c.add("hero-3d");
if(location.pathname!=="/")return;
if(matchMedia("(prefers-reduced-motion: reduce)").matches)return;
var n=performance.getEntriesByType&&performance.getEntriesByType("navigation")[0];
if(n?n.type==="reload":performance.navigation&&performance.navigation.type===1)return;
c.add("intro-on","intro-hold");
var a=0,f=0,l=0,g=0,t0=0,t1=0,r=0,el;
function reveal(){if(r)return;r=1;c.remove("intro-hold");document.dispatchEvent(new Event("${INTRO_REVEAL}"))}
function end(){reveal();c.remove("intro-on","intro-done")}
setTimeout(end,12000);
function ready(){a=1;var p=document.fonts&&document.fonts.ready;p?p.then(function(){f=1}):f=1}
document.readyState==="loading"?document.addEventListener("DOMContentLoaded",ready):ready();
document.readyState==="complete"?l=1:addEventListener("load",function(){l=1});
function tick(now){
if(!c.contains("intro-on"))return;
if(!t0)t0=t1=now;
var s=(now-t0)/1e3,dt=Math.min(.1,(now-t1)/1e3);t1=now;
var goal=s>${COUNT_MAX}?100:35*a+25*f+40*l;
g+=(goal-g)*(1-Math.exp(-4*dt));
var x=Math.min(1,s/${COUNT_MIN}),v=Math.min(50-50*Math.cos(Math.PI*x),g);
if(goal===100&&x===1&&v>99.5)v=100;
el=el||document.getElementById("intro");
if(el){var u=v%10,st=el.style;
st.setProperty("--ip",(v/100).toFixed(4));
st.setProperty("--iu",u.toFixed(3));
st.setProperty("--it",(Math.floor(v/10)%10+Math.max(0,u-9)).toFixed(3));
st.setProperty("--ih",(Math.floor(v/100)+Math.max(0,v%100-99)).toFixed(3))}
if(v<100||!el)return requestAnimationFrame(tick);
c.add("intro-done");
setTimeout(reveal,${REVEAL_MS});
setTimeout(end,${END_MS})}
requestAnimationFrame(tick);
}catch(e){}})();`;

/** Rodillo del contador: 0–9 y otra vez 0, para que el paso de 9 a 0 no salte. */
const ROLL = "01234567890".split("");

function Digit({ cells, roll }: { cells: string[]; roll: "h" | "t" | "u" }) {
  return (
    <span className="intro-digit">
      <span className={`intro-col intro-col-${roll}`}>
        {cells.map((cell, i) => (
          <span key={i}>{cell}</span>
        ))}
      </span>
    </span>
  );
}

/** Lo que se ve en la capa. Va dos veces, una en cada mitad de la apertura diagonal. */
function Face() {
  return (
    <>
      <div className="intro-lock">
        {/* Símbolo a gran tamaño: la barra de carga se convierte en la franja de
            su pieza superior y las piezas se completan al terminar. */}
        <div className="intro-mark">
          <span className="intro-track" />
          <Mark className="intro-logo h-full w-full" />
          <span className="intro-bar" />
        </div>
        <span className="intro-word-clip">
          <span className="intro-word">Potenaris</span>
        </span>
      </div>
      <p className="intro-count">
        <Digit cells={["0", "1"]} roll="h" />
        <Digit cells={ROLL} roll="t" />
        <Digit cells={ROLL} roll="u" />
      </p>
    </>
  );
}

export function Intro() {
  return (
    <div id="intro" aria-hidden className="intro" suppressHydrationWarning>
      <div className="intro-half intro-half-a">
        <Face />
      </div>
      <div className="intro-half intro-half-b">
        <Face />
      </div>
    </div>
  );
}
