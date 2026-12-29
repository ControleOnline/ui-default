// Section dashboard shortcut for DefaultTable (ui-default#99, app-community#2255 block 3).
// Pure helpers, kept free of React/React Native so node:test can cover them.
//
// A screen turns the "Painel" button on declaratively, like `configs.import`:
//   store configs: dashboard: {enabled: true, dashboard: 'sales'}
//   or prop:       <DefaultTable dashboard="sales" />  /  dashboard={{dashboard: 'sales'}}
// The app registers the `SectionDashboard` route (block 5) and opens it with {section}.

export const DEFAULT_DASHBOARD_ROUTE = 'SectionDashboard';
// Route param a dashboard card uses to open a list already filtered (drill-down).
export const DASHBOARD_FILTERS_PARAM = 'dashboardFilters';

const isPlainObject = value =>
  value !== null && typeof value === 'object' && !Array.isArray(value);
const text = value => (value === null || value === undefined ? '' : String(value).trim());

// On web the param arrives from the URL query as JSON text
// (?dashboardFilters={"status":"open"}); native navigation passes the object.
const parseDrilldownParam = value => {
  if (typeof value !== 'string') return value;
  try {
    return JSON.parse(value);
  } catch (error) {
    return null;
  }
};

const normalizeDashboardConfig = value => {
  if (typeof value === 'string') return {dashboard: value};
  if (value === true) return {};
  return isPlainObject(value) ? value : null;
};

// The prop wins over the store config. Returns null when the button must not exist.
export const resolveDashboardShortcut = (prop, storeConfig) => {
  if (prop === false) return null;
  const config = normalizeDashboardConfig(prop) || normalizeDashboardConfig(storeConfig);
  if (!config || config.enabled === false) return null;
  const section = text(config.dashboard ?? config.section);
  if (!section) return null;
  return {
    section,
    route: text(config.route) || DEFAULT_DASHBOARD_ROUTE,
    params: {...(isPlainObject(config.params) ? config.params : {}), section},
  };
};

// The user may open the dashboard only when the runtime menu (theme.getters.menus,
// modules -> menus) lists its route. A menu entry pinned to another section
// (routeParams.section) does not grant this one.
export const menuAllowsDashboard = (shortcut, menus) => {
  if (!shortcut) return false;
  return (Array.isArray(menus) ? menus : [])
    .flatMap(module => (Array.isArray(module?.menus) ? module.menus : []))
    .some(menu => {
      if (text(menu?.route) !== shortcut.route) return false;
      const params = isPlainObject(menu?.routeParams) ? menu.routeParams : {};
      const section = text(params.section ?? params.dashboard);
      return !section || section === shortcut.section;
    });
};

// Visible only with a config, a menu grant and a registered navigator route
// (before the app ships the route, navigate() would be a silent no-op).
export const canShowDashboardShortcut = (shortcut, {menus, routeNames} = {}) => {
  if (!menuAllowsDashboard(shortcut, menus)) return false;
  return !Array.isArray(routeNames) || routeNames.includes(shortcut.route);
};

// Filters a dashboard card sent through route params, or null.
export const readDashboardDrilldown = routeParams => {
  const filters = parseDrilldownParam(routeParams?.[DASHBOARD_FILTERS_PARAM]);
  if (!isPlainObject(filters)) return null;
  const clean = Object.fromEntries(
    Object.entries(filters).filter(([key, value]) => text(key) && value !== null && value !== undefined && value !== ''),
  );
  return Object.keys(clean).length ? clean : null;
};

const sameValue = (a, b) => JSON.stringify(a) === JSON.stringify(b);

// Drill-down keys still applied with the value the dashboard sent.
export const activeDrilldownKeys = (drilldown, filters) =>
  isPlainObject(drilldown)
    ? Object.keys(drilldown).filter(key => isPlainObject(filters) && key in filters && sameValue(filters[key], drilldown[key]))
    : [];

// Drill-down filters override saved ones for this visit only.
export const mergeDrilldownFilters = (filters, drilldown) =>
  isPlainObject(drilldown) ? {...(isPlainObject(filters) ? filters : {}), ...drilldown} : filters;

// Chip "Vindo do painel" removal: drop only the keys the dashboard applied.
export const removeDrilldownFilters = (filters, drilldown) => {
  const next = {...(isPlainObject(filters) ? filters : {})};
  activeDrilldownKeys(drilldown, next).forEach(key => delete next[key]);
  return next;
};

// pt-BR fallbacks: global.t.t() returns the key formatted as a label on a miss
// ("Dashboard", "From Dashboard"), so `|| 'Painel'` would never be reached.
export const DASHBOARD_LABEL_FALLBACKS = Object.freeze({
  dashboard: 'Painel',
  from_dashboard: 'Vindo do painel',
});

const compactKey = value => String(value || '').toLowerCase().replace(/[^a-z0-9]/g, '');

export const resolveDashboardLabel = (type, key, translator = global.t) => {
  const value = typeof translator?.t === 'function' ? translator.t('defaultTable', type, key) : '';
  if (text(value) && compactKey(value) !== compactKey(key)) return text(value);
  const language = String(translator?.language || 'pt-br').toLowerCase();
  if (!language.startsWith('pt') && text(value)) return text(value);
  return DASHBOARD_LABEL_FALLBACKS[key] || text(value);
};
