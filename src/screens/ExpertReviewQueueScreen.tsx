import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  SafeAreaView,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { StackNavigationProp } from '@react-navigation/stack';
import { Colors, FontSize, Spacing, BorderRadius, CardShadow } from '../theme';
import { useAppContext } from '../services/AppContext';
import type { RootStackParamList } from '../navigation/types';

/* ------------------------------------------------------------------ */
/*  Mock data                                                          */
/* ------------------------------------------------------------------ */
interface ReviewItem {
  id: string;
  name: string;
  aiPrediction: string;
  confidence: number;
  flags: number;
  corrections: number;
}

const REVIEWS: ReviewItem[] = [
  {
    id: '1',
    name: '42 King Street',
    aiPrediction: 'Neoclassical',
    confidence: 54,
    flags: 3,
    corrections: 5,
  },
  {
    id: '2',
    name: '18 Queen Avenue',
    aiPrediction: 'Art Deco',
    confidence: 72,
    flags: 1,
    corrections: 2,
  },
  {
    id: '3',
    name: '7 Heritage Lane',
    aiPrediction: 'Victorian Gothic',
    confidence: 41,
    flags: 4,
    corrections: 7,
  },
  {
    id: '4',
    name: '99 Industrial Rd',
    aiPrediction: 'Brutalist',
    confidence: 63,
    flags: 2,
    corrections: 3,
  },
];

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */
export default function ExpertReviewQueueScreen() {
  const { state } = useAppContext();
  const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();

  // Navigation guard: redirect non-experts to Home
  useEffect(() => {
    if (state.currentUser.role !== 'expert') {
      Alert.alert(
        'Access Restricted',
        'Expert Review Mode is only available to verified experts.',
        [{ text: 'OK', onPress: () => navigation.navigate('Main', { screen: 'HomeTab', params: { screen: 'Home' } }) }],
      );
    }
  }, [state.currentUser.role, navigation]);

  const handleConfirm = (item: ReviewItem) =>
    Alert.alert('Confirmed', `You confirmed "${item.aiPrediction}" for ${item.name}.`);

  const handleOverride = (item: ReviewItem) =>
    Alert.alert(
      'Override',
      `Override "${item.aiPrediction}" for ${item.name}.\nCitation field is required.`,
    );

  const handleInspection = () =>
    Alert.alert('Inspection', 'Building flagged as Needs Physical Inspection.');

  /* ---- render helpers ---- */
  const renderItem = ({ item }: { item: ReviewItem }) => (
    <View style={styles.card}>
      {/* thumbnail placeholder */}
      <View style={styles.row}>
        <View style={styles.thumbnail}>
          <Text style={styles.thumbIcon}>🏛</Text>
        </View>

        <View style={styles.cardBody}>
          <Text style={styles.buildingName}>{item.name}</Text>
          <Text style={styles.aiLabel}>
            AI: {item.aiPrediction}{' '}
            <Text style={styles.confidence}>{item.confidence}%</Text>
          </Text>
          <Text style={styles.communityLine}>
            {item.flags} flag{item.flags !== 1 ? 's' : ''}, {item.corrections} correction
            {item.corrections !== 1 ? 's' : ''} submitted
          </Text>
        </View>
      </View>

      {/* action buttons */}
      <View style={styles.actions}>
        <TouchableOpacity
          style={[styles.actionBtn, styles.confirmBtn]}
          onPress={() => handleConfirm(item)}
          activeOpacity={0.8}
        >
          <Text style={styles.confirmText}>✓ Confirm</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.actionBtn, styles.overrideBtn]}
          onPress={() => handleOverride(item)}
          activeOpacity={0.8}
        >
          <Text style={styles.overrideText}>⌀ Override</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  /* ---- main render ---- */
  return (
    <SafeAreaView style={styles.safe}>
      {/* header banner */}
      <View style={styles.banner}>
        <Text style={styles.bannerText}>
          Expert Review Mode — J. Andrade · Local History Society
        </Text>
      </View>

      {/* title row with badge */}
      <View style={styles.titleRow}>
        <Text style={styles.heading}>Pending Review</Text>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>4 Flagged</Text>
        </View>
      </View>

      {/* review list */}
      <FlatList
        data={REVIEWS}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListFooterComponent={
          <>
            {/* physical inspection card */}
            <View style={styles.inspectionCard}>
              <TouchableOpacity
                style={styles.inspectionBtn}
                onPress={handleInspection}
                activeOpacity={0.8}
              >
                <Text style={styles.inspectionBtnText}>
                  ⚑ Mark as Needs Physical Inspection
                </Text>
              </TouchableOpacity>
            </View>

            {/* footer note */}
            <Text style={styles.footerNote}>
              Your decisions are logged with your name and appear permanently on each record.
              {'\n'}When overriding, citation field is required (source / documentation).
            </Text>
          </>
        }
      />
    </SafeAreaView>
  );
}

