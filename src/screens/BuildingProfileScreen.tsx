import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors, FontSize, Spacing, BorderRadius, CardShadow } from '../theme';
import type { HomeStackScreenProps } from '../navigation/types';

const { width: SCREEN_W } = Dimensions.get('window');
const THUMB_SIZE = (SCREEN_W - Spacing.md * 2 - Spacing.sm * 2) / 3;

/* ------------------------------------------------------------------ */
/*  Mock data                                                          */
/* ------------------------------------------------------------------ */
const TIMELINE = [
  { year: '1925', label: 'Built' },
  { year: '1948', label: 'Previous' },
  { year: '1972', label: 'Previous' },
  { year: '1999', label: 'Previous' },
  { year: '2024', label: 'Current' },
];

interface StoryCard {
  id: string;
  initials: string;
  color: string;
  snippet: string;
}

const STORIES: StoryCard[] = [
  {
    id: '1',
    initials: 'MK',
    color: '#6C8EBF',
    snippet:
      'My grandmother worked in this building in the 1940s. It was originally a department store before it was converted.',
  },
  {
    id: '2',
    initials: 'JL',
    color: '#B57D52',
    snippet:
      'The facade was restored in 2018 by the Heritage Commission. The original terra-cotta panels are still intact on the upper floors.',
  },
];

