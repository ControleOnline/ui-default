import assert from 'node:assert/strict';
import test from 'node:test';

import {getCompactPeriodLabel} from '../../../../react/components/table/compactPeriodLabel.js';

// Mirrors ui-common Translate.t(): a missing key comes back formatted.
const formatMessage = key => key.replace(/_/g, ' ').replace(/^\w/, c => c.toUpperCase());
const createTranslator = (rows = {}, language = 'pt-br') => ({
  language,
  t: (store, type, key) => rows[`${store}:${type}:${key}`] ?? formatMessage(key),
});

test('relative shortcuts show the pt-BR period, never the raw key (ui-default#103)', () => {
  global.t = createTranslator();
  assert.equal(getCompactPeriodLabel({shortcut: '90d'}), 'Últimos 90 dias');
  assert.equal(getCompactPeriodLabel({shortcut: '30d'}), 'Últimos 30 dias');
  assert.equal(getCompactPeriodLabel({shortcut: '7d'}), 'Últimos 7 dias');
  assert.equal(getCompactPeriodLabel({shortcut: 'today'}), 'Hoje');
  assert.equal(getCompactPeriodLabel({shortcut: 'this_month'}), 'Este mês');
});

test('tenant translation rows override the fallback', () => {
  global.t = createTranslator({'configs:label:period_90d': 'Últimos 3 meses'});
  assert.equal(getCompactPeriodLabel({shortcut: '90d'}), 'Últimos 3 meses');
});

test('custom period shows its dates, or Personalizado while it has none', () => {
  global.t = createTranslator();
  assert.equal(
    getCompactPeriodLabel({shortcut: 'custom', customRange: {from: '2025-12-28', to: '2026-12-28'}}),
    '28/12/2025 – 28/12/2026',
  );
  assert.equal(getCompactPeriodLabel({shortcut: 'custom', customRange: {from: '2025-12-28', to: ''}}), 'Desde 28/12/2025');
  assert.equal(getCompactPeriodLabel({shortcut: 'custom', customRange: {from: '', to: ''}}), 'Personalizado');
});

test('unknown shortcuts keep their value', () => {
  global.t = createTranslator();
  assert.equal(getCompactPeriodLabel({shortcut: 'next_week'}), 'next_week');
});
