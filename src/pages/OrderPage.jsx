import { useEffect, useState } from 'react';
import { api } from '../api';

export default function OrderPage({ onOrderCreated }) {
  const [masterItems, setMasterItems] = useState([]);
  const [orders, setOrders] = useState([]);
  const [customerName, setCustomerName] = useState('');
  const [address, setAddress] = useState('');
  const [eventDate, setEventDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [notes, setNotes] = useState('');
  const [selectedLines, setSelectedLines] = useState([{ item_id: '', quantity: 1 }]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  async function loadInitial() {
    try {
      const [itemsData, ordersData] = await Promise.all([api.getItems(), api.getOrders()]);
      setMasterItems(itemsData);
      setOrders(ordersData);
      if (itemsData.length > 0) {
        setSelectedLines([{ item_id: String(itemsData[0].id), quantity: 1 }]);
      }
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    loadInitial();
  }, []);

  function updateLine(index, field, value) {
    setSelectedLines((prev) =>
      prev.map((line, i) => (i === index ? { ...line, [field]: value } : line))
    );
  }

  function addLine() {
    const usedIds = new Set(selectedLines.map((l) => String(l.item_id)));
    const nextItem = masterItems.find((it) => !usedIds.has(String(it.id))) || masterItems[0];
    setSelectedLines((prev) => [
      ...prev,
      { item_id: nextItem ? String(nextItem.id) : '', quantity: 1 }
    ]);
  }

  function removeLine(index) {
    setSelectedLines((prev) => prev.filter((_, i) => i !== index));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSuccess('');

    // Gabungkan item yang sama jika dipilih ganda
    const mergedMap = new Map();
    for (const line of selectedLines) {
      const itemId = Number(line.item_id);
      const qty = Number(line.quantity);
      if (!itemId || qty <= 0) continue;
      mergedMap.set(itemId, (mergedMap.get(itemId) || 0) + qty);
    }

    const items = Array.from(mergedMap.entries()).map(([item_id, quantity]) => ({
      item_id,
      quantity
    }));

    if (items.length === 0) {
      setError('Pilih minimal 1 barang dengan jumlah valid.');
      return;
    }

    setSubmitting(true);
    try {
      const created = await api.createOrder({
        customer_name: customerName,
        address,
        event_date: eventDate,
        notes,
        items
      });

      setCustomerName('');
      setAddress('');
      setNotes('');
      setSuccess(`Order "${created.customer_name}" berhasil dibuat.`);
      await loadInitial();
      onOrderCreated?.(created.id);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="page-section">
      <form className="card form-stack" onSubmit={handleSubmit}>
        <h2 className="section-title">Buat Order Penyewaan</h2>

        {error && <div className="alert-error">{error}</div>}
        {success && <div className="alert-success">{success}</div>}

        <div>
          <label htmlFor="customer_name" className="field-label">
            Nama Pelanggan
          </label>
          <input
            id="customer_name"
            className="text-input"
            placeholder="Contoh: Ibu Siti Aminah"
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            required
          />
        </div>

        <div>
          <label htmlFor="address" className="field-label">
            Alamat Pemasangan
          </label>
          <textarea
            id="address"
            className="text-input"
            rows="2"
            placeholder="Alamat lengkap lokasi acara..."
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            required
          />
        </div>

        <div>
          <label htmlFor="event_date" className="field-label">
            Tanggal Acara / Kirim
          </label>
          <input
            id="event_date"
            type="date"
            className="text-input"
            value={eventDate}
            onChange={(e) => setEventDate(e.target.value)}
            required
          />
        </div>

        <div>
          <label htmlFor="notes" className="field-label">
            Catatan Lapangan (Opsional)
          </label>
          <input
            id="notes"
            className="text-input"
            placeholder="Contoh: Warna kain maroon, muat pagi"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        </div>

        <div className="divider" />

        <div className="line-header">
          <span className="field-label">Barang yang Disewa</span>
          <button
            type="button"
            className="chip-btn"
            onClick={addLine}
            disabled={masterItems.length === 0}
          >
            + Tambah Barang
          </button>
        </div>

        {selectedLines.map((line, idx) => (
          <div key={idx} className="order-line-row">
            <select
              className="select-input"
              value={line.item_id}
              onChange={(e) => updateLine(idx, 'item_id', e.target.value)}
              required
            >
              {masterItems.map((it) => (
                <option key={it.id} value={it.id}>
                  {it.name} ({it.unit})
                </option>
              ))}
            </select>
            <input
              type="number"
              min="1"
              className="text-input qty-input"
              value={line.quantity}
              onChange={(e) => updateLine(idx, 'quantity', e.target.value)}
              required
            />
            {selectedLines.length > 1 && (
              <button
                type="button"
                className="btn-danger-sm"
                onClick={() => removeLine(idx)}
                aria-label="Hapus baris"
              >
                ×
              </button>
            )}
          </div>
        ))}

        <button type="submit" className="btn-primary btn-full" disabled={submitting}>
          {submitting ? 'Menyimpan...' : 'Simpan Order & Buka Checklist'}
        </button>
      </form>

      <div className="card">
        <h3 className="section-title">Daftar Order Aktif</h3>
        {orders.length === 0 ? (
          <p className="muted-text">Belum ada order tersimpan.</p>
        ) : (
          <ul className="order-history-list">
            {orders.map((order) => (
              <li key={order.id} className="order-history-item">
                <div>
                  <strong>{order.customer_name}</strong>
                  <div className="muted-small">
                    {order.event_date} • {order.loaded_items}/{order.total_items} item dimuat
                  </div>
                </div>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => onOrderCreated?.(order.id)}
                >
                  Cek Muat
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
