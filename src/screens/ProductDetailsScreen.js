import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, money, categoryName } from '../constants/theme';
import { getProductById } from '../services/productApi';
import useCart from '../hooks/useCart';
import { Button, Message, ProductImage } from '../components/Ui';
export default function ProductDetailsScreen({ route }) {
  const [product, setProduct] = useState(null),
    [loading, setLoading] = useState(true),
    [error, setError] = useState(''),
    [attempt, setAttempt] = useState(0);
  const { width } = useWindowDimensions();
  const cart = useCart();
  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError('');
    getProductById(route.params.id, { signal: controller.signal })
      .then(setProduct)
      .catch(e => {
        if (e.name !== 'AbortError') setError(e.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [route.params.id, attempt]);
  if (loading)
    return (
      <ActivityIndicator
        size="large"
        color={colors.primary}
        style={styles.center}
      />
    );
  if (error)
    return (
      <Message
        title="Could not load product"
        description={error}
        action="Retry"
        onAction={() => setAttempt(value => value + 1)}
      />
    );
  if (!product) return null;
  const inCart = cart.items.find(item => item.id === product.id)?.quantity || 0;
  const stock = Math.max(0, Number(product.stock) || 0);
  const add = () => {
    if (inCart >= stock) {
      Alert.alert('Stock limit reached', `Only ${stock} available.`);
      return;
    }
    cart.addToCart(product);
    Alert.alert('Added to cart', `${product.title} was added.`);
  };
  return (
    <SafeAreaView edges={['bottom']} style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content}>
        <ProductImage
          uri={product.thumbnail}
          style={[styles.hero, { height: Math.min(width, 360) }]}
        />
        {Array.isArray(product.images) && product.images.length > 0 ? (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.gallery}
          >
            {product.images.map((uri, index) => (
              <ProductImage
                key={`${uri}-${index}`}
                uri={uri}
                style={styles.thumb}
              />
            ))}
          </ScrollView>
        ) : null}
        <View style={styles.body}>
          <Text style={styles.category}>{categoryName(product.category)}</Text>
          <Text style={styles.title}>{product.title}</Text>
          {product.brand ? (
            <Text style={styles.muted}>by {product.brand}</Text>
          ) : null}
          <View style={styles.priceRow}>
            <Text style={styles.price}>{money(product.price)}</Text>
            {product.discountPercentage > 0 ? (
              <Text style={styles.discount}>
                {Math.round(product.discountPercentage)}% off
              </Text>
            ) : null}
          </View>
          <Text style={styles.rating}>
            ★ {Number(product.rating || 0).toFixed(1)} ·{' '}
            {product.reviews?.length || 0} reviews
          </Text>
          <Text
            style={[
              styles.stock,
              { color: stock > 0 ? colors.success : colors.error },
            ]}
          >
            {stock > 0
              ? `${
                  product.availabilityStatus || 'In stock'
                } · ${stock} available`
              : 'Out of stock'}
          </Text>
          <Text style={styles.section}>Description</Text>
          <Text style={styles.description}>
            {product.description || 'No description available.'}
          </Text>
          {product.reviews?.length > 0 ? (
            <>
              <Text style={styles.section}>Reviews</Text>
              {product.reviews.map((review, index) => (
                <View key={index} style={styles.review}>
                  <Text style={styles.reviewTitle}>
                    ★ {review.rating} · {review.reviewerName || 'Customer'}
                  </Text>
                  <Text style={styles.description}>{review.comment}</Text>
                </View>
              ))}
            </>
          ) : null}
        </View>
      </ScrollView>
      <View style={styles.action}>
        <Button
          title={
            stock === 0
              ? 'Out of Stock'
              : inCart >= stock
              ? 'Stock Limit Reached'
              : 'Add to Cart'
          }
          disabled={stock === 0 || inCart >= stock}
          onPress={add}
        />
      </View>
    </SafeAreaView>
  );
}
const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  center: { flex: 1 },
  content: { paddingBottom: 20 },
  hero: { width: '100%', backgroundColor: '#fff' },
  gallery: { gap: 8, padding: 12 },
  thumb: { height: 70, width: 70, borderRadius: 8 },
  body: { padding: 18 },
  category: { color: colors.primary, fontWeight: '700', fontSize: 12 },
  title: { color: colors.text, fontSize: 25, fontWeight: '800', marginTop: 5 },
  muted: { color: colors.muted, marginTop: 5 },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 18,
  },
  price: { fontSize: 27, color: colors.primary, fontWeight: '800' },
  discount: {
    color: colors.error,
    fontWeight: '700',
    backgroundColor: '#FEE2E2',
    padding: 5,
    borderRadius: 5,
  },
  rating: { color: colors.warning, fontWeight: '700', marginTop: 12 },
  stock: { fontWeight: '700', marginTop: 12 },
  section: {
    fontSize: 17,
    fontWeight: '800',
    color: colors.text,
    marginTop: 24,
    marginBottom: 8,
  },
  description: { color: colors.muted, lineHeight: 21 },
  review: {
    paddingVertical: 12,
    borderBottomColor: colors.border,
    borderBottomWidth: 1,
  },
  reviewTitle: { fontWeight: '700', color: colors.text, marginBottom: 5 },
  action: {
    padding: 12,
    backgroundColor: '#fff',
    borderTopColor: colors.border,
    borderTopWidth: 1,
  },
});
