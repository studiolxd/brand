import { Children, createContext, useContext, type ReactNode } from 'react';
import { Heading, type HeadingLevel, type HeadingSize } from '../../atoms/Heading/Heading';
import type { IconName } from '../../atoms/Icon/Icon';
import { StepMarker, type StepMarkerSize, type StepMarkerTone } from '../../atoms/StepMarker/StepMarker';
import { Paragraph } from '../../atoms/Paragraph/Paragraph';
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
 * Lo que cada `Step` necesita saber de la lista que lo contiene: su posición
 * —que la pone el `ol`, no el consumidor— y la cara de los pasos.
 */
interface StepsContextValue {
  index: number;
  tone: StepMarkerTone;
  size: StepMarkerSize;
  titleLevel: HeadingLevel;
  titleSize: HeadingSize;
}

const StepsContext = createContext<StepsContextValue | null>(null);

/** Cuántos pasos publica `data-count`: la hoja tiene una regla por valor, hasta 12. */
const MAX_PASOS_CONTADOS = 12;

function contarPasos(n: number): number {
  return Math.min(n, MAX_PASOS_CONTADOS);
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
export function Steps({
  items,
  orientation = 'vertical',
  tone,
  size = 'md',
  connector = true,
  titleLevel = 3,
  titleSize = 1,
  label,
  children,
  className,
  id,
}: StepsProps) {
  const classes = [
    'steps',
    `steps--${orientation}`,
    `steps--${size}`,
    !connector && 'steps--without-connector',
    className,
  ]
    .filter(Boolean)
    .join(' ');
  const marcaTono = tone ?? 'primary';

  // Forma compuesta: cada hijo es un paso y la lista le dice qué número le
  // toca. El consumidor nunca escribe el número, igual que con `items`.
  if (children !== undefined) {
    return (
      <ol id={id} className={classes} aria-label={label} data-count={contarPasos(Children.toArray(children).length)}>
        {Children.map(children, (child, index) => (
          <StepsContext.Provider value={{ index, tone: marcaTono, size, titleLevel, titleSize }}>
            {child}
          </StepsContext.Provider>
        ))}
      </ol>
    );
  }

  return (
    <ol id={id} className={classes} aria-label={label} data-count={contarPasos((items ?? []).length)}>
      {(items ?? []).map((step, index) => (
        <li key={step.id ?? index} className="steps__item">
          <span className="steps__marker">
            <StepMarker state="neutral" tone={marcaTono} size={size} count={index + 1} icon={step.icon} className="steps__number" />
          </span>
          <div className="steps__body">
            <Heading level={titleLevel} size={titleSize} className="steps__title">
              {step.title}
            </Heading>
            {step.description && <Paragraph className="steps__description">{step.description}</Paragraph>}
          </div>
        </li>
      ))}
    </ol>
  );
}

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
export function Step({ title, icon, children, className, ...rest }: StepProps) {
  const contexto = useContext(StepsContext);
  if (contexto === null) {
    throw new Error('`Step` solo funciona dentro de `Steps`: de ahí saca su número.');
  }
  const { index, tone, size, titleLevel, titleSize } = contexto;

  return (
    <li className={['steps__item', className].filter(Boolean).join(' ')} {...rest}>
      <span className="steps__marker">
        <StepMarker state="neutral" tone={tone} size={size} count={index + 1} icon={icon} className="steps__number" />
      </span>
      <div className="steps__body">
        <Heading level={titleLevel} size={titleSize} className="steps__title">
          {title}
        </Heading>
        {children}
      </div>
    </li>
  );
}
