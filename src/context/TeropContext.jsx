import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import db from '../db';

const todayIso = new Date().toISOString().slice(0, 10);

const INITIAL_ORDERS = [
  {
    id: 1,
    customer_name: 'Bpk. Hendra Wijaya (Hajatan)',
    address: 'Jl. Melati No. 14, RT 03/RW 05, Kec. Sukamaju',
    event_date: todayIso,
    notes: 'Akses gang muat pickup L300, muat pagi jam 07.00',
    status: 'loading',
    items: [
      { order_item_id: 101, item_id: 1, quantity: 2, is_loaded: true },
      { order_item_id: 102, item_id: 3, quantity: 100, is_loaded: false },
      { order_item_id: 103, item_id: 4, quantity: 4, is_loaded: false },
      { order_item_id: 104, item_id: 6, quantity: 2, is_loaded: false },
      { order_item_id: 105, item_id: 7, quantity: 6, is_loaded: false }
    ]
  },
  {
    id: 2,
    customer_name: 'Ibu Ratna Sari (Syukuran)',
    address: 'Perum Griya Asri Blok C2 No. 9',
    event_date: todayIso,
    notes: 'Tambahan kabel roll 20m jika ada',
    status: 'pending',
    items: [
      { order_item_id: 201, item_id: 2, quantity: 1, is_loaded: false },
      { order_item_id: 202, item_id: 3, quantity: 50, is_loaded: false },
      { order_item_id: 203, item_id: 8, quantity: 2, is_loaded: false }
    ]
  }
];

const TeropContext = createContext(null);

export function TeropProvider({ children }) {
  // Sinkronkan master items secara reaktif langsung dari Dexie TeropDB.barang
  const dexieBarang = useLiveQuery(() => db.barang.toArray(), [], []);

  const items = useMemo(
    () =>
      (dexieBarang || []).map((b) => ({
        id: b.id,
        name: b.nama,
        category: b.kategori,
        unit: b.satuan || 'pcs',
        stock: b.jumlah,
        rental_price: b.harga,
        image_url: b.gambar || null
      })),
    [dexieBarang]
  );

  const [orders, setOrders] = useState(INITIAL_ORDERS);
  const [selectedOrderId, setSelectedOrderId] = useState(INITIAL_ORDERS[0].id);
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);

  useEffect(() => {
    const timer = setTimeout(() => setIsInitialLoading(false), 450);
    return () => clearTimeout(timer);
  }, []);

  const dismissToast = useCallback(() => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast(null);
  }, []);

  const showToast = useCallback(({ title, description = '', tone = 'success', duration = 2600 }) => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    const id = Date.now();
    setToast({ id, title, description, tone });
    toastTimerRef.current = setTimeout(() => {
      setToast((curr) => (curr?.id === id ? null : curr));
    }, duration);
  }, []);

  const hydratedOrders = useMemo(() => {
    const itemMap = new Map(items.map((it) => [it.id, it]));
    return orders.map((order) => ({
      ...order,
      items: order.items.map((oi) => {
        const master = itemMap.get(oi.item_id) || {};
        return {
          ...oi,
          name: master.name || 'Barang Terop',
          category: master.category || 'Umum',
          unit: master.unit || 'pcs'
        };
      })
    }));
  }, [orders, items]);

  const activeOrder = useMemo(
    () => hydratedOrders.find((o) => o.id === selectedOrderId) || hydratedOrders[0] || null,
    [hydratedOrders, selectedOrderId]
  );

  const toggleChecklistItem = useCallback(
    (orderId, orderItemId) => {
      let toggledItemName = '';
      let nextState = false;

      setOrders((prev) =>
        prev.map((order) => {
          if (order.id !== orderId || order.status === 'delivered') return order;
          const nextItems = order.items.map((it) => {
            if (it.order_item_id !== orderItemId) return it;
            nextState = !it.is_loaded;
            const master = items.find((m) => m.id === it.item_id);
            toggledItemName = master?.name || 'Barang';
            return { ...it, is_loaded: nextState };
          });
          const loadedCount = nextItems.filter((it) => it.is_loaded).length;
          const nextStatus =
            loadedCount === nextItems.length
              ? 'ready'
              : loadedCount > 0
              ? 'loading'
              : 'pending';
          return { ...order, items: nextItems, status: nextStatus };
        })
      );

      if (typeof navigator !== 'undefined' && navigator.vibrate) {
        navigator.vibrate(nextState ? 14 : 8);
      }

      if (toggledItemName) {
        showToast({
          title: nextState ? 'Barang masuk bak mobil' : 'Status muat dibatalkan',
          description: toggledItemName,
          tone: nextState ? 'success' : 'info',
          duration: 1800
        });
      }
    },
    [items, showToast]
  );

  const toggleAllChecklist = useCallback(
    (orderId, isLoaded) => {
      setOrders((prev) =>
        prev.map((order) => {
          if (order.id !== orderId || order.status === 'delivered') return order;
          return {
            ...order,
            status: isLoaded ? 'ready' : 'pending',
            items: order.items.map((it) => ({ ...it, is_loaded: isLoaded }))
          };
        })
      );
      showToast({
        title: isLoaded ? 'Semua barang ditandai dimuat' : 'Checklist di-reset',
        tone: isLoaded ? 'success' : 'info'
      });
    },
    [showToast]
  );

  const lockOrderAndDepart = useCallback(
    (orderId) => {
      setOrders((prev) =>
        prev.map((order) =>
          order.id === orderId ? { ...order, status: 'delivered' } : order
        )
      );
      showToast({
        title: '🚀 Order dikunci & siap berangkat!',
        description: 'Semua muatan terverifikasi lengkap.',
        tone: 'success',
        duration: 3200
      });
    },
    [showToast]
  );

  const createOrder = useCallback(
    ({ customer_name, address, event_date, notes, selectedItems }) => {
      const newOrderId = Date.now();
      const newOrder = {
        id: newOrderId,
        customer_name,
        address,
        event_date,
        notes: notes || '',
        status: 'pending',
        items: selectedItems.map((entry, idx) => ({
          order_item_id: newOrderId + idx + 1,
          item_id: Number(entry.item_id),
          quantity: Number(entry.quantity),
          is_loaded: false
        }))
      };

      setOrders((prev) => [newOrder, ...prev]);
      setSelectedOrderId(newOrderId);
      showToast({
        title: 'Order baru berhasil dibuat',
        description: customer_name,
        tone: 'success'
      });
      return newOrderId;
    },
    [showToast]
  );

  const value = {
    items,
    orders: hydratedOrders,
    activeOrder,
    selectedOrderId,
    setSelectedOrderId,
    isInitialLoading,
    toast,
    showToast,
    dismissToast,
    toggleChecklistItem,
    toggleAllChecklist,
    lockOrderAndDepart,
    createOrder
  };

  return <TeropContext.Provider value={value}>{children}</TeropContext.Provider>;
}

export function useTeropData() {
  const ctx = useContext(TeropContext);
  if (!ctx) throw new Error('useTeropData harus digunakan di dalam TeropProvider');
  return ctx;
}
