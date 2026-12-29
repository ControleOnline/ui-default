// pt-BR texts of the compact period chip (ui-default#103). Tenants can override them with configs/label/period_*
// rows; before this the chip showed the raw shortcut ("Atualização: 90d").
export const PERIOD_LABEL_FALLBACKS = Object.freeze({
  all: 'Todos',
  today: 'Hoje',
  yesterday: 'Ontem',
  '7d': 'Últimos 7 dias',
  '30d': 'Últimos 30 dias',
  '90d': 'Últimos 90 dias',
  this_month: 'Este mês',
  last_month: 'Mês passado',
  custom: 'Personalizado',
});

const compactKey = value => String(value || '').toLowerCase().replace(/[^a-z0-9]/g, '');

// global.t.t() never returns empty for a missing key: it returns the key formatted ("Period 90d"). Treat that as
// missing and use the pt-BR fallback (same rule as defaultTableLabels, kept local so this file has no dependency).
const resolvePeriodText = (key, fallback, translator = global.t) => {
  const value = typeof translator?.t === 'function' ? translator.t('configs', 'label', key) : null;
  const text = String(value ?? '').trim();
  return text && compactKey(text) !== compactKey(key) ? text : fallback;
};

const YMD_PATTERN = /^(\d{4})-(\d{2})-(\d{2})/;

const toDmy = value => {
  const text = String(value || '').trim();
  const match = text.match(YMD_PATTERN);
  return match ? `${match[3]}/${match[2]}/${match[1]}` : text;
};

// A custom period with dates shows the dates ("28/12/2025 – 28/12/2026"), which says more than "Personalizado".
const getCustomRangeLabel = customRange => {
  const from = toDmy(customRange?.from);
  const to = toDmy(customRange?.to);
  if (from && to) return `${from} – ${to}`;
  if (from) return `${resolvePeriodText('period_since', 'Desde')} ${from}`;
  if (to) return `${resolvePeriodText('period_until', 'Até')} ${to}`;
  return '';
};

export const getCompactPeriodLabel = value => {
  const shortcut = String(value?.shortcut || '').trim();
  if (shortcut === 'custom') {
    const rangeLabel = getCustomRangeLabel(value?.customRange);
    if (rangeLabel) return rangeLabel;
  }
  const fallback = PERIOD_LABEL_FALLBACKS[shortcut];
  if (!fallback) return shortcut;
  return resolvePeriodText(`period_${shortcut}`, fallback);
};