/* ------------------------------------------------------------------ */
/*  Styles                                                             */
/* ------------------------------------------------------------------ */
const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: Colors.background,
  },

  /* ---- banner ---- */
  banner: {
    backgroundColor: Colors.charcoal,
    paddingVertical: Spacing.sm + 2,
    paddingHorizontal: Spacing.md,
  },
  bannerText: {
    color: Colors.white,
    fontSize: FontSize.small,
    fontWeight: '600',
    textAlign: 'center',
  },

  /* ---- title row ---- */
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.sm,
  },
  heading: {
    fontSize: FontSize.heading,
    fontWeight: '700',
    color: Colors.charcoal,
  },
  badge: {
    backgroundColor: Colors.highlight,
    borderRadius: BorderRadius.small,
    paddingHorizontal: Spacing.sm + 2,
    paddingVertical: Spacing.xs,
    marginLeft: Spacing.sm,
  },
  badgeText: {
    color: Colors.white,
    fontSize: FontSize.small,
    fontWeight: '700',
  },

  /* ---- list ---- */
  listContent: {
    paddingHorizontal: Spacing.md,
    paddingBottom: Spacing.xl,
  },

  /* ---- card ---- */
  card: {
    backgroundColor: Colors.card,
    borderRadius: BorderRadius.medium,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    ...CardShadow,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  thumbnail: {
    width: 56,
    height: 56,
    borderRadius: BorderRadius.small,
    backgroundColor: '#EAE4DA',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.sm + 4,
  },
  thumbIcon: {
    fontSize: 24,
  },
  cardBody: {
    flex: 1,
  },
  buildingName: {
    fontSize: FontSize.medium,
    fontWeight: '700',
    color: Colors.charcoal,
    marginBottom: 2,
  },
  aiLabel: {
    fontSize: FontSize.body,
    color: Colors.charcoal,
    marginBottom: 2,
  },
  confidence: {
    fontWeight: '700',
    color: Colors.highlight,
  },
  communityLine: {
    fontSize: FontSize.small,
    color: Colors.secondary,
  },

  /* ---- action buttons ---- */
  actions: {
    flexDirection: 'row',
    marginTop: Spacing.sm + 4,
  },
  actionBtn: {
    flex: 1,
    paddingVertical: Spacing.sm + 2,
    borderRadius: BorderRadius.small,
    alignItems: 'center',
    justifyContent: 'center',
  },
  confirmBtn: {
    backgroundColor: Colors.success,
    marginRight: Spacing.sm,
  },
  confirmText: {
    color: Colors.white,
    fontSize: FontSize.body,
    fontWeight: '700',
  },
  overrideBtn: {
    backgroundColor: Colors.highlight,
  },
  overrideText: {
    color: Colors.white,
    fontSize: FontSize.body,
    fontWeight: '700',
  },

  /* ---- inspection card ---- */
  inspectionCard: {
    borderWidth: 1.5,
    borderColor: '#E8A0B0',
    borderRadius: BorderRadius.medium,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    backgroundColor: '#FFF5F7',
  },
  inspectionBtn: {
    alignItems: 'center',
  },
  inspectionBtnText: {
    fontSize: FontSize.medium,
    fontWeight: '700',
    color: '#C0506A',
  },

  /* ---- footer ---- */
  footerNote: {
    fontSize: FontSize.small,
    color: Colors.secondary,
    lineHeight: 18,
    textAlign: 'center',
    paddingHorizontal: Spacing.md,
    marginBottom: Spacing.lg,
  },
});
