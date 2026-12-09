import { Children, cloneElement, isValidElement, type ReactElement, type ReactNode } from "react";

/**
 * Titular que sube palabra por palabra, el mismo gesto en toda la web.
 * Componente de servidor: solo envuelve cada palabra en una máscara; el
 * movimiento es CSS.
 *
 * - `on="view"` (por defecto): al entrar en pantalla. El titular lleva
 *   `data-reveal="words"` y lo activa el RevealObserver; sin JS se ve tal cual.
 * - `on="load"`: al cargar la página (cabeceras del primer pantallazo).
 *
 * Respeta los elementos internos (p. ej. `<span className="t-accent">`): sus
 * palabras se dividen dentro del mismo elemento.
 */
export function Words({ children }: { children: ReactNode }) {
  const counter = { i: 0 };
  return <>{split(children, counter)}</>;
}

function split(node: ReactNode, counter: { i: number }): ReactNode {
  return Children.map(node, (child) => {
    if (typeof child === "string") {
      return child.split(/(\s+)/).map((part, k) =>
        part === "" ? null : /^\s+$/.test(part) ? (
          " "
        ) : (
          <span key={k} className="w">
            <span style={{ "--i": counter.i++ } as React.CSSProperties}>{part}</span>
          </span>
        )
      );
    }
    if (isValidElement<{ children?: ReactNode }>(child) && child.props.children !== undefined) {
      return cloneElement(child as ReactElement<{ children?: ReactNode }>, undefined, split(child.props.children, counter));
    }
    return child;
  });
}
