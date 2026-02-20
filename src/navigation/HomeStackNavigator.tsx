import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import type { HomeStackParamList } from './types';
import { Colors, FontSize } from '../theme';

import HomeScreen from '../screens/HomeScreen';
import BuildingProfileScreen from '../screens/BuildingProfileScreen';
import ModelSelectionScreen from '../screens/ModelSelectionScreen';
import ResultsScreen from '../screens/ResultsScreen';
import VerifyScreen from '../screens/VerifyScreen';
import CorrectionFlowScreen from '../screens/CorrectionFlowScreen';

const Stack = createStackNavigator<HomeStackParamList>();

export default function HomeStackNavigator() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: Colors.background, elevation: 0, shadowOpacity: 0 },
        headerTintColor: Colors.charcoal,
        headerTitleStyle: { fontSize: FontSize.medium, fontWeight: '700' },
        headerBackTitle: '',
        cardStyle: { backgroundColor: Colors.background },
      }}
    >
      <Stack.Screen
        name="Home"
        component={HomeScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="BuildingProfile"
        component={BuildingProfileScreen}
        options={{ title: 'Building Profile' }}
      />
      <Stack.Screen
        name="ModelSelection"
        component={ModelSelectionScreen}
        options={{ title: 'Select Model' }}
      />
      <Stack.Screen
        name="Results"
        component={ResultsScreen}
        options={{ title: 'Results' }}
      />
      <Stack.Screen
        name="Verify"
        component={VerifyScreen}
        options={{ title: 'Verify' }}
      />
      <Stack.Screen
        name="CorrectionFlow"
        component={CorrectionFlowScreen}
        options={{ title: 'Correction' }}
      />
    </Stack.Navigator>
  );
}
