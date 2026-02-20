import React, { useState, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ScrollView,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { StackNavigationProp } from '@react-navigation/stack';
import { Colors, FontSize, Spacing, BorderRadius } from '../theme';
import type { HomeStackParamList, RootStackParamList } from '../navigation/types';
import BuildingCard, { BuildingData } from '../components/BuildingCard';
import { useAppContext } from '../services/AppContext';

const FILTERS = ['All', 'Unverified', 'Near Me', 'Expert'] as const;
type Filter = (typeof FILTERS)[number];

const VIEWS = ['Feed', 'Map'] as const;
type ViewMode = (typeof VIEWS)[number];

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */
export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const homeNav = useNavigation<StackNavigationProp<HomeStackParamList>>();
  const rootNav = useNavigation<StackNavigationProp<RootStackParamList>>();
  const { state } = useAppContext();

  const [viewMode, setViewMode] = useState<ViewMode>('Feed');
  const [activeFilter, setActiveFilter] = useState<Filter>('All');

  /* Map context buildings → BuildingCard data */
  const buildingCards: BuildingData[] = useMemo(
    () =>
      state.buildings.map((b) => ({
        id: b.id,
        label: b.classification,
        name: b.name,
        status: b.verified ? ('Verified' as const) : ('Needs Review' as const),
        confidence: Math.round(b.confidence * 100),
        stories: b.stories.length,
        imageUri: b.photoUri ?? undefined,
      })),
    [state.buildings],
  );

  const handleCardPress = useCallback(
    (id: string) => homeNav.navigate('BuildingProfile', { buildingId: id }),
    [homeNav],
  );

  const handleCameraPress = useCallback(
    () => rootNav.navigate('CameraModal'),
    [rootNav],
  );

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>  
      {/* ---- Header ---- */}
      <View style={styles.header}>
        <Text style={styles.logo}>STRATA</Text>
        <TouchableOpacity style={styles.profileBtn}>
          <View style={styles.profileIcon} />
        </TouchableOpacity>
      </View>

      {/* ---- View toggle ---- */}
      <View style={styles.toggleBar}>
        {VIEWS.map((v) => (
          <TouchableOpacity
            key={v}
            style={[styles.toggleItem, viewMode === v && styles.toggleItemActive]}
            onPress={() => setViewMode(v)}
          >
            <Text style={[styles.toggleText, viewMode === v && styles.toggleTextActive]}>
              {v}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* ---- Filter chips ---- */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filtersContainer}
        style={styles.filtersScroll}
      >
        {FILTERS.map((f) => (
          <TouchableOpacity
            key={f}
            style={[styles.chip, activeFilter === f && styles.chipActive]}
            onPress={() => setActiveFilter(f)}
          >
            <Text style={[styles.chipText, activeFilter === f && styles.chipTextActive]}>
              {f}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* ---- Feed / Map ---- */}
      {viewMode === 'Feed' ? (
        <FlatList
          data={buildingCards}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <BuildingCard building={item} onPress={handleCardPress} />
          )}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      ) : (
        <View style={styles.mapPlaceholder}>
          <Text style={styles.mapText}>Map view coming soon</Text>
        </View>
      )}

      {/* ---- Floating camera button ---- */}
      <TouchableOpacity
        style={[styles.fab, { bottom: Spacing.lg + insets.bottom }]}
        activeOpacity={0.85}
        onPress={handleCameraPress}
      >
        <View style={styles.fabInner}>
          <View style={styles.fabDot} />
        </View>
      </TouchableOpacity>
    </View>
  );
}

/* ------------------------------------------------------------------ */
/*  Styles                                                             */
/* ------------------------------------------------------------------ */
const FAB_SIZE = 60;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },

  /* Header */
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
  },
  logo: {
    fontSize: FontSize.heading,
    fontWeight: '800',
    color: Colors.charcoal,
    letterSpacing: 3,
  },
  profileBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileIcon: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: Colors.secondary,
  },

  /* Toggle bar */
  toggleBar: {
    flexDirection: 'row',
    marginHorizontal: Spacing.md,
    marginTop: Spacing.sm,
    backgroundColor: Colors.border,
    borderRadius: BorderRadius.small,
    padding: 3,
  },
  toggleItem: {
    flex: 1,
    paddingVertical: Spacing.sm,
    alignItems: 'center',
    borderRadius: BorderRadius.small - 2,
  },
  toggleItemActive: {
    backgroundColor: Colors.card,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  toggleText: {
    fontSize: FontSize.body,
    fontWeight: '600',
    color: Colors.secondary,
  },
  toggleTextActive: {
    color: Colors.charcoal,
  },

  /* Filter chips */
  filtersScroll: {
    flexGrow: 0,
    marginTop: Spacing.md,
  },
  filtersContainer: {
    paddingHorizontal: Spacing.md,
    gap: Spacing.sm,
  },
  chip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    backgroundColor: Colors.card,
    borderRadius: BorderRadius.large,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  chipActive: {
    backgroundColor: Colors.charcoal,
    borderColor: Colors.charcoal,
  },
  chipText: {
    fontSize: FontSize.small,
    fontWeight: '600',
    color: Colors.secondary,
  },
  chipTextActive: {
    color: Colors.white,
  },

  /* List */
  listContent: {
    paddingTop: Spacing.md,
    paddingBottom: 100, // space for FAB
  },

  /* Map placeholder */
  mapPlaceholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mapText: {
    fontSize: FontSize.medium,
    color: Colors.secondary,
  },

  /* FAB */
  fab: {
    position: 'absolute',
    right: Spacing.lg,
    width: FAB_SIZE,
    height: FAB_SIZE,
    borderRadius: FAB_SIZE / 2,
    backgroundColor: Colors.highlight,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Colors.highlight,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 10,
    elevation: 8,
  },
  fabInner: {
    width: FAB_SIZE - 10,
    height: FAB_SIZE - 10,
    borderRadius: (FAB_SIZE - 10) / 2,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  fabDot: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: Colors.white,
  },
});
