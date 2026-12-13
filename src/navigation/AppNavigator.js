import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { colors } from '../constants/theme';
import useCart from '../hooks/useCart';
import ProductListScreen from '../screens/ProductListScreen';
import ProductDetailsScreen from '../screens/ProductDetailsScreen';
import ShoppingCartScreen from '../screens/ShoppingCartScreen';
const Stack = createNativeStackNavigator();
export default function AppNavigator() {
  const cart = useCart();
  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={({ navigation }) => ({
          headerStyle: { backgroundColor: '#fff' },
          headerTintColor: colors.text,
          headerTitleStyle: { fontWeight: '800' },
          headerRight: () => (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Shopping cart, ${cart.getCartCount()} items`}
              onPress={() => navigation.navigate('Cart')}
              style={styles.cart}
            >
              <Text style={styles.icon}>🛒</Text>
              {cart.getCartCount() > 0 ? (
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>{cart.getCartCount()}</Text>
                </View>
              ) : null}
            </Pressable>
          ),
        })}
      >
        <Stack.Screen
          name="Products"
          component={ProductListScreen}
          options={{ title: 'Product Explorer' }}
        />
        <Stack.Screen
          name="Details"
          component={ProductDetailsScreen}
          options={{ title: 'Product details' }}
        />
        <Stack.Screen
          name="Cart"
          component={ShoppingCartScreen}
          options={{ title: 'Shopping cart', headerRight: () => null }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
const styles = StyleSheet.create({
  cart: {
    padding: 6,
    minWidth: 44,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: { fontSize: 24 },
  badge: {
    position: 'absolute',
    right: 0,
    top: 0,
    backgroundColor: colors.primary,
    borderRadius: 10,
    minWidth: 19,
    height: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: { color: '#fff', fontSize: 11, fontWeight: '800' },
});
