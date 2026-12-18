import React, { useEffect, useMemo, useState } from 'react';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore';
import { Edit2, Plus, Trash2, X } from 'lucide-react';
import { db, isFirebaseConfigured } from '../../firebase';
import { siteId } from '../../constants/siteConfig';
import Pagination from '../../components/Pagination';
import {
  ddmmyyyyToHtmlDate,
  formatDateDDMMYYYY,
  formatNairaInput,
  htmlDateToDDMMYYYY,
} from '../../utils/dateFormat';

interface OrderDoc {
  id: string;
  orderId: string;
  name: string;
  product: string;
  total: string;
  status: 'Processing' | 'Shipped' | 'Delivered';
  date: string;
}

const ITEMS_PER_PAGE = 10;

export default function Orders() {
  const [orders, setOrders] = useState<OrderDoc[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [form, setForm] = useState({
    orderId: '#YP-1001',
    name: '',
    product: '',
    total: '',
    status: 'Processing' as OrderDoc['status'],
    date: formatDateDDMMYYYY(new Date()),
  });

  useEffect(() => {
    if (!isFirebaseConfigured || !db) return;
    const unsub = onSnapshot(
      collection(db, 'sites', siteId, 'orders'),
      (snap) => {
        setOrders(
          snap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<OrderDoc, 'id'>),
          }))
        );
      },
      (err) => console.warn('Orders listener error:', err.message)
    );
    return () => unsub();
  }, []);

  const sorted = useMemo(() => {
    return [...orders].sort((a, b) =>
      (b.orderId || '').localeCompare(a.orderId || '')
    );
  }, [orders]);

  const totalPages = Math.ceil(sorted.length / ITEMS_PER_PAGE);
  const paginated = sorted.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  const formatOrderId = (raw: string) => {
    const trimmed = raw.trim();
    if (!trimmed) return '';
    return trimmed.startsWith('#') ? trimmed : `#${trimmed}`;
  };

  const openAdd = () => {
    setEditingId(null);
    setForm({
      orderId: `#YP-${1000 + orders.length + 1}`,
      name: '',
      product: '',
      total: '',
      status: 'Processing',
      date: formatDateDDMMYYYY(new Date()),
    });
    setModalOpen(true);
  };

  const openEdit = (o: OrderDoc) => {
    setEditingId(o.id);
    setForm({
      orderId: o.orderId || '',
      name: o.name || '',
      product: o.product || '',
      total: o.total || '',
      status: o.status || 'Processing',
      date: formatDateDDMMYYYY(o.date),
    });
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!db) {
      setModalOpen(false);
      return;
    }
    const payload = {
      orderId: formatOrderId(form.orderId),
      name: form.name.trim(),
      product: form.product.trim(),
      total: formatNairaInput(form.total),
      status: form.status,
      date: formatDateDDMMYYYY(form.date),
    };
    if (editingId) {
      await updateDoc(doc(db, 'sites', siteId, 'orders', editingId), payload);
    } else {
      await addDoc(collection(db, 'sites', siteId, 'orders'), {
        ...payload,
        createdAt: serverTimestamp(),
      });
    }
    setModalOpen(false);
  };

  const handleDelete = async (id: string) => {
    if (!db) return;
    if (!window.confirm('Delete this order?')) return;
    await deleteDoc(doc(db, 'sites', siteId, 'orders', id));
  };

  const badgeClass = (status: OrderDoc['status']) => {
    if (status === 'Delivered') return 'bg-green-100 text-green-700';
    if (status === 'Shipped') return 'bg-blue-100 text-blue-700';
    return 'bg-yellow-100 text-yellow-700';
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center gap-2 bg-lime-600 hover:bg-lime-700 text-white font-bold text-sm px-5 py-2.5 rounded-xl cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Add Order
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-stone-200 shadow-sm overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-stone-50 border-b border-stone-200 text-xs font-bold text-stone-500 uppercase">
              <th className="px-6 py-4">Order ID</th>
              <th className="px-6 py-4">Customer</th>
              <th className="px-6 py-4">Product</th>
              <th className="px-6 py-4">Total</th>
              <th className="px-6 py-4">Date</th>
              <th className="px-6 py-4">Status</th>
              <th className="px-6 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100 text-sm">
            {paginated.length === 0 ? (
              <tr>
                <td
                  colSpan={7}
                  className="px-6 py-10 text-center text-stone-500"
                >
                  No orders recorded yet.
                </td>
              </tr>
            ) : (
              paginated.map((o) => (
                <tr key={o.id} className="hover:bg-stone-50">
                  <td className="px-6 py-4 font-mono font-bold text-stone-900">
                    {o.orderId}
                  </td>
                  <td className="px-6 py-4 font-semibold text-stone-800">
                    {o.name}
                  </td>
                  <td className="px-6 py-4 text-stone-600">{o.product}</td>
                  <td className="px-6 py-4 font-bold text-lime-700 tabular-nums">
                    {o.total}
                  </td>
                  <td className="px-6 py-4 text-xs text-stone-500 tabular-nums">
                    {o.date}
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-bold ${badgeClass(
                        o.status
                      )}`}
                    >
                      {o.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right space-x-2 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => openEdit(o)}
                      className="p-2 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-700 cursor-pointer"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(o.id)}
                      className="p-2 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={setCurrentPage}
      />

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-stone-900/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-stone-900">
                {editingId ? 'Edit Order' : 'New Order'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1 text-stone-400 hover:text-stone-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  value={form.orderId}
                  onChange={(e) =>
                    setForm({ ...form, orderId: e.target.value })
                  }
                  onBlur={(e) =>
                    setForm({ ...form, orderId: formatOrderId(e.target.value) })
                  }
                  placeholder="#YP-1001"
                  required
                  className="w-full rounded-xl border border-stone-200 px-3 py-2 text-sm font-mono"
                />
                <input
                  type="text"
                  value={form.total}
                  onChange={(e) => setForm({ ...form, total: e.target.value })}
                  onBlur={(e) =>
                    e.target.value.trim() &&
                    setForm({ ...form, total: formatNairaInput(e.target.value) })
                  }
                  placeholder="₦48,500"
                  required
                  className="w-full rounded-xl border border-stone-200 px-3 py-2 text-sm"
                />
              </div>

              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Customer Name"
                required
                className="w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm"
              />

              <input
                type="text"
                value={form.product}
                onChange={(e) => setForm({ ...form, product: e.target.value })}
                placeholder="Product(s) Ordered"
                required
                className="w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm"
              />

              <div className="grid grid-cols-2 gap-3">
                <input
                  type="date"
                  value={ddmmyyyyToHtmlDate(form.date)}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      date: htmlDateToDDMMYYYY(e.target.value),
                    })
                  }
                  required
                  className="w-full rounded-xl border border-stone-200 px-3 py-2 text-sm"
                />
                <select
                  value={form.status}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      status: e.target.value as OrderDoc['status'],
                    })
                  }
                  className="w-full rounded-xl border border-stone-200 px-3 py-2 text-sm bg-white"
                >
                  <option value="Processing">Processing</option>
                  <option value="Shipped">Shipped</option>
                  <option value="Delivered">Delivered</option>
                </select>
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
                  Save Order
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
