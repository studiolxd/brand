import type { ReactNode } from 'react';
import './Tabs.css';
export interface TabsProps {
    value?: string;
    defaultValue?: string;
    onValueChange?: (value: string) => void;
    orientation?: 'horizontal' | 'vertical';
    className?: string;
    children: ReactNode;
}
export declare function Tabs({ orientation, className, children, onValueChange, ...props }: TabsProps): import("react/jsx-runtime").JSX.Element;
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
 * La barra de pestañas. Va dentro de un contenedor `.tabs__scroller` que la
 * desplaza en horizontal cuando no cabe. `{...rest}` (`aria-label`,
 * `aria-labelledby`, `id`, `data-*`…) se reenvía al `role="tablist"`: es la
 * forma de darle nombre accesible cuando hay más de un juego de pestañas en
 * la página.
 */
export declare function TabsList({ variant, size, className, children, ...rest }: TabsListProps): import("react/jsx-runtime").JSX.Element;
export interface TabsTriggerProps {
    value: string;
    disabled?: boolean;
    className?: string;
    children: ReactNode;
}
export declare function TabsTrigger({ value, disabled, className, children }: TabsTriggerProps): import("react/jsx-runtime").JSX.Element;
export interface TabsContentProps {
    value: string;
    className?: string;
    children: ReactNode;
}
export declare function TabsContent({ value, className, children }: TabsContentProps): import("react/jsx-runtime").JSX.Element;
