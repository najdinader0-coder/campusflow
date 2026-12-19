import { DefaultTheme, NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { CartScreen } from '../screens/app/CartScreen';
import { CheckoutScreen } from '../screens/app/CheckoutScreen';
import { HomeScreen } from '../screens/app/HomeScreen';
import { OrdersScreen } from '../screens/app/OrdersScreen';
import { PrintingScreen } from '../screens/app/PrintingScreen';
import { ProductScreen } from '../screens/app/ProductScreen';
import { ProfileScreen } from '../screens/app/ProfileScreen';
import { StoreScreen } from '../screens/app/StoreScreen';
import { TrackingScreen } from '../screens/app/TrackingScreen';
import { WalletScreen } from '../screens/app/WalletScreen';
import { LoginScreen } from '../screens/auth/LoginScreen';
import { RegisterScreen } from '../screens/auth/RegisterScreen';
import { WelcomeScreen } from '../screens/auth/WelcomeScreen';
import { useApp } from '../state/AppContext';
import { blurWebFocus } from '../services/accessibility';
import { colors } from '../theme';
import type { AppStackParamList, AppTabParamList, AuthStackParamList } from '../types/navigation';
const AuthStack = createNativeStackNavigator<AuthStackParamList>();
const AppStack = createNativeStackNavigator<AppStackParamList>();
const Tabs = createBottomTabNavigator<AppTabParamList>();
const theme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: colors.canvas,
    card: colors.surface,
    text: colors.ink,
    border: colors.line,
    primary: colors.forest,
  },
};
function MainTabs() {
  return (
    <Tabs.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.forest,
        tabBarInactiveTintColor: colors.muted,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.line,
          height: 66,
          paddingTop: 6,
        },
        tabBarLabelStyle: { fontSize: 11, fontWeight: '700', paddingBottom: 5 },
        tabBarIcon: ({ color, size, focused }) => (
          <Ionicons color={color} name={focused ? 'home' : 'home-outline'} size={size} />
        ),
      }}
    >
      <Tabs.Screen
        name="Home"
        component={HomeScreen}
        options={{
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons color={color} name={focused ? 'home' : 'home-outline'} size={size} />
          ),
        }}
      />
      <Tabs.Screen
        name="Orders"
        component={OrdersScreen}
        options={{
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons color={color} name={focused ? 'receipt' : 'receipt-outline'} size={size} />
          ),
        }}
      />
      <Tabs.Screen
        name="Wallet"
        component={WalletScreen}
        options={{
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons color={color} name={focused ? 'wallet' : 'wallet-outline'} size={size} />
          ),
        }}
      />
      <Tabs.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons color={color} name={focused ? 'person' : 'person-outline'} size={size} />
          ),
        }}
      />
    </Tabs.Navigator>
  );
}
function AppFlow() {
  return (
    <AppStack.Navigator
      screenOptions={{
        headerBackTitle: 'Back',
        headerTintColor: colors.forest,
        headerStyle: { backgroundColor: colors.canvas },
        headerTitleStyle: { color: colors.ink },
      }}
    >
      <AppStack.Screen name="Tabs" component={MainTabs} options={{ headerShown: false }} />
      <AppStack.Screen name="Store" component={StoreScreen} options={{ title: 'Store menu' }} />
      <AppStack.Screen name="Product" component={ProductScreen} options={{ title: 'Product' }} />
      <AppStack.Screen name="Printing" component={PrintingScreen} options={{ title: 'Print Lab' }} />
      <AppStack.Screen name="Cart" component={CartScreen} options={{ title: 'Cart' }} />
      <AppStack.Screen name="Checkout" component={CheckoutScreen} options={{ title: 'Checkout' }} />
      <AppStack.Screen name="Tracking" component={TrackingScreen} options={{ title: 'Track order' }} />
    </AppStack.Navigator>
  );
}
export function AppNavigator() {
  const { isHydrating, user, hasSeenWelcome } = useApp();
  if (isHydrating)
    return (
      <View style={styles.loader}>
        <ActivityIndicator color={colors.forest} size="large" />
      </View>
    );
  return (
    <NavigationContainer onStateChange={blurWebFocus} theme={theme}>
      {user ? (
        <AppFlow />
      ) : (
        <AuthStack.Navigator
          screenOptions={{ headerShown: false }}
          initialRouteName={hasSeenWelcome ? 'Login' : 'Welcome'}
        >
          <AuthStack.Screen name="Welcome" component={WelcomeScreen} />
          <AuthStack.Screen name="Login" component={LoginScreen} />
          <AuthStack.Screen name="Register" component={RegisterScreen} />
        </AuthStack.Navigator>
      )}
    </NavigationContainer>
  );
}
const styles = StyleSheet.create({
  loader: { alignItems: 'center', backgroundColor: colors.canvas, flex: 1, justifyContent: 'center' },
});
