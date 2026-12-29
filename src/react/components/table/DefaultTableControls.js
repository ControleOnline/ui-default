// fluxo: outros | etapa: order-history-page-filtro | https://github.com/ControleOnline/app-community/wiki/Smoke-Test-Flows
import React from 'react';
/* The repository flat config does not count JSX identifiers as variable usage. */
/* eslint-disable no-unused-vars */
import { Text, TouchableOpacity } from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { useStore } from '@store';
import DefaultColumnMenu from './DefaultColumnMenu';
import DefaultDebug from './DefaultDebug';
import DefaultFiltersModal from './DefaultFiltersModal';
import DefaultModalButton from './DefaultModalButton';
/* eslint-enable no-unused-vars */
import styles from './DefaultTable.styles';
import { normalizeText } from '../inputs/defaultInputUtils';
import {
  persistTableViewModePreference,
  resolveDefaultTablePreferenceScope,
} from '../../utils/tableVisibleColumnsPreferences';
import { shouldIncludeColumn } from './DefaultTable.utils';
import useDefaultTableTheme from './useDefaultTableTheme';
import useDefaultTableDashboard from './useDefaultTableDashboard';

const DefaultTableControls = ({ storeName }) => {
  const store = useStore(storeName);
  const configs = store?.getters?.configs || {};
  const effectiveViewMode =
    configs.effectiveViewMode ||
    configs.viewMode ||
    configs.initialViewMode ||
    'table';
  const tablePreferenceScope =
    configs.tablePreferenceScope ||
    resolveDefaultTablePreferenceScope({ storeName });
  const columns = Array.isArray(store?.getters?.columns) ? store.getters.columns : [];
  const filters = store?.getters?.filters || {};
  const hasFilterableColumns = columns.some(
    column =>
      configs.showColumnFiltersButton !== false &&
      shouldIncludeColumn(column) &&
      column?.filter !== false &&
      column?.filters !== false,
  );
  const dashboard = useDefaultTableDashboard(configs, filters);
  const activeFilterCount = Object.values(filters).filter(value => normalizeText(value) !== '').length;
  const addConfig = store?.getters?.add;
  const addButtonPlacement = normalizeText(configs.addButtonPlacement) || 'toolbar';
  const shouldRenderAddButton =
    configs.add !== false && addButtonPlacement === 'toolbar' &&
    (addConfig === true || configs.add === true) &&
    (typeof configs.onAdd === 'function' || typeof store?.actions?.save === 'function');
  const { filterButtonColors, filterButtonPressedColors, filterButtonSecondaryColors } = useDefaultTableTheme();
  const {
    backgroundColor,
    borderColor,
    iconColor,
    textColor,
  } = filterButtonSecondaryColors;
  const pressedBackgroundColor = filterButtonPressedColors.backgroundColor;
  const pressedBorderColor = filterButtonPressedColors.borderColor;
  const pressedIconColor = filterButtonPressedColors.iconColor;
  const pressedTextColor = filterButtonPressedColors.textColor;

  const buttonStyle = [
    styles.toolbarButton,
    { borderColor, backgroundColor },
  ];
  const pressedStyle = {
    backgroundColor: pressedBackgroundColor,
    borderColor: pressedBorderColor,
  };
  const updateConfigs = nextConfigs => {
    if (typeof store?.actions?.setConfigs === 'function') {
      store.actions.setConfigs(nextConfigs);
      return;
    }

    if (store?.getters) {
      store.getters.configs = nextConfigs;
    }
  };
  const nextViewMode = effectiveViewMode === 'table' ? 'cards' : 'table';

  return (
    <>
      {configs.showAdministrativeTools !== false ? <DefaultDebug storeName={storeName} /> : null}
      {/* app-community#811: LISTA (table) e CARD abrem o mesmo DefaultFiltersModal */}
      {hasFilterableColumns ? (
        <DefaultModalButton
          renderButton={({ isOpen, open }) => (
            <TouchableOpacity
              accessibilityLabel="Filtros"
              testID="default-table-filter-button"
              style={[
                ...buttonStyle,
                isOpen ? pressedStyle : null,
              ]}
              activeOpacity={0.82}
              onPress={open}
            >
              <Icon
                name="filter"
                size={14}
                color={isOpen ? pressedIconColor : iconColor}
              />
              {activeFilterCount > 0 ? (
                <Text
                  style={[
                    styles.toolbarBadgeText,
                    { color: isOpen ? pressedTextColor : textColor },
                  ]}
                >
                  {activeFilterCount}
                </Text>
              ) : null}
            </TouchableOpacity>
          )}
        >
          {({ close, isOpen }) => (
            <DefaultFiltersModal
              storeName={storeName}
              visible={isOpen}
              onClose={close}
            />
          )}
        </DefaultModalButton>
      ) : null}
      <TouchableOpacity
        style={buttonStyle}
        activeOpacity={0.82}
        onPress={() => {
          const nextConfigs = {
            ...configs,
            effectiveViewMode: nextViewMode,
            viewMode: nextViewMode,
          };

          persistTableViewModePreference(tablePreferenceScope, nextConfigs.viewMode);
          updateConfigs(nextConfigs);
        }}
      >
        <Icon
          name={nextViewMode === 'cards' ? 'grid' : 'list'}
          size={14}
          color={iconColor}
        />
      </TouchableOpacity>
      <DefaultModalButton
        renderButton={({ isOpen, toggle }) => (
          <TouchableOpacity
            style={[
              ...buttonStyle,
              isOpen ? pressedStyle : null,
            ]}
            activeOpacity={0.82}
            onPress={toggle}
          >
            <Icon name="columns" size={14} color={isOpen ? pressedIconColor : iconColor} />
          </TouchableOpacity>
        )}
      >
        {({ close, isOpen }) => (
          <DefaultColumnMenu
            storeName={storeName}
            visible={isOpen}
            onClose={close}
          />
        )}
      </DefaultModalButton>
      {dashboard.visible ? (
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel={dashboard.label}
          testID="default-table-dashboard-button"
          style={[...buttonStyle, styles.toolbarDashboardButton]}
          activeOpacity={0.82}
          onPress={dashboard.open}
        >
          <Icon name="bar-chart-2" size={14} color={iconColor} />
          <Text style={[styles.toolbarDashboardText, { color: textColor }]}>{dashboard.label}</Text>
        </TouchableOpacity>
      ) : null}
      {shouldRenderAddButton ? (
        <TouchableOpacity
          style={[
            styles.toolbarButton,
            styles.toolbarAddButton,
            { backgroundColor: filterButtonColors.backgroundColor, borderColor: filterButtonColors.borderColor },
          ]}
          activeOpacity={0.85}
          onPress={() => configs.onAdd?.()}
        >
          <Icon name="plus" size={16} color={filterButtonColors.iconColor} />
        </TouchableOpacity>
      ) : null}
    </>
  );
};

export default DefaultTableControls;
