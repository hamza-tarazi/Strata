import React from 'react';
import { View, Text, Image, StyleSheet, TouchableOpacity } from 'react-native';
import { Colors, FontSize, Spacing, BorderRadius, CardShadow } from '../theme';

export interface BuildingData {
  id: string;
  label: string;
  status: 'Verified' | 'Needs Review';
  confidence: number;
  stories: number;
  imageUri?: string;
  name?: string;
}

interface BuildingCardProps {
  building: BuildingData;
  onPress: (id: string) => void;
}

export default function BuildingCard({ building, onPress }: BuildingCardProps) {
  const isVerified = building.status === 'Verified';

  return (
    <TouchableOpacity
      style={styles.card}
      activeOpacity={0.85}
      onPress={() => onPress(building.id)}
    >
      {/* Image or placeholder */}
      <View style={styles.imageWrapper}>
        {building.imageUri ? (
          <Image
            source={{ uri: building.imageUri }}
            style={styles.image}
            resizeMode="cover"
          />
        ) : (
          <View style={styles.imagePlaceholder}>
            <Text style={styles.placeholderIcon}>🏛</Text>
          </View>
        )}
        {/* Gradient-like overlay at bottom of image */}
        <View style={styles.imageOverlay} />
        {/* AI label on the image */}
        <View style={styles.aiChip}>
          <Text style={styles.aiChipText}>AI</Text>
        </View>
      </View>

      <View style={styles.body}>
        {/* Building name */}
        {building.name && (
          <Text style={styles.buildingName} numberOfLines={1}>
            {building.name}
          </Text>
        )}

        {/* Top row: label + badge */}
        <View style={styles.topRow}>
          <Text style={styles.label} numberOfLines={1}>
            {building.label}
          </Text>
          <View style={[styles.badge, isVerified ? styles.badgeVerified : styles.badgeReview]}>
            <Text style={[styles.badgeText, isVerified ? styles.badgeTextVerified : styles.badgeTextReview]}>
              {building.status}
            </Text>
          </View>
        </View>

        {/* Bottom row: confidence + stories */}
        <View style={styles.bottomRow}>
          <Text style={styles.meta}>{building.confidence}% conf</Text>
          <Text style={styles.meta}>
            {building.stories} {building.stories === 1 ? 'story' : 'stories'}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.card,
    borderRadius: BorderRadius.medium,
    marginHorizontal: Spacing.md,
    marginBottom: Spacing.md,
    overflow: 'hidden',
    ...CardShadow,
  },
  imageWrapper: {
    height: 170,
    position: 'relative',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  imagePlaceholder: {
    width: '100%',
    height: '100%',
    backgroundColor: '#D9D4CC',
    alignItems: 'center',
    justifyContent: 'center',
  },
  placeholderIcon: {
    fontSize: 40,
    opacity: 0.4,
  },
  imageOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 50,
    backgroundColor: 'rgba(0,0,0,0.15)',
  },
  aiChip: {
    position: 'absolute',
    top: Spacing.sm,
    left: Spacing.sm,
    backgroundColor: 'rgba(224,122,48,0.9)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  aiChipText: {
    color: Colors.white,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1,
  },
  body: {
    padding: Spacing.md,
  },
  buildingName: {
    fontSize: FontSize.body,
    fontWeight: '600',
    color: Colors.secondary,
    marginBottom: 2,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.sm,
  },
  label: {
    flex: 1,
    fontSize: FontSize.medium,
    fontWeight: '700',
    color: Colors.charcoal,
    marginRight: Spacing.sm,
  },
  badge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 3,
    borderRadius: BorderRadius.small,
  },
  badgeVerified: {
    backgroundColor: 'rgba(61,175,110,0.12)',
  },
  badgeReview: {
    backgroundColor: 'rgba(224,122,48,0.12)',
  },
  badgeText: {
    fontSize: FontSize.small,
    fontWeight: '600',
  },
  badgeTextVerified: {
    color: Colors.success,
  },
  badgeTextReview: {
    color: Colors.highlight,
  },
  bottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  meta: {
    fontSize: FontSize.small,
    color: Colors.secondary,
  },
});
