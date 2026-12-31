import { useCallback, useEffect, useRef, useState } from 'react';

import api from '../services/api';

// Lista paginada de casos: busca a primeira página ao montar e a seguinte a cada chamada de loadIncidents.
export default function useIncidents() {
  const [incidents, setIncidents] = useState([]);
  const [total, setTotal] = useState(0);

  // Controle da busca, que a tela não mostra. Em ref, vale na hora: duas chamadas seguidas não buscam em dobro.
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
      // Vem de um cabeçalho, por isso chega como texto.
      const totalCount = response.headers['x-total-count'];

      setIncidents(loaded => [...loaded, ...response.data]);
      setTotal(totalCount);

      current.page += 1;
      current.loaded += response.data.length;
      current.finished = totalCount > 0 && current.loaded === Number(totalCount);
    } catch (error) {
      console.warn('Não foi possível carregar os casos', error);
    } finally {
      current.loading = false;
    }
  }, []);

  useEffect(() => {
    loadIncidents();
  }, [loadIncidents]);

  return { incidents, total, loadIncidents };
}
