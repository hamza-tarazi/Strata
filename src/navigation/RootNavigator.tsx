import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import type { RootStackParamList } from './types';

import BottomTabNavigator from './BottomTabNavigator';
import CameraScreen from '../screens/CameraScreen';

const Stack = createStackNavigator<RootStackParamList>();

interface RootNavigatorProps {
  isExpert?: boolean;
}

export default function RootNavigator({ isExpert = false }: RootNavigatorProps) {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Main">
        {() => <BottomTabNavigator isExpert={isExpert} />}
      </Stack.Screen>

      <Stack.Screen
        name="CameraModal"
        component={CameraScreen}
        options={{
          presentation: 'modal',
          cardStyleInterpolator: ({ current: { progress } }) => ({
            cardStyle: { opacity: progress },
          }),
        }}
      />
    </Stack.Navigator>
  );
}
