import assert from 'node:assert/strict';
import test from 'node:test';

import {
  activeDrilldownKeys,
  canShowDashboardShortcut,
  DEFAULT_DASHBOARD_ROUTE,
  menuAllowsDashboard,
  mergeDrilldownFilters,
  readDashboardDrilldown,
  removeDrilldownFilters,
  resolveDashboardLabel,
  resolveDashboardShortcut,
} from '../../../../react/components/table/dashboardShortcut.js';

const menusWith = (...items) => [{id: 1, label: 'Vendas', menus: items}];

test('store config enables the button with the SectionDashboard route and {section}', () => {
  assert.deepEqual(resolveDashboardShortcut(null, {enabled: true, dashboard: 'sales'}), {
    section: 'sales',
    route: DEFAULT_DASHBOARD_ROUTE,
    params: {section: 'sales'},
  });
});

test('without config, disabled, or without a section nothing changes', () => {
  assert.equal(resolveDashboardShortcut(null, undefined), null);
  assert.equal(resolveDashboardShortcut(null, {enabled: false, dashboard: 'sales'}), null);
  assert.equal(resolveDashboardShortcut(null, {enabled: true}), null);
  assert.equal(resolveDashboardShortcut(false, {enabled: true, dashboard: 'sales'}), null);
});

test('the prop wins over the store config and accepts a string', () => {
  assert.equal(resolveDashboardShortcut('products', {dashboard: 'sales'}).section, 'products');
  const custom = resolveDashboardShortcut({dashboard: 'financial', route: 'FinanceDash', params: {tab: 'x'}}, null);
  assert.deepEqual(custom, {section: 'financial', route: 'FinanceDash', params: {tab: 'x', section: 'financial'}});
});

test('button hides when the menu does not list the dashboard route', () => {
  const shortcut = resolveDashboardShortcut('sales');
  assert.equal(menuAllowsDashboard(shortcut, menusWith({route: 'OrderHistoryPage'})), false);
  assert.equal(menuAllowsDashboard(shortcut, undefined), false);
  assert.equal(menuAllowsDashboard(shortcut, menusWith({route: 'SectionDashboard'})), true);
});

test('a menu entry pinned to another section does not grant this one', () => {
  const shortcut = resolveDashboardShortcut('sales');
  assert.equal(menuAllowsDashboard(shortcut, menusWith({route: 'SectionDashboard', routeParams: {section: 'financial'}})), false);
  assert.equal(menuAllowsDashboard(shortcut, menusWith({route: 'SectionDashboard', routeParams: {section: 'sales'}})), true);
});

test('button also needs the route registered in the navigator', () => {
  const shortcut = resolveDashboardShortcut('sales');
  const menus = menusWith({route: 'SectionDashboard'});
  assert.equal(canShowDashboardShortcut(shortcut, {menus, routeNames: ['OrderHistoryPage']}), false);
  assert.equal(canShowDashboardShortcut(shortcut, {menus, routeNames: ['OrderHistoryPage', 'SectionDashboard']}), true);
  assert.equal(canShowDashboardShortcut(null, {menus, routeNames: ['SectionDashboard']}), false);
});

test('drill-down filters come from the dashboardFilters route param', () => {
  assert.equal(readDashboardDrilldown(undefined), null);
  assert.equal(readDashboardDrilldown({dashboardFilters: 'x'}), null);
  assert.equal(readDashboardDrilldown({dashboardFilters: {}}), null);
  assert.deepEqual(readDashboardDrilldown({dashboardFilters: {status: 'open', app: '', x: null}}), {status: 'open'});
  // Web URL query: JSON text.
  assert.deepEqual(readDashboardDrilldown({dashboardFilters: '{"status":"open","app":""}'}), {status: 'open'});
  assert.equal(readDashboardDrilldown({dashboardFilters: '["open"]'}), null);
  assert.equal(readDashboardDrilldown({dashboardFilters: '{broken'}), null);
});

test('drill-down overrides saved filters and the chip removes only its keys', () => {
  const drilldown = {status: 'open', app: 'MercadoLivre'};
  const merged = mergeDrilldownFilters({status: 'paid', search: 'ana'}, drilldown);
  assert.deepEqual(merged, {status: 'open', search: 'ana', app: 'MercadoLivre'});
  assert.deepEqual(activeDrilldownKeys(drilldown, merged), ['status', 'app']);
  assert.deepEqual(removeDrilldownFilters(merged, drilldown), {search: 'ana'});
  // A key the user changed afterwards is no longer the dashboard's.
  assert.deepEqual(activeDrilldownKeys(drilldown, {...merged, status: 'paid'}), ['app']);
  assert.deepEqual(activeDrilldownKeys(null, merged), []);
  assert.equal(mergeDrilldownFilters(merged, null), merged);
});

const formatMessage = key => key.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
const translator = (rows = {}, language = 'pt-br') => ({
  language,
  t: (store, type, key) => rows[`${store}:${type}:${key}`] ?? formatMessage(key),
});

test('labels come only from the defaultTable translation rows (no literal fallback)', () => {
  const rows = {
    'defaultTable:button:dashboard': 'Painel',
    'defaultTable:label:from_dashboard': 'Vindo do painel',
    'defaultTable:label:remove_filter': 'Remover filtro',
  };
  assert.equal(resolveDashboardLabel('button', 'dashboard', translator(rows)), 'Painel');
  assert.equal(resolveDashboardLabel('label', 'from_dashboard', translator(rows)), 'Vindo do painel');
  assert.equal(resolveDashboardLabel('label', 'remove_filter', translator(rows)), 'Remover filtro');
  // A missing row shows what the translator returns (its formatted key), never a hardcoded text.
  assert.equal(resolveDashboardLabel('label', 'from_dashboard', translator()), 'From Dashboard');
  assert.equal(resolveDashboardLabel('button', 'dashboard', null), '');
});
