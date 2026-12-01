import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Calendar,
  MapPin,
  Minus,
  PackagePlus,
  Plus,
  StickyNote,
  Trash2,
  User
} from 'lucide-react';
import { PAGE_VARIANTS, SPRING_PHYSICS } from '../constants/motion';
import { useTeropData } from '../context/TeropContext';
import EmptyState from '../components/ui/EmptyState';

function formatRupiah(amount) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0
  }).format(Number(amount) || 0);
}

/**
 * Halaman 2: Buat Order Penyewaan Terop (Route: /order)
 */
export default function BuatOrder() {
  const navigate = useNavigate();
  const { items: masterItems, orders, createOrder, setSelectedOrderId, showToast } =
    useTeropData();

  const [customerName, setCustomerName] = useState('');
  const [eventDate, setEventDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [orderLines, setOrderLines] = useState(() =>
    masterItems.length > 0 ? [{ item_id: masterItems[0].id, quantity: 1 }] : []
  );

  useEffect(() => {
    if (orderLines.length === 0 && masterItems.length > 0) {
      setOrderLines([{ item_id: masterItems[0].id, quantity: 1 }]);
    }
  }, [masterItems, orderLines.length]);

  const itemMap = useMemo(
    () => new Map(masterItems.map((it) => [it.id, it])),
    [masterItems]
  );

  const estimatedTotal = useMemo(() => {
    return orderLines.reduce((sum, line) => {
      const item = itemMap.get(Number(line.item_id));
      return sum + (item?.rental_price || 0) * (Number(line.quantity) || 0);
    }, 0);
  }, [orderLines, itemMap]);

  const addOrderLine = () => {
    if (masterItems.length === 0) return;
    const usedIds = new Set(orderLines.map((l) => Number(l.item_id)));
    const nextItem = masterItems.find((it) => !usedIds.has(it.id)) || masterItems[0];
    setOrderLines((prev) => [...prev, { item_id: nextItem.id, quantity: 1 }]);
  };

  const updateLine = (index, field, value) => {
    setOrderLines((prev) =>
      prev.map((line, i) => (i === index ? { ...line, [field]: value } : line))
    );
  };

  const adjustQty = (index, delta) => {
    setOrderLines((prev) =>
      prev.map((line, i) =>
        i === index
          ? { ...line, quantity: Math.max(1, Number(line.quantity || 1) + delta) }
          : line
      )
    );
  };

  const removeLine = (index) => {
    setOrderLines((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    const mergedMap = new Map();
    for (const line of orderLines) {
      const id = Number(line.item_id);
      const qty = Number(line.quantity);
      if (!id || qty <= 0) continue;
      mergedMap.set(id, (mergedMap.get(id) || 0) + qty);
    }

    const selectedItems = Array.from(mergedMap.entries()).map(([item_id, quantity]) => ({
      item_id,
      quantity
    }));

    if (selectedItems.length === 0) {
      showToast({
        title: 'Pilih minimal 1 barang sewa',
        tone: 'error'
      });
      return;
    }

    createOrder({
      customer_name: customerName.trim(),
      address: address.trim(),
      event_date: eventDate,
      notes: notes.trim(),
      selectedItems
    });

    navigate('/');
  };

  return (
    <motion.div
      variants={PAGE_VARIANTS}
      initial="initial"
      animate="animate"
      exit="exit"
      className="flex flex-col gap-4 pb-4"
    >
      {masterItems.length === 0 ? (
        <EmptyState
          title="Master Barang Masih Kosong"
          description="Tambahkan daftar perlengkapan terop di menu Master Data sebelum membuat order."
          ctaLabel="Buka Master Data"
          onCtaClick={() => navigate('/master')}
        />
      ) : (
        <form
          onSubmit={handleSubmit}
          className="flex flex-col gap-4 rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm"
        >
          <div>
            <h2 className="text-base font-extrabold text-slate-900">Informasi Pelanggan</h2>
            <p className="text-xs font-medium text-slate-400">
              Data lokasi pengiriman dan tanggal acara
            </p>
          </div>

          <div>
            <label htmlFor="order-customer" className="mb-1.5 block text-xs font-bold text-slate-600">
              Nama Pelanggan / Acara
            </label>
            <div className="relative">
              <User className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="order-customer"
                type="text"
                required
                placeholder="Contoh: Bpk. Agus (Resepsi)"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                className="min-h-12 w-full rounded-2xl border border-slate-200 bg-slate-50/70 pr-4 pl-10 text-sm font-semibold text-slate-900 transition-all focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-indigo-500/10"
              />
            </div>
          </div>

          <div>
            <label htmlFor="order-date" className="mb-1.5 block text-xs font-bold text-slate-600">
              Tanggal Acara / Kirim
            </label>
            <div className="relative">
              <Calendar className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="order-date"
                type="date"
                required
                value={eventDate}
                onChange={(e) => setEventDate(e.target.value)}
                className="min-h-12 w-full rounded-2xl border border-slate-200 bg-slate-50/70 pr-4 pl-10 text-sm font-semibold text-slate-900 transition-all focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-indigo-500/10"
              />
            </div>
          </div>

          <div>
            <label htmlFor="order-address" className="mb-1.5 block text-xs font-bold text-slate-600">
              Alamat Pemasangan
            </label>
            <div className="relative">
              <MapPin className="pointer-events-none absolute top-3.5 left-3.5 h-4 w-4 text-slate-400" />
              <textarea
                id="order-address"
                rows={2}
                required
                placeholder="Alamat lengkap lokasi pemasangan terop..."
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full rounded-2xl border border-slate-200 bg-slate-50/70 py-3 pr-4 pl-10 text-sm font-semibold text-slate-900 transition-all focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-indigo-500/10"
              />
            </div>
          </div>

          <div>
            <label htmlFor="order-notes" className="mb-1.5 block text-xs font-bold text-slate-600">
              Catatan Lapangan (Opsional)
            </label>
            <div className="relative">
              <StickyNote className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="order-notes"
                type="text"
                placeholder="Misal: Muat jam 06.30, akses gang sempit"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="min-h-12 w-full rounded-2xl border border-slate-200 bg-slate-50/70 pr-4 pl-10 text-sm font-semibold text-slate-900 transition-all focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-indigo-500/10"
              />
            </div>
          </div>

          <div className="my-1 border-t border-slate-100" />

          {/* Header Item Sewa Dinamis */}
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-extrabold text-slate-900">Item Sewa</h3>
              <p className="text-xs font-medium text-slate-400">
                Pilih perlengkapan &amp; jumlah muatan
              </p>
            </div>
            <motion.button
              type="button"
              whileTap={{ scale: 0.95 }}
              transition={SPRING_PHYSICS}
              onClick={addOrderLine}
              className="inline-flex min-h-12 items-center gap-1.5 rounded-2xl bg-indigo-50 px-4 text-xs font-bold text-indigo-700 ring-1 ring-indigo-200/80"
            >
              <PackagePlus className="h-4 w-4" />
              <span>Tambah Item</span>
            </motion.button>
          </div>

          {/* List Baris Item Dinamis */}
          <div className="flex flex-col gap-3">
            <AnimatePresence mode="popLayout">
              {orderLines.map((line, index) => (
                <motion.div
                  key={index}
                  layout="position"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={SPRING_PHYSICS}
                  className="flex flex-col gap-3 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-3"
                >
                  <div className="flex items-center gap-2">
                    <select
                      aria-label={`Pilih barang baris ${index + 1}`}
                      value={line.item_id}
                      onChange={(e) => updateLine(index, 'item_id', Number(e.target.value))}
                      className="min-h-12 flex-1 rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-900 focus:border-indigo-500 focus:outline-none"
                    >
                      {masterItems.map((it) => (
                        <option key={it.id} value={it.id}>
                          {it.name} ({it.unit})
                        </option>
                      ))}
                    </select>

                    {orderLines.length > 1 && (
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.95 }}
                        transition={SPRING_PHYSICS}
                        onClick={() => removeLine(index)}
                        aria-label="Hapus item"
                        className="flex min-h-12 min-w-12 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </motion.button>
                    )}
                  </div>

                  {/* Stepper Jumlah Thumb-Friendly */}
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-xs font-semibold text-slate-500">
                      Harga:{' '}
                      <strong className="text-indigo-600">
                        {formatRupiah(itemMap.get(Number(line.item_id))?.rental_price || 0)}
                      </strong>
                    </span>

                    <div className="flex items-center gap-2">
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.95 }}
                        transition={SPRING_PHYSICS}
                        onClick={() => adjustQty(index, -1)}
                        aria-label="Kurangi jumlah"
                        className="flex min-h-12 min-w-12 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700"
                      >
                        <Minus className="h-4 w-4" />
                      </motion.button>

                      <input
                        type="number"
                        min="1"
                        aria-label="Jumlah sewa"
                        value={line.quantity}
                        onChange={(e) => updateLine(index, 'quantity', e.target.value)}
                        className="min-h-12 w-16 rounded-xl border border-slate-200 bg-white text-center text-sm font-extrabold text-slate-900 tabular-nums"
                      />

                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.95 }}
                        transition={SPRING_PHYSICS}
                        onClick={() => adjustQty(index, 1)}
                        aria-label="Tambah jumlah"
                        className="flex min-h-12 min-w-12 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700"
                      >
                        <Plus className="h-4 w-4" />
                      </motion.button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          {/* Estimasi Total & Submit */}
          <div className="flex items-center justify-between rounded-2xl bg-indigo-50/70 px-4 py-3 text-sm">
            <span className="font-bold text-indigo-950">Estimasi Sewa</span>
            <strong className="text-base font-extrabold text-indigo-600">
              {formatRupiah(estimatedTotal)}
            </strong>
          </div>

          <motion.button
            type="submit"
            whileTap={{ scale: 0.95 }}
            transition={SPRING_PHYSICS}
            className="flex min-h-14 w-full items-center justify-center rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 px-6 text-sm font-extrabold text-white shadow-lg shadow-indigo-600/25"
          >
            Simpan Order &amp; Buka Checklist
          </motion.button>
        </form>
      )}

      {/* Daftar Order Tersimpan */}
      <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm">
        <h3 className="mb-3 text-sm font-extrabold text-slate-900">
          Daftar Order Aktif ({orders.length})
        </h3>
        <div className="flex flex-col gap-3">
          {orders.map((order) => {
            const loaded = order.items.filter((i) => i.is_loaded).length;
            return (
              <div
                key={order.id}
                className="flex items-center justify-between gap-3 rounded-2xl border border-slate-100 bg-slate-50/70 p-3.5"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-slate-900">
                    {order.customer_name}
                  </p>
                  <p className="mt-0.5 text-xs font-medium text-slate-500">
                    {order.event_date} • {loaded}/{order.items.length} item dimuat
                  </p>
                </div>

                <motion.button
                  type="button"
                  whileTap={{ scale: 0.95 }}
                  transition={SPRING_PHYSICS}
                  onClick={() => {
                    setSelectedOrderId(order.id);
                    navigate('/');
                  }}
                  className="min-h-12 shrink-0 rounded-xl bg-white px-4 text-xs font-bold text-indigo-600 shadow-xs ring-1 ring-slate-200"
                >
                  Cek Muat
                </motion.button>
              </div>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
}
