// Resolves the "Painel" shortcut and the drill-down filters once per DefaultTable
// render pass, keeping DefaultTable.js under the 500-line limit (ui-default#99).
import {useMemo} from 'react';
import {stableSerialize} from './DefaultTable.utils';
import {readDashboardDrilldown, resolveDashboardShortcut} from './dashboardShortcut';

// prop: <DefaultTable dashboard> (wins over the store config, like configs.import).
// route: NavigationRouteContext value; a dashboard card sends `dashboardFilters`.
export default function useDefaultTableDashboardConfigs(prop, storeConfig, route) {
  const shortcutKey = stableSerialize([prop, storeConfig]);
  const drilldownKey = stableSerialize(readDashboardDrilldown(route?.params));
  return useMemo(
    () => ({
      configs: {
        dashboardShortcut: resolveDashboardShortcut(prop, storeConfig),
        dashboardDrilldown: readDashboardDrilldown(route?.params),
      },
      drilldownKey,
      key: `${shortcutKey}::${drilldownKey}`,
    }),
    [shortcutKey, drilldownKey, route?.key],
  );
}
