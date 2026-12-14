import { type ReactNode } from 'react';
import { type HeadingLevel, type HeadingSize } from '../../atoms/Heading/Heading';
import type { IconName } from '../../atoms/Icon/Icon';
import { type StepMarkerSize, type StepMarkerTone } from '../../atoms/StepMarker/StepMarker';
import './Steps.css';
export interface StepItem {
    /** Clave de React. Sin ella se usa la posición. */
    id?: string;
    /** Título del paso. */
    title: ReactNode;
    /** Qué pasa en este paso. */
    description?: ReactNode;
    /** Icono del paso, del catálogo del sistema: va dentro de la marca, en lugar de la cifra. */
    icon?: IconName;
}
export interface StepsProps {
    /**
     * Los pasos, en orden, como datos. El número lo pone el componente. Para un
     * paso con cuerpo rico (varios párrafos, una lista, un bloque de código)
     * están los `children` con `Step`.
     */
    items?: StepItem[];
    /**
     * Uno debajo de otro (por defecto) o en fila. En fila, si no caben todos los
     * pasos a su ancho mínimo, se apilan todos y cada paso vuelve a la forma
     * vertical: la fila nunca se parte en dos.
     */
    orientation?: 'vertical' | 'horizontal';
    /** La línea que une cada marca con la siguiente, en las dos orientaciones. Por defecto `true`. */
    connector?: boolean;
    /** Color de la marca. Por defecto `primary`. */
    tone?: StepMarkerTone;
    /**
     * Talla de la marca: `sm` (24px), `md` (32px) o `lg` (48px, para la
     * superficie pública: portadas con texto de 20px). El conector se centra en
     * la marca de la talla que sea. Por defecto `md`.
     */
    size?: StepMarkerSize;
    /** Nivel semántico del título de cada paso. Por defecto `3`. */
    titleLevel?: HeadingLevel;
    /** Talla del título de cada paso. Por defecto `1` (14px, la de la etiqueta de `Stepper`). */
    titleSize?: HeadingSize;
    /** Nombre accesible de la lista, si la sección que la contiene no lo da ya. */
    label?: string;
    /**
     * Los pasos como composición: un `Step` por paso, con el cuerpo que haga
     * falta dentro. Es la forma para MDX, donde un paso no cabe en una cadena.
     * Manda sobre `items`.
     */
    children?: ReactNode;
    className?: string;
    id?: string;
}
/**
 * Un proceso numerado: los pasos de una metodología, de un alta, de una
 * matrícula. Es una lista ordenada de verdad (`ol`), así que el lector de
 * pantalla anuncia «lista de 4 elementos» y el orden sin que nadie lo escriba.
 *
 * La marca es un `StepMarker` en estado `neutral` —Steps no tiene noción de
 * progreso— y va marcada como decorativa: la posición ya la da el `ol`, y
 * repetirla en voz alta sobraría. La línea que une un paso con el siguiente
 * comparte color y grosor con la de `Stepper` (`step.connector-*`).
 */
export declare function Steps({ items, orientation, tone, size, connector, titleLevel, titleSize, label, children, className, id, }: StepsProps): import("react/jsx-runtime").JSX.Element;
export interface StepProps extends Omit<React.ComponentPropsWithoutRef<'li'>, 'title'> {
    /** Título del paso. */
    title: ReactNode;
    /** Icono del paso, del catálogo del sistema: va dentro de la marca, en lugar de la cifra. */
    icon?: IconName;
    /** El cuerpo del paso: párrafos, listas, bloques de código, lo que haga falta. */
    children?: ReactNode;
}
/**
 * Un paso de la forma compuesta. Solo vive dentro de `Steps`: de ahí saca su
 * número y la cara de la lista. El cuerpo son sus `children`, así que un paso
 * puede llevar varios párrafos, una lista o un bloque de código — lo que no
 * cabe en la `description` de un `StepItem`.
 */
export declare function Step({ title, icon, children, className, ...rest }: StepProps): import("react/jsx-runtime").JSX.Element;
