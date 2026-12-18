import React, { useEffect, useMemo, useState } from 'react';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  updateDoc,
} from 'firebase/firestore';
import { Edit2, Plus, Search, Trash2, X } from 'lucide-react';
import { db, isFirebaseConfigured } from '../../firebase';
import { siteId } from '../../constants/siteConfig';
import Pagination from '../../components/Pagination';
import { DEFAULT_TESTIMONIALS, type TestimonialItem } from '../../data/defaultData';

const ITEMS_PER_PAGE = 10;

export default function AdminTestimonials() {
  const [testimonials, setTestimonials] =
    useState<TestimonialItem[]>(DEFAULT_TESTIMONIALS);
  const [search, setSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({
    position: 1,
    author: '',
    location: '',
    text: '',
  });

  useEffect(() => {
    if (!isFirebaseConfigured || !db) return;
    const q = query(
      collection(db, 'sites', siteId, 'testimonials'),
      orderBy('position', 'asc')
    );
    const unsub = onSnapshot(
      q,
      (snap) => {
        setTestimonials(
          snap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<TestimonialItem, 'id'>),
          }))
        );
      },
      (err) => console.warn('AdminTestimonials error:', err.message)
    );
    return () => unsub();
  }, []);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return testimonials.filter(
      (t) =>
        !term ||
        t.author.toLowerCase().includes(term) ||
        t.location.toLowerCase().includes(term) ||
        t.text.toLowerCase().includes(term)
    );
  }, [testimonials, search]);

  const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE);
  const paginated = filtered.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  const openAdd = () => {
    setEditingId(null);
    setForm({
      position: testimonials.length + 1,
      author: '',
      location: '',
      text: '',
    });
    setModalOpen(true);
  };

  const openEdit = (t: TestimonialItem) => {
    setEditingId(t.id);
    setForm({
      position: t.position || 1,
      author: t.author || '',
      location: t.location || '',
      text: t.text || '',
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
      position: Number(form.position) || 0,
      author: form.author.trim(),
      location: form.location.trim(),
      text: form.text.trim(),
    };
    if (editingId) {
      await updateDoc(
        doc(db, 'sites', siteId, 'testimonials', editingId),
        payload
      );
    } else {
      await addDoc(collection(db, 'sites', siteId, 'testimonials'), payload);
    }
    setModalOpen(false);
  };

  const handleDelete = async (id: string) => {
    if (!db) return;
    await deleteDoc(doc(db, 'sites', siteId, 'testimonials', id));
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl p-4 border border-stone-200 flex flex-wrap items-center justify-between gap-4">
        <div className="relative min-w-[220px] flex-1 max-w-xs">
          <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setCurrentPage(1);
            }}
            placeholder="Search testimonials..."
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-stone-200 text-sm"
          />
        </div>

        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center gap-2 bg-lime-600 hover:bg-lime-700 text-white font-bold text-sm px-5 py-2.5 rounded-xl cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Add Testimonial
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-stone-200 shadow-sm overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-stone-50 border-b border-stone-200 text-xs font-bold text-stone-500 uppercase">
              <th className="px-6 py-4">Pos</th>
              <th className="px-6 py-4">Author &amp; Location</th>
              <th className="px-6 py-4">Testimonial Text</th>
              <th className="px-6 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100 text-sm">
            {paginated.map((t) => (
              <tr key={t.id} className="hover:bg-stone-50">
                <td className="px-6 py-4 font-mono text-xs tabular-nums">
                  {t.position || 0}
                </td>
                <td className="px-6 py-4">
                  <p className="font-bold text-stone-900">{t.author}</p>
                  <p className="text-xs text-lime-700">{t.location}</p>
                </td>
                <td className="px-6 py-4 max-w-md">
                  <p className="text-stone-600 line-clamp-2 text-xs leading-relaxed">
                    {t.text}
                  </p>
                </td>
                <td className="px-6 py-4 text-right space-x-2 whitespace-nowrap">
                  <button
                    type="button"
                    onClick={() => openEdit(t)}
                    className="p-2 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-700 cursor-pointer"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(t.id)}
                    className="p-2 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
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
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-stone-900">
                {editingId ? 'Edit Testimonial' : 'Add Testimonial'}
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
              <div className="grid grid-cols-3 gap-3">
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
                <div className="col-span-2">
                  <label className="block text-xs font-bold text-stone-600 uppercase mb-1">
                    Author
                  </label>
                  <input
                    type="text"
                    value={form.author}
                    onChange={(e) =>
                      setForm({ ...form, author: e.target.value })
                    }
                    required
                    className="w-full rounded-xl border border-stone-200 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <input
                type="text"
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                placeholder="Location (e.g. Ikoyi, Lagos)"
                required
                className="w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm"
              />

              <textarea
                value={form.text}
                onChange={(e) => setForm({ ...form, text: e.target.value })}
                rows={4}
                placeholder="Client testimonial quote..."
                required
                className="w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm"
              />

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
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
