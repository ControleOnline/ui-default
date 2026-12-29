import React from 'react';
import { Text, View } from 'react-native';
import StateStore from '@controleonline/ui-common/src/react/components/StateStore';
import styles from './DefaultTable.styles';

// `emptyComponent` (element or component) replaces the default "Nenhum registro encontrado" once the list finished
// loading, so a screen can show one empty message with its own way out (ui-default#103).
const DefaultTableEmptyState = ({
  emptyComponent = null,
  emptyStateLabel,
  isLoading,
  isTable = false,
  tableLayoutStyle = null,
  tableMutedColor,
}) => (!isLoading && emptyComponent ? (
  React.isValidElement(emptyComponent) ? emptyComponent : React.createElement(emptyComponent)
) : (
  <View style={[styles.emptyBox, isTable ? tableLayoutStyle : null]}>
    {isLoading ? (
      <StateStore compact loading={emptyStateLabel} />
    ) : (
      <Text style={[styles.emptyText, { color: tableMutedColor }]}>{emptyStateLabel}</Text>
    )}
  </View>
));

export default DefaultTableEmptyState;
