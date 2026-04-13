import { useState, useEffect, useCallback, useMemo } from 'react';
import {
  getProductsWithCategory,
  createProduct,
  updateProduct,
  deleteProduct,
} from '../db/database';

export function useProducts() {
  const [products, setProducts]         = useState([]);
  const [loading, setLoading]           = useState(true);
  const [error, setError]               = useState(null);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      const all = await getProductsWithCategory();
      setProducts(all);
      setError(null);
    } catch (e) {
      setError(e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  // Agrupa por categoría para secciones
  const productsByCategory = useMemo(() => {
    const map = {};
    for (const p of products) {
      const key = p.category_name ?? 'Sin categoría';
      if (!map[key]) map[key] = { title: key, icon: p.category_icon, data: [] };
      map[key].data.push(p);
    }
    return Object.values(map);
  }, [products]);

  const addProduct = useCallback(async (data) => {
    const id = await createProduct(data);
    await load();
    return id;
  }, [load]);

  const editProduct = useCallback(async (id, data) => {
    await updateProduct(id, data);
    await load();
  }, [load]);

  const removeProduct = useCallback(async (id) => {
    await deleteProduct(id);
    await load();
  }, [load]);

  return {
    products,
    loading,
    error,
    refresh: load,
    productsByCategory,
    addProduct,
    editProduct,
    removeProduct,
  };
}
