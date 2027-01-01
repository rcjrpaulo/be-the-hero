import { useCallback, useEffect, useRef, useState } from 'react';

import api from '../services/api';

// Paginated list of incidents: fetches the first page on mount and the next one on each call to loadIncidents.
export default function useIncidents() {
  const [incidents, setIncidents] = useState([]);
  const [total, setTotal] = useState(0);

  // Fetch control, not shown on the screen. In a ref it takes effect at once: two calls in a row do not fetch twice.
  const paging = useRef({ page: 1, loaded: 0, loading: false, finished: false });

  const loadIncidents = useCallback(async () => {
    const current = paging.current;

    if (current.loading || current.finished) {
      return;
    }

    current.loading = true;

    try {
      const response = await api.get('incidents', {
        params: { page: current.page },
      });
      // It comes from a header, so it arrives as text.
      const totalCount = response.headers['x-total-count'];

      setIncidents(loaded => [...loaded, ...response.data]);
      setTotal(totalCount);

      current.page += 1;
      current.loaded += response.data.length;
      current.finished = totalCount > 0 && current.loaded === Number(totalCount);
    } catch (error) {
      console.warn('Could not load the incidents', error);
    } finally {
      current.loading = false;
    }
  }, []);

  useEffect(() => {
    loadIncidents();
  }, [loadIncidents]);

  return { incidents, total, loadIncidents };
}
