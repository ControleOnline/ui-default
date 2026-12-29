// "Painel" button + drill-down chip state shared by DefaultTableToolbar,
// DefaultTableControls and DefaultTableCompactToolbar (ui-default#99).
import {useContext} from 'react';
import {NavigationContext} from '@react-navigation/native';
import {useStore} from '@store';
import {
  activeDrilldownKeys,
  canShowDashboardShortcut,
  removeDrilldownFilters,
  resolveDashboardLabel,
} from './dashboardShortcut';

// Route names of the current navigator and its parents: the app may register
// SectionDashboard one level above the list screen.
const collectRouteNames = navigation => {
  if (!navigation?.getState) return undefined;
  const names = [];
  for (let current = navigation; current; current = current.getParent?.()) {
    const routeNames = current.getState?.()?.routeNames;
    if (Array.isArray(routeNames)) names.push(...routeNames);
  }
  return names;
};

export default function useDefaultTableDashboard(configs = {}, filters = {}) {
  // useContext instead of useNavigation(): DefaultTable also renders outside navigators.
  const navigation = useContext(NavigationContext);
  const menus = useStore('theme')?.getters?.menus;
  const shortcut = configs.dashboardShortcut || null;
  const visible = Boolean(shortcut) && canShowDashboardShortcut(shortcut, {menus, routeNames: collectRouteNames(navigation)});
  const drilldown = configs.dashboardDrilldown || null;
  const drilldownKeys = activeDrilldownKeys(drilldown, filters);
  return {
    visible,
    label: resolveDashboardLabel('button', 'dashboard'),
    open: () => navigation?.navigate?.(shortcut.route, shortcut.params),
    drilldownKeys,
    drilldownLabel: resolveDashboardLabel('label', 'from_dashboard'),
    // Screen reader text of the chip: "<remove_filter> <from_dashboard>".
    removeLabel: `${resolveDashboardLabel('label', 'remove_filter')} ${resolveDashboardLabel('label', 'from_dashboard')}`.trim(),
    withoutDrilldown: () => removeDrilldownFilters(filters, drilldown),
  };
}
