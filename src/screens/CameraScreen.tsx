import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Dimensions,
  Platform,
} from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { Colors, FontSize, Spacing, BorderRadius } from '../theme';

const { width: SCREEN_W, height: SCREEN_H } = Dimensions.get('window');
const FRAME_W = SCREEN_W * 0.78;
const FRAME_H = SCREEN_H * 0.45;

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */
type Quality = 'good' | 'bad';

interface Indicator {
  key: string;
  label: string;
  icon: string;   // emoji placeholder – swap for real icons later
  value: Quality;
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */
export default function CameraScreen() {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const [permission, requestPermission] = useCameraPermissions();
  const [flashOn, setFlashOn] = useState(false);
  const [tipsOpen, setTipsOpen] = useState(false);

  // Mock quality indicators
  const [indicators] = useState<Indicator[]>([
    { key: 'lighting', label: 'Lighting', icon: '☀️', value: 'good' },
    { key: 'angle', label: 'Angle', icon: '📐', value: 'good' },
    { key: 'blur', label: 'Blur', icon: '🔍', value: 'bad' },
    { key: 'distance', label: 'Distance', icon: '📏', value: 'good' },
  ]);

  const allGood = indicators.every((i) => i.value === 'good');

  const handleCapture = useCallback(() => {
    if (!allGood) return;
    // TODO: take picture
  }, [allGood]);

  /* ---- Permission not yet granted ---- */
  if (!permission) return <View style={styles.permissionScreen} />;

  if (!permission.granted) {
    return (
      <View style={styles.permissionScreen}>
        <Text style={styles.permTitle}>Camera access needed</Text>
        <Text style={styles.permBody}>
          Strata uses your camera to scan and identify buildings.
        </Text>
        <TouchableOpacity style={styles.permBtn} onPress={requestPermission}>
          <Text style={styles.permBtnText}>Grant Permission</Text>
        </TouchableOpacity>
      </View>
    );
  }

  /* ---- Main camera UI ---- */
  return (
    <View style={styles.root}>
      <CameraView
        style={StyleSheet.absoluteFill}
        facing="back"
        flash={flashOn ? 'on' : 'off'}
      />

      {/* Dark overlay with cutout */}
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        {/* Top */}
        <View style={[styles.overlay, { height: (SCREEN_H - FRAME_H) / 2 }]} />
        {/* Middle row */}
        <View style={{ flexDirection: 'row', height: FRAME_H }}>
          <View style={[styles.overlay, { width: (SCREEN_W - FRAME_W) / 2 }]} />
          {/* The transparent frame */}
          <View style={styles.frame}>
            {/* Corner accents */}
            <View style={[styles.corner, styles.cornerTL]} />
            <View style={[styles.corner, styles.cornerTR]} />
            <View style={[styles.corner, styles.cornerBL]} />
            <View style={[styles.corner, styles.cornerBR]} />
            <Text style={styles.frameLabel}>Align building to frame</Text>
          </View>
          <View style={[styles.overlay, { width: (SCREEN_W - FRAME_W) / 2 }]} />
        </View>
        {/* Bottom */}
        <View style={[styles.overlay, { flex: 1 }]} />
      </View>

      {/* ---- Close button (top-left) ---- */}
      <TouchableOpacity
        style={[styles.closeBtn, { top: insets.top + Spacing.sm }]}
        onPress={() => navigation.goBack()}
      >
        <Text style={styles.closeBtnText}>✕</Text>
      </TouchableOpacity>

      {/* ---- Quality indicators (left side) ---- */}
      <View style={[styles.indicators, { top: (SCREEN_H - FRAME_H) / 2 + 12 }]}>
        {indicators.map((ind) => {
          const isGood = ind.value === 'good';
          return (
            <View
              key={ind.key}
              style={[styles.pill, isGood ? styles.pillGood : styles.pillBad]}
            >
              <Text style={styles.pillIcon}>{ind.icon}</Text>
              <Text style={[styles.pillLabel, isGood ? styles.pillLabelGood : styles.pillLabelBad]}>
                {ind.label}
              </Text>
            </View>
          );
        })}
      </View>

      {/* ---- Bottom controls ---- */}
      <View style={[styles.bottomBar, { paddingBottom: insets.bottom + Spacing.md }]}>
        {/* Tips drawer */}
        <TouchableOpacity
          style={styles.tipsBar}
          onPress={() => setTipsOpen((o) => !o)}
          activeOpacity={0.8}
        >
          <Text style={styles.tipsTitle}>
            {tipsOpen ? '▾' : '▸'} Tips for a better scan
          </Text>
        </TouchableOpacity>

        {tipsOpen && (
          <View style={styles.tipsBody}>
            <Text style={styles.tipItem}>• Stand 3–5 meters from the building</Text>
            <Text style={styles.tipItem}>• Keep the phone steady & level</Text>
            <Text style={styles.tipItem}>• Avoid harsh shadows or backlighting</Text>
            <Text style={styles.tipItem}>• Include the full façade in the frame</Text>
          </View>
        )}

        {/* Capture row: Library — Shutter — Flash */}
        <View style={styles.captureRow}>
          {/* Library */}
          <TouchableOpacity style={styles.sideBtn}>
            <Text style={styles.sideBtnIcon}>🖼️</Text>
            <Text style={styles.sideBtnLabel}>Library</Text>
          </TouchableOpacity>

          {/* Capture */}
          <TouchableOpacity
            style={[styles.captureBtn, !allGood && styles.captureBtnDisabled]}
            activeOpacity={allGood ? 0.7 : 1}
            onPress={handleCapture}
          >
            <View
              style={[styles.captureInner, !allGood && styles.captureInnerDisabled]}
            />
          </TouchableOpacity>

          {/* Flash */}
          <TouchableOpacity
            style={styles.sideBtn}
            onPress={() => setFlashOn((f) => !f)}
          >
            <Text style={styles.sideBtnIcon}>{flashOn ? '⚡' : '⚡'}</Text>
            <Text style={[styles.sideBtnLabel, flashOn && { color: Colors.highlight }]}>
              {flashOn ? 'On' : 'Off'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

/* ------------------------------------------------------------------ */
/*  Styles                                                             */
/* ------------------------------------------------------------------ */
const CORNER_LEN = 28;
const CORNER_W = 3;

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#000' },

  /* Overlay */
  overlay: { backgroundColor: 'rgba(0,0,0,0.55)' },

  /* Frame */
  frame: {
    width: FRAME_W,
    height: FRAME_H,
    justifyContent: 'center',
    alignItems: 'center',
  },
  frameLabel: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: FontSize.body,
    fontWeight: '600',
    letterSpacing: 0.5,
  },

  /* Corner accents */
  corner: {
    position: 'absolute',
    width: CORNER_LEN,
    height: CORNER_LEN,
  },
  cornerTL: {
    top: 0,
    left: 0,
    borderTopWidth: CORNER_W,
    borderLeftWidth: CORNER_W,
    borderColor: Colors.white,
    borderTopLeftRadius: 6,
  },
  cornerTR: {
    top: 0,
    right: 0,
    borderTopWidth: CORNER_W,
    borderRightWidth: CORNER_W,
    borderColor: Colors.white,
    borderTopRightRadius: 6,
  },
  cornerBL: {
    bottom: 0,
    left: 0,
    borderBottomWidth: CORNER_W,
    borderLeftWidth: CORNER_W,
    borderColor: Colors.white,
    borderBottomLeftRadius: 6,
  },
  cornerBR: {
    bottom: 0,
    right: 0,
    borderBottomWidth: CORNER_W,
    borderRightWidth: CORNER_W,
    borderColor: Colors.white,
    borderBottomRightRadius: 6,
  },

  /* Close */
  closeBtn: {
    position: 'absolute',
    left: Spacing.md,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(0,0,0,0.45)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeBtnText: {
    color: Colors.white,
    fontSize: 18,
    fontWeight: '700',
  },

  /* Indicators */
  indicators: {
    position: 'absolute',
    left: Spacing.md,
    gap: Spacing.sm,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: BorderRadius.large,
    gap: 5,
  },
  pillGood: { backgroundColor: 'rgba(61,175,110,0.22)' },
  pillBad: { backgroundColor: 'rgba(224,122,48,0.22)' },
  pillIcon: { fontSize: 13 },
  pillLabel: { fontSize: FontSize.small, fontWeight: '600' },
  pillLabelGood: { color: Colors.success },
  pillLabelBad: { color: Colors.highlight },

  /* Bottom bar */
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingTop: Spacing.md,
  },

  /* Tips */
  tipsBar: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.sm,
  },
  tipsTitle: {
    color: 'rgba(255,255,255,0.75)',
    fontSize: FontSize.body,
    fontWeight: '600',
  },
  tipsBody: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.md,
    gap: 4,
  },
  tipItem: {
    color: 'rgba(255,255,255,0.6)',
    fontSize: FontSize.small,
    lineHeight: 18,
  },

