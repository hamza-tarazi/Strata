import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors, FontSize, Spacing, BorderRadius, CardShadow } from '../theme';
import type { HomeStackScreenProps } from '../navigation/types';

/* ------------------------------------------------------------------ */
/*  Constants                                                          */
/* ------------------------------------------------------------------ */
const CONFIRMED = 5;
const CORRECTED = 2;
const FLAGGED = 1;
const TOTAL = CONFIRMED + CORRECTED + FLAGGED; // 8 voted so far
const REVIEWED = 13;

const SIMILAR_BUILDINGS = [
  { id: '1', label: 'Art Deco Office' },
  { id: '2', label: 'Deco Theater' },
  { id: '3', label: 'Deco Hotel' },
];

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */
export default function VerifyScreen({
  route,
  navigation,
}: HomeStackScreenProps<'Verify'>) {
  const insets = useSafeAreaInsets();
  const [note, setNote] = useState('');

  const handleCorrect = useCallback(() => {
    navigation.navigate('CorrectionFlow', {
      buildingId: route.params.buildingId,
      fieldId: 'classification',
    });
  }, [navigation, route.params.buildingId]);

  return (
    <ScrollView
      style={styles.root}
      contentContainerStyle={[styles.scroll, { paddingBottom: insets.bottom + Spacing.xl }]}
      showsVerticalScrollIndicator={false}
    >
      {/* ---- Title ---- */}
      <Text style={styles.title}>Verify This Building</Text>

      {/* ---- AI prediction reminder ---- */}
      <View style={styles.predictionRow}>
        <View style={styles.predictionDot} />
        <Text style={styles.predictionText}>Art Deco Commercial · 78%</Text>
      </View>

      {/* ---- Confidence tracker bar ---- */}
      <View style={styles.trackerCard}>
        <View style={styles.trackerBar}>
          <View style={[styles.barSegment, styles.barConfirmed, { flex: CONFIRMED }]} />
          <View style={[styles.barSegment, styles.barCorrected, { flex: CORRECTED }]} />
          <View style={[styles.barSegment, styles.barFlagged, { flex: FLAGGED }]} />
        </View>

        <View style={styles.trackerLegend}>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: Colors.success }]} />
            <Text style={styles.legendLabel}>{CONFIRMED} confirmed</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: Colors.highlight }]} />
            <Text style={styles.legendLabel}>{CORRECTED} corrected</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: '#7B61FF' }]} />
            <Text style={styles.legendLabel}>{FLAGGED} flagged</Text>
          </View>
        </View>

        <Text style={styles.trackerMeta}>{REVIEWED} people reviewed this</Text>
      </View>

      {/* ---- Action buttons ---- */}
      <TouchableOpacity style={[styles.actionBtn, styles.confirmBtn]} activeOpacity={0.85}>
        <Text style={styles.actionIcon}>✓</Text>
        <View style={styles.actionTextGroup}>
          <Text style={styles.actionTitle}>Confirm — looks right</Text>
          <Text style={styles.actionSub}>I agree with the prediction</Text>
        </View>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.actionBtn, styles.correctBtn]}
        activeOpacity={0.85}
        onPress={handleCorrect}
      >
        <Text style={styles.actionIcon}>✗</Text>
        <View style={styles.actionTextGroup}>
          <Text style={styles.actionTitle}>Correct It</Text>
          <Text style={styles.actionSub}>I know the right answer</Text>
        </View>
      </TouchableOpacity>

      <TouchableOpacity style={[styles.actionBtn, styles.flagBtn]} activeOpacity={0.85}>
        <Text style={styles.actionIcon}>⚑</Text>
        <View style={styles.actionTextGroup}>
          <Text style={styles.actionTitle}>Flag for Expert Review</Text>
          <Text style={styles.actionSub}>Need a local historian</Text>
        </View>
      </TouchableOpacity>

      {/* ---- Knowledge input ---- */}
      <View style={styles.inputWrapper}>
        <TextInput
          style={styles.textInput}
          placeholder="What do you know about this building?"
          placeholderTextColor={Colors.secondary}
          multiline
          value={note}
          onChangeText={setNote}
        />
        <View style={styles.inputActions}>
          <TouchableOpacity style={styles.inputIconBtn}>
            <Text style={styles.inputIconText}>🎤</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.inputIconBtn}>
            <Text style={styles.inputIconText}>📷</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* ---- Similar buildings ---- */}
      <View style={styles.similarSection}>
        <Text style={styles.similarHeading}>Similar buildings ›</Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.similarScroll}
        >
          {SIMILAR_BUILDINGS.map((b) => (
            <View key={b.id} style={styles.similarCard}>
              <View style={styles.similarImage} />
              <Text style={styles.similarLabel}>{b.label}</Text>
            </View>
          ))}
        </ScrollView>
      </View>
    </ScrollView>
  );
}

