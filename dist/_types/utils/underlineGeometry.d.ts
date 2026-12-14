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
export declare function measureUnderline(el: HTMLElement): Promise<UnderlineGeometry>;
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
export declare function waitForPseudoState(ready: () => boolean, timeout?: number): Promise<void>;
