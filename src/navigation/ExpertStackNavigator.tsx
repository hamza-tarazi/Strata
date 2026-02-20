import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import type { ExpertStackParamList } from './types';
import { Colors, FontSize } from '../theme';

import ExpertReviewQueueScreen from '../screens/ExpertReviewQueueScreen';

const Stack = createStackNavigator<ExpertStackParamList>();

export default function ExpertStackNavigator() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: Colors.background, elevation: 0, shadowOpacity: 0 },
        headerTintColor: Colors.charcoal,
        headerTitleStyle: { fontSize: FontSize.medium, fontWeight: '700' },
        cardStyle: { backgroundColor: Colors.background },
      }}
    >
      <Stack.Screen
        name="ExpertReviewQueue"
        component={ExpertReviewQueueScreen}
        options={{ title: 'Expert Reviews' }}
      />
    </Stack.Navigator>
  );
}