/* ------------------------------------------------------------------ */
/*  Styles                                                             */
/* ------------------------------------------------------------------ */
const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },
  scroll: { paddingHorizontal: Spacing.md, paddingTop: Spacing.md },

  /* Title */
  title: {
    fontSize: FontSize.heading,
    fontWeight: '800',
    color: Colors.charcoal,
    marginBottom: Spacing.sm,
  },

  /* Prediction reminder */
  predictionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  predictionDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: Colors.highlight,
    marginRight: Spacing.sm,
  },
  predictionText: {
    fontSize: FontSize.medium,
    fontWeight: '600',
    color: Colors.charcoal,
  },

  /* Tracker card */
  trackerCard: {
    backgroundColor: Colors.card,
    borderRadius: BorderRadius.medium,
    padding: Spacing.md,
    marginBottom: Spacing.lg,
    ...CardShadow,
  },
  trackerBar: {
    flexDirection: 'row',
    height: 12,
    borderRadius: 6,
    overflow: 'hidden',
    marginBottom: Spacing.sm,
  },
  barSegment: { height: '100%' },
  barConfirmed: { backgroundColor: Colors.success },
  barCorrected: { backgroundColor: Colors.highlight },
  barFlagged: { backgroundColor: '#7B61FF' },

  trackerLegend: {
    flexDirection: 'row',
    gap: Spacing.md,
    marginBottom: Spacing.xs,
  },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  legendDot: { width: 8, height: 8, borderRadius: 4 },
  legendLabel: { fontSize: FontSize.small, color: Colors.secondary },

  trackerMeta: {
    fontSize: FontSize.small,
    color: Colors.secondary,
    marginTop: 2,
  },

  /* Action buttons */
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: BorderRadius.medium,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.md,
    marginBottom: Spacing.sm,
  },
  confirmBtn: { backgroundColor: 'rgba(61,175,110,0.12)' },
  correctBtn: { backgroundColor: 'rgba(224,122,48,0.12)' },
  flagBtn: { backgroundColor: 'rgba(123,97,255,0.12)' },

  actionIcon: {
    fontSize: 22,
    width: 36,
    textAlign: 'center',
  },
  actionTextGroup: { flex: 1, marginLeft: Spacing.sm },
  actionTitle: {
    fontSize: FontSize.medium,
    fontWeight: '700',
    color: Colors.charcoal,
  },
  actionSub: {
    fontSize: FontSize.small,
    color: Colors.secondary,
    marginTop: 2,
  },

  /* Input */
  inputWrapper: {
    backgroundColor: Colors.card,
    borderRadius: BorderRadius.medium,
    padding: Spacing.md,
    marginTop: Spacing.sm,
    marginBottom: Spacing.lg,
    ...CardShadow,
  },
  textInput: {
    fontSize: FontSize.body,
    color: Colors.charcoal,
    minHeight: 60,
    textAlignVertical: 'top',
  },
  inputActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: Spacing.sm,
    marginTop: Spacing.sm,
  },
  inputIconBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  inputIconText: { fontSize: 18 },

  /* Similar buildings */
  similarSection: { marginTop: Spacing.sm },
  similarHeading: {
    fontSize: FontSize.medium,
    fontWeight: '700',
    color: Colors.charcoal,
    marginBottom: Spacing.sm,
  },
  similarScroll: { gap: Spacing.sm },
  similarCard: {
    width: 130,
    borderRadius: BorderRadius.medium,
    backgroundColor: Colors.card,
    overflow: 'hidden',
    ...CardShadow,
  },
  similarImage: {
    height: 80,
    backgroundColor: '#D9D4CC',
  },
  similarLabel: {
    fontSize: FontSize.small,
    fontWeight: '600',
    color: Colors.charcoal,
    padding: Spacing.sm,
  },
});
