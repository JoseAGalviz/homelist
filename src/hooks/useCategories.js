import { useState, useEffect, useCallback } from 'react';
import { getCategories, createCategory, updateCategory, deleteCategory } from '../db/database';

export function useCategories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading]       = useState(true);
  const [error, setError]           = useState(null);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      const data = await getCategories();
      setCategories(data);
      setError(null);
    } catch (e) {
      setError(e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const addCategory = useCallback(async (name, icon) => {
    await createCategory(name, icon);
    await load();
  }, [load]);

  const editCategory = useCallback(async (id, name, icon) => {
    await updateCategory(id, name, icon);
    await load();
  }, [load]);

  const removeCategory = useCallback(async (id) => {
    await deleteCategory(id);
    await load();
  }, [load]);

  return { categories, loading, error, refresh: load, addCategory, editCategory, removeCategory };
}
