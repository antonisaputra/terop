import { useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Armchair,
  Database,
  Edit3,
  Fan,
  Layers,
  Lightbulb,
  Package,
  Plus,
  Search,
  Sparkles,
  Table2,
  Tent,
  Trash2,
  X
} from 'lucide-react';
import db from '../db';
import { PAGE_VARIANTS, SPRING_PHYSICS } from '../constants/motion';
import { useTeropData } from '../context/TeropContext';
import FormTambahBarang, { ITEM_CATEGORIES } from '../components/FormTambahBarang';
import EmptyState from '../components/ui/EmptyState';
import { ListSkeleton } from '../components/ui/ShimmerSkeleton';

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
 * Halaman Master Data Barang (Offline-First CRUD dengan Dexie.js & useLiveQuery).
 * Route: /master
 */
export default function MasterBarang() {
  const { showToast } = useTeropData();

  // Query reaktif otomatis ke IndexedDB (TeropDB.barang)
  const barangList = useLiveQuery(() => db.barang.orderBy('id').reverse().toArray());

  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('Semua');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);

  const isLoading = barangList === undefined;

  const categories = useMemo(() => {
    const dynamicCats = (barangList || []).map((b) => b.kategori).filter(Boolean);
    return ['Semua', ...Array.from(new Set([...ITEM_CATEGORIES, ...dynamicCats]))];
  }, [barangList]);

  const filteredItems = useMemo(() => {
    if (!barangList) return [];
    const query = searchQuery.trim().toLowerCase();
    return barangList.filter((item) => {
      const matchCat = activeCategory === 'Semua' || item.kategori === activeCategory;
      const matchQuery =
        !query ||
        item.nama.toLowerCase().includes(query) ||
        item.kategori.toLowerCase().includes(query);
      return matchCat && matchQuery;
    });
  }, [barangList, searchQuery, activeCategory]);

  // CREATE & UPDATE ke Dexie.js
  const handleSaveBarang = async (payload) => {
    if (editingItem) {
      await db.barang.update(editingItem.id, payload);
      showToast({
        title: 'Barang diperbarui',
        description: payload.nama,
        tone: 'info'
      });
    } else {
      await db.barang.add(payload);
      showToast({
        title: 'Barang ditambahkan ke TeropDB',
        description: payload.nama,
        tone: 'success'
      });
    }
  };

  // DELETE dari Dexie.js
  const handleDeleteBarang = async (item) => {
    await db.barang.delete(item.id);
    showToast({
      title: 'Barang dihapus',
      description: item.nama,
      tone: 'info'
    });
  };

  const handleOpenCreate = () => {
    setEditingItem(null);
    setIsFormOpen(true);
  };

  const handleOpenEdit = (item) => {
    setEditingItem(item);
    setIsFormOpen(true);
  };

  return (
    <motion.div
      variants={PAGE_VARIANTS}
      initial="initial"
      animate="animate"
      exit="exit"
      className="flex flex-col gap-4 pb-24"
    >
      {/* Indikator Offline-First IndexedDB */}
      <div className="flex items-center justify-between rounded-2xl border border-indigo-100 bg-indigo-50/70 px-4 py-2.5 text-xs font-semibold text-indigo-800">
        <span className="flex items-center gap-2">
          <Database className="h-4 w-4 text-indigo-600" />
          <span>Penyimpanan Lokal: TeropDB (Offline-Ready)</span>
        </span>
        <span className="rounded-full bg-white px-2.5 py-0.5 font-extrabold text-indigo-600 shadow-xs">
          {barangList ? barangList.length : '...'} Item
        </span>
      </div>

      {/* Search Bar Pill-Shaped */}
      <div className="relative">
        <Search className="pointer-events-none absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2 text-slate-400" />
        <input
          type="search"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Cari nama barang atau kategori..."
          aria-label="Cari barang terop"
          className="min-h-12 w-full rounded-full border border-slate-200/80 bg-white pr-12 pl-12 text-sm font-medium text-slate-900 shadow-sm transition-all placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-4 focus:ring-indigo-500/10"
        />
        {searchQuery && (
          <motion.button
            type="button"
            whileTap={{ scale: 0.95 }}
            transition={SPRING_PHYSICS}
            onClick={() => setSearchQuery('')}
            aria-label="Hapus pencarian"
            className="absolute top-1/2 right-1 flex min-h-12 min-w-12 -translate-y-1/2 items-center justify-center rounded-full text-slate-400 hover:text-slate-700"
          >
            <X className="h-4 w-4" />
          </motion.button>
        )}
      </div>

      {/* Filter Chips Horizontal Scroll */}
      <div
        className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        role="tablist"
        aria-label="Filter kategori barang"
      >
        {categories.map((kategori) => {
          const isActive = activeCategory === kategori;
          return (
            <motion.button
              key={kategori}
              type="button"
              role="tab"
              aria-selected={isActive}
              whileTap={{ scale: 0.95 }}
              transition={SPRING_PHYSICS}
              onClick={() => setActiveCategory(kategori)}
              className={`relative min-h-12 shrink-0 rounded-full px-4 text-xs font-bold transition-colors ${
                isActive
                  ? 'text-white'
                  : 'border border-slate-200/80 bg-white text-slate-600 shadow-xs hover:text-indigo-600'
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="master-category-chip"
                  transition={SPRING_PHYSICS}
                  className="absolute inset-0 rounded-full bg-gradient-to-r from-indigo-600 to-violet-600 shadow-md shadow-indigo-600/20"
                />
              )}
              <span className="relative z-10">{kategori}</span>
            </motion.button>
          );
        })}
      </div>

      {/* List Card Barang (Reaktif via useLiveQuery) */}
      {isLoading ? (
        <ListSkeleton count={4} />
      ) : (
        <div className="flex flex-col gap-3">
          <AnimatePresence mode="popLayout">
            {filteredItems.length === 0 ? (
              <EmptyState
                key="empty-dexie"
                title={
                  barangList.length === 0
                    ? 'Belum Ada Master Barang'
                    : 'Barang Tidak Ditemukan'
                }
                description={
                  barangList.length === 0
                    ? 'Mulai tambahkan daftar perlengkapan terop Anda ke database lokal.'
                    : 'Coba ubah kata kunci pencarian atau pilih kategori lain.'
                }
                ctaLabel="Tambah Barang Pertama"
                onCtaClick={handleOpenCreate}
              />
            ) : (
              filteredItems.map((item, index) => {
                const Icon = CATEGORY_ICON_MAP[item.kategori] || Package;
                return (
                  <motion.article
                    key={item.id}
                    layout="position"
                    initial={{ opacity: 0, y: 18, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.94, transition: { duration: 0.14 } }}
                    transition={{ ...SPRING_PHYSICS, delay: Math.min(index * 0.04, 0.28) }}
                    className="flex flex-col gap-3 rounded-3xl border border-slate-100 bg-white p-4 shadow-sm"
                  >
                    <div className="flex items-center gap-4">
                      {item.gambar ? (
                        <img
                          src={item.gambar}
                          alt={item.nama}
                          className="h-14 w-14 shrink-0 rounded-2xl border border-slate-100 object-cover"
                        />
                      ) : (
                        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-50 to-violet-100 text-indigo-600">
                          <Icon className="h-6 w-6" />
                        </div>
                      )}

                      <div className="min-w-0 flex-1">
                        <span className="inline-block rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-bold text-indigo-600">
                          {item.kategori}
                        </span>
                        <h3 className="mt-1 truncate text-base font-bold text-slate-900">
                          {item.nama}
                        </h3>
                        <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs">
                          <span className="font-semibold text-slate-500">
                            Stok:{' '}
                            <strong className="text-slate-800">
                              {item.jumlah} {item.satuan || 'pcs'}
                            </strong>
                          </span>
                          <span className="text-slate-300">•</span>
                          <span className="font-extrabold text-indigo-600">
                            {formatRupiah(item.harga)}
                            <span className="font-medium text-slate-400">
                              /{item.satuan || 'pcs'}
                            </span>
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Tombol Aksi Edit & Hapus per Card */}
                    <div className="flex items-center justify-end gap-2 border-t border-slate-100 pt-2.5">
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.95 }}
                        transition={SPRING_PHYSICS}
                        onClick={() => handleOpenEdit(item)}
                        className="inline-flex min-h-12 items-center gap-1.5 rounded-2xl bg-slate-100 px-4 text-xs font-bold text-slate-700 transition-colors hover:bg-indigo-50 hover:text-indigo-700"
                      >
                        <Edit3 className="h-4 w-4" />
                        <span>Edit</span>
                      </motion.button>

                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.95 }}
                        transition={SPRING_PHYSICS}
                        onClick={() => handleDeleteBarang(item)}
                        className="inline-flex min-h-12 items-center gap-1.5 rounded-2xl bg-rose-50 px-4 text-xs font-bold text-rose-600 transition-colors hover:bg-rose-100"
                      >
                        <Trash2 className="h-4 w-4" />
                        <span>Hapus</span>
                      </motion.button>
                    </div>
                  </motion.article>
                );
              })
            )}
          </AnimatePresence>
        </div>
      )}

      {/* Floating Action Button (FAB) Tambah Barang */}
      <div className="pointer-events-none fixed bottom-24 inset-x-0 z-40 mx-auto flex w-full max-w-lg justify-end px-4 pb-safe">
        <motion.button
          type="button"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          transition={SPRING_PHYSICS}
          onClick={handleOpenCreate}
          aria-label="Tambah barang baru"
          className="pointer-events-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-xl shadow-indigo-600/35 ring-4 ring-white/80"
        >
          <Plus className="h-7 w-7 stroke-[2.5]" />
        </motion.button>
      </div>

      {/* Modal Bottom Sheet Create / Update */}
      <FormTambahBarang
        isOpen={isFormOpen}
        initialData={editingItem}
        onClose={() => setIsFormOpen(false)}
        onSubmit={handleSaveBarang}
      />
    </motion.div>
  );
}