const AI_REASONS = [
  'Window proportions match Art Deco commercial patterns (+22%)',
  'Cornice detailing consistent with 1920s commercial buildings (+18%)',
  'Facade symmetry and setback profile align with Art Deco style (+15%)',
];

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */
export default function BuildingProfileScreen({
  route,
}: HomeStackScreenProps<'BuildingProfile'>) {
  const insets = useSafeAreaInsets();
  const [aiOpen, setAiOpen] = useState(false);

  return (
    <ScrollView
      style={styles.root}
      contentContainerStyle={{ paddingBottom: insets.bottom + Spacing.xl }}
      showsVerticalScrollIndicator={false}
    >
      {/* ---- Hero image placeholder ---- */}
      <View style={styles.hero} />

      {/* ---- Thumbnail strip ---- */}
      <View style={styles.thumbRow}>
        {[1, 2, 3].map((i) => (
          <View key={i} style={styles.thumb} />
        ))}
      </View>

      {/* ---- Classification badge ---- */}
      <View style={styles.section}>
        <View style={styles.badgeRow}>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>Art Deco Commercial · Expert Verified ✓</Text>
          </View>
        </View>
        <Text style={styles.meta}>1920–1940 · 88% confidence · 12 reviews</Text>
      </View>

      {/* ---- View AI's Reasoning (collapsible) ---- */}
      <View style={styles.section}>
        <TouchableOpacity
          style={styles.collapseHeader}
          activeOpacity={0.7}
          onPress={() => setAiOpen((o) => !o)}
        >
          <Text style={styles.collapseTitle}>
            {aiOpen ? '▾' : '▸'} View AI's Reasoning
          </Text>
        </TouchableOpacity>

        {aiOpen && (
          <View style={styles.collapseBody}>
            {AI_REASONS.map((r, i) => (
              <View key={i} style={styles.reasonRow}>
                <Text style={styles.reasonNum}>{i + 1}.</Text>
                <Text style={styles.reasonText}>{r}</Text>
              </View>
            ))}
          </View>
        )}
      </View>

      {/* ---- Building Timeline ---- */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Building Timeline</Text>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.timelineScroll}
        >
          {TIMELINE.map((t, i) => (
            <View key={i} style={styles.timelineItem}>
              {/* connector line */}
              {i > 0 && <View style={styles.timelineLine} />}
              <View
                style={[
                  styles.timelineDot,
                  i === TIMELINE.length - 1 && styles.timelineDotCurrent,
                ]}
              />
              <Text style={styles.timelineYear}>{t.year}</Text>
              <Text style={styles.timelineLabel}>{t.label}</Text>
            </View>
          ))}
        </ScrollView>
      </View>

      {/* ---- Community Stories ---- */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Community Stories (4)</Text>

        {STORIES.map((s) => (
          <View key={s.id} style={styles.storyCard}>
            <View style={[styles.avatar, { backgroundColor: s.color }]}>
              <Text style={styles.avatarText}>{s.initials}</Text>
            </View>
            <Text style={styles.storySnippet}>{s.snippet}</Text>
          </View>
        ))}

        {/* Add Your Story */}
        <TouchableOpacity style={styles.addStoryBtn} activeOpacity={0.7}>
          <Text style={styles.addStoryText}>＋ Add Your Story</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

/* ------------------------------------------------------------------ */
/*  Styles                                                             */
/* ------------------------------------------------------------------ */
const DOT_SIZE = 14;

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },

  /* Hero */
  hero: {
    width: '100%',
    height: 220,
    backgroundColor: '#D9D4CC',
  },

  /* Thumbnails */
  thumbRow: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.md,
    marginTop: Spacing.sm,
    gap: Spacing.sm,
  },
  thumb: {
    width: THUMB_SIZE,
    height: THUMB_SIZE * 0.7,
    borderRadius: BorderRadius.small,
    backgroundColor: '#D0CBC3',
  },

  /* Sections */
  section: {
    paddingHorizontal: Spacing.md,
    marginTop: Spacing.lg,
  },
  sectionTitle: {
    fontSize: FontSize.medium,
    fontWeight: '700',
    color: Colors.charcoal,
    marginBottom: Spacing.sm,
  },

  /* Badge */
  badgeRow: { flexDirection: 'row' },
  badge: {
    backgroundColor: 'rgba(61,175,110,0.12)',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.small,
  },
  badgeText: {
    fontSize: FontSize.medium,
    fontWeight: '700',
    color: Colors.success,
  },
  meta: {
    fontSize: FontSize.body,
    color: Colors.secondary,
    marginTop: Spacing.xs,
  },

  /* Collapsible AI Reasoning */
  collapseHeader: {
    paddingVertical: Spacing.sm,
  },
  collapseTitle: {
    fontSize: FontSize.medium,
    fontWeight: '600',
    color: Colors.charcoal,
  },
  collapseBody: {
    backgroundColor: Colors.card,
    borderRadius: BorderRadius.medium,
    padding: Spacing.md,
    marginTop: Spacing.xs,
    ...CardShadow,
  },
  reasonRow: {
    flexDirection: 'row',
    marginBottom: Spacing.sm,
  },
  reasonNum: {
    fontSize: FontSize.body,
    fontWeight: '700',
    color: Colors.highlight,
    width: 22,
  },
  reasonText: {
    flex: 1,
    fontSize: FontSize.body,
    color: Colors.charcoal,
    lineHeight: 20,
  },

  /* Timeline */
  timelineScroll: {
    paddingVertical: Spacing.md,
    paddingRight: Spacing.lg,
  },
  timelineItem: {
    alignItems: 'center',
    width: 80,
    position: 'relative',
  },
  timelineLine: {
    position: 'absolute',
    top: DOT_SIZE / 2 - 1,
    right: '50%',
    width: 80,
    height: 2,
    backgroundColor: Colors.border,
    zIndex: -1,
  },
  timelineDot: {
    width: DOT_SIZE,
    height: DOT_SIZE,
    borderRadius: DOT_SIZE / 2,
    backgroundColor: Colors.border,
    borderWidth: 2,
    borderColor: Colors.card,
    marginBottom: Spacing.xs,
  },
  timelineDotCurrent: {
    backgroundColor: Colors.highlight,
  },
  timelineYear: {
    fontSize: FontSize.small,
    fontWeight: '700',
    color: Colors.charcoal,
  },
  timelineLabel: {
    fontSize: 10,
    color: Colors.secondary,
    marginTop: 2,
  },

  /* Story cards */
  storyCard: {
    flexDirection: 'row',
    backgroundColor: Colors.card,
    borderRadius: BorderRadius.medium,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    ...CardShadow,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.sm,
  },
  avatarText: {
    color: Colors.white,
    fontSize: FontSize.small,
    fontWeight: '700',
  },
  storySnippet: {
    flex: 1,
    fontSize: FontSize.body,
    color: Colors.charcoal,
    lineHeight: 20,
  },

  /* Add story */
  addStoryBtn: {
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: Colors.border,
    borderRadius: BorderRadius.medium,
    paddingVertical: Spacing.md,
    alignItems: 'center',
    marginTop: Spacing.xs,
  },
  addStoryText: {
    fontSize: FontSize.body,
    fontWeight: '600',
    color: Colors.secondary,
  },
});
