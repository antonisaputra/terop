import { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import {
  Armchair,
  Edit3,
  Fan,
  Layers,
  Lightbulb,
  Loader2,
  MoreVertical,
  Package,
  Plus,
  Search,
  Sparkles,
  Table2,
  Tent,
  Trash2,
  X
} from 'lucide-react';
import { api } from '../api';
import FormTambahBarang, { ITEM_CATEGORIES } from './FormTambahBarang';

const CATEGORY_ICON_MAP = {
  Tenda: Tent,
  Kursi: Armchair,
  Meja: Table2,
  Panggung: Layers,
  'Kain Dekor': Sparkles,
  Penerangan: Lightbulb,
  Pendingin: Fan,
  Umum: Package
};

function formatRupiah(amount) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0
  }).format(Number(amount) || 0);
}

/**
 * Kartu item Soft UI dengan thumbnail/icon, stok, harga sewa, dan menu opsi Edit/Hapus.
 */
function MasterItemCard({
  item,
  index,
  isMenuOpen,
  onToggleMenu,
  onEdit,
  onDelete
}) {
  const Icon = CATEGORY_ICON_MAP[item.category] || Package;

  return (
    <motion.article
      layout="position"
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.15 } }}
      transition={{
        type: 'spring',
        stiffness: 360,
        damping: 28,
        delay: Math.min(index * 0.045, 0.3)
      }}
      className="relative flex items-center gap-3.5 rounded-3xl border border-slate-100 bg-white p-4 shadow-[0_8px_30px_rgb(0,0,0,0.04)]"
    >
      {/* Thumbnail Foto atau Icon Placeholder */}
      {item.image_url ? (
        <img
          src={item.image_url}
          alt={item.name}
          className="h-14 w-14 shrink-0 rounded-2xl border border-slate-100 object-cover"
        />
      ) : (
        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-50 to-violet-100 text-indigo-600">
          <Icon className="h-6 w-6" />
        </div>
      )}

      {/* Info Barang */}
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[10px] font-bold text-indigo-600">
            {item.category}
          </span>
        </div>

        <h3 className="mt-1 truncate text-[15px] font-bold text-slate-900">
          {item.name}
        </h3>

        <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
          <span className="font-semibold text-slate-500">
            Stok:{' '}
            <strong className="text-slate-800">
              {item.stock} {item.unit}
            </strong>
          </span>
          <span className="text-slate-300">•</span>
          <span className="font-extrabold text-indigo-600">
            {formatRupiah(item.rental_price)}
            <span className="font-medium text-slate-400">/{item.unit}</span>
          </span>
        </div>
      </div>

      {/* Tombol Titik Tiga (Opsi Edit / Hapus) */}
      <div className="relative shrink-0">
        <motion.button
          type="button"
          whileTap={{ scale: 0.9 }}
          onClick={() => onToggleMenu(item.id)}
          aria-label={`Opsi untuk ${item.name}`}
          className="flex h-10 w-10 items-center justify-center rounded-2xl text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
        >
          <MoreVertical className="h-5 w-5" />
        </motion.button>

        <AnimatePresence>
          {isMenuOpen && (
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: -6 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: -6 }}
              transition={{ duration: 0.15 }}
              className="absolute top-11 right-0 z-30 w-40 overflow-hidden rounded-2xl border border-slate-200/80 bg-white/95 p-1.5 shadow-xl backdrop-blur-md"
            >
              <button
                type="button"
                onClick={() => onEdit(item)}
                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-xs font-bold text-slate-700 transition-colors hover:bg-indigo-50 hover:text-indigo-700"
              >
                <Edit3 className="h-4 w-4" />
                <span>Edit Barang</span>
              </button>
              <button
                type="button"
                onClick={() => onDelete(item)}
                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-xs font-bold text-rose-600 transition-colors hover:bg-rose-50"
              >
                <Trash2 className="h-4 w-4" />
                <span>Hapus</span>
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.article>
  );
}

/**
 * Halaman Master Data Barang bergaya Modern Soft UI / Glassmorphism.
 */
