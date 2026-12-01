import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, test } from 'vitest';
import { ControlHome } from '../../src/renderer/features/control/ControlHome';
import { authorizedNavigation } from '../../src/renderer/navigation';

test('Inicio muestra únicamente los accesos autorizados del menú, sin métricas', () => {
  const entries = authorizedNavigation(new Set(['Inicio', 'Caja', 'Productos']));
  const html = renderToStaticMarkup(createElement(ControlHome, { entries, onOpen: () => {} }));
  expect(html).toContain('Caja');
  expect(html).toContain('Productos');
  expect(html).not.toContain('Plan y agregados');
  expect(html).not.toContain('Vendido hoy');
  expect(html).not.toContain('Ticket promedio');
  expect(html).not.toContain('Cobros y pagos');
});
