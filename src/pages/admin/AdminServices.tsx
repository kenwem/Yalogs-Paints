import React, { useEffect, useState } from 'react';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import { Edit2, Plus, RotateCcw, Trash2, X } from 'lucide-react';
import { db, isFirebaseConfigured } from '../../firebase';
import { siteId } from '../../constants/siteConfig';
import IconResolver from '../../components/IconResolver';
import ImageUpload from '../../components/admin/ImageUpload';
import { DEFAULT_SERVICES, type ServiceItem } from '../../data/defaultData';

const ICON_OPTIONS = [
  'ShieldCheck',
  'GraduationCap',
  'Award',
  'Leaf',
  'Heart',
  'BookOpen',
];

export default function AdminServices() {
  const [services, setServices] = useState<ServiceItem[]>(DEFAULT_SERVICES);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [restoring, setRestoring] = useState(false);

  const [form, setForm] = useState({
    title: '',
    icon: 'ShieldCheck',
    position: 1,
    image: '',
    description: '',
    features: [''],
  });

  useEffect(() => {
    if (!isFirebaseConfigured || !db) return;
    const q = query(
      collection(db, 'sites', siteId, 'services'),
      orderBy('position', 'asc')
    );
    const unsub = onSnapshot(
      q,
      (snap) => {
        setServices(
          snap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<ServiceItem, 'id'>),
          }))
        );
      },
      (err) => console.warn('AdminServices error:', err.message)
    );
    return () => unsub();
  }, []);

  const handleRestoreOriginals = async () => {
    if (!db) return;
    setRestoring(true);
    try {
      const batch = writeBatch(db);
      DEFAULT_SERVICES.forEach((svc) => {
        const ref = doc(db!, 'sites', siteId, 'services', svc.id);
        const { id: _id, ...data } = svc;
        batch.set(ref, data);
      });
      await batch.commit();
    } finally {
      setRestoring(false);
    }
  };

  const openAdd = () => {
    setEditingId(null);
    setForm({
      title: '',
      icon: 'ShieldCheck',
      position: services.length + 1,
      image: '',
      description: '',
      features: [''],
    });
    setModalOpen(true);
  };

  const openEdit = (svc: ServiceItem) => {
    setEditingId(svc.id);
    setForm({
      title: svc.title || '',
      icon: svc.icon || 'ShieldCheck',
      position: svc.position || 1,
      image: svc.image || '',
      description: svc.description || '',
      features:
        svc.features && svc.features.length > 0 ? [...svc.features] : [''],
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
      title: form.title.trim(),
      icon: form.icon,
      position: Number(form.position) || 1,
      image: form.image.trim(),
      description: form.description.trim(),
      features: form.features.map((f) => f.trim()).filter(Boolean),
    };
    if (editingId) {
      await updateDoc(doc(db, 'sites', siteId, 'services', editingId), payload);
    } else {
      await addDoc(collection(db, 'sites', siteId, 'services'), payload);
    }
    setModalOpen(false);
  };

  const handleDelete = async (id: string) => {
    if (!db) return;
    await deleteDoc(doc(db, 'sites', siteId, 'services', id));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-end gap-3">
        <button
          type="button"
          onClick={handleRestoreOriginals}
          disabled={restoring}
          className="inline-flex items-center gap-2 bg-white hover:bg-stone-50 text-stone-700 border border-stone-200 font-bold text-sm px-4 py-2.5 rounded-xl cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
          {restoring ? 'Restoring...' : 'Restore Originals'}
        </button>

        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center gap-2 bg-lime-600 hover:bg-lime-700 text-white font-bold text-sm px-5 py-2.5 rounded-xl cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Add Service
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-stone-200 shadow-sm overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-stone-50 border-b border-stone-200 text-xs font-bold text-stone-500 uppercase">
              <th className="px-6 py-4">Pos</th>
              <th className="px-6 py-4">Icon</th>
              <th className="px-6 py-4">Title</th>
              <th className="px-6 py-4">Features</th>
              <th className="px-6 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100 text-sm">
            {services.map((svc) => (
              <tr key={svc.id} className="hover:bg-stone-50">
                <td className="px-6 py-4 font-mono text-xs tabular-nums">
                  {svc.position || 0}
                </td>
                <td className="px-6 py-4">
                  <div className="w-9 h-9 rounded-xl bg-lime-100 text-lime-700 flex items-center justify-center">
                    <IconResolver name={svc.icon} className="w-5 h-5" />
                  </div>
                </td>
                <td className="px-6 py-4 font-bold text-stone-900">
                  {svc.title}
                </td>
                <td className="px-6 py-4 text-stone-600 tabular-nums">
                  {svc.features?.length || 0} bullets
                </td>
                <td className="px-6 py-4 text-right space-x-2 whitespace-nowrap">
                  <button
                    type="button"
                    onClick={() => openEdit(svc)}
                    className="p-2 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-700 cursor-pointer"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(svc.id)}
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

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-stone-900/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-stone-900">
                {editingId ? 'Edit Service' : 'Add Service'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1 text-stone-400 hover:text-stone-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-stone-600 uppercase mb-1">
                    Title
                  </label>
                  <input
                    type="text"
                    value={form.title}
                    onChange={(e) =>
                      setForm({ ...form, title: e.target.value })
                    }
                    required
                    className="w-full rounded-xl border border-stone-200 px-3 py-2 text-sm"
                  />
                </div>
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
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-600 uppercase mb-1">
                  Icon
                </label>
                <select
                  value={form.icon}
                  onChange={(e) => setForm({ ...form, icon: e.target.value })}
                  className="w-full rounded-xl border border-stone-200 px-3 py-2 text-sm bg-white"
                >
                  {ICON_OPTIONS.map((ic) => (
                    <option key={ic} value={ic}>
                      {ic}
                    </option>
                  ))}
                </select>
              </div>

              <ImageUpload
                label="Service Image"
                value={form.image}
                onChange={(url) => setForm({ ...form, image: url })}
                folder="services"
                aspect={16 / 9}
              />

              <div>
                <label className="block text-xs font-bold text-stone-600 uppercase mb-1">
                  Description
                </label>
                <textarea
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  rows={3}
                  required
                  className="w-full rounded-xl border border-stone-200 px-3 py-2 text-sm"
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-stone-600 uppercase">
                    Features List
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setForm({ ...form, features: [...form.features, ''] })
                    }
                    className="text-xs font-bold text-lime-700 cursor-pointer"
                  >
                    + Add Feature
                  </button>
                </div>
                {form.features.map((feat, idx) => (
                  <div key={idx} className="flex gap-2">
                    <input
                      type="text"
                      value={feat}
                      onChange={(e) => {
                        const next = [...form.features];
                        next[idx] = e.target.value;
                        setForm({ ...form, features: next });
                      }}
                      placeholder={`Feature ${idx + 1}`}
                      className="flex-1 rounded-xl border border-stone-200 px-3 py-2 text-sm"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setForm({
                          ...form,
                          features: form.features.filter((_, i) => i !== idx),
                        })
                      }
                      className="text-red-500 p-2 cursor-pointer"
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
                  Save Service
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
