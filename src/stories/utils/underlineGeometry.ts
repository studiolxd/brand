/**
 * Geometría del subrayado de un texto que parte línea, para los `play` que
 * comprueban que cada línea se queda con su renglón (D64, títulos).
 *
 * El navegador no expone dónde pinta un `text-decoration`, así que se calcula
 * con lo mismo que usa él: la caja de cada renglón (`Range.getClientRects`,
 * que en Chromium mide ascendente + descendente de la fuente), las métricas de
 * la fuente (canvas `measureText`) y los valores computados de
 * `text-underline-position`, `text-underline-offset` y
 * `text-decoration-thickness`. Con `under` el desplazamiento cuenta desde el
 * borde inferior de los descendentes; con `auto`, desde la línea base.
 *
 * Los dos criterios del DS (Fundamentos › Bordes): en texto con interlineado
 * de título, `toNextCaps >= 2 * own`; en texto de lectura, la línea está más
 * cerca de su tinta (descendentes incluidos) que del renglón siguiente,
 * `toNextCaps > toOwnInk`.
 *
 * No va en el paquete: es un ayudante del catálogo.
 */
import { addons } from 'storybook/preview-api';
import { STORY_RENDERED } from 'storybook/internal/core-events';

export interface UnderlineGap {
  /** Aire entre la línea base del renglón y el borde superior de su línea. */
  own: number;
  /**
   * Aire entre el borde superior de la línea y la tinta más baja de su
   * renglón: los descendentes (g, p, y). Negativo cuando la línea los cruza,
   * que es lo que hace referida a la línea base.
   */
  toOwnInk: number;
  /** Aire entre el borde inferior de la línea y las mayúsculas del renglón siguiente. */
  toNextCaps: number;
}

export interface UnderlineGeometry {
  /** Cuántos renglones ocupa el texto. */
  lines: number;
  /** Un hueco por renglón que tiene otro debajo. */
  gaps: UnderlineGap[];
  position: string;
  /** Distancia de la línea base al borde superior de la línea. */
  ownOffset: number;
}

export async function measureUnderline(el: HTMLElement): Promise<UnderlineGeometry> {
  const cs = getComputedStyle(el);
  const font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
  // Una fuente no se da por cargada: se pide la cara que se va a medir.
  await document.fonts.load(font, el.textContent ?? 'H');

  const ctx = document.createElement('canvas').getContext('2d');
  if (!ctx) throw new Error('sin canvas 2d');
  ctx.font = font;
  const metrics = ctx.measureText('H');
  const ascent = metrics.fontBoundingBoxAscent;
  const descent = metrics.fontBoundingBoxDescent;
  const capHeight = metrics.actualBoundingBoxAscent;
  const descender = ctx.measureText('gjpqy').actualBoundingBoxDescent;

  const range = document.createRange();
  range.selectNodeContents(el);
  const tops: number[] = [];
  for (const rect of range.getClientRects()) {
    if (rect.width < 1) continue;
    if (!tops.some((top) => Math.abs(top - rect.top) < 1)) tops.push(rect.top);
  }
  tops.sort((a, b) => a - b);
  const baselines = tops.map((top) => top + ascent);

  const position = cs.textUnderlinePosition;
  // Chromium pinta el desplazamiento redondeado al píxel CSS entero (al alza
  // desde ,5): se mide lo que se pinta, no lo que se declara.
  const offset = Math.round(parseFloat(cs.textUnderlineOffset));
  const thickness = parseFloat(cs.textDecorationThickness);
  const zero = position.includes('under') ? descent : 0;
  const ownOffset = zero + offset;

  const gaps = baselines.slice(0, -1).map((baseline, i) => {
    const lineTop = baseline + ownOffset;
    const lineBottom = lineTop + thickness;
    return {
      own: lineTop - baseline,
      toOwnInk: lineTop - (baseline + descender),
      toNextCaps: baselines[i + 1] - capHeight - lineBottom,
    };
  });

  return { lines: baselines.length, gaps, position, ownOffset };
}

/**
 * Espera a que `storybook-addon-pseudo-states` aplique un pseudoestado.
 *
 * El addon hace dos cosas: reescribe las hojas (`:hover` → una clase) cuando
 * el preview emite `STORY_RENDERED`, y pone la clase en los elementos de la
 * raíz de la story. En el Storybook (local, compilado, Chromatic) pasan las
 * dos solas. En el runner de `test:stories` ninguna: la raíz no es
 * `#storybook-root` —la story la declara con `pseudo.rootSelector`— y nadie
 * emite `STORY_RENDERED`. Si al cabo de la espera la condición no se cumple,
 * se emite el evento una vez para que el addon reescriba y se vuelve a
 * esperar; en el Storybook de verdad la condición ya se cumple y no se emite
 * nada.
 */
export async function waitForPseudoState(ready: () => boolean, timeout = 1000): Promise<void> {
  const until = async (ms: number) => {
    const end = performance.now() + ms;
    while (performance.now() < end) {
      if (ready()) return true;
      await new Promise((resolve) => requestAnimationFrame(resolve));
    }
    return ready();
  };
  if (await until(timeout)) return;
  addons.getChannel().emit(STORY_RENDERED);
  if (!(await until(timeout))) throw new Error('El pseudoestado no llegó a aplicarse.');
}
