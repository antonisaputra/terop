import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { api } from '../api';

/**
 * Custom hook yang mengisolasi seluruh business logic & sinkronisasi API
 * untuk fitur Checklist Muat Barang ke Mobil.
 */
export function useChecklistOrder({ selectedOrderId, onSelectOrderId, onNotify }) {
  const [orders, setOrders] = useState([]);
  const [orderDetail, setOrderDetail] = useState(null);
  const [loadingList, setLoadingList] = useState(true);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [savingItemId, setSavingItemId] = useState(null);
  const [bulkUpdating, setBulkUpdating] = useState(false);
  const [lockingOrder, setLockingOrder] = useState(false);
  const [error, setError] = useState('');

  const selectedOrderIdRef = useRef(selectedOrderId);
  selectedOrderIdRef.current = selectedOrderId;

  const fetchOrders = useCallback(async () => {
    setLoadingList(true);
    setError('');
    try {
      const data = await api.getOrders();
      setOrders(data);

      const currentId = selectedOrderIdRef.current;
      if (data.length > 0 && (!currentId || !data.some((o) => o.id === currentId))) {
        onSelectOrderId?.(data[0].id);
      } else if (data.length === 0) {
        setOrderDetail(null);
      }
    } catch (err) {
      setError(`Gagal memuat daftar order: ${err.message}`);
    } finally {
      setLoadingList(false);
    }
  }, [onSelectOrderId]);

  const fetchOrderDetail = useCallback(async (orderId, showRefreshToast = false) => {
    if (!orderId) return;
    setLoadingDetail(true);
    setError('');
    try {
      const detail = await api.getOrderDetail(orderId);
      setOrderDetail(detail);
      if (showRefreshToast) {
        onNotify?.({
          title: 'Data checklist diperbarui',
          description: `${detail.customer_name}`,
          tone: 'info'
        });
      }
    } catch (err) {
      setError(`Gagal memuat detail barang: ${err.message}`);
    } finally {
      setLoadingDetail(false);
    }
  }, [onNotify]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  useEffect(() => {
    if (selectedOrderId) {
      fetchOrderDetail(selectedOrderId);
    }
  }, [selectedOrderId, fetchOrderDetail]);

  const isLocked = orderDetail?.status === 'delivered';

  const toggleItem = useCallback(
    async (item) => {
      if (!orderDetail || savingItemId || bulkUpdating || isLocked) return;

      const nextLoaded = !item.is_loaded;
      const previousDetail = orderDetail;

      if (typeof navigator !== 'undefined' && navigator.vibrate) {
        navigator.vibrate(nextLoaded ? 14 : 8);
      }

      // Optimistic update agar interaksi terasa instan
      setOrderDetail((prev) => ({
        ...prev,
        items: prev.items.map((it) =>
          it.order_item_id === item.order_item_id ? { ...it, is_loaded: nextLoaded } : it
        )
      }));
      setSavingItemId(item.order_item_id);
      setError('');

      try {
        const updated = await api.toggleChecklistItem(
          orderDetail.id,
          item.order_item_id,
          nextLoaded
        );

        setOrderDetail((prev) => ({
          ...prev,
          status: updated.order_status,
          items: prev.items.map((it) =>
            it.order_item_id === item.order_item_id
              ? { ...it, is_loaded: updated.is_loaded, loaded_at: updated.loaded_at }
              : it
          )
        }));

        setOrders((prev) =>
          prev.map((o) => {
            if (o.id !== orderDetail.id) return o;
            const delta = nextLoaded ? 1 : -1;
            return {
              ...o,
              status: updated.order_status,
              loaded_items: Math.max(0, Number(o.loaded_items) + delta)
            };
          })
        );

        onNotify?.({
          title: nextLoaded ? 'Barang masuk ke mobil' : 'Status muat dibatalkan',
          description: `${item.name} (${item.quantity} ${item.unit})`,
          tone: nextLoaded ? 'success' : 'info',
          duration: 2000
        });
      } catch (err) {
        setOrderDetail(previousDetail);
        setError(`Gagal menyimpan perubahan: ${err.message}`);
        onNotify?.({
          title: 'Gagal menyimpan checklist',
          description: err.message,
          tone: 'error'
        });
      } finally {
        setSavingItemId(null);
      }
    },
    [orderDetail, savingItemId, bulkUpdating, isLocked, onNotify]
  );

  const toggleAllItems = useCallback(
    async (isLoaded) => {
      if (!orderDetail || bulkUpdating || isLocked) return;
      setBulkUpdating(true);
      setError('');
      try {
        const result = await api.toggleAllChecklist(orderDetail.id, isLoaded);
        setOrderDetail((prev) => ({
          ...prev,
          status: result.order_status,
          items: prev.items.map((it) => ({ ...it, is_loaded: isLoaded }))
        }));
        await fetchOrders();
        onNotify?.({
          title: isLoaded ? 'Semua barang ditandai dimuat' : 'Checklist di-reset',
          description: `${orderDetail.customer_name}`,
          tone: isLoaded ? 'success' : 'info'
        });
      } catch (err) {
        setError(err.message);
        onNotify?.({
          title: 'Gagal memperbarui massal',
          description: err.message,
          tone: 'error'
        });
      } finally {
        setBulkUpdating(false);
      }
    },
    [orderDetail, bulkUpdating, isLocked, fetchOrders, onNotify]
  );

  const lockAndDepart = useCallback(async () => {
    if (!orderDetail || lockingOrder || isLocked) return;
    setLockingOrder(true);
    setError('');
    try {
      await api.updateOrderStatus(orderDetail.id, 'delivered');
      setOrderDetail((prev) => ({ ...prev, status: 'delivered' }));
      setOrders((prev) =>
        prev.map((o) => (o.id === orderDetail.id ? { ...o, status: 'delivered' } : o))
      );
      onNotify?.({
        title: '🚀 Order dikunci & siap berangkat!',
        description: `Pengiriman untuk ${orderDetail.customer_name} tercatat.`,
        tone: 'success',
        duration: 3600
      });
    } catch (err) {
      setError(err.message);
      onNotify?.({
        title: 'Gagal mengunci order',
        description: err.message,
        tone: 'error'
      });
    } finally {
      setLockingOrder(false);
    }
  }, [orderDetail, lockingOrder, isLocked, onNotify]);

  const items = useMemo(
    () => (Array.isArray(orderDetail?.items) ? orderDetail.items : []),
    [orderDetail]
  );

  const stats = useMemo(() => {
    const total = items.length;
    const loaded = items.filter((it) => it.is_loaded).length;
    const pending = total - loaded;
    const percentage = total > 0 ? Math.round((loaded / total) * 100) : 0;
    const isComplete = total > 0 && loaded === total;
    return { total, loaded, pending, percentage, isComplete };
  }, [items]);

  return {
    orders,
    orderDetail,
    items,
    stats,
    isLocked,
    loadingList,
    loadingDetail,
    savingItemId,
    bulkUpdating,
    lockingOrder,
    error,
    refresh: () => fetchOrderDetail(selectedOrderId, true),
    toggleItem,
    toggleAllItems,
    lockAndDepart
  };
}
