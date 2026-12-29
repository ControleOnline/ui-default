// Removable "Vindo do painel" chip for the standard (non-compact) toolbar.
// The compact toolbar draws the same chip inside its filter chip row (ui-default#99).
import React from 'react';
import {Text, TouchableOpacity} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import {useStore} from '@store';
import {persistTableFiltersPreference} from '../../utils/tableVisibleColumnsPreferences';
import useDefaultTableDashboard from './useDefaultTableDashboard';
import useDefaultTableTheme from './useDefaultTableTheme';
import s from './DefaultTableCompact.styles';

export default function DefaultTableDashboardChip({storeName}) {
  const store = useStore(storeName);
  const configs = store?.getters?.configs || {};
  const filters = store?.getters?.filters || {};
  const dashboard = useDefaultTableDashboard(configs, filters);
  const {filterChipColors: chipColors} = useDefaultTableTheme();
  if (!dashboard.drilldownKeys.length) return null;
  const remove = () => {
    const next = dashboard.withoutDrilldown();
    persistTableFiltersPreference(configs.tablePreferenceScope, next);
    if (configs.onFilterChange) configs.onFilterChange(next);
    else store?.actions?.setFilters?.(next);
  };
  return (
    <TouchableOpacity accessibilityRole="button" testID="default-table-dashboard-chip"
      accessibilityLabel={`Remover filtro ${dashboard.drilldownLabel}`} onPress={remove}
      style={[s.chip, {marginRight: 'auto', borderColor: chipColors.borderColor, backgroundColor: chipColors.backgroundColor}]}>
      <Icon name="bar-chart-2" size={12} color={chipColors.iconColor} />
      <Text numberOfLines={1} style={[s.small, {color: chipColors.textColor, flexShrink: 1}]}>{dashboard.drilldownLabel}</Text>
      <Icon name="x" size={12} color={chipColors.iconColor} />
    </TouchableOpacity>
  );
}
