import { useEffect, useState } from 'react';
import { api } from '../api';

const CATEGORIES = ['Tenda', 'Kursi', 'Meja', 'Kain Dekor', 'Penerangan', 'Pendingin', 'Umum'];

export default function MasterItemsPage() {
  const [items, setItems] = useState([]);
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Tenda');
  const [unit, setUnit] = useState('set');
  const [stock, setStock] = useState(1);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  async function loadItems() {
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
  }

  useEffect(() => {
    loadItems();
  }, []);

  async function handleAddItem(e) {
    e.preventDefault();
    setError('');
    try {
      await api.createItem({ name, category, unit, stock: Number(stock) });
      setName('');
      setStock(1);
      await loadItems();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete(id) {
    setError('');
    try {
      await api.deleteItem(id);
      setItems((prev) => prev.filter((item) => item.id !== id));
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <section className="page-section">
      <form className="card form-stack" onSubmit={handleAddItem}>
        <h2 className="section-title">Tambah Master Barang</h2>
        {error && <div className="alert-error">{error}</div>}

        <div>
          <label htmlFor="item_name" className="field-label">
            Nama Perlengkapan Terop
          </label>
          <input
            id="item_name"
            className="text-input"
            placeholder="Contoh: Terop Plafon 6x6m"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </div>

        <div className="grid-2">
          <div>
            <label htmlFor="item_category" className="field-label">
              Kategori
            </label>
            <select
              id="item_category"
              className="select-input"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="item_unit" className="field-label">
              Satuan
            </label>
            <input
              id="item_unit"
              className="text-input"
              placeholder="set / buah / unit"
              value={unit}
              onChange={(e) => setUnit(e.target.value)}
              required
            />
          </div>
        </div>

        <div>
          <label htmlFor="item_stock" className="field-label">
            Total Stok Gudang
          </label>
          <input
            id="item_stock"
            type="number"
            min="0"
            className="text-input"
            value={stock}
            onChange={(e) => setStock(e.target.value)}
            required
          />
        </div>

        <button type="submit" className="btn-primary btn-full">
          Tambah ke Master Barang
        </button>
      </form>

      <div className="card">
        <h3 className="section-title">Daftar Master Barang ({items.length})</h3>
        {loading ? (
          <p className="muted-text">Memuat master barang...</p>
        ) : (
          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Barang</th>
                  <th>Kategori</th>
                  <th>Stok</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item.id}>
                    <td>{item.name}</td>
                    <td>{item.category}</td>
                    <td>
                      {item.stock} {item.unit}
                    </td>
                    <td>
                      <button
                        type="button"
                        className="btn-danger-sm"
                        onClick={() => handleDelete(item.id)}
                      >
                        Hapus
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
