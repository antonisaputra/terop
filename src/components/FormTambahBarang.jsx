import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CloudUpload, ImageIcon, Loader2, Trash2, X } from 'lucide-react';
import { SPRING_PHYSICS } from '../constants/motion';

export const ITEM_CATEGORIES = [
  'Tenda',
  'Kursi',
  'Meja',
  'Panggung',
  'Kain Dekor',
  'Penerangan',
  'Pendingin',
  'Umum'
];

const DEFAULT_FORM = {
  nama: '',
  kategori: 'Tenda',
  satuan: 'set',
  jumlah: 1,
  harga: 0,
  gambar: ''
};

function formatRupiah(value) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0
  }).format(Number(value) || 0);
}

/**
 * Modal Bottom Sheet untuk Tambah / Edit Barang pada database Dexie (TeropDB.barang).
 */
export default function FormTambahBarang({
  isOpen,
  initialData = null,
  onClose,
  onSubmit
}) {
  const [form, setForm] = useState(DEFAULT_FORM);
  const [isDragging, setIsDragging] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const fileInputRef = useRef(null);

  const isEditMode = Boolean(initialData?.id);

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    if (initialData) {
      setForm({
        nama: initialData.nama ?? '',
        kategori: initialData.kategori ?? 'Tenda',
        satuan: initialData.satuan ?? 'set',
        jumlah: initialData.jumlah ?? 0,
        harga: initialData.harga ?? 0,
        gambar: initialData.gambar ?? ''
      });
    } else {
      setForm(DEFAULT_FORM);
    }
  }, [isOpen, initialData]);

  const handleFieldChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const processImageFile = (file) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('File harus berupa gambar (PNG, JPG, WEBP).');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setError('Ukuran gambar maksimal 2 MB agar ringan disimpan di IndexedDB.');
      return;
    }

    setError('');
    const reader = new FileReader();
    reader.onload = () => {
      handleFieldChange('gambar', String(reader.result || ''));
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setIsDragging(false);
    processImageFile(event.dataTransfer.files?.[0]);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    if (!form.nama.trim()) {
      setError('Nama barang wajib diisi.');
      return;
    }

    const parsedJumlah = Number(form.jumlah);
    const parsedHarga = Number(form.harga);
    if (Number.isNaN(parsedJumlah) || parsedJumlah < 0) {
      setError('Jumlah stok harus angka >= 0.');
      return;
    }
    if (Number.isNaN(parsedHarga) || parsedHarga < 0) {
      setError('Harga sewa harus angka >= 0.');
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit({
        nama: form.nama.trim(),
        kategori: form.kategori,
        satuan: form.satuan.trim() || 'pcs',
        jumlah: parsedJumlah,
        harga: parsedHarga,
        gambar: form.gambar || null
      });
      onClose();
    } catch (err) {
      setError(err.message || 'Gagal menyimpan barang ke database lokal.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-end justify-center">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-900/45 backdrop-blur-xs"
          />

          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="form-barang-title"
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={SPRING_PHYSICS}
            className="relative z-10 flex max-h-[92dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl"
          >
            <div className="flex justify-center pt-3 pb-1">
              <div className="h-1.5 w-12 rounded-full bg-slate-200" />
            </div>

            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3">
              <div>
                <h2 id="form-barang-title" className="text-lg font-extrabold text-slate-900">
                  {isEditMode ? 'Edit Data Barang' : 'Tambah Barang Baru'}
                </h2>
                <p className="text-xs font-medium text-slate-400">
                  Tersimpan otomatis di database lokal perangkat (IndexedDB)
                </p>
              </div>
              <motion.button
                type="button"
                whileTap={{ scale: 0.95 }}
                transition={SPRING_PHYSICS}
                onClick={onClose}
                aria-label="Tutup form"
                className="flex min-h-12 min-w-12 items-center justify-center rounded-full bg-slate-100 text-slate-500 transition-colors hover:bg-slate-200 hover:text-slate-800"
              >
                <X className="h-5 w-5" />
              </motion.button>
            </div>

            <form
              onSubmit={handleSubmit}
              className="flex flex-1 flex-col gap-4 overflow-y-auto px-5 pt-4 pb-2"
            >
              {error && (
                <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700">
                  {error}
                </div>
              )}

              {/* Area Upload Gambar Drag & Drop */}
              <div>
                <span className="mb-1.5 block text-xs font-bold text-slate-600">
                  Foto Barang (Opsional)
                </span>

                {form.gambar ? (
                  <div className="relative overflow-hidden rounded-3xl border border-indigo-100 bg-slate-50 p-2">
                    <img
                      src={form.gambar}
                      alt="Preview barang"
                      className="h-40 w-full rounded-2xl object-cover"
                    />
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.95 }}
                      onClick={() => handleFieldChange('gambar', '')}
                      className="absolute top-4 right-4 inline-flex min-h-10 items-center gap-1.5 rounded-full bg-white/90 px-3 text-xs font-bold text-rose-600 shadow-md backdrop-blur-sm"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Hapus</span>
                    </motion.button>
                  </div>
                ) : (
                  <div
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsDragging(true);
                    }}
                    onDragLeave={() => setIsDragging(false)}
                    onDrop={handleDrop}
                    onClick={() => fileInputRef.current?.click()}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        fileInputRef.current?.click();
                      }
                    }}
                    className={`flex cursor-pointer flex-col items-center justify-center rounded-3xl border-2 border-dashed px-4 py-6 text-center transition-all ${
                      isDragging
                        ? 'border-indigo-500 bg-indigo-50/70'
                        : 'border-slate-300 bg-slate-50/60 hover:border-indigo-400 hover:bg-indigo-50/30'
                    }`}
                  >
                    <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
                      <CloudUpload className="h-6 w-6" />
                    </div>
                    <p className="text-sm font-bold text-slate-700">
                      Drag &amp; drop foto atau klik untuk pilih
                    </p>
                    <p className="mt-1 flex items-center gap-1 text-xs text-slate-400">
                      <ImageIcon className="h-3.5 w-3.5" />
                      <span>PNG, JPG, WEBP (Maks. 2 MB)</span>
                    </p>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => processImageFile(e.target.files?.[0])}
                    />
                  </div>
                )}
              </div>

              <div>
                <label htmlFor="dexie-nama" className="mb-1.5 block text-xs font-bold text-slate-600">
                  Nama Barang
                </label>
                <input
                  id="dexie-nama"
                  type="text"
                  required
                  placeholder="Contoh: Terop Plafon VIP 4x6m"
                  value={form.nama}
                  onChange={(e) => handleFieldChange('nama', e.target.value)}
                  className="min-h-12 w-full rounded-2xl border border-slate-200 bg-slate-50/70 px-4 text-sm font-semibold text-slate-900 transition-all focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-indigo-500/10"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="dexie-kategori" className="mb-1.5 block text-xs font-bold text-slate-600">
                    Kategori
                  </label>
                  <select
                    id="dexie-kategori"
                    value={form.kategori}
                    onChange={(e) => handleFieldChange('kategori', e.target.value)}
                    className="min-h-12 w-full rounded-2xl border border-slate-200 bg-slate-50/70 px-3.5 text-sm font-semibold text-slate-900 transition-all focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-indigo-500/10"
                  >
                    {ITEM_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="dexie-satuan" className="mb-1.5 block text-xs font-bold text-slate-600">
                    Satuan
                  </label>
                  <input
                    id="dexie-satuan"
                    type="text"
                    required
                    placeholder="set / buah / unit"
                    value={form.satuan}
                    onChange={(e) => handleFieldChange('satuan', e.target.value)}
                    className="min-h-12 w-full rounded-2xl border border-slate-200 bg-slate-50/70 px-4 text-sm font-semibold text-slate-900 transition-all focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-indigo-500/10"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="dexie-jumlah" className="mb-1.5 block text-xs font-bold text-slate-600">
                    Jumlah Stok
                  </label>
                  <input
                    id="dexie-jumlah"
                    type="number"
                    min="0"
                    required
                    value={form.jumlah}
                    onChange={(e) => handleFieldChange('jumlah', e.target.value)}
                    className="min-h-12 w-full rounded-2xl border border-slate-200 bg-slate-50/70 px-4 text-sm font-semibold text-slate-900 tabular-nums transition-all focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-indigo-500/10"
                  />
                </div>

                <div>
                  <label htmlFor="dexie-harga" className="mb-1.5 block text-xs font-bold text-slate-600">
                    Harga Sewa (Rp)
                  </label>
                  <div className="relative">
                    <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-xs font-bold text-slate-400">
                      Rp
                    </span>
                    <input
                      id="dexie-harga"
                      type="number"
                      min="0"
                      step="1000"
                      required
                      value={form.harga}
                      onChange={(e) => handleFieldChange('harga', e.target.value)}
                      className="min-h-12 w-full rounded-2xl border border-slate-200 bg-slate-50/70 pr-3.5 pl-9 text-sm font-semibold text-slate-900 tabular-nums transition-all focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-indigo-500/10"
                    />
                  </div>
                </div>
              </div>

              <p className="text-right text-xs font-semibold text-indigo-600">
                Tarif tampil: {formatRupiah(form.harga)} / {form.satuan || 'pcs'}
              </p>

              <div className="sticky bottom-0 -mx-5 mt-2 border-t border-slate-100 bg-white/90 px-5 py-3.5 backdrop-blur-md pb-safe">
                <motion.button
                  type="submit"
                  disabled={submitting}
                  whileTap={{ scale: 0.95 }}
                  transition={SPRING_PHYSICS}
                  className="flex min-h-14 w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 text-sm font-extrabold text-white shadow-lg shadow-indigo-600/25 disabled:opacity-60"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-5 w-5 animate-spin" />
                      <span>Menyimpan ke Database...</span>
                    </>
                  ) : (
                    <span>{isEditMode ? 'Simpan Perubahan' : 'Simpan Barang'}</span>
                  )}
                </motion.button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
