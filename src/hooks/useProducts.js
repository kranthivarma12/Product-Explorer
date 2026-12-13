import { useCallback, useEffect, useRef, useState } from 'react';
import {
  getProducts,
  searchProducts,
  getProductsByCategory,
  getCombinedProducts,
} from '../services/productApi';
const PAGE = 10;
export default function useProducts({ search, category, sort }) {
  const [items, setItems] = useState([]),
    [total, setTotal] = useState(0),
    [loading, setLoading] = useState(true),
    [refreshing, setRefreshing] = useState(false),
    [moreLoading, setMoreLoading] = useState(false),
    [error, setError] = useState(''),
    [moreError, setMoreError] = useState('');
  const current = useRef({
    controller: null,
    generation: 0,
    busy: false,
    skip: 0,
    all: null,
  });
  const filters = useRef({ search, category, sort });
  filters.current = { search, category, sort };
  const load = useCallback(async (reset = false, refresh = false) => {
    const state = current.current;
    if (state.busy && !reset) return;
    if (reset) {
      state.controller?.abort();
      state.generation++;
      state.skip = 0;
      state.all = null;
    }
    const generation = state.generation,
      controller = new AbortController();
    state.controller = controller;
    state.busy = true;
    if (reset) {
      setMoreError('');
      setError('');
      if (refresh) setRefreshing(true);
      else setLoading(true);
    } else {
      setMoreLoading(true);
      setMoreError('');
    }
    try {
      const { search: query, category: slug, sort: order } = filters.current;
      const combined =
        (Boolean(query) && Boolean(slug)) ||
        (order !== 'default' && (Boolean(query) || Boolean(slug)));
      let page, count;
      if (combined) {
        if (!state.all) {
          const all = await getCombinedProducts({
            search: query,
            category: slug,
            sort: order,
            signal: controller.signal,
          });
          if (generation !== state.generation) return;
          state.all = all;
        }
        page = state.all.slice(state.skip, state.skip + PAGE);
        count = state.all.length;
      } else {
        const data = slug
          ? await getProductsByCategory(slug, {
              skip: state.skip,
              limit: PAGE,
              signal: controller.signal,
            })
          : query
          ? await searchProducts(query, {
              skip: state.skip,
              limit: PAGE,
              signal: controller.signal,
            })
          : await getProducts({
              skip: state.skip,
              limit: PAGE,
              sort: order,
              signal: controller.signal,
            });
        page = data.products;
        count = data.total;
      }
      if (generation !== state.generation) return;
      state.skip += page.length;
      setTotal(count);
      setItems(previous => {
        const seen = new Set(reset ? [] : previous.map(item => item.id));
        const unique = page.filter(item => {
          if (seen.has(item.id)) return false;
          seen.add(item.id);
          return true;
        });
        return reset ? unique : [...previous, ...unique];
      });
    } catch (e) {
      if (e.name !== 'AbortError' && generation === state.generation) {
        if (reset) setError(e.message);
        else setMoreError(e.message);
      }
    } finally {
      if (generation === state.generation) {
        state.busy = false;
        setLoading(false);
        setRefreshing(false);
        setMoreLoading(false);
      }
    }
  }, []);
  useEffect(() => {
    const state = current.current;
    load(true);
    return () => {
      state.controller?.abort();
      state.generation++;
      state.busy = false;
    };
  }, [search, category, sort, load]);
  return {
    items,
    total,
    loading,
    refreshing,
    moreLoading,
    error,
    moreError,
    refresh: () => load(true, true),
    retry: () => load(true),
    loadMore: () => {
      if (!current.current.busy && !moreError && current.current.skip < total)
        load(false);
    },
    retryMore: () => load(false),
  };
}
