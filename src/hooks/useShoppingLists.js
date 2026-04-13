import { useState, useEffect, useCallback, useMemo } from 'react';
import {
  getActiveShoppingList,
  getShoppingListHistory,
  completeShoppingList,
  getListItems,
  addListItem,
  updateListItem,
  toggleListItemChecked,
  purchaseListItem,
  removeListItem,
  bulkUpdateStoreForItems,
} from '../db/database';

export function useShoppingLists() {
  const [activeList, setActiveList] = useState(null);
  const [items, setItems] = useState([]);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [refreshingHistory, setRefreshingHistory] = useState(false);

  const loadActiveList = useCallback(async () => {
    try {
      const list = await getActiveShoppingList();
      setActiveList(list);
      if (list) {
        const listItems = await getListItems(list.id);
        setItems(listItems);
      }
      setError(null);
    } catch (e) {
      setError(e);
    }
  }, []);

  const loadHistory = useCallback(async () => {
    try {
      const h = await getShoppingListHistory();
      setHistory(h);
      setError(null);
    } catch (e) {
      setError(e);
    }
  }, []);

  useEffect(() => {
    const init = async () => {
      setLoading(true);
      await Promise.all([loadActiveList(), loadHistory()]);
      setLoading(false);
    };
    init();
  }, [loadActiveList, loadHistory]);

  const itemsByCategory = useMemo(() => {
    const map = {};
    for (const item of items) {
      const key = item.category_name ?? 'Sin categoría';
      if (!map[key]) map[key] = { title: key, icon: item.category_icon, data: [] };
      map[key].data.push(item);
    }
    return Object.values(map);
  }, [items]);

  const addItem = useCallback(async (productId, quantity = 1) => {
    if (!activeList) return;
    await addListItem(activeList.id, productId, quantity);
    await loadActiveList();
  }, [activeList, loadActiveList]);

  const updateItemInfo = useCallback(async (id, quantity, price, currency, store_id = null) => {
    await updateListItem(id, quantity, price, currency, store_id);
    await loadActiveList();
  }, [loadActiveList]);

  const toggleChecked = useCallback(async (id, currentlyChecked) => {
    await toggleListItemChecked(id, !currentlyChecked);
    await loadActiveList();
  }, [loadActiveList]);

  const checkItem = useCallback(async (id, price, currency, storeId = null) => {
    await purchaseListItem(id, price, currency, storeId);
    await loadActiveList();
  }, [loadActiveList]);

  const removeItem = useCallback(async (id) => {
    await removeListItem(id);
    await loadActiveList();
  }, [loadActiveList]);

  const assignStoreToItems = useCallback(async (itemIds, storeId) => {
    await bulkUpdateStoreForItems(itemIds, storeId);
    await loadActiveList();
  }, [loadActiveList]);

  const finishList = useCallback(async () => {
    if (!activeList) return;
    await completeShoppingList(activeList.id);
    await loadActiveList(); // Will create a new one
    await loadHistory();
  }, [activeList, loadActiveList, loadHistory]);

  const refresh = useCallback(async () => {
    setRefreshing(true);
    await loadActiveList();
    setRefreshing(false);
  }, [loadActiveList]);

  const refreshHistory = useCallback(async () => {
    setRefreshingHistory(true);
    await loadHistory();
    setRefreshingHistory(false);
  }, [loadHistory]);

  return {
    activeList,
    items,
    history,
    loading,
    error,
    refreshing,
    refreshingHistory,
    refresh,
    refreshHistory,
    itemsByCategory,
    addItem,
    updateItemInfo,
    toggleChecked,
    checkItem,
    removeItem,
    assignStoreToItems,
    finishList
  };
}
