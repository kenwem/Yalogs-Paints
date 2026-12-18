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
import { Plus, Trash2, X } from 'lucide-react';
import { db, isFirebaseConfigured } from '../../firebase';
import { siteId } from '../../constants/siteConfig';
import Pagination from '../../components/Pagination';
import {
  ddmmyyyyToHtmlDate,
  formatDateDDMMYYYY,
  htmlDateToDDMMYYYY,
  parseAnyTimestampMs,
} from '../../utils/dateFormat';

interface AppointmentDoc {
  id: string;
  name: string;
  email: string;
  phone: string;
  service: string;
  date: string;
  time: string;
  message?: string;
  status: 'Pending' | 'Confirmed' | 'Completed' | 'Cancelled';
  createdAt?: unknown;
}

const TIME_SLOTS = [
  '09:00 AM',
  '10:00 AM',
  '11:00 AM',
  '12:00 PM',
  '01:00 PM',
  '02:00 PM',
  '03:00 PM',
  '04:00 PM',
];

const ITEMS_PER_PAGE = 10;

export default function Appointments() {
  const [appointments, setAppointments] = useState<AppointmentDoc[]>([]);
  const [sortOrder, setSortOrder] = useState<'newest' | 'oldest'>('newest');
  const [currentPage, setCurrentPage] = useState(1);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    service: 'Architectural Colour Consultation',
    date: formatDateDDMMYYYY(new Date()),
    time: '10:00 AM',
    status: 'Pending' as AppointmentDoc['status'],
    message: '',
  });

  useEffect(() => {
    if (!isFirebaseConfigured || !db) return;
    const unsub = onSnapshot(
      collection(db, 'sites', siteId, 'appointments'),
      (snap) => {
        setAppointments(
          snap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<AppointmentDoc, 'id'>),
          }))
        );
      },
      (err) => console.warn('Appointments listener error:', err.message)
    );
    return () => unsub();
  }, []);

  const sorted = useMemo(() => {
    return [...appointments].sort((a, b) => {
      const ta =
        parseAnyTimestampMs(a.createdAt) || parseAnyTimestampMs(a.date);
      const tb =
        parseAnyTimestampMs(b.createdAt) || parseAnyTimestampMs(b.date);
      return sortOrder === 'newest' ? tb - ta : ta - tb;
    });
  }, [appointments, sortOrder]);

  const totalPages = Math.ceil(sorted.length / ITEMS_PER_PAGE);
  const paginated = sorted.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  const openAdd = () => {
    setEditingId(null);
    setForm({
      name: '',
      email: '',
      phone: '',
      service: 'Architectural Colour Consultation',
      date: formatDateDDMMYYYY(new Date()),
      time: '10:00 AM',
      status: 'Pending',
      message: '',
    });
    setModalOpen(true);
  };

  const openEdit = (item: AppointmentDoc) => {
    setEditingId(item.id);
    setForm({
      name: item.name || '',
      email: item.email || '',
      phone: item.phone || '',
      service: item.service || '',
      date: formatDateDDMMYYYY(item.date),
      time: item.time || '10:00 AM',
      status: item.status || 'Pending',
      message: item.message || '',
    });
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!db) return;
    const payload = {
      name: form.name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      service: form.service.trim(),
      date: formatDateDDMMYYYY(form.date),
      time: form.time,
      status: form.status,
      message: form.message.trim(),
    };
    if (editingId) {
      await updateDoc(
        doc(db, 'sites', siteId, 'appointments', editingId),
        payload
      );
    } else {
      await addDoc(collection(db, 'sites', siteId, 'appointments'), {
        ...payload,
        createdAt: serverTimestamp(),
      });
    }
    setModalOpen(false);
  };

  const handleDelete = async () => {
    if (!db || !deleteId) return;
    await deleteDoc(doc(db, 'sites', siteId, 'appointments', deleteId));
    setDeleteId(null);
  };

  const statusBadge = (status: AppointmentDoc['status']) => {
    if (status === 'Confirmed') return 'bg-green-100 text-green-700';
    if (status === 'Pending') return 'bg-yellow-100 text-yellow-700';
    return 'bg-stone-100 text-stone-700';
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <select
          value={sortOrder}
          onChange={(e) => {
            setSortOrder(e.target.value as 'newest' | 'oldest');
            setCurrentPage(1);
          }}
          className="rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-sm font-medium text-stone-700"
        >
          <option value="newest">Newest First</option>
          <option value="oldest">Oldest First</option>
        </select>

        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center gap-2 bg-lime-600 hover:bg-lime-700 text-white font-bold text-sm px-5 py-2.5 rounded-xl cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Add Appointment
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-stone-200 shadow-sm overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-stone-50 border-b border-stone-200 text-xs font-bold text-stone-500 uppercase">
              <th className="px-6 py-4">Client Info</th>
              <th className="px-6 py-4">Service</th>
              <th className="px-6 py-4">Schedule</th>
              <th className="px-6 py-4">Status</th>
              <th className="px-6 py-4 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100 text-sm">
            {paginated.length === 0 ? (
              <tr>
                <td
                  colSpan={5}
                  className="px-6 py-10 text-center text-stone-500"
                >
                  No appointment requests found.
                </td>
              </tr>
            ) : (
              paginated.map((item) => (
                <tr key={item.id} className="hover:bg-stone-50">
                  <td className="px-6 py-4">
                    <p className="font-bold text-stone-900">{item.name}</p>
                    <p className="text-xs text-stone-500">{item.email}</p>
                    <p className="text-xs text-stone-500 tabular-nums">
                      {item.phone}
                    </p>
                  </td>
                  <td className="px-6 py-4 font-medium text-stone-700">
                    {item.service}
                  </td>
                  <td className="px-6 py-4 tabular-nums">
                    <p className="font-semibold text-stone-900">{item.date}</p>
                    <p className="text-xs font-bold text-lime-600">
                      {item.time}
                    </p>
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={`inline-block px-3 py-1 rounded-full text-xs font-bold ${statusBadge(
                        item.status
                      )}`}
                    >
                      {item.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right space-x-2 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => openEdit(item)}
                      className="px-3 py-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-bold cursor-pointer"
                    >
                      Manage
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteId(item.id)}
                      className="px-3 py-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 text-xs font-bold cursor-pointer"
                    >
                      Delete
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

      {/* Add/Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-stone-900/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-stone-900">
                {editingId ? 'Manage Appointment' : 'New Appointment'}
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
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Client Name"
                required
                className="w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="Email"
                  required
                  className="w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm"
                />
                <input
                  type="tel"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="Phone"
                  required
                  className="w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm"
                />
              </div>
              <input
                type="text"
                value={form.service}
                onChange={(e) => setForm({ ...form, service: e.target.value })}
                placeholder="Service"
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
                  className="w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm"
                />
                <select
                  value={form.time}
                  onChange={(e) => setForm({ ...form, time: e.target.value })}
                  className="w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm bg-white"
                >
                  {TIME_SLOTS.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
              <select
                value={form.status}
                onChange={(e) =>
                  setForm({
                    ...form,
                    status: e.target.value as AppointmentDoc['status'],
                  })
                }
                className="w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm bg-white"
              >
                <option value="Pending">Pending</option>
                <option value="Confirmed">Confirmed</option>
                <option value="Completed">Completed</option>
                <option value="Cancelled">Cancelled</option>
              </select>
              <textarea
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                rows={3}
                placeholder="Notes or project details"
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

      {/* Delete Confirm Modal */}
      {deleteId && (
        <div className="fixed inset-0 z-50 bg-stone-900/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center gap-3 text-red-600">
              <Trash2 className="w-5 h-5" />
              <h3 className="font-bold text-lg text-stone-900">
                Delete Appointment?
              </h3>
            </div>
            <p className="text-sm text-stone-600">
              This action cannot be undone.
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
