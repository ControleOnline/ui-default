export const isActiveTableFilter = value => {
  if (value === null || value === undefined || value === '') return false;
  if (Array.isArray(value)) return value.length > 0;
  if (typeof value === 'object') {
    if (value.shortcut) return value.shortcut !== 'all';
    if ('value' in value) return isActiveTableFilter(value.value);
    return Object.values(value).some(isActiveTableFilter);
  }
  return true;
};

export const getCompactFilterLabel = value => {
  if (Array.isArray(value)) return value.map(getCompactFilterLabel).join(', ');
  if (value && typeof value === 'object') {
    if (value.shortcut) return ({today: 'Hoje', yesterday: 'Ontem', all: 'Todos', custom: 'Personalizado'})[value.shortcut] || value.shortcut;
    return String(value.label || value.value || 'Selecionado');
  }
  return String(value ?? '');
};

export const getVisiblePageNumbers = (page, totalPages) => {
  const start = Math.max(1, Math.min(page - 1, totalPages - 2));
  return Array.from({length: Math.min(3, totalPages)}, (_, index) => start + index);
};

export const getCompactColumnLabel = (column, fallback) => column?.compactLabel || fallback;

const isAddAction = action => action?.key === 'add' || action?.icon === 'plus';
const isImportAction = action => action?.key === 'import' || action?.key === 'default-table-import' || action?.icon === 'upload';
const textOf = value => String(value ?? '').trim();

// "More options" lists one entry per row, so every entry needs visible text (app-community#1396):
// unlabeled import/add actions fall back to known labels, entries still without text are dropped,
// and add actions are dropped while the toolbar already shows its own add button.
export const resolveCompactMenuActions = (actions, {addLabel = '', importLabel = '', hasToolbarAdd = false} = {}) =>
  (Array.isArray(actions) ? actions : [])
    .filter(action => action && !action.hidden && !(hasToolbarAdd && isAddAction(action)))
    .map(action => ({...action, label: textOf(action.label) || textOf(action.accessibilityLabel)
      || (isImportAction(action) ? textOf(importLabel) : isAddAction(action) ? textOf(addLabel) : '')}))
    .filter(action => action.label);

// Without a chosen column the entry reads only "Ordenar" (avoids "Ordenar: Ordenar ↓").
export const getCompactSortLabel = (columnLabel, direction) =>
  columnLabel ? `Ordenar: ${columnLabel} ${direction === 'asc' ? '↑' : '↓'}` : 'Ordenar';
