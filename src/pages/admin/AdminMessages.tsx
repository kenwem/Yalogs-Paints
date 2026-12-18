import { useEffect, useMemo, useState } from 'react';
import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  updateDoc,
} from 'firebase/firestore';
import { Eye, Mail, Trash2, X } from 'lucide-react';
import { db, isFirebaseConfigured } from '../../firebase';
import { siteId } from '../../constants/siteConfig';
import Pagination from '../../components/Pagination';
import { parseAnyTimestampMs } from '../../utils/dateFormat';

interface MessageDoc {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: 'Unread' | 'Read';
  date: string;
}

const ITEMS_PER_PAGE = 10;

export default function AdminMessages() {
  const [messages, setMessages] = useState<MessageDoc[]>([]);
  const [selected, setSelected] = useState<MessageDoc | null>(null);
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    if (!isFirebaseConfigured || !db) return;
    const unsub = onSnapshot(
      collection(db, 'sites', siteId, 'messages'),
      (snap) => {
        setMessages(
          snap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<MessageDoc, 'id'>),
          }))
        );
      },
      (err) => console.warn('AdminMessages error:', err.message)
    );
    return () => unsub();
  }, []);

  const sorted = useMemo(() => {
    return [...messages].sort(
      (a, b) => parseAnyTimestampMs(b.date) - parseAnyTimestampMs(a.date)
    );
  }, [messages]);

  const totalPages = Math.ceil(sorted.length / ITEMS_PER_PAGE);
  const paginated = sorted.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  const handleView = async (msg: MessageDoc) => {
    setSelected(msg);
    if (msg.status === 'Unread' && db) {
      await updateDoc(doc(db, 'sites', siteId, 'messages', msg.id), {
        status: 'Read',
      });
    }
  };

  const handleDelete = async (id: string) => {
    if (!db) return;
    if (!window.confirm('Delete this message?')) return;
    await deleteDoc(doc(db, 'sites', siteId, 'messages', id));
    if (selected?.id === id) setSelected(null);
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-stone-200 shadow-sm overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-stone-50 border-b border-stone-200 text-xs font-bold text-stone-500 uppercase">
              <th className="px-6 py-4">Sender</th>
              <th className="px-6 py-4">Subject</th>
              <th className="px-6 py-4">Date</th>
              <th className="px-6 py-4">Status</th>
              <th className="px-6 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100 text-sm">
            {paginated.length === 0 ? (
              <tr>
                <td
                  colSpan={5}
                  className="px-6 py-10 text-center text-stone-500"
                >
                  No contact messages received yet.
                </td>
              </tr>
            ) : (
              paginated.map((m) => (
                <tr key={m.id} className="hover:bg-stone-50">
                  <td className="px-6 py-4">
                    <p className="font-bold text-stone-900">{m.name}</p>
                    <p className="text-xs text-stone-500">{m.email}</p>
                  </td>
                  <td className="px-6 py-4 font-medium text-stone-800">
                    {m.subject}
                  </td>
                  <td className="px-6 py-4 text-xs text-stone-500 tabular-nums">
                    {m.date}
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-bold ${
                        m.status === 'Unread'
                          ? 'bg-blue-100 text-blue-700'
                          : 'bg-stone-100 text-stone-600'
                      }`}
                    >
                      {m.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right space-x-2 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => handleView(m)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-bold cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      View
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(m.id)}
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

      {selected && (
        <div className="fixed inset-0 z-50 bg-stone-900/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-lime-100 text-lime-700 flex items-center justify-center">
                  <Mail className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-extrabold text-stone-900">
                    {selected.subject}
                  </h3>
                  <p className="text-xs text-stone-500">
                    From {selected.name} ({selected.email}) · {selected.date}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="p-1 text-stone-400 hover:text-stone-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="bg-stone-50 rounded-xl p-4 text-sm text-stone-700 leading-relaxed whitespace-pre-line border border-stone-200">
              {selected.message}
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="px-5 py-2 rounded-xl bg-stone-900 text-white text-xs font-bold cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
