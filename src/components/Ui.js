import React, { useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, money } from '../constants/theme';
export function Button({ title, onPress, disabled, style }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      disabled={disabled}
      onPress={onPress}
      style={[styles.button, disabled && styles.disabled, style]}
    >
      <Text style={styles.buttonText}>{title}</Text>
    </Pressable>
  );
}
export function ProductImage({ uri, style }) {
  const [failed, setFailed] = useState(false);
  return uri && !failed ? (
    <Image
      source={{ uri }}
      resizeMode="contain"
      onError={() => setFailed(true)}
      style={[styles.image, style]}
    />
  ) : (
    <View style={[styles.image, styles.placeholder, style]}>
      <Text style={styles.placeholderText}>Image unavailable</Text>
    </View>
  );
}
export function Message({ title, description, action, onAction }) {
  return (
    <View style={styles.message}>
      <Text style={styles.messageTitle}>{title}</Text>
      <Text style={styles.muted}>{description}</Text>
      {action ? (
        <Button
          title={action}
          onPress={onAction}
          style={styles.messageButton}
        />
      ) : null}
    </View>
  );
}
export function ProductCard({ product, onPress, width }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`View ${product.title}`}
      onPress={onPress}
      style={[styles.card, { width }]}
    >
      <ProductImage uri={product.thumbnail} style={styles.cardImage} />
      {Number(product.discountPercentage) > 0 ? (
        <Text style={styles.discount}>
          −{Math.round(product.discountPercentage)}%
        </Text>
      ) : null}
      <View style={styles.cardBody}>
        <Text numberOfLines={2} style={styles.title}>
          {product.title}
        </Text>
        <Text style={styles.price}>{money(product.price)}</Text>
        <Text style={styles.muted}>
          ★ {Number(product.rating || 0).toFixed(1)} ·{' '}
          {product.stock > 0 ? 'In stock' : 'Out of stock'}
        </Text>
      </View>
    </Pressable>
  );
}
const styles = StyleSheet.create({
  button: {
    backgroundColor: colors.primary,
    borderRadius: 12,
    minHeight: 48,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 18,
  },
  disabled: { backgroundColor: '#A5B4FC' },
  buttonText: { color: '#fff', fontWeight: '700', fontSize: 15 },
  image: { backgroundColor: '#EEF2FF' },
  placeholder: { justifyContent: 'center', alignItems: 'center' },
  placeholderText: { color: colors.muted, fontSize: 12 },
  message: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 30,
    flexGrow: 1,
  },
  messageTitle: {
    color: colors.text,
    fontWeight: '700',
    fontSize: 19,
    marginBottom: 7,
    textAlign: 'center',
  },
  muted: { color: colors.muted, fontSize: 12 },
  messageButton: { marginTop: 18 },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 14,
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.07,
    shadowRadius: 8,
  },
  cardImage: { width: '100%', height: 150 },
  discount: {
    position: 'absolute',
    top: 9,
    left: 9,
    backgroundColor: colors.error,
    color: '#fff',
    fontSize: 11,
    fontWeight: '700',
    paddingHorizontal: 7,
    paddingVertical: 4,
    borderRadius: 6,
  },
  cardBody: { padding: 11, minHeight: 105, justifyContent: 'space-between' },
  title: { fontSize: 14, fontWeight: '600', color: colors.text, minHeight: 36 },
  price: { color: colors.primary, fontWeight: '800', fontSize: 17 },
});
