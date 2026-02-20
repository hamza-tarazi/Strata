import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { RootNavigator } from './src/navigation';
import { AppProvider } from './src/services/AppContext';

/**
 * Toggle this flag to show the Expert tab.
 * In production this would come from auth / user context.
 */
const IS_EXPERT = false;

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <AppProvider>
        <NavigationContainer>
          <RootNavigator isExpert={IS_EXPERT} />
          <StatusBar style="dark" />
        </NavigationContainer>
      </AppProvider>
    </GestureHandlerRootView>
  );
}
