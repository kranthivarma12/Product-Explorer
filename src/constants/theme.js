export const colors = {
  primary: '#4F46E5',
  secondary: '#6366F1',
  background: '#F8FAFC',
  surface: '#FFFFFF',
  text: '#0F172A',
  muted: '#64748B',
  border: '#E2E8F0',
  success: '#16A34A',
  error: '#DC2626',
  warning: '#F59E0B',
};
export const money = value => `$${Number(value || 0).toFixed(2)}`;
export const categoryName = slug =>
  String(slug || '')
    .split('-')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
