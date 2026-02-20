import React, { useState, useCallback, useEffect } from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Modal,
  Dimensions,
  Pressable,
  ActivityIndicator,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors, FontSize, Spacing, BorderRadius, CardShadow } from '../theme';
import type { HomeStackScreenProps } from '../navigation/types';
import {
  classifyBuilding,
  type ClassificationResult,
} from '../services/buildingClassifier';

const { width: SCREEN_W } = Dimensions.get('window');
const PHOTO_H = 260;

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */
interface MarkerData {
  id: number;
  top: number;  // % from top
  left: number; // % from left
  text: string;
}

/** Fixed positions for feature markers on the photo overlay. */
const MARKER_POSITIONS: { top: number; left: number }[] = [
  { top: 15, left: 12 },
  { top: 42, left: 78 },
  { top: 80, left: 45 },
  { top: 28, left: 55 },
  { top: 65, left: 22 },
];

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */
export default function ResultsScreen({
  route,
  navigation,
}: HomeStackScreenProps<'Results'>) {
  const { photoUri } = route.params;
  const insets = useSafeAreaInsets();
  const [activeMarker, setActiveMarker] = useState<MarkerData | null>(null);
  const [result, setResult] = useState<ClassificationResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const runClassification = useCallback(() => {
    setLoading(true);
    setError(null);
    classifyBuilding(photoUri)
      .then((res) => {
        setResult(res);
        setLoading(false);
      })
      .catch((err: unknown) => {
        setError(err instanceof Error ? err.message : 'Classification failed');
        setLoading(false);
      });
  }, [photoUri]);

  useEffect(() => {
    runClassification();
  }, [runClassification]);

  const handleVerify = useCallback(() => {
    navigation.navigate('Verify', {
      buildingId: route.params.buildingId ?? 'unknown',
      resultId: 'result-1',
    });
  }, [navigation, route.params.buildingId]);

  /* ---- Derive display data from result ---- */
  const markers: MarkerData[] = result
    ? result.features.slice(0, MARKER_POSITIONS.length).map((f, i) => ({
        id: i + 1,
        top: MARKER_POSITIONS[i].top,
        left: MARKER_POSITIONS[i].left,
        text: `${f.name} — contributed +${Math.round(f.contribution * 100)}% confidence`,
      }))
    : [];

  const reasons = result
    ? result.features.map((f) => ({
        label: f.name,
        value: Math.round(f.contribution * 100),
      }))
    : [];

  const otherPossibilities = result
    ? result.alternativePredictions.slice(0, 3).map((p) => ({
        label: p.label,
        value: Math.round(p.confidence * 100),
      }))
    : [];

  const topConfidencePct = result
    ? Math.round(result.topPrediction.confidence * 100)
    : 0;

  /* ---- Loading state ---- */
  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={Colors.highlight} />
        <Text style={styles.loadingText}>Analyzing building…</Text>
      </View>
    );
  }

  /* ---- Error state ---- */
  if (error) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorEmoji}>⚠</Text>
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity
          style={styles.retryBtn}
          activeOpacity={0.85}
          onPress={runClassification}
        >
          <Text style={styles.retryBtnText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingBottom: insets.bottom + 100 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* ---- Photo with markers ---- */}
        <View style={styles.photoWrapper}>
          <Image
            source={{ uri: photoUri }}
            style={styles.photo}
            resizeMode="cover"
          />
          {/* Fallback grey if no photo */}
          {!photoUri && <View style={[StyleSheet.absoluteFill, styles.photoFallback]} />}

          {markers.map((m) => (
            <TouchableOpacity
              key={m.id}
              style={[styles.marker, { top: `${m.top}%`, left: `${m.left}%` }]}
              activeOpacity={0.8}
              onPress={() => setActiveMarker(m)}
            >
              <Text style={styles.markerText}>{m.id}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* ---- Classification ---- */}
        <View style={styles.section}>
          <View style={styles.classBadge}>
            <Text style={styles.classBadgeText}>
              {result?.topPrediction.label ?? '—'}
            </Text>
          </View>
          <Text style={styles.period}>
            Estimated period: {result?.estimatedPeriod ?? '—'}
          </Text>
          <Text style={styles.modelNote}>
            Model: {result?.modelUsed ?? '—'}
          </Text>
        </View>

        {/* ---- Confidence bar ---- */}
        <View style={styles.section}>
          <View style={styles.confRow}>
            <Text style={styles.confLabel}>Confidence</Text>
            <Text style={styles.confValue}>{topConfidencePct}%</Text>
          </View>
          <View style={styles.barBg}>
            <View style={[styles.barFill, { width: `${topConfidencePct}%` }]} />
          </View>
        </View>

        {/* ---- Why the AI thinks this ---- */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Why the AI thinks this:</Text>
          {reasons.map((r, i) => (
            <View key={r.label} style={styles.reasonRow}>
              <View style={styles.reasonLabelRow}>
                <Text style={styles.reasonRank}>{i + 1}.</Text>
                <Text style={styles.reasonLabel}>{r.label}</Text>
                <Text style={styles.reasonPct}>+{r.value}%</Text>
              </View>
              <View style={styles.reasonBarBg}>
                <View
                  style={[styles.reasonBarFill, { width: `${(r.value / 25) * 100}%` }]}
                />
              </View>
            </View>
          ))}
        </View>

        {/* ---- Other possibilities ---- */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Other possibilities:</Text>
          <View style={styles.chipRow}>
            {otherPossibilities.map((p) => (
              <View key={p.label} style={styles.chip}>
                <Text style={styles.chipText}>
                  {p.label} {p.value}%
                </Text>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>

      {/* ---- CTA ---- */}
      <View style={[styles.ctaBar, { paddingBottom: insets.bottom + Spacing.md }]}>
        <TouchableOpacity style={styles.ctaBtn} activeOpacity={0.85} onPress={handleVerify}>
          <Text style={styles.ctaBtnText}>Review & Verify →</Text>
        </TouchableOpacity>
      </View>

      {/* ---- Marker bottom sheet modal ---- */}
      <Modal
        visible={!!activeMarker}
        transparent
        animationType="slide"
        onRequestClose={() => setActiveMarker(null)}
      >
        <Pressable style={styles.modalOverlay} onPress={() => setActiveMarker(null)}>
          <View style={[styles.sheet, { paddingBottom: insets.bottom + Spacing.lg }]}>
            <View style={styles.sheetHandle} />
            {activeMarker && (
              <>
                <View style={styles.sheetMarker}>
                  <Text style={styles.sheetMarkerText}>{activeMarker.id}</Text>
                </View>
                <Text style={styles.sheetText}>{activeMarker.text}</Text>
              </>
            )}
            <TouchableOpacity
              style={styles.sheetClose}
              onPress={() => setActiveMarker(null)}
            >
              <Text style={styles.sheetCloseText}>Got it</Text>
            </TouchableOpacity>
          </View>
        </Pressable>
      </Modal>
    </View>
  );
}

/* ------------------------------------------------------------------ */
/*  Styles                                                             */
/* ------------------------------------------------------------------ */
const MARKER_SIZE = 28;

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },
  scroll: { paddingTop: 0 },

  /* Photo */
  photoWrapper: {
    width: '100%',
    height: PHOTO_H,
    backgroundColor: '#D9D4CC',
    position: 'relative',
  },
  photo: { width: '100%', height: '100%' },
  photoFallback: { backgroundColor: '#D9D4CC' },

  /* Markers */
  marker: {
    position: 'absolute',
    width: MARKER_SIZE,
    height: MARKER_SIZE,
    borderRadius: MARKER_SIZE / 2,
    backgroundColor: Colors.highlight,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: -(MARKER_SIZE / 2),
    marginTop: -(MARKER_SIZE / 2),
    borderWidth: 2,
    borderColor: Colors.white,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  markerText: {
    color: Colors.white,
    fontSize: 13,
    fontWeight: '800',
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

  /* Classification */
  classBadge: {
    alignSelf: 'flex-start',
    backgroundColor: Colors.charcoal,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.small,
    marginBottom: Spacing.xs,
  },
  classBadgeText: {
    color: Colors.white,
    fontSize: FontSize.medium,
    fontWeight: '700',
  },
  period: {
    fontSize: FontSize.body,
    color: Colors.secondary,
    marginTop: Spacing.xs,
  },

  /* Confidence bar */
  confRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: Spacing.xs,
  },
  confLabel: {
    fontSize: FontSize.body,
    fontWeight: '600',
    color: Colors.charcoal,
  },
  confValue: {
    fontSize: FontSize.body,
    fontWeight: '700',
    color: Colors.highlight,
  },
  barBg: {
    height: 10,
    borderRadius: 5,
    backgroundColor: Colors.border,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    borderRadius: 5,
    backgroundColor: Colors.highlight,
  },

  /* Reason items */
  reasonRow: { marginBottom: Spacing.sm },
  reasonLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  reasonRank: {
    fontSize: FontSize.body,
    fontWeight: '700',
    color: Colors.charcoal,
    width: 20,
  },
  reasonLabel: {
    flex: 1,
    fontSize: FontSize.body,
    color: Colors.charcoal,
  },
  reasonPct: {
    fontSize: FontSize.body,
    fontWeight: '700',
    color: Colors.highlight,
  },
  reasonBarBg: {
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.border,
    marginLeft: 20,
    overflow: 'hidden',
  },
  reasonBarFill: {
    height: '100%',
    borderRadius: 3,
    backgroundColor: Colors.highlight,
  },

  /* Other possibilities chips */
  chipRow: { flexDirection: 'row', gap: Spacing.sm },
  chip: {
    backgroundColor: Colors.border,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.large,
  },
  chipText: {
    fontSize: FontSize.small,
    fontWeight: '600',
    color: Colors.secondary,
  },

  /* CTA */
  ctaBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.md,
    backgroundColor: Colors.background,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  ctaBtn: {
    backgroundColor: Colors.highlight,
    borderRadius: BorderRadius.medium,
    paddingVertical: Spacing.md,
    alignItems: 'center',
  },
  ctaBtnText: {
    color: Colors.white,
    fontSize: FontSize.medium,
    fontWeight: '700',
  },

  /* Modal / bottom sheet */
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.35)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: Colors.card,
    borderTopLeftRadius: BorderRadius.large,
    borderTopRightRadius: BorderRadius.large,
    padding: Spacing.lg,
    alignItems: 'center',
  },
  sheetHandle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.border,
    marginBottom: Spacing.md,
  },
  sheetMarker: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.highlight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.sm,
  },
  sheetMarkerText: {
    color: Colors.white,
    fontSize: 16,
    fontWeight: '800',
  },
  sheetText: {
    fontSize: FontSize.medium,
    color: Colors.charcoal,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: Spacing.lg,
  },
  sheetClose: {
    backgroundColor: Colors.charcoal,
    paddingVertical: Spacing.sm + 2,
    paddingHorizontal: Spacing.xl,
    borderRadius: BorderRadius.small,
  },
  sheetCloseText: {
    color: Colors.white,
    fontSize: FontSize.body,
    fontWeight: '600',
  },

  /* Loading / Error states */
  centered: {
    flex: 1,
    backgroundColor: Colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.lg,
  },
  loadingText: {
    marginTop: Spacing.md,
    fontSize: FontSize.medium,
    fontWeight: '600',
    color: Colors.secondary,
  },
  errorEmoji: {
    fontSize: 40,
    marginBottom: Spacing.sm,
  },
  errorText: {
    fontSize: FontSize.medium,
    color: Colors.error,
    textAlign: 'center',
    marginBottom: Spacing.lg,
  },
  retryBtn: {
    backgroundColor: Colors.highlight,
    paddingVertical: Spacing.sm + 2,
    paddingHorizontal: Spacing.xl,
    borderRadius: BorderRadius.small,
  },
  retryBtnText: {
    color: Colors.white,
    fontSize: FontSize.medium,
    fontWeight: '700',
  },

  /* Model note */
  modelNote: {
    fontSize: FontSize.small,
    color: Colors.secondary,
    marginTop: 2,
  },
});
