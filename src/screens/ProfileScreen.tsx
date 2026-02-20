import React, { useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  FlatList,
  TouchableOpacity,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors, FontSize, Spacing, BorderRadius, CardShadow } from '../theme';
import { useAppContext } from '../services/AppContext';

/* ------------------------------------------------------------------ */
/*  Badge emoji mapping                                                */
/* ------------------------------------------------------------------ */
const BADGE_EMOJI: Record<string, string> = {
  'First Scan': '📷',
  'Story Teller': '📖',
  '10 Verifications': '✅',
  Historian: '🏛️',
  Corrector: '🔍',
  'Story Keeper': '📖',
};

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */
export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const { state } = useAppContext();
  const { currentUser, buildings } = state;

  const stats = useMemo(
    () => [
      { label: 'Buildings Scanned', value: currentUser.stats.buildingsScanned },
      { label: 'Stories Added', value: currentUser.stats.storiesContributed },
      { label: 'Verifications', value: currentUser.stats.verificationsSubmitted },
      { label: 'Accuracy', value: `${currentUser.stats.accuracyScore}%` },
    ],
    [currentUser.stats],
  );

  const badges = useMemo(
    () =>
      currentUser.badges.map((b) => ({
        emoji: BADGE_EMOJI[b] ?? '🏅',
        label: b,
      })),
    [currentUser.badges],
  );

  const myBuildings = useMemo(
    () => buildings.map((b) => ({ id: b.id, label: b.classification })),
    [buildings],
  );

  const initials = currentUser.name
    .split(' ')
    .map((w) => w[0])
    .join('')
    .toUpperCase();

  return (
    <ScrollView
      style={styles.root}
      contentContainerStyle={{ paddingBottom: insets.bottom + Spacing.xl, paddingTop: insets.top + Spacing.md }}
      showsVerticalScrollIndicator={false}
    >
      {/* ---- Avatar + Name ---- */}
      <View style={styles.profileHeader}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{initials}</Text>
        </View>
        <Text style={styles.name}>{currentUser.name}</Text>
        <Text style={styles.subtitle}>
          {currentUser.role === 'expert' ? 'Expert Reviewer' : 'Neighborhood Historian'}
        </Text>
      </View>

      {/* ---- Stats grid 2×2 ---- */}
      <View style={styles.statsGrid}>
        {stats.map((s) => (
          <View key={s.label} style={styles.statCard}>
            <Text style={styles.statValue}>{s.value}</Text>
            <Text style={styles.statLabel}>{s.label}</Text>
          </View>
        ))}
      </View>

      {/* ---- Confirmation banner ---- */}
      <View style={styles.banner}>
        <Text style={styles.bannerText}>
          ✓ Your {currentUser.stats.verificationsSubmitted} verifications were confirmed by experts and updated the model.
        </Text>
      </View>

      {/* ---- Badges ---- */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Badges</Text>
        <View style={styles.badgeRow}>
          {badges.map((b) => (
            <View key={b.label} style={styles.badgeCard}>
              <Text style={styles.badgeEmoji}>{b.emoji}</Text>
              <Text style={styles.badgeLabel}>{b.label}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* ---- My Buildings ---- */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>My Buildings</Text>
        <FlatList
          horizontal
          showsHorizontalScrollIndicator={false}
          data={myBuildings}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.buildingsScroll}
          renderItem={({ item }) => (
            <View style={styles.buildingCard}>
              <View style={styles.buildingImage} />
              <Text style={styles.buildingLabel}>{item.label}</Text>
            </View>
          )}
          ListFooterComponent={
            buildings.length > 5 ? (
              <TouchableOpacity style={styles.overflowCard} activeOpacity={0.7}>
                <Text style={styles.overflowText}>+{buildings.length - 5}</Text>
              </TouchableOpacity>
            ) : null
          }
        />
      </View>
    </ScrollView>
  );
}

/* ------------------------------------------------------------------ */
/*  Styles                                                             */
/* ------------------------------------------------------------------ */
const AVATAR_SIZE = 80;

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },

  /* Profile header */
  profileHeader: {
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    marginBottom: Spacing.lg,
  },
  avatar: {
    width: AVATAR_SIZE,
    height: AVATAR_SIZE,
    borderRadius: AVATAR_SIZE / 2,
    backgroundColor: '#6C8EBF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.sm,
  },
  avatarText: {
    color: Colors.white,
    fontSize: FontSize.heading,
    fontWeight: '700',
  },
  name: {
    fontSize: FontSize.large,
    fontWeight: '800',
    color: Colors.charcoal,
  },
  subtitle: {
    fontSize: FontSize.body,
    color: Colors.secondary,
    marginTop: 2,
  },

  /* Stats grid */
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: Spacing.md,
    gap: Spacing.sm,
    marginBottom: Spacing.lg,
  },
  statCard: {
    width: '48%',
    flexGrow: 1,
    backgroundColor: Colors.card,
    borderRadius: BorderRadius.medium,
    padding: Spacing.md,
    alignItems: 'center',
    ...CardShadow,
  },
  statValue: {
    fontSize: FontSize.heading,
    fontWeight: '800',
    color: Colors.charcoal,
  },
  statLabel: {
    fontSize: FontSize.small,
    color: Colors.secondary,
    marginTop: 2,
    textAlign: 'center',
  },

  /* Banner */
  banner: {
    marginHorizontal: Spacing.md,
    backgroundColor: 'rgba(61,175,110,0.12)',
    borderRadius: BorderRadius.medium,
    padding: Spacing.md,
    marginBottom: Spacing.lg,
  },
  bannerText: {
    fontSize: FontSize.body,
    fontWeight: '600',
    color: Colors.success,
    lineHeight: 20,
  },

  /* Sections */
  section: {
    paddingHorizontal: Spacing.md,
    marginBottom: Spacing.lg,
  },
  sectionTitle: {
    fontSize: FontSize.medium,
    fontWeight: '700',
    color: Colors.charcoal,
    marginBottom: Spacing.sm,
  },

  /* Badges */
  badgeRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  badgeCard: {
    flex: 1,
    backgroundColor: Colors.card,
    borderRadius: BorderRadius.medium,
    paddingVertical: Spacing.md,
    alignItems: 'center',
    ...CardShadow,
  },
  badgeEmoji: {
    fontSize: 28,
    marginBottom: Spacing.xs,
  },
  badgeLabel: {
    fontSize: FontSize.small,
    fontWeight: '600',
    color: Colors.charcoal,
  },

  /* My Buildings */
  buildingsScroll: {
    gap: Spacing.sm,
  },
  buildingCard: {
    width: 120,
    borderRadius: BorderRadius.medium,
    backgroundColor: Colors.card,
    overflow: 'hidden',
    ...CardShadow,
  },
  buildingImage: {
    height: 80,
    backgroundColor: '#D9D4CC',
  },
  buildingLabel: {
    fontSize: FontSize.small,
    fontWeight: '600',
    color: Colors.charcoal,
    padding: Spacing.sm,
  },
  overflowCard: {
    width: 80,
    height: 80 + Spacing.sm * 2 + 14, // match card height roughly
    borderRadius: BorderRadius.medium,
    backgroundColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  overflowText: {
    fontSize: FontSize.large,
    fontWeight: '700',
    color: Colors.secondary,
  },
});