  /* Capture row */
  captureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-evenly',
    paddingVertical: Spacing.md,
  },

  /* Side buttons */
  sideBtn: { alignItems: 'center', width: 56 },
  sideBtnIcon: { fontSize: 22 },
  sideBtnLabel: {
    color: Colors.white,
    fontSize: FontSize.small,
    marginTop: 4,
    fontWeight: '500',
  },

  /* Capture button */
  captureBtn: {
    width: 72,
    height: 72,
    borderRadius: 36,
    borderWidth: 4,
    borderColor: Colors.highlight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  captureBtnDisabled: {
    borderColor: 'rgba(255,255,255,0.25)',
  },
  captureInner: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Colors.highlight,
  },
  captureInnerDisabled: {
    backgroundColor: 'rgba(255,255,255,0.18)',
  },

  /* Permission screen */
  permissionScreen: {
    flex: 1,
    backgroundColor: Colors.charcoal,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.xl,
  },
  permTitle: {
    color: Colors.white,
    fontSize: FontSize.large,
    fontWeight: '700',
    marginBottom: Spacing.sm,
  },
  permBody: {
    color: Colors.secondary,
    fontSize: FontSize.body,
    textAlign: 'center',
    marginBottom: Spacing.lg,
  },
  permBtn: {
    backgroundColor: Colors.highlight,
    paddingVertical: Spacing.sm + 2,
    paddingHorizontal: Spacing.lg,
    borderRadius: BorderRadius.small,
  },
  permBtnText: {
    color: Colors.white,
    fontSize: FontSize.medium,
    fontWeight: '600',
  },
});
