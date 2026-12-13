import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, categoryName } from '../constants/theme';
import { getCategories } from '../services/productApi';
import useDebounce from '../hooks/useDebounce';
import useProducts from '../hooks/useProducts';
import { Message, ProductCard } from '../components/Ui';
const sorts = [
  ['default', 'Default'],
  ['asc', 'Price: Low to High'],
  ['desc', 'Price: High to Low'],
];
export default function ProductListScreen({ navigation }) {
  const [query, setQuery] = useState(''),
    [category, setCategory] = useState(''),
    [sort, setSort] = useState('default'),
    [sortOpen, setSortOpen] = useState(false),
    [categories, setCategories] = useState([]),
    [categoryError, setCategoryError] = useState(false);
  const search = useDebounce(query.trim());
  const products = useProducts({ search, category, sort });
  const { width } = useWindowDimensions();
  const cardWidth = (width - 44) / 2;
  useEffect(() => {
    let active = true;
    const controller = new AbortController();
    getCategories({ signal: controller.signal })
      .then(data => {
        if (active) setCategories(data);
      })
      .catch(e => {
        if (active && e.name !== 'AbortError') setCategoryError(true);
      });
    return () => {
      active = false;
      controller.abort();
    };
  }, []);
  const clear = () => {
    setQuery('');
    setCategory('');
    setSort('default');
  };
  return (
    <SafeAreaView edges={['bottom']} style={styles.screen}>
      <View style={styles.top}>
        <View style={styles.search}>
          <TextInput
            accessibilityLabel="Search products"
            placeholder="Search products"
            placeholderTextColor={colors.muted}
            value={query}
            onChangeText={setQuery}
            style={styles.input}
          />
          {query ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Clear search"
              onPress={() => setQuery('')}
            >
              <Text style={styles.clear}>✕</Text>
            </Pressable>
          ) : null}
        </View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categories}
        >
          <Pressable
            onPress={() => setCategory('')}
            style={[styles.chip, !category && styles.chipActive]}
          >
            <Text style={[styles.chipText, !category && styles.activeText]}>
              All
            </Text>
          </Pressable>
          {categories.map(slug => (
            <Pressable
              key={slug}
              onPress={() => setCategory(slug)}
              style={[styles.chip, category === slug && styles.chipActive]}
            >
              <Text
                style={[
                  styles.chipText,
                  category === slug && styles.activeText,
                ]}
              >
                {categoryName(slug)}
              </Text>
            </Pressable>
          ))}
        </ScrollView>
        {categoryError ? (
          <Text style={styles.categoryError}>
            Categories unavailable. Product browsing still works.
          </Text>
        ) : null}
        <View style={styles.row}>
          <Text style={styles.heading}>Explore products</Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Sort products"
            onPress={() => setSortOpen(true)}
            style={styles.sort}
          >
            <Text style={styles.sortText}>
              {sorts.find(item => item[0] === sort)?.[1]} ⌄
            </Text>
          </Pressable>
        </View>
      </View>
      {products.loading && !products.refreshing ? (
        <ActivityIndicator
          size="large"
          color={colors.primary}
          style={styles.center}
        />
      ) : products.error ? (
        <Message
          title="Could not load products"
          description={products.error}
          action="Retry"
          onAction={products.retry}
        />
      ) : (
        <FlatList
          data={products.items}
          keyExtractor={item => String(item.id)}
          numColumns={2}
          columnWrapperStyle={styles.columns}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <ProductCard
              product={item}
              width={cardWidth}
              onPress={() => navigation.navigate('Details', { id: item.id })}
            />
          )}
          onEndReached={products.loadMore}
          onEndReachedThreshold={0.4}
          refreshing={products.refreshing}
          onRefresh={products.refresh}
          ListEmptyComponent={
            <Message
              title="No products found"
              description="Try another search or category."
              action="Clear filters"
              onAction={clear}
            />
          }
          ListFooterComponent={
            products.moreLoading ? (
              <ActivityIndicator color={colors.primary} style={styles.footer} />
            ) : products.moreError ? (
              <Message
                title="Could not load more"
                description={products.moreError}
                action="Retry"
                onAction={products.retryMore}
              />
            ) : null
          }
        />
      )}
      <Modal
        visible={sortOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setSortOpen(false)}
      >
        <Pressable style={styles.overlay} onPress={() => setSortOpen(false)}>
          <View style={styles.sheet}>
            <Text style={styles.heading}>Sort products</Text>
            {sorts.map(([value, label]) => (
              <Pressable
                key={value}
                onPress={() => {
                  setSort(value);
                  setSortOpen(false);
                }}
                style={styles.option}
              >
                <Text
                  style={[styles.optionText, sort === value && styles.selected]}
                >
                  {label}
                </Text>
              </Pressable>
            ))}
          </View>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}
const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  top: { paddingTop: 12 },
  search: {
    marginHorizontal: 16,
    backgroundColor: '#fff',
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
  },
  input: { flex: 1, minHeight: 46, color: colors.text },
  clear: { color: colors.muted, fontSize: 18, padding: 8 },
  categories: { paddingHorizontal: 16, paddingVertical: 13, gap: 8 },
  chip: {
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 20,
    backgroundColor: '#fff',
    paddingHorizontal: 14,
    paddingVertical: 9,
  },
  chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { color: colors.text, fontSize: 12, fontWeight: '600' },
  activeText: { color: '#fff' },
  categoryError: { color: colors.error, marginHorizontal: 16, fontSize: 12 },
  row: {
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  heading: { fontSize: 20, fontWeight: '800', color: colors.text },
  sort: {
    padding: 9,
    backgroundColor: '#fff',
    borderRadius: 9,
    borderColor: colors.border,
    borderWidth: 1,
  },
  sortText: { fontSize: 11, color: colors.text },
  list: { paddingHorizontal: 16, paddingBottom: 20, flexGrow: 1 },
  columns: { justifyContent: 'space-between' },
  center: { flex: 1 },
  footer: { padding: 20 },
  overlay: { flex: 1, backgroundColor: '#0007', justifyContent: 'flex-end' },
  sheet: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
  },
  option: {
    paddingVertical: 17,
    borderBottomColor: colors.border,
    borderBottomWidth: 1,
  },
  optionText: { fontSize: 16, color: colors.text },
  selected: { color: colors.primary, fontWeight: '700' },
});
