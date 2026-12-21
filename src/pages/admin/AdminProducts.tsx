import React, { useEffect, useMemo, useState } from 'react';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  updateDoc,
} from 'firebase/firestore';
import { Edit2, Plus, Search, Trash2, X } from 'lucide-react';
import { db, isFirebaseConfigured } from '../../firebase';
import { DEFAULT_PRODUCT_IMAGE, siteId } from '../../constants/siteConfig';
import Pagination from '../../components/Pagination';
import ImageUpload from '../../components/admin/ImageUpload';
import {
  DEFAULT_PRODUCTS,
  PRODUCT_CATEGORIES,
  type ProductItem,
  type ProductVariation,
} from '../../data/defaultData';
import { formatNairaInput, parseNumericPrice } from '../../utils/dateFormat';

const ITEMS_PER_PAGE = 10;

export default function AdminProducts() {
  const [products, setProducts] = useState<ProductItem[]>(DEFAULT_PRODUCTS);
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<'name' | 'position' | 'price' | 'stock'>(
    'name'
  );
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [currentPage, setCurrentPage] = useState(1);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [formError, setFormError] = useState('');

  const [form, setForm] = useState({
    position: 0,
    name: '',
    category: PRODUCT_CATEGORIES[0] as string,
    shortDescription: '',
    price: '',
    salePrice: '',
    stock: 0,
    imageUrl: '',
    variations: [] as ProductVariation[],
  });

  useEffect(() => {
    if (!isFirebaseConfigured || !db) return;
    const unsub = onSnapshot(
      collection(db, 'sites', siteId, 'products'),
      (snap) => {
        setProducts(
          snap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<ProductItem, 'id'>),
          }))
        );
      },
      (err) => console.warn('AdminProducts error:', err.message)
    );
    return () => unsub();
  }, []);

  const filteredAndSorted = useMemo(() => {
    const term = search.trim().toLowerCase();
    const list = products.filter(
      (p) =>
        !term ||
        p.name.toLowerCase().includes(term) ||
        (p.shortDescription || '').toLowerCase().includes(term)
    );

    return [...list].sort((a, b) => {
      let cmp = 0;
      if (sortBy === 'name') cmp = a.name.localeCompare(b.name);
      else if (sortBy === 'position')
        cmp = (a.position || 0) - (b.position || 0);
      else if (sortBy === 'price')
        cmp =
          parseNumericPrice(a.salePrice || a.price) -
          parseNumericPrice(b.salePrice || b.price);
      else if (sortBy === 'stock') cmp = (a.stock || 0) - (b.stock || 0);
      return sortOrder === 'asc' ? cmp : -cmp;
    });
  }, [products, search, sortBy, sortOrder]);

  const totalPages = Math.ceil(filteredAndSorted.length / ITEMS_PER_PAGE);
  const paginated = filteredAndSorted.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  const openAdd = () => {
    setEditingId(null);
    setFormError('');
    setForm({
      position: products.length + 1,
      name: '',
      category: PRODUCT_CATEGORIES[0],
      shortDescription: '',
      price: '',
      salePrice: '',
      stock: 50,
      imageUrl: '',
      variations: [],
    });
    setModalOpen(true);
  };

  const openEdit = (p: ProductItem) => {
    setEditingId(p.id);
    setFormError('');
    setForm({
      position: p.position || 0,
      name: p.name || '',
      category: p.category || PRODUCT_CATEGORIES[0],
      shortDescription: p.shortDescription || '',
      price: p.price || '',
      salePrice: p.salePrice || '',
      stock: p.stock ?? 0,
      imageUrl: p.imageUrl || '',
      variations: p.variations ? [...p.variations] : [],
    });
    setModalOpen(true);
  };

  const handleAddVariation = () => {
    setForm((prev) => ({
      ...prev,
      variations: [...prev.variations, { name: '', price: '', salePrice: '' }],
    }));
  };

  const handleVariationChange = (
    idx: number,
    field: keyof ProductVariation,
    val: string
  ) => {
    setForm((prev) => {
      const next = [...prev.variations];
      next[idx] = { ...next[idx], [field]: val };
      return { ...prev, variations: next };
    });
  };

  const handleRemoveVariation = (idx: number) => {
    setForm((prev) => ({
      ...prev,
      variations: prev.variations.filter((_, i) => i !== idx),
    }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    const validVariations = form.variations
      .filter((v) => v.name.trim() && v.price.trim())
      .map((v) => ({
        name: v.name.trim(),
        price: formatNairaInput(v.price),
        ...(v.salePrice?.trim()
          ? { salePrice: formatNairaInput(v.salePrice) }
          : {}),
      }));

    if (!form.price.trim() && validVariations.length === 0) {
      setFormError(
        'Please enter either a base Price or at least one Product Variation.'
      );
      return;
    }

    if (!db) {
      setModalOpen(false);
      return;
    }

    const payload = {
      position: Number(form.position) || 0,
      name: form.name.trim(),
      category: form.category.trim(),
      shortDescription: form.shortDescription.trim(),
      price: form.price.trim() ? formatNairaInput(form.price) : '',
      salePrice: form.salePrice.trim() ? formatNairaInput(form.salePrice) : '',
      stock: Number(form.stock) || 0,
      imageUrl: form.imageUrl.trim(),
      variations: validVariations,
    };

    if (editingId) {
      await updateDoc(doc(db, 'sites', siteId, 'products', editingId), payload);
    } else {
      await addDoc(collection(db, 'sites', siteId, 'products'), payload);
    }
    setModalOpen(false);
  };

  const handleDelete = async () => {
    if (!db || !deleteId) return;
    await deleteDoc(doc(db, 'sites', siteId, 'products', deleteId));
    setDeleteId(null);
  };

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="bg-white rounded-2xl p-4 border border-stone-200 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3 flex-1">
          <div className="relative min-w-[220px] flex-1 max-w-xs">
            <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search products..."
              className="w-full pl-10 pr-4 py-2 rounded-xl border border-stone-200 text-sm"
            />
          </div>

          <select
            value={sortBy}
            onChange={(e) =>
              setSortBy(
                e.target.value as 'name' | 'position' | 'price' | 'stock'
              )
            }
            className="rounded-xl border border-stone-200 px-3 py-2 text-sm bg-white"
          >
            <option value="name">Sort: Name</option>
            <option value="position">Sort: Position</option>
            <option value="price">Sort: Price</option>
            <option value="stock">Sort: Stock</option>
          </select>

          <select
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value as 'asc' | 'desc')}
            className="rounded-xl border border-stone-200 px-3 py-2 text-sm bg-white"
          >
            <option value="asc">Ascending</option>
            <option value="desc">Descending</option>
          </select>
        </div>

        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center gap-2 bg-lime-600 hover:bg-lime-700 text-white font-bold text-sm px-5 py-2.5 rounded-xl cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Add Product
        </button>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-stone-200 shadow-sm overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-stone-50 border-b border-stone-200 text-xs font-bold text-stone-500 uppercase">
              <th className="px-4 py-4">#</th>
              <th className="px-4 py-4">Pos</th>
              <th className="px-4 py-4">Image</th>
              <th className="px-4 py-4">Product Name</th>
              <th className="px-4 py-4">Price Range</th>
              <th className="px-4 py-4">Stock</th>
              <th className="px-4 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100 text-sm">
            {paginated.map((p, idx) => {
              const rowNum = (currentPage - 1) * ITEMS_PER_PAGE + idx + 1;
              const vars = p.variations || [];
              return (
                <tr key={p.id} className="hover:bg-stone-50">
                  <td className="px-4 py-3 font-mono text-xs text-stone-500 tabular-nums">
                    {rowNum}
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-stone-600 tabular-nums">
                    {p.position || 0}
                  </td>
                  <td className="px-4 py-3">
                    <img
                      src={p.imageUrl || DEFAULT_PRODUCT_IMAGE}
                      alt={p.name}
                      referrerPolicy="no-referrer"
                      className="w-12 h-12 rounded-xl object-contain bg-stone-50 border border-stone-200 p-1"
                    />
                  </td>
                  <td className="px-4 py-3 max-w-xs">
                    <p className="font-bold text-stone-900">{p.name}</p>
                    {p.category && (
                      <p className="text-[11px] font-semibold text-lime-700">
                        {p.category}
                      </p>
                    )}
                    <p className="text-xs text-stone-500 truncate">
                      {p.shortDescription}
                    </p>
                  </td>
                  <td className="px-4 py-3 tabular-nums">
                    {vars.length > 0 ? (
                      <div>
                        <span className="text-xs font-bold text-lime-700">
                          Variations ({vars.length})
                        </span>
                        <p className="text-xs text-stone-600">
                          {vars[0].salePrice || vars[0].price} -{' '}
                          {vars[vars.length - 1].salePrice ||
                            vars[vars.length - 1].price}
                        </p>
                      </div>
                    ) : p.salePrice ? (
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-red-600">
                          {p.salePrice}
                        </span>
                        <span className="text-xs text-stone-400 line-through">
                          {p.price}
                        </span>
                      </div>
                    ) : (
                      <span className="font-bold text-stone-900">
                        {p.price}
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 tabular-nums font-medium text-stone-700">
                    {p.stock ?? 0}
                  </td>
                  <td className="px-4 py-3 text-right whitespace-nowrap space-x-2">
                    <button
                      type="button"
                      onClick={() => openEdit(p)}
                      className="p-2 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-700 cursor-pointer"
                      aria-label="Edit product"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteId(p.id)}
                      className="p-2 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 cursor-pointer"
                      aria-label="Delete product"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={setCurrentPage}
      />

      {/* Add/Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-stone-900/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-stone-900">
                {editingId ? 'Edit Product' : 'Add Product'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1 text-stone-400 hover:text-stone-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {formError && (
              <div className="bg-red-50 border border-red-200 text-red-700 text-xs p-3 rounded-xl">
                {formError}
              </div>
            )}

            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-xs font-bold text-stone-600 uppercase mb-1">
                    Position
                  </label>
                  <input
                    type="number"
                    value={form.position}
                    onChange={(e) =>
                      setForm({ ...form, position: Number(e.target.value) })
                    }
                    className="w-full rounded-xl border border-stone-200 px-3 py-2 text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-stone-600 uppercase mb-1">
                    Product Name
                  </label>
                  <input
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    required
                    className="w-full rounded-xl border border-stone-200 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-stone-600 uppercase mb-1">
                    Stock
                  </label>
                  <input
                    type="number"
                    value={form.stock}
                    onChange={(e) =>
                      setForm({ ...form, stock: Number(e.target.value) })
                    }
                    className="w-full rounded-xl border border-stone-200 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-600 uppercase mb-1">
                  Category
                </label>
                <select
                  value={form.category}
                  onChange={(e) =>
                    setForm({ ...form, category: e.target.value })
                  }
                  className="w-full rounded-xl border border-stone-200 px-3 py-2 text-sm bg-white"
                >
                  {PRODUCT_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-600 uppercase mb-1">
                  Short Description
                </label>
                <textarea
                  value={form.shortDescription}
                  onChange={(e) =>
                    setForm({ ...form, shortDescription: e.target.value })
                  }
                  rows={2}
                  required
                  className="w-full rounded-xl border border-stone-200 px-3 py-2 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-stone-600 uppercase mb-1">
                    Base Price (₦)
                  </label>
                  <input
                    type="text"
                    value={form.price}
                    onChange={(e) =>
                      setForm({ ...form, price: e.target.value })
                    }
                    onBlur={(e) =>
                      e.target.value.trim() &&
                      setForm({
                        ...form,
                        price: formatNairaInput(e.target.value),
                      })
                    }
                    placeholder="₦45,000"
                    className="w-full rounded-xl border border-stone-200 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-stone-600 uppercase mb-1">
                    Sale Price (Optional ₦)
                  </label>
                  <input
                    type="text"
                    value={form.salePrice}
                    onChange={(e) =>
                      setForm({ ...form, salePrice: e.target.value })
                    }
                    onBlur={(e) =>
                      e.target.value.trim() &&
                      setForm({
                        ...form,
                        salePrice: formatNairaInput(e.target.value),
                      })
                    }
                    placeholder="₦39,500"
                    className="w-full rounded-xl border border-stone-200 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <ImageUpload
                label="Product Image"
                value={form.imageUrl}
                onChange={(url) => setForm({ ...form, imageUrl: url })}
                folder="products"
                aspect={1}
              />

              {/* Variations Builder */}
              <div className="bg-stone-50 rounded-2xl p-4 border border-stone-200 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-stone-700 uppercase">
                    Product Variations (Size / Volume)
                  </span>
                  <button
                    type="button"
                    onClick={handleAddVariation}
                    className="text-xs font-bold text-lime-700 hover:text-lime-800 cursor-pointer"
                  >
                    + Add Variation
                  </button>
                </div>

                {form.variations.map((v, idx) => (
                  <div
                    key={idx}
                    className="grid grid-cols-1 sm:grid-cols-7 gap-2 items-center"
                  >
                    <input
                      type="text"
                      value={v.name}
                      onChange={(e) =>
                        handleVariationChange(idx, 'name', e.target.value)
                      }
                      placeholder="e.g. 20 Litres"
                      className="sm:col-span-2 rounded-lg border border-stone-200 bg-white px-3 py-1.5 text-xs"
                    />
                    <input
                      type="text"
                      value={v.price}
                      onChange={(e) =>
                        handleVariationChange(idx, 'price', e.target.value)
                      }
                      onBlur={(e) =>
                        e.target.value.trim() &&
                        handleVariationChange(
                          idx,
                          'price',
                          formatNairaInput(e.target.value)
                        )
                      }
                      placeholder="Price (₦)"
                      className="sm:col-span-2 rounded-lg border border-stone-200 bg-white px-3 py-1.5 text-xs"
                    />
                    <input
                      type="text"
                      value={v.salePrice || ''}
                      onChange={(e) =>
                        handleVariationChange(idx, 'salePrice', e.target.value)
                      }
                      onBlur={(e) =>
                        e.target.value.trim() &&
                        handleVariationChange(
                          idx,
                          'salePrice',
                          formatNairaInput(e.target.value)
                        )
                      }
                      placeholder="Sale (₦)"
                      className="sm:col-span-2 rounded-lg border border-stone-200 bg-white px-3 py-1.5 text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => handleRemoveVariation(idx)}
                      className="text-red-500 hover:text-red-700 p-1 justify-self-end cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-sm font-semibold text-stone-600 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 rounded-xl bg-lime-600 hover:bg-lime-700 text-white text-sm font-bold cursor-pointer"
                >
                  Save Product
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {deleteId && (
        <div className="fixed inset-0 z-50 bg-stone-900/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl space-y-4">
            <h3 className="font-bold text-lg text-stone-900">
              Delete Product?
            </h3>
            <p className="text-sm text-stone-600">
              This will permanently remove the product from your catalog.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteId(null)}
                className="px-4 py-2 rounded-xl text-sm font-semibold text-stone-600 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDelete}
                className="px-5 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-bold cursor-pointer"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
