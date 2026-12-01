import Dexie from 'dexie';

/**
 * Konfigurasi Database Lokal (IndexedDB) menggunakan Dexie.js.
 * Offline-First: data tersimpan permanen di perangkat tanpa perlu backend server.
 */
export const db = new Dexie('TeropDB');

db.version(1).stores({
  barang: '++id, nama, kategori, jumlah, harga'
});

// Seed data awal otomatis saat database TeropDB pertama kali dibuat di browser
db.on('populate', async () => {
  await db.barang.bulkAdd([
    {
      nama: 'Terop / Tenda Plafon 4x6m',
      kategori: 'Tenda',
      jumlah: 12,
      harga: 250000,
      satuan: 'set',
      gambar: null
    },
    {
      nama: 'Terop Kerucut / Sarnafil 3x3m',
      kategori: 'Tenda',
      jumlah: 8,
      harga: 350000,
      satuan: 'set',
      gambar: null
    },
    {
      nama: 'Kursi Futura + Cover Putih',
      kategori: 'Kursi',
      jumlah: 300,
      harga: 12000,
      satuan: 'buah',
      gambar: null
    },
    {
      nama: 'Meja Prasmanan + Taplak',
      kategori: 'Meja',
      jumlah: 20,
      harga: 60000,
      satuan: 'unit',
      gambar: null
    },
    {
      nama: 'Panggung Rigging 4x6m',
      kategori: 'Panggung',
      jumlah: 4,
      harga: 850000,
      satuan: 'set',
      gambar: null
    },
    {
      nama: 'Kain Dekor Plafon (Gold/Putih)',
      kategori: 'Kain Dekor',
      jumlah: 10,
      harga: 150000,
      satuan: 'paket',
      gambar: null
    },
    {
      nama: 'Lampu Sorot LED Tenda',
      kategori: 'Penerangan',
      jumlah: 30,
      harga: 25000,
      satuan: 'unit',
      gambar: null
    },
    {
      nama: 'Kipas Blower Embun',
      kategori: 'Pendingin',
      jumlah: 10,
      harga: 175000,
      satuan: 'unit',
      gambar: null
    }
  ]);
});

export default db;