export default function MasterData() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('Semua');
  const [openMenuId, setOpenMenuId] = useState(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [error, setError] = useState('');

  const loadItems = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await api.getItems();
      setItems(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadItems();
  }, [loadItems]);

  const categories = useMemo(() => {
    const dynamicCats = items.map((it) => it.category).filter(Boolean);
    return ['Semua', ...Array.from(new Set([...ITEM_CATEGORIES, ...dynamicCats]))];
  }, [items]);

  const filteredItems = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      const matchCategory =
        activeCategory === 'Semua' || item.category === activeCategory;
      const matchQuery =
        !query ||
        item.name.toLowerCase().includes(query) ||
        item.category.toLowerCase().includes(query);
      return matchCategory && matchQuery;
    });
  }, [items, searchQuery, activeCategory]);

  const handleOpenCreate = () => {
    setOpenMenuId(null);
    setEditingItem(null);
    setIsFormOpen(true);
  };

  const handleOpenEdit = (item) => {
    setOpenMenuId(null);
    setEditingItem(item);
    setIsFormOpen(true);
  };

  const handleSaveItem = async (payload) => {
    if (editingItem) {
      const updated = await api.updateItem(editingItem.id, payload);
      setItems((prev) => prev.map((it) => (it.id === editingItem.id ? updated : it)));
    } else {
      const created = await api.createItem(payload);
      setItems((prev) => [created, ...prev]);
    }
  };

  const handleDeleteItem = async (item) => {
    setOpenMenuId(null);
    setError('');
    try {
      await api.deleteItem(item.id);
      setItems((prev) => prev.filter((it) => it.id !== item.id));
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <section
        className="flex flex-col gap-4 pb-24"
        onClick={() => openMenuId && setOpenMenuId(null)}
      >
        {/* Search Bar Pill-Shaped */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative"
        >
          <Search className="pointer-events-none absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari tenda, kursi, meja, atau kain..."
            aria-label="Cari barang terop"
            className="min-h-[50px] w-full rounded-full border border-slate-200/80 bg-white pr-11 pl-12 text-sm font-medium text-slate-900 shadow-[0_8px_30px_rgb(0,0,0,0.04)] transition-all placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-4 focus:ring-indigo-500/10"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Hapus pencarian"
              className="absolute top-1/2 right-3 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </motion.div>

        {/* Horizontal Scrollable Category Filter Chips */}
        <div
          className="-mx-3.5 flex gap-2 overflow-x-auto px-3.5 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          role="tablist"
          aria-label="Filter kategori barang"
        >
          {categories.map((category) => {
            const isActive = activeCategory === category;
            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveCategory(category)}
                className={`relative min-h-[38px] shrink-0 rounded-full px-4 text-xs font-bold transition-colors ${
                  isActive
                    ? 'text-white'
                    : 'border border-slate-200/80 bg-white text-slate-600 shadow-xs hover:text-indigo-600'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="master-category-chip"
                    transition={{ type: 'spring', stiffness: 420, damping: 30 }}
                    className="absolute inset-0 rounded-full bg-gradient-to-r from-indigo-600 to-violet-600 shadow-md shadow-indigo-600/20"
                  />
                )}
                <span className="relative z-10">{category}</span>
              </button>
            );
          })}
        </div>

        {/* Ringkasan Jumlah Item */}
        <div className="flex items-center justify-between px-1">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Inventaris Terop ({filteredItems.length})
          </p>
          <span className="text-xs font-semibold text-indigo-600">
            Tap ⋮ untuk edit/hapus
          </span>
        </div>

        {error && (
          <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700">
            {error}
          </div>
        )}

        {/* List Barang Soft UI */}
        {loading ? (
          <div className="flex items-center justify-center gap-2 rounded-3xl bg-white py-12 text-sm font-semibold text-slate-500 shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
            <Loader2 className="h-5 w-5 animate-spin text-indigo-600" />
            <span>Memuat master barang...</span>
          </div>
        ) : (
          <div
            className="flex flex-col gap-3"
            onClick={(e) => e.stopPropagation()}
          >
            <AnimatePresence mode="popLayout">
              {filteredItems.length === 0 ? (
                <motion.div
                  key="empty-master"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="rounded-3xl border border-dashed border-slate-300 bg-white/75 px-5 py-10 text-center text-sm font-medium text-slate-500"
                >
                  Tidak ada barang yang cocok dengan filter ini.
                </motion.div>
              ) : (
                filteredItems.map((item, index) => (
                  <MasterItemCard
                    key={item.id}
                    item={item}
                    index={index}
                    isMenuOpen={openMenuId === item.id}
                    onToggleMenu={(id) =>
                      setOpenMenuId((prev) => (prev === id ? null : id))
                    }
                    onEdit={handleOpenEdit}
                    onDelete={handleDeleteItem}
                  />
                ))
              )}
            </AnimatePresence>
          </div>
        )}

        {/* Floating Action Button (FAB) Pojok Kanan Bawah */}
        <div className="pointer-events-none fixed bottom-[86px] left-1/2 z-40 flex w-full max-w-[512px] -translate-x-1/2 justify-end px-4 pb-safe">
          <motion.button
            type="button"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.92 }}
            onClick={handleOpenCreate}
            aria-label="Tambah barang baru"
            className="pointer-events-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-xl shadow-indigo-600/35 ring-4 ring-white/80"
          >
            <Plus className="h-7 w-7 stroke-[2.5]" />
          </motion.button>
        </div>

        {/* Bottom Sheet Form Tambah / Edit Barang */}
        <FormTambahBarang
          isOpen={isFormOpen}
          initialData={editingItem}
          onClose={() => setIsFormOpen(false)}
          onSubmit={handleSaveItem}
        />
      </section>
    </MotionConfig>
  );
}
