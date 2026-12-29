import assert from 'node:assert/strict';
import test from 'node:test';

import {
  formatDefaultTableItemsCount,
  isFormattedKey,
  resolveDefaultTableLabel,
} from '../../../react/components/table/defaultTableLabels.js';

// Mirrors ui-common Translate.t(): a missing key comes back formatted.
const formatMessage = key =>
  key
    .replace(/([a-z])([A-Z])/g, '$1_$2')
    .replace(/_/g, ' ')
    .replace(/^\w/, c => c.toUpperCase());

const createTranslator = (rows = {}, language = 'pt-br') => ({
  language,
  t: (store, type, key) => rows[`${store}:${type}:${key}`] ?? formatMessage(key),
});

// ui-common#310: new session (empty translation cache) must not show
// "Page", "Of", "Items" or "Empty" in the DefaultTable footer.
test('new pt-BR session falls back to Portuguese instead of the formatted key', () => {
  const translator = createTranslator();

  assert.equal(resolveDefaultTableLabel('products', 'page', {translator}), 'Página');
  assert.equal(resolveDefaultTableLabel('products', 'of', {translator}), 'de');
  assert.equal(
    resolveDefaultTableLabel('products', 'empty', {translator}),
    'Nenhum registro encontrado',
  );
  assert.equal(resolveDefaultTableLabel('products', 'loading', {translator}), 'Carregando…');
});

test('tenant translation wins: store first, then configs', () => {
  const translator = createTranslator({
    'configs:label:page': 'Pág.',
    'products:label:empty': 'Nenhum produto',
  });

  assert.equal(resolveDefaultTableLabel('products', 'page', {translator}), 'Pág.');
  assert.equal(resolveDefaultTableLabel('products', 'empty', {translator}), 'Nenhum produto');
});

test('items count uses singular and plural', () => {
  const translator = createTranslator();

  assert.equal(formatDefaultTableItemsCount('products', 1, {translator}), '1 item');
  assert.equal(formatDefaultTableItemsCount('products', 0, {translator}), '0 itens');
  assert.equal(formatDefaultTableItemsCount('products', 134, {translator}), '134 itens');
});

test('non-Portuguese session keeps the English formatted key', () => {
  const translator = createTranslator({}, 'en');

  assert.equal(resolveDefaultTableLabel('products', 'page', {translator}), 'Page');
});

test('without global translator the Portuguese fallback is used', () => {
  assert.equal(resolveDefaultTableLabel('products', 'of', {translator: null}), 'de');
});

test('isFormattedKey detects the formatted key and empty values', () => {
  assert.equal(isFormattedKey('Balances Empty', 'balancesEmpty'), true);
  assert.equal(isFormattedKey('', 'page'), true);
  assert.equal(isFormattedKey(undefined, 'page'), true);
  assert.equal(isFormattedKey('Página', 'page'), false);
});
