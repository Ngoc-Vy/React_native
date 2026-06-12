import { NavigationContainer, NavigationIndependentTree } from '@react-navigation/native';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import AppSalesRoot from './AppSales';
import { initDatabase } from './database';

export default function KETTHUCMON() {
  const [dbReady, setDbReady] = useState(false);

  useEffect(() => {
    initDatabase(() => setDbReady(true));
  }, []);

  if (!dbReady) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#1A94FF" />
      </View>
    );
  }

  return (
    <NavigationIndependentTree>
      <NavigationContainer>
        <AppSalesRoot />
      </NavigationContainer>
    </NavigationIndependentTree>
  );
}
