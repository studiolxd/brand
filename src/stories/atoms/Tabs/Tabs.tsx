import { Tabs as BaseTabs } from '@base-ui/react/tabs';
import type { FocusEvent, ReactNode } from 'react';
import './Tabs.css';

/* ─── Root ───────────────────────────────────────────────── */
export interface TabsProps {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  orientation?: 'horizontal' | 'vertical';
  className?: string;
  children: ReactNode;
}

export function Tabs({
  orientation = 'horizontal',
  className,
  children,
  onValueChange,
  ...props
}: TabsProps) {
  return (
    <BaseTabs.Root
      className={['tabs', className].filter(Boolean).join(' ')}
      orientation={orientation}
      onValueChange={onValueChange ? (value) => onValueChange(value as string) : undefined}
      {...props}
    >
      {children}
    </BaseTabs.Root>
  );
}

/* ─── List ───────────────────────────────────────────────── */
/** Talla de las pestañas: `md` (por defecto, aplicación) o `lg` (superficie pública, texto de 20px). */
export type TabsSize = 'md' | 'lg';

export interface TabsListProps extends React.ComponentPropsWithoutRef<'div'> {
  variant?: 'underline' | 'pill';
  /**
   * Talla de las pestañas. `md` por defecto; `lg` para la superficie pública
   * (portadas con texto de 20px): trigger a 20px y relleno mayor. Va en la
   * lista, junto a `variant`, porque es la lista la que da la forma a todas
   * sus pestañas a la vez.
   */
  size?: TabsSize;
  className?: string;
  children: ReactNode;
}

/**
 * Trae a la vista la pestaña que recibe el foco, con el aire de su anillo.
 * El desplazamiento que hace el navegador al enfocar se para en el borde de la
 * pestaña e ignora el `scroll-padding` del contenedor, así que el anillo de la
 * primera o la última quedaba recortado; `scrollIntoView` sí lo respeta.
 */
function revealFocusedTab(event: FocusEvent<HTMLDivElement>) {
  const target = event.target;
  if (target instanceof HTMLElement && target.classList.contains('tabs__trigger')) {
    // Al siguiente fotograma: enfocar la activa (`activateOnFocus`) la pasa a
    // `trigger-active-weight`, y la negrita la ensancha después del foco.
    requestAnimationFrame(() => target.scrollIntoView({ block: 'nearest', inline: 'nearest' }));
  }
}

/**
 * La barra de pestañas. Va dentro de un contenedor `.tabs__scroller` que la
 * desplaza en horizontal cuando no cabe. `{...rest}` (`aria-label`,
 * `aria-labelledby`, `id`, `data-*`…) se reenvía al `role="tablist"`: es la
 * forma de darle nombre accesible cuando hay más de un juego de pestañas en
 * la página.
 */
export function TabsList({
  variant = 'underline',
  size = 'md',
  className,
  children,
  ...rest
}: TabsListProps) {
  return (
    <div className="tabs__scroller" onFocus={revealFocusedTab}>
      <BaseTabs.List
        // Base UI activa el tab solo con Enter/Espacio por defecto; el DS mantiene
        // la activación automática al mover el foco con las flechas.
        activateOnFocus
        className={[
          'tabs__list',
          variant === 'pill' && 'tabs__list--pill',
          size === 'lg' && 'tabs__list--lg',
          className,
        ]
          .filter(Boolean)
          .join(' ')}
        {...rest}
      >
        {children}
      </BaseTabs.List>
    </div>
  );
}

/* ─── Trigger ────────────────────────────────────────────── */
export interface TabsTriggerProps {
  value: string;
  disabled?: boolean;
  className?: string;
  children: ReactNode;
}

export function TabsTrigger({ value, disabled, className, children }: TabsTriggerProps) {
  return (
    <BaseTabs.Tab
      value={value}
      disabled={disabled}
      className={['tabs__trigger', className].filter(Boolean).join(' ')}
    >
      {children}
    </BaseTabs.Tab>
  );
}

/* ─── Content ────────────────────────────────────────────── */
export interface TabsContentProps {
  value: string;
  className?: string;
  children: ReactNode;
}

export function TabsContent({ value, className, children }: TabsContentProps) {
  return (
    <BaseTabs.Panel
      value={value}
      className={['tabs__content', className].filter(Boolean).join(' ')}
    >
      {children}
    </BaseTabs.Panel>
  );
}
