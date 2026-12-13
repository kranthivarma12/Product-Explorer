const BASE = 'https://dummyjson.com';

async function request(path, signal) {
  try {
    const response = await fetch(`${BASE}${path}`, { signal });
    if (!response.ok)
      throw new Error(`Request failed (${response.status}). Please retry.`);
    return await response.json();
  } catch (error) {
    if (error.name === 'AbortError') throw error;
    throw new Error(
      error.message === 'Network request failed'
        ? 'Check your connection and try again.'
        : error.message,
    );
  }
}
function listing(data) {
  if (!data || !Array.isArray(data.products) || !Number.isFinite(data.total))
    throw new Error('Invalid product response. Please retry.');
  return data;
}
function params(values) {
  return new URLSearchParams(values).toString();
}
export async function getProducts({
  limit = 10,
  skip = 0,
  sort = 'default',
  signal,
} = {}) {
  const query = { limit, skip };
  if (sort !== 'default') {
    query.sortBy = 'price';
    query.order = sort;
  }
  return listing(await request(`/products?${params(query)}`, signal));
}
export async function getProductById(id, { signal } = {}) {
  const data = await request(`/products/${encodeURIComponent(id)}`, signal);
  if (!data || !Number.isFinite(data.id))
    throw new Error('Invalid product response.');
  return data;
}
export async function searchProducts(
  query,
  { limit = 10, skip = 0, signal } = {},
) {
  return listing(
    await request(
      `/products/search?${params({ q: query, limit, skip })}`,
      signal,
    ),
  );
}
export async function getCategories({ signal } = {}) {
  const data = await request('/products/category-list', signal);
  if (!Array.isArray(data)) throw new Error('Invalid categories response.');
  return data;
}
export async function getProductsByCategory(
  category,
  { limit = 10, skip = 0, signal } = {},
) {
  return listing(
    await request(
      `/products/category/${encodeURIComponent(category)}?${params({
        limit,
        skip,
      })}`,
      signal,
    ),
  );
}
export async function getCombinedProducts({
  search = '',
  category = '',
  sort = 'default',
  signal,
} = {}) {
  let data;
  if (category)
    data = await getProductsByCategory(category, { limit: 0, signal });
  else if (search) data = await searchProducts(search, { limit: 0, signal });
  else data = await getProducts({ limit: 0, sort, signal });
  let products = data.products;
  if (category && search)
    products = products.filter(item =>
      item.title?.toLowerCase().includes(search.toLowerCase()),
    );
  if (sort !== 'default')
    products = [...products].sort((a, b) =>
      sort === 'asc' ? a.price - b.price : b.price - a.price,
    );
  return products;
}
