// Main App Navigation
import { Ionicons } from '@expo/vector-icons';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

// Context
import { AppProvider } from '../context/AppContext';

// Screens
import AccountScreen from '../screens/AccountScreen';
import AddressScreen from '../screens/AddressScreen';
import AdminDashboardScreen from '../screens/AdminDashboardScreen';
import AssistantScreen from '../screens/AssistantScreen';
import CartScreen from '../screens/CartScreen';
import CategoriesScreen from '../screens/CategoriesScreen';
import CategoryManagementScreen from '../screens/CategoryManagementScreen';
import CheckoutScreen from '../screens/CheckoutScreen';
import HomeScreen from '../screens/HomeScreen';
import LoginScreen from '../screens/LoginScreen';
import OrderHistoryScreen from '../screens/OrderHistoryScreen';
import OrderManagementScreen from '../screens/OrderManagementScreen';
import ProductDetailScreen from '../screens/ProductDetailScreen';
import ProductManagementScreen from '../screens/ProductManagementScreen';
import ProfileInfoScreen from '../screens/ProfileInfoScreen';
import SearchScreen from '../screens/SearchScreen';
import SignupScreen from '../screens/SignupScreen';
import UserManagementScreen from '../screens/UserManagementScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

const BLUE   = '#1A94FF';
const ACTIVE = BLUE;
const INACTIVE = '#999';

// User Bottom Tab Navigator
function UserTabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={{
        tabBarActiveTintColor: ACTIVE,
        tabBarInactiveTintColor: INACTIVE,
        headerShown: false,
        tabBarStyle: {
          borderTopWidth: 1,
          borderTopColor: '#F0F0F0',
          elevation: 8,
          paddingTop: 6,
          paddingBottom: 8,
          height: 62,
          backgroundColor: '#fff',
        },
        tabBarLabelStyle: {
          fontSize: 10,
          marginTop: 2,
          fontWeight: '500',
        },
      }}
    >
      <Tab.Screen
        name="Trang chủ"
        component={HomeScreen}
        options={{
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons
              name={focused ? 'home' : 'home-outline'}
              size={size}
              color={color}
            />
          ),
        }}
      />
      <Tab.Screen
        name="Danh mục"
        component={CategoriesScreen}
        options={{
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons
              name={focused ? 'apps' : 'apps-outline'}
              size={size}
              color={color}
            />
          ),
        }}
      />
      <Tab.Screen
        name="Trợ lý"
        component={AssistantScreen}
        options={{
          tabBarIcon: ({ color, size, focused }) => (
            <View style={tabStyles.assistantIconWrap}>
              <Ionicons
                name={focused ? 'sparkles' : 'sparkles-outline'}
                size={size + 2}
                color={focused ? '#fff' : color}
              />
            </View>
          ),
          tabBarLabel: ({ color }) => (
            <Text style={[tabStyles.assistantLabel, { color }]}>Trợ lý</Text>
          ),
        }}
      />
      <Tab.Screen
        name="Giỏ hàng"
        component={CartScreen}
        options={{
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons
              name={focused ? 'cart' : 'cart-outline'}
              size={size}
              color={color}
            />
          ),
        }}
      />
      <Tab.Screen
        name="Tài khoản"
        component={AccountScreen}
        options={{
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons
              name={focused ? 'person-circle' : 'person-circle-outline'}
              size={size}
              color={color}
            />
          ),
        }}
      />
    </Tab.Navigator>
  );
}

const tabStyles = StyleSheet.create({
  assistantIconWrap: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: BLUE,
    justifyContent: 'center', alignItems: 'center',
    marginBottom: -4,
  },
  assistantLabel: {
    fontSize: 10, marginTop: 2, fontWeight: '600',
  },
});

// Main Stack Navigator
function MainStackNavigator() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
      }}
    >
      {/* User Screens */}
      <Stack.Screen name="Main" component={UserTabNavigator} />
      <Stack.Screen name="Cart" component={CartScreen} />
      <Stack.Screen name="ProductDetail" component={ProductDetailScreen} />
      <Stack.Screen name="Search" component={SearchScreen} />
      <Stack.Screen name="Checkout" component={CheckoutScreen} />
      <Stack.Screen name="Address" component={AddressScreen} />
      <Stack.Screen name="OrderHistory" component={OrderHistoryScreen} />
      <Stack.Screen name="ProfileInfo" component={ProfileInfoScreen} />
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="Signup" component={SignupScreen} />

      {/* Admin Screens */}
      <Stack.Screen name="AdminDashboard" component={AdminDashboardScreen} />
      <Stack.Screen name="UserManagement" component={UserManagementScreen} />
      <Stack.Screen name="CategoryManagement" component={CategoryManagementScreen} />
      <Stack.Screen name="ProductManagement" component={ProductManagementScreen} />
      <Stack.Screen name="OrderManagement" component={OrderManagementScreen} />
    </Stack.Navigator>
  );
}

// Root Component
export default function AppSalesRoot() {
  return (
    <AppProvider>
      <MainStackNavigator />
    </AppProvider>
  );
}
