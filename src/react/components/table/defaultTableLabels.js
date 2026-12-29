// pt-BR texts shown while the tenant translation has not arrived yet
// (ui-common#310). global.t.t() never returns empty for a missing key: it
// returns the key formatted as a label ("Page", "Items"), so an `|| 'Página'`
// fallback is never reached. These fallbacks replace that formatted key.
export const DEFAULT_TABLE_LABEL_FALLBACKS = Object.freeze({
  item: 'item',
  items: 'itens',
  page: 'Página',
  of: 'de',
  empty: 'Nenhum registro encontrado',
  loading: 'Carregando…',
});

const LABEL_STORES = ['configs'];

const compactKey = value =>
  String(value || '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');

// True when `value` is only the formatted key (what t() returns on a miss).
export const isFormattedKey = (value, key) =>
  value == null ||
  String(value).trim() === '' ||
  compactKey(value) === compactKey(key);

const isPortugueseSession = translator => {
  const language = String(translator?.language || 'pt-br').toLowerCase();
  return language.startsWith('pt');
};

export const resolveDefaultTableLabel = (
  storeName,
  key,
  {translator = global.t, fallback = DEFAULT_TABLE_LABEL_FALLBACKS[key]} = {},
) => {
  const t = typeof translator?.t === 'function' ? translator.t : null;
  const stores = [storeName, ...LABEL_STORES].filter(Boolean);
  let firstValue;

  for (const store of stores) {
    const value = t ? t(store, 'label', key) : undefined;
    if (firstValue === undefined) firstValue = value;
    if (!isFormattedKey(value, key)) return value;
  }

  // Non-Portuguese sessions keep the formatted key (already in English).
  if (!isPortugueseSession(translator) && !isFormattedKey(firstValue, '')) {
    return firstValue;
  }
  return fallback ?? firstValue ?? '';
};

// "1 item", "0 itens", "134 itens".
export const formatDefaultTableItemsCount = (storeName, total, options = {}) => {
  const count = Number(total);
  const key = count === 1 ? 'item' : 'items';
  return `${count} ${resolveDefaultTableLabel(storeName, key, options)}`;
};
