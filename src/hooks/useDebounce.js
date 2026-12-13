import { useEffect, useState } from 'react';
import debounce from '../utils/debounce';
export default function useDebounce(value, delay = 400) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const update = debounce(setDebounced, delay);
    update(value);
    return () => update.cancel();
  }, [value, delay]);
  return debounced;
}
