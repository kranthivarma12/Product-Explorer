import React from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, money } from '../constants/theme';
import useCart from '../hooks/useCart';
import { Button, Message, ProductImage } from '../components/Ui';
export default function ShoppingCartScreen({ navigation }) {
  const cart = useCart();
  const total = cart.getCartTotal();
  if (!cart.items.length)
    return (
      <SafeAreaView edges={['bottom']} style={styles.screen}>
        <Message
          title="ðŸ›’  Your cart is empty"
          description="Explore products and add something you like."
          action="Continue Shopping"
          onAction={() => navigation.navigate('Products')}
        />
      </SafeAreaView>
    );
  return (
    <SafeAreaView edges={['bottom']} style={styles.screen}>
      <FlatList
        data={cart.items}
        keyExtractor={item => String(item.id)}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <View style={styles.item}>
            <ProductImage uri={item.thumbnail} style={styles.image} />
            <View style={styles.details}>
              <Text numberOfLines={2} style={styles.title}>
                {item.title}
              </Text>
              <Text style={styles.unit}>{money(item.price)} each</Text>
              <Text style={styles.subtotal}>
                {money(item.price * item.quantity)}
              </Text>
              <View style={styles.controls}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Decrease ${item.title}`}
                  disabled={item.quantity <= 1}
                  onPress={() => cart.decreaseQuantity(item.id)}
                  style={[
                    styles.quantityButton,
                    item.quantity <= 1 && styles.inactive,
                  ]}
                >
                  <Text style={styles.quantityText}>âˆ’</Text>
                </Pressable>
                <Text style={styles.quantity}>{item.quantity}</Text>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Increase ${item.title}`}
                  disabled={item.quantity >= item.stock}
                  onPress={() => cart.increaseQuantity(item.id)}
                  style={[
                    styles.quantityButton,
                    item.quantity >= item.stock && styles.inactive,
                  ]}
                >
                  <Text style={styles.quantityText}>+</Text>
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Remove ${item.title}`}
                  onPress={() => cart.removeFromCart(item.id)}
                  style={styles.remove}
                >
                  <Text style={styles.removeText}>Remove</Text>
                </Pressable>
              </View>
            </View>
          </View>
        )}
      />
      <View style={styles.summary}>
        <Text style={styles.summaryTitle}>Cart summary</Text>
        <Text style={styles.line}>Unique products: {cart.items.length}</Text>
        <Text style={styles.line}>Item quantity: {cart.getCartCount()}</Text>
        <Text style={styles.line}>Subtotal: {money(total)}</Text>
        <Text style={styles.total}>Total: {money(total)}</Text>
        <Button
          title="Continue Shopping"
          onPress={() => navigation.navigate('Products')}
          style={styles.continue}
        />
      </View>
    </SafeAreaView>
  );
}
const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  list: { padding: 16 },
  item: {
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 12,
    marginBottom: 12,
    flexDirection: 'row',
    gap: 12,
  },
  image: { width: 90, height: 100, borderRadius: 8 },
  details: { flex: 1 },
  title: { color: colors.text, fontWeight: '700', fontSize: 15 },
  unit: { color: colors.muted, marginTop: 5 },
  subtotal: { color: colors.primary, fontWeight: '800', marginTop: 5 },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 9,
  },
  quantityButton: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
  },
  inactive: { opacity: 0.35 },
  quantityText: { color: colors.text, fontSize: 20 },
  quantity: { fontWeight: '700', color: colors.text },
  remove: { marginLeft: 'auto', padding: 8 },
  removeText: { color: colors.error, fontWeight: '700' },
  summary: {
    backgroundColor: '#fff',
    padding: 18,
    borderTopColor: colors.border,
    borderTopWidth: 1,
  },
  summaryTitle: {
    fontSize: 18,
    color: colors.text,
    fontWeight: '800',
    marginBottom: 8,
  },
  line: { color: colors.muted, marginBottom: 3 },
  total: { fontSize: 19, fontWeight: '800', color: colors.text, marginTop: 7 },
  continue: { marginTop: 12 },
});
