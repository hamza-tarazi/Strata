import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors, FontSize, Spacing } from '../theme';

export default function MapScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Map</Text>
      <Text style={styles.body}>Building map will render here.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.lg,
  },
  heading: {
    fontSize: FontSize.heading,
    fontWeight: '700',
    color: Colors.charcoal,
    marginBottom: Spacing.sm,
  },
  body: {
    fontSize: FontSize.body,
    color: Colors.secondary,
  },
});
