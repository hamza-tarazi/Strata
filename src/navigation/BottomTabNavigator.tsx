import React from 'react';
import { View, TouchableOpacity, StyleSheet, Platform } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useNavigation } from '@react-navigation/native';
import type { StackNavigationProp } from '@react-navigation/stack';
import { Colors, Spacing } from '../theme';

import HomeStackNavigator from './HomeStackNavigator';
import ExpertStackNavigator from './ExpertStackNavigator';
import MapScreen from '../screens/MapScreen';
import ProfileScreen from '../screens/ProfileScreen';

import type { BottomTabParamList, RootStackParamList } from './types';

const Tab = createBottomTabNavigator<BottomTabParamList>();

/* ------------------------------------------------------------------ */
/*  Dummy component for the Camera tab (never actually renders)        */
/* ------------------------------------------------------------------ */
function CameraTabPlaceholder() {
  return null;
}

/* ------------------------------------------------------------------ */
/*  Floating camera button rendered in the centre of the tab bar       */
/* ------------------------------------------------------------------ */
function CameraButton() {
  const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();

  return (
    <TouchableOpacity
      style={styles.cameraButton}
      onPress={() => navigation.navigate('CameraModal')}
      activeOpacity={0.8}
    >
      <View style={styles.cameraInner}>
        {/* Replace with an icon later — using a simple "◉" for now */}
        <View style={styles.cameraDot} />
      </View>
    </TouchableOpacity>
  );
}

/* ------------------------------------------------------------------ */
/*  Props                                                              */
/* ------------------------------------------------------------------ */
interface BottomTabNavigatorProps {
  isExpert?: boolean;
}

/* ------------------------------------------------------------------ */
/*  Bottom Tab Navigator                                               */
/* ------------------------------------------------------------------ */
export default function BottomTabNavigator({ isExpert = false }: BottomTabNavigatorProps) {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: Colors.highlight,
        tabBarInactiveTintColor: Colors.secondary,
        tabBarStyle: {
          backgroundColor: Colors.card,
          borderTopColor: Colors.border,
          height: Platform.OS === 'ios' ? 88 : 64,
          paddingBottom: Platform.OS === 'ios' ? 28 : 8,
          paddingTop: 8,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
        },
      }}
    >
      <Tab.Screen
        name="HomeTab"
        component={HomeStackNavigator}
        options={{ tabBarLabel: 'Home' }}
      />

      <Tab.Screen
        name="MapTab"
        component={MapScreen}
        options={{ tabBarLabel: 'Map' }}
      />

      {/* Camera — centre floating button, never renders a screen */}
      <Tab.Screen
        name="CameraTab"
        component={CameraTabPlaceholder}
        options={{
          tabBarLabel: () => null,
          tabBarButton: () => <CameraButton />,
        }}
        listeners={{
          tabPress: (e) => {
            e.preventDefault(); // prevent default tab navigation
          },
        }}
      />

      <Tab.Screen
        name="ProfileTab"
        component={ProfileScreen}
        options={{ tabBarLabel: 'Profile' }}
      />

      {/* Expert tab — only visible when user has expert role */}
      {isExpert && (
        <Tab.Screen
          name="ExpertTab"
          component={ExpertStackNavigator}
          options={{ tabBarLabel: 'Expert' }}
        />
      )}
    </Tab.Navigator>
  );
}

/* ------------------------------------------------------------------ */
/*  Styles                                                             */
/* ------------------------------------------------------------------ */
const BUTTON_SIZE = 56;

const styles = StyleSheet.create({
  cameraButton: {
    top: -20,
    width: BUTTON_SIZE,
    height: BUTTON_SIZE,
    borderRadius: BUTTON_SIZE / 2,
    backgroundColor: Colors.highlight,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: Colors.highlight,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
    elevation: 6,
  },
  cameraInner: {
    width: BUTTON_SIZE - 8,
    height: BUTTON_SIZE - 8,
    borderRadius: (BUTTON_SIZE - 8) / 2,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  cameraDot: {
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: Colors.white,
  },
});
