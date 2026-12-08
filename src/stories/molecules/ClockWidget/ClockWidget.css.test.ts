import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

/**
 * La consulta de contenedor que apila los tramos lleva su umbral escrito a
 * mano, porque `@container (max-width: …)` no admite `var()`. El valor es el
 * del token `clock-widget.stack-max-width`: este test falla si uno cambia y el
 * otro no.
 */

const css = readFileSync(fileURLToPath(new URL('./ClockWidget.css', import.meta.url)), 'utf8');
const tokens = JSON.parse(
  readFileSync(fileURLToPath(new URL('../../../../tokens/molecule/clock-widget.json', import.meta.url)), 'utf8'),
) as { 'clock-widget': Record<string, { $value: string }> };

describe('ClockWidget.css', () => {
  const umbral = tokens['clock-widget']['stack-max-width'].$value;

  it('el umbral del token está en em: crece con la letra', () => {
    expect(umbral).toMatch(/^[\d.]+em$/);
  });

  it('la consulta de contenedor usa el umbral del token, y nombra el token', () => {
    const consultas = [...css.matchAll(/@container\s+clock-widget-entries\s*\(max-width:\s*([^)]+)\)\s*\/\*\s*([^*]+?)\s*\*\//g)];
    expect(consultas).toHaveLength(1);
    const [, valor, comentario] = consultas[0];
    expect(valor.trim()).toBe(umbral);
    expect(comentario).toBe('--clock-widget-stack-max-width');
  });

  it('el contenedor es el envoltorio de los tramos, no el widget', () => {
    // `container-type` en `.clock-widget` le quitaría el ancho que saca de su
    // contenido (el caso de `Card`, Fundamentos › Puntos de ruptura).
    expect(css).toMatch(/\.clock-widget__entries\s*\{[^}]*container:\s*clock-widget-entries\s*\/\s*inline-size/);
    expect(css).not.toMatch(/\.clock-widget\s*\{[^}]*container/);
  });
});
