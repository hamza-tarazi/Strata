import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Dimensions,
} from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors, FontSize, Spacing, BorderRadius, CardShadow } from '../theme';
import type { HomeStackScreenProps } from '../navigation/types';
import { useAppContext } from '../services/AppContext';

const { width: SCREEN_W } = Dimensions.get('window');
const PHOTO_W = SCREEN_W - Spacing.md * 2;
const PHOTO_H = 220;

/* ------------------------------------------------------------------ */
/*  Dropdown data                                                      */
/* ------------------------------------------------------------------ */
const ERA_OPTIONS = ['Early 20th Century', 'Victorian', 'Mid-Century', 'Contemporary'];
const STYLE_OPTIONS = ['Commercial', 'Residential', 'Industrial', 'Civic'];
const CONFIDENCE_LEVELS = ['Not Sure', 'Fairly Sure', 'Very Sure'] as const;
type Confidence = (typeof CONFIDENCE_LEVELS)[number];

/* ------------------------------------------------------------------ */
/*  Inline "dropdown" (simple picker-like button list)                 */
/* ------------------------------------------------------------------ */
function DropdownSelector({
  label,
  options,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  options: string[];
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}) {
  const [open, setOpen] = useState(false);

  return (
    <View style={dd.wrapper}>
      <Text style={dd.label}>{label}</Text>
      <TouchableOpacity
        style={dd.trigger}
        activeOpacity={0.8}
        onPress={() => setOpen((o) => !o)}
      >
        <Text style={[dd.triggerText, !value && dd.placeholder]}>
          {value || placeholder || 'Select...'}
        </Text>
        <Text style={dd.arrow}>{open ? '▴' : '▾'}</Text>
      </TouchableOpacity>

      {open && (
        <View style={dd.menu}>
          {options.map((opt) => {
            const selected = opt === value;
            return (
              <TouchableOpacity
                key={opt}
                style={[dd.menuItem, selected && dd.menuItemActive]}
                onPress={() => {
                  onChange(opt);
                  setOpen(false);
                }}
              >
                <Text style={[dd.menuText, selected && dd.menuTextActive]}>
                  {opt}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      )}
    </View>
  );
}

const dd = StyleSheet.create({
  wrapper: { marginBottom: Spacing.md },
  label: {
    fontSize: FontSize.body,
    fontWeight: '600',
    color: Colors.charcoal,
    marginBottom: Spacing.xs,
  },
  trigger: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.card,
    borderRadius: BorderRadius.small,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingVertical: 12,
    paddingHorizontal: Spacing.md,
  },
  triggerText: { fontSize: FontSize.body, color: Colors.charcoal },
  placeholder: { color: Colors.secondary },
  arrow: { fontSize: 14, color: Colors.secondary },
  menu: {
    backgroundColor: Colors.card,
    borderRadius: BorderRadius.small,
    borderWidth: 1,
    borderColor: Colors.border,
    marginTop: 4,
    overflow: 'hidden',
  },
  menuItem: { paddingVertical: 10, paddingHorizontal: Spacing.md },
  menuItemActive: { backgroundColor: 'rgba(224,122,48,0.1)' },
  menuText: { fontSize: FontSize.body, color: Colors.charcoal },
  menuTextActive: { color: Colors.highlight, fontWeight: '600' },
});

/* ------------------------------------------------------------------ */
/*  Main Component                                                     */
/* ------------------------------------------------------------------ */
export default function CorrectionFlowScreen({
  route,
  navigation,
}: HomeStackScreenProps<'CorrectionFlow'>) {
  const insets = useSafeAreaInsets();
  const { dispatch } = useAppContext();

  const [step, setStep] = useState(1);

  // Step 1 state
  const [era, setEra] = useState('');
  const [style, setStyle] = useState('');
  const [subStyle, setSubStyle] = useState('');

  // Step 2 state — circles drawn on photo
  const [circles, setCircles] = useState<{ x: number; y: number }[]>([]);

  // Step 3 state
  const [source, setSource] = useState('');
  const [confidence, setConfidence] = useState<Confidence>('Fairly Sure');

  const goBack = useCallback(() => {
    if (step > 1) setStep((s) => s - 1);
    else navigation.goBack();
  }, [step, navigation]);

  const goNext = useCallback(() => {
    if (step < 3) {
      setStep((s) => s + 1);
    } else {
      // Dispatch correction and navigate back to BuildingProfile
      dispatch({
        type: 'SUBMIT_CORRECTION',
        payload: {
          id: `corr-${Date.now()}`,
          buildingId: route.params.buildingId,
          suggestedLabel: `${era} ${style}`.trim() || 'Unknown',
          reason: source,
          confidence:
            confidence === 'Not Sure'
              ? 'not-sure'
              : confidence === 'Fairly Sure'
              ? 'fairly-sure'
              : 'very-sure',
          submittedAt: new Date().toISOString(),
        },
      });
      navigation.navigate('BuildingProfile', {
        buildingId: route.params.buildingId,
      });
    }
  }, [step, navigation, dispatch, route.params.buildingId, era, style, source, confidence]);

  const ctaLabel =
    step === 1
      ? 'Next: Add Evidence →'
      : step === 2
      ? 'Next: Add Source →'
      : 'Submit Correction';

  return (
    <View style={styles.root}>
      {/* ---- Step indicator ---- */}
      <View style={styles.stepRow}>
        {[1, 2, 3].map((s) => (
          <React.Fragment key={s}>
            <View style={[styles.stepCircle, step >= s && styles.stepCircleActive]}>
              <Text style={[styles.stepNum, step >= s && styles.stepNumActive]}>{s}</Text>
            </View>
            {s < 3 && <View style={[styles.stepLine, step > s && styles.stepLineActive]} />}
          </React.Fragment>
        ))}
      </View>
      <View style={styles.stepLabels}>
        <Text style={[styles.stepLabel, step === 1 && styles.stepLabelActive]}>Style</Text>
        <Text style={[styles.stepLabel, step === 2 && styles.stepLabelActive]}>Evidence</Text>
        <Text style={[styles.stepLabel, step === 3 && styles.stepLabelActive]}>Source</Text>
      </View>

      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingBottom: insets.bottom + 100 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* ============================================================ */}
        {/*  STEP 1 — Correct the Style                                  */}
        {/* ============================================================ */}
        {step === 1 && (
          <View>
            <Text style={styles.heading}>Correct the Style</Text>

            <DropdownSelector
              label="Era"
              options={ERA_OPTIONS}
              value={era}
              onChange={setEra}
              placeholder="Select era..."
            />
            <DropdownSelector
              label="Style"
              options={STYLE_OPTIONS}
              value={style}
              onChange={setStyle}
              placeholder="Select style..."
            />
            <DropdownSelector
              label="Sub-style"
              options={[]}
              value={subStyle}
              onChange={setSubStyle}
              placeholder="Select sub-style..."
            />
          </View>
        )}

        {/* ============================================================ */}
        {/*  STEP 2 — Mark the Evidence                                  */}
        {/* ============================================================ */}
        {step === 2 && (
          <View>
            <Text style={styles.heading}>Mark the Evidence</Text>
            <Text style={styles.instruction}>
              Circle the feature that shaped your correction
            </Text>

            <View
              style={styles.photoContainer}
              onTouchEnd={(e) => {
                const { locationX, locationY } = e.nativeEvent;
                setCircles((prev) => [...prev, { x: locationX, y: locationY }]);
              }}
            >
              {/* Grey placeholder for building photo */}
              <View style={styles.photoPlaceholder} />

              {/* SVG overlay for circles */}
              <Svg style={StyleSheet.absoluteFill}>
                {circles.map((c, i) => (
                  <Circle
                    key={i}
                    cx={c.x}
                    cy={c.y}
                    r={30}
                    stroke={Colors.highlight}
                    strokeWidth={3}
                    fill="rgba(224,122,48,0.15)"
                  />
                ))}
              </Svg>
            </View>

            {circles.length > 0 && (
              <TouchableOpacity onPress={() => setCircles([])}>
                <Text style={styles.clearLink}>Clear all circles</Text>
              </TouchableOpacity>
            )}
          </View>
        )}

        {/* ============================================================ */}
        {/*  STEP 3 — Your Source                                        */}
        {/* ============================================================ */}
        {step === 3 && (
          <View>
            <Text style={styles.heading}>Your Source</Text>

            <TextInput
              style={styles.textInput}
              placeholder="How do you know? (optional)"
              placeholderTextColor={Colors.secondary}
              multiline
              value={source}
              onChangeText={setSource}
            />

            <Text style={styles.confLabel}>How confident are you?</Text>
            <View style={styles.confRow}>
              {CONFIDENCE_LEVELS.map((lvl) => {
                const active = lvl === confidence;
                return (
                  <TouchableOpacity
                    key={lvl}
                    style={[styles.confBtn, active && styles.confBtnActive]}
                    onPress={() => setConfidence(lvl)}
                  >
                    <Text style={[styles.confBtnText, active && styles.confBtnTextActive]}>
                      {lvl}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        )}
      </ScrollView>

      {/* ---- Bottom bar ---- */}
      <View style={[styles.bottomBar, { paddingBottom: insets.bottom + Spacing.md }]}>
        <View style={styles.bottomRow}>
          <TouchableOpacity style={styles.backBtn} onPress={goBack}>
            <Text style={styles.backBtnText}>← Back</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.nextBtn} activeOpacity={0.85} onPress={goNext}>
            <Text style={styles.nextBtnText}>{ctaLabel}</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

/* ------------------------------------------------------------------ */
/*  Styles                                                             */
/* ------------------------------------------------------------------ */
const STEP_SIZE = 32;

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },
  scroll: { paddingHorizontal: Spacing.md, paddingTop: Spacing.sm },

  /* Step indicator */
  stepRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: Spacing.md,
    paddingHorizontal: Spacing.xl,
  },
  stepCircle: {
    width: STEP_SIZE,
    height: STEP_SIZE,
    borderRadius: STEP_SIZE / 2,
    borderWidth: 2,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.card,
  },
  stepCircleActive: {
    borderColor: Colors.highlight,
    backgroundColor: Colors.highlight,
  },
  stepNum: {
    fontSize: FontSize.body,
    fontWeight: '700',
    color: Colors.secondary,
  },
  stepNumActive: {
    color: Colors.white,
  },
  stepLine: {
    flex: 1,
    height: 2,
    backgroundColor: Colors.border,
    marginHorizontal: Spacing.xs,
  },
  stepLineActive: {
    backgroundColor: Colors.highlight,
  },
  stepLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.xl - 4,
    marginTop: Spacing.xs,
    marginBottom: Spacing.md,
  },
  stepLabel: {
    fontSize: FontSize.small,
    color: Colors.secondary,
    fontWeight: '500',
    width: 70,
    textAlign: 'center',
  },
  stepLabelActive: {
    color: Colors.highlight,
    fontWeight: '700',
  },

  /* Headings */
  heading: {
    fontSize: FontSize.large,
    fontWeight: '800',
    color: Colors.charcoal,
    marginBottom: Spacing.md,
  },
  instruction: {
    fontSize: FontSize.body,
    color: Colors.secondary,
    marginBottom: Spacing.md,
    lineHeight: 20,
  },

  /* Step 2 — photo */
  photoContainer: {
    width: PHOTO_W,
    height: PHOTO_H,
    borderRadius: BorderRadius.medium,
    overflow: 'hidden',
    position: 'relative',
    marginBottom: Spacing.sm,
  },
  photoPlaceholder: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#D9D4CC',
  },
  clearLink: {
    fontSize: FontSize.small,
    color: Colors.highlight,
    fontWeight: '600',
    textAlign: 'right',
    marginBottom: Spacing.md,
  },

  /* Step 3 — source */
  textInput: {
    backgroundColor: Colors.card,
    borderRadius: BorderRadius.medium,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: Spacing.md,
    paddingVertical: 14,
    fontSize: FontSize.body,
    color: Colors.charcoal,
    minHeight: 90,
    textAlignVertical: 'top',
    marginBottom: Spacing.lg,
  },
  confLabel: {
    fontSize: FontSize.body,
    fontWeight: '600',
    color: Colors.charcoal,
    marginBottom: Spacing.sm,
  },
  confRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  confBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: BorderRadius.small,
    borderWidth: 2,
    borderColor: Colors.border,
    alignItems: 'center',
    backgroundColor: Colors.card,
  },
  confBtnActive: {
    borderColor: Colors.highlight,
    backgroundColor: 'rgba(224,122,48,0.1)',
  },
  confBtnText: {
    fontSize: FontSize.small,
    fontWeight: '600',
    color: Colors.secondary,
  },
  confBtnTextActive: {
    color: Colors.highlight,
  },

  /* Bottom bar */
  bottomBar: {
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
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  backBtn: {
    paddingVertical: 14,
    paddingHorizontal: Spacing.md,
    borderRadius: BorderRadius.medium,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  backBtnText: {
    fontSize: FontSize.body,
    fontWeight: '600',
    color: Colors.secondary,
  },
  nextBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: BorderRadius.medium,
    backgroundColor: Colors.charcoal,
    alignItems: 'center',
  },
  nextBtnText: {
    fontSize: FontSize.medium,
    fontWeight: '700',
    color: Colors.white,
  },
});
