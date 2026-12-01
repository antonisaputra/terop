import { useEffect, useState } from 'react';
import { api } from '../api';

const STATUS_LABEL = {
  pending: { text: 'Belum Dimuat', className: 'badge-pending' },
  loading: { text: 'Proses Muat', className: 'badge-loading' },
  ready: { text: 'Siap Berangkat', className: 'badge-ready' },
  delivered: { text: 'Sudah Jalan', className: 'badge-delivered' }
};

export default function ChecklistPage({ selectedOrderId, onSelectOrderId }) {
  const [orders, setOrders] = useState([]);
  const [orderDetail, setOrderDetail] = useState(null);
  const [loadingList, setLoadingList] = useState(true);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [savingItemId, setSavingItemId] = useState(null);
  const [onlyUnloaded, setOnlyUnloaded] = useState(false);
  const [error, setError] = useState('');

  async function loadOrders() {
    setLoadingList(true);
    setError('');
    try {
      const data = await api.getOrders();
      setOrders(data);
      if (data.length > 0 && (!selectedOrderId || !data.some((o) => o.id === selectedOrderId))) {
        onSelectOrderId(data[0].id);
      } else if (data.length === 0) {
        setOrderDetail(null);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoadingList(false);
    }
  }

  async function loadOrderDetail(orderId) {
    if (!orderId) return;
    setLoadingDetail(true);
    setError('');
    try {
      const detail = await api.getOrderDetail(orderId);
      setOrderDetail(detail);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoadingDetail(false);
    }
  }

  useEffect(() => {
    loadOrders();
  }, []);

  useEffect(() => {
    if (selectedOrderId) {
      loadOrderDetail(selectedOrderId);
    }
  }, [selectedOrderId]);

  async function handleToggleItem(item) {
    if (!orderDetail || savingItemId) return;
    const nextLoaded = !item.is_loaded;
    const previousDetail = orderDetail;

    // Optimistic update agar responsif di layar HP lapangan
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
    } catch (err) {
      setOrderDetail(previousDetail);
      setError(`Gagal menyimpan status: ${err.message}`);
    } finally {
      setSavingItemId(null);
    }
  }

  async function handleToggleAll(isLoaded) {
    if (!orderDetail) return;
    setError('');
    try {
      const result = await api.toggleAllChecklist(orderDetail.id, isLoaded);
      setOrderDetail((prev) => ({
        ...prev,
        status: result.order_status,
        items: prev.items.map((it) => ({ ...it, is_loaded: isLoaded }))
      }));
      await loadOrders();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleMarkDelivered() {
    if (!orderDetail) return;
    try {
      await api.updateOrderStatus(orderDetail.id, 'delivered');
      setOrderDetail((prev) => ({ ...prev, status: 'delivered' }));
      setOrders((prev) =>
        prev.map((o) => (o.id === orderDetail.id ? { ...o, status: 'delivered' } : o))
      );
    } catch (err) {
      setError(err.message);
    }
  }

  const totalItems = orderDetail?.items.length || 0;
  const loadedCount = orderDetail?.items.filter((it) => it.is_loaded).length || 0;
  const progressPercent = totalItems > 0 ? Math.round((loadedCount / totalItems) * 100) : 0;

  const visibleItems = orderDetail
    ? onlyUnloaded
      ? orderDetail.items.filter((it) => !it.is_loaded)
      : orderDetail.items
    : [];

  const statusMeta = STATUS_LABEL[orderDetail?.status] || STATUS_LABEL.pending;

  return (
    <section className="page-section">
      <div className="card">
        <label htmlFor="order-select" className="field-label">
          Pilih Order Pengiriman
        </label>
        <div className="select-row">
          <select
            id="order-select"
            className="select-input"
            value={selectedOrderId || ''}
            onChange={(e) => onSelectOrderId(Number(e.target.value))}
            disabled={loadingList || orders.length === 0}
          >
            {orders.length === 0 && <option value="">Belum ada order</option>}
            {orders.map((order) => (
              <option key={order.id} value={order.id}>
                {order.event_date} — {order.customer_name} ({order.loaded_items}/{order.total_items})
              </option>
            ))}
          </select>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => selectedOrderId && loadOrderDetail(selectedOrderId)}
            title="Muat ulang data"
          >
            Refresh
          </button>
        </div>
      </div>

      {error && <div className="alert-error">{error}</div>}

      {loadingDetail && <p className="muted-text">Memuat daftar barang...</p>}

      {!loadingDetail && orderDetail && (
        <>
          {/* Ringkasan Order yang Harus Dikirim */}
          <div className="card order-summary-card">
            <div className="summary-header">
              <div>
                <h2 className="customer-title">{orderDetail.customer_name}</h2>
                <p className="order-date">Tanggal Acara: {orderDetail.event_date}</p>
              </div>
              <span className={`badge ${statusMeta.className}`}>{statusMeta.text}</span>
            </div>

            <p className="order-address">Lokasi: {orderDetail.address}</p>
            {orderDetail.notes && <p className="order-notes">Catatan: {orderDetail.notes}</p>}

            {/* Progress Bar Muat Mobil */}
            <div className="progress-wrap">
              <div className="progress-labels">
                <span>Progress Muat ke Mobil</span>
                <strong>
                  {loadedCount} / {totalItems} jenis barang ({progressPercent}%)
                </strong>
              </div>
              <div className="progress-track">
                <div
                  className={`progress-fill ${progressPercent === 100 ? 'complete' : ''}`}
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>
          </div>

          {/* Kontrol Filter & Aksi Cepat */}
          <div className="toolbar-row">
            <button
              type="button"
              className={`chip-btn ${onlyUnloaded ? 'active' : ''}`}
              onClick={() => setOnlyUnloaded((v) => !v)}
            >
              {onlyUnloaded ? 'Tampilkan Semua' : 'Hanya Belum Dimuat'}
            </button>
            <div className="toolbar-actions">
              <button
                type="button"
                className="chip-btn"
                onClick={() => handleToggleAll(true)}
                disabled={loadedCount === totalItems}
              >
                Centang Semua
              </button>
              <button
                type="button"
                className="chip-btn"
                onClick={() => handleToggleAll(false)}
                disabled={loadedCount === 0}
              >
                Reset
              </button>
            </div>
          </div>

          {/* Daftar Checklist Item (Touch-Friendly Mobile-First) */}
          <div className="checklist-list" role="list">
            {visibleItems.length === 0 ? (
              <div className="card empty-state">
                {onlyUnloaded
                  ? 'Semua barang pada order ini sudah masuk ke mobil.'
                  : 'Order ini belum memiliki daftar barang.'}
              </div>
            ) : (
              visibleItems.map((item) => {
                const isSaving = savingItemId === item.order_item_id;
                return (
                  <label
                    key={item.order_item_id}
                    className={`checklist-item ${item.is_loaded ? 'checked' : ''}`}
                  >
                    <input
                      type="checkbox"
                      className="checklist-checkbox"
                      checked={item.is_loaded}
                      disabled={isSaving}
                      onChange={() => handleToggleItem(item)}
                    />
                    <div className="checklist-body">
                      <div className="checklist-title-row">
                        <span className="item-name">{item.name}</span>
                        <span className="item-qty">
                          {item.quantity} {item.unit}
                        </span>
                      </div>
                      <div className="checklist-meta">
                        <span className="item-category">{item.category}</span>
                        <span className="item-status-text">
                          {isSaving
                            ? 'Menyimpan...'
                            : item.is_loaded
                            ? 'Sudah di bak mobil'
                            : 'Belum dimuat'}
                        </span>
                      </div>
                    </div>
                  </label>
                );
              })
            )}
          </div>

          {/* Tombol Konfirmasi Berangkat saat 100% Termuat */}
          {progressPercent === 100 && orderDetail.status !== 'delivered' && (
            <button type="button" className="btn-primary btn-full" onClick={handleMarkDelivered}>
              Semua Barang Lengkap — Tandai Mobil Berangkat
            </button>
          )}
        </>
      )}
    </section>
  );
}
