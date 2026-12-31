import { useEffect, useState } from 'react';

import api from '../services/api';

// Lista paginada de casos: busca a primeira página ao montar e a seguinte a cada chamada de loadIncidents.
export default function useIncidents() {
  const [incidents, setIncidents] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);

  async function loadIncidents() {
    if (loading) {
      return;
    }

    // O total vem do cabeçalho X-Total-Count, por isso chega como texto.
    if (total > 0 && incidents.length === Number(total)) {
      return;
    }

    setLoading(true);

    try {
      const response = await api.get('incidents', {
        params: { page },
      });

      setIncidents([...incidents, ...response.data]);
      setTotal(response.headers['x-total-count']);
      setPage(page + 1);
    } catch (error) {
      console.warn('Não foi possível carregar os casos', error);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadIncidents();
    // Só na montagem: as próximas páginas são pedidas pela lista (onEndReached).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { incidents, total, loadIncidents };
}
