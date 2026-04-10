import { useState, useEffect, useCallback } from 'react';
import { getStores, createStore, updateStore, deleteStore } from '../db/database';

export function useStores() {
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      const data = await getStores();
      setStores(data);
      setError(null);
    } catch (e) {
      setError(e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const addStore = useCallback(async (name) => {
    await createStore(name);
    await load();
  }, [load]);

  const editStore = useCallback(async (id, name) => {
    await updateStore(id, name);
    await load();
  }, [load]);

  const removeStore = useCallback(async (id) => {
    await deleteStore(id);
    await load();
  }, [load]);

  return { stores, loading, error, refresh: load, addStore, editStore, removeStore };
}
