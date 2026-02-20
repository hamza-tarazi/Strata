import React, { useState, useCallback } from 'react';

import {
  View,
  Text,
  Image,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors, FontSize, Spacing, BorderRadius, CardShadow } from '../theme';
import type { HomeStackScreenProps } from '../navigation/types';

/* ------------------------------------------------------------------ */
/*  Model data                                                         */
/* ------------------------------------------------------------------ */
interface ModelOption {
  id: string;
  name: string;
  subtitle: string;
  speed: 'Fast' | 'Thorough';
  accuracy: number;
  recommended?: boolean;
}

const MODELS: ModelOption[] = [
  {
    id: 'archnet-regional',
    name: 'ArchNet Regional',
    subtitle: 'Best for N. American commercial',
    speed: 'Fast',
    accuracy: 91,
    recommended: true,
  },
  {
    id: 'eurostyle-classifier',
    name: 'EuroStyle Classifier',
    subtitle: 'Specialist in European facades',
    speed: 'Thorough',
    accuracy: 88,
  },
  {
    id: 'industrial-era-detector',
    name: 'Industrial Era Detector',
    subtitle: 'Focused on factories & warehouses',
    speed: 'Thorough',
    accuracy: 85,
  },
];

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */
export default function ModelSelectionScreen({
  route,
  navigation,
}: HomeStackScreenProps<'ModelSelection'>) {
  const { photoUri } = route.params;
  const insets = useSafeAreaInsets();

  const [selectedId, setSelectedId] = useState<string>(
    MODELS.find((m) => m.recommended)?.id ?? MODELS[0].id,
  );

  const handleAnalyze = useCallback(() => {
    navigation.navigate('Results', { modelId: selectedId, photoUri });
  }, [navigation, selectedId, photoUri]);

  return (
    <View style={styles.root}>
      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingBottom: insets.bottom + 120 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* ---- Photo preview ---- */}
        <View style={styles.previewWrapper}>
          <Image source={{ uri: photoUri }} style={styles.preview} />
        </View>

        {/* ---- Heading ---- */}
        <Text style={styles.heading}>Choose a Model</Text>

        {/* ---- Model cards ---- */}
        {MODELS.map((model) => {
          const isSelected = model.id === selectedId;
          return (
            <TouchableOpacity
              key={model.id}
              style={[
                styles.card,
                isSelected && styles.cardSelected,
                model.recommended && styles.cardRecommended,
              ]}
              activeOpacity={0.8}
              onPress={() => setSelectedId(model.id)}
            >
              {/* Recommended badge */}
              {model.recommended && (
                <View style={styles.recBadge}>
                  <Text style={styles.recBadgeText}>Recommended</Text>
                </View>
              )}

              <Text style={styles.cardName}>{model.name}</Text>
              <Text style={styles.cardSubtitle}>{model.subtitle}</Text>

              {/* Meta row */}
              <View style={styles.metaRow}>
                <View style={[styles.metaPill, model.speed === 'Fast' ? styles.metaFast : styles.metaThorough]}>
                  <Text style={[styles.metaPillText, model.speed === 'Fast' ? styles.metaFastText : styles.metaThoroughText]}>
                    {model.speed === 'Fast' ? '⚡ ' : '🔬 '}{model.speed}
                  </Text>
                </View>

                <Text style={styles.accuracy}>{model.accuracy}% accuracy</Text>
              </View>

              {/* Selection indicator */}
              <View style={[styles.radio, isSelected && styles.radioSelected]}>
                {isSelected && <View style={styles.radioInner} />}
              </View>
            </TouchableOpacity>
          );
        })}

        {/* ---- Run all models button ---- */}
        <TouchableOpacity style={styles.compareBtn} activeOpacity={0.7}>
          <Text style={styles.compareBtnText}>Run all models & compare results</Text>
        </TouchableOpacity>
      </ScrollView>

      {/* ---- CTA ---- */}
      <View style={[styles.ctaBar, { paddingBottom: insets.bottom + Spacing.md }]}>
        <TouchableOpacity style={styles.ctaBtn} activeOpacity={0.85} onPress={handleAnalyze}>
          <Text style={styles.ctaBtnText}>Analyze Building</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

/* ------------------------------------------------------------------ */
/*  Styles                                                             */
/* ------------------------------------------------------------------ */
const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scroll: {
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.md,
  },

  /* Preview */
  previewWrapper: {
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  preview: {
    width: '100%',
    height: 180,
    borderRadius: BorderRadius.medium,
    backgroundColor: '#D9D4CC',
  },

  /* Heading */
  heading: {
    fontSize: FontSize.large,
    fontWeight: '700',
    color: Colors.charcoal,
    marginBottom: Spacing.md,
  },

  /* Card */
  card: {
    backgroundColor: Colors.card,
    borderRadius: BorderRadius.medium,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    borderWidth: 2,
    borderColor: 'transparent',
    ...CardShadow,
    position: 'relative',
  },
  cardSelected: {
    borderColor: Colors.highlight,
  },
  cardRecommended: {
    borderColor: Colors.highlight,
  },
  cardName: {
    fontSize: FontSize.medium,
    fontWeight: '700',
    color: Colors.charcoal,
    marginBottom: 2,
  },
  cardSubtitle: {
    fontSize: FontSize.body,
    color: Colors.secondary,
    marginBottom: Spacing.sm,
  },

  /* Recommended badge */
  recBadge: {
    position: 'absolute',
    top: Spacing.sm,
    right: Spacing.sm,
    backgroundColor: 'rgba(224,122,48,0.12)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: BorderRadius.small,
  },
  recBadgeText: {
    fontSize: FontSize.small,
    fontWeight: '700',
    color: Colors.highlight,
  },

  /* Meta row */
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  metaPill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: BorderRadius.small,
  },
  metaFast: {
    backgroundColor: 'rgba(61,175,110,0.12)',
  },
  metaThorough: {
    backgroundColor: 'rgba(140,128,112,0.12)',
  },
  metaPillText: {
    fontSize: FontSize.small,
    fontWeight: '600',
  },
  metaFastText: {
    color: Colors.success,
  },
  metaThoroughText: {
    color: Colors.secondary,
  },
  accuracy: {
    fontSize: FontSize.small,
    color: Colors.secondary,
  },

  /* Radio */
  radio: {
    position: 'absolute',
    bottom: Spacing.md,
    right: Spacing.md,
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioSelected: {
    borderColor: Colors.highlight,
  },
  radioInner: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: Colors.highlight,
  },

  /* Compare button */
  compareBtn: {
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: Colors.border,
    borderRadius: BorderRadius.medium,
    paddingVertical: Spacing.md,
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  compareBtnText: {
    fontSize: FontSize.body,
    fontWeight: '600',
    color: Colors.secondary,
  },

  /* CTA bar */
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
    backgroundColor: Colors.charcoal,
    borderRadius: BorderRadius.medium,
    paddingVertical: Spacing.md,
    alignItems: 'center',
  },
  ctaBtnText: {
    color: Colors.white,
    fontSize: FontSize.medium,
    fontWeight: '700',
  },
});
