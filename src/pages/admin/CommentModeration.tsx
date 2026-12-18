import { useEffect, useMemo, useState } from 'react';
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  updateDoc,
} from 'firebase/firestore';
import { Check, ExternalLink, Trash2 } from 'lucide-react';
import { db, isFirebaseConfigured } from '../../firebase';
import { siteId } from '../../constants/siteConfig';
import Pagination from '../../components/Pagination';
import { formatDateTimeDDMMYYYY, parseAnyTimestampMs } from '../../utils/dateFormat';

interface ModeratedItem {
  id: string;
  docPath: string;
  collectionName: string;
  docId: string;
  isReply: boolean;
  userName: string;
  userEmail: string;
  text: string;
  status: 'pending' | 'approved';
  createdAtMs: number;
  dateFormatted: string;
  viewUrl: string;
}

const ITEMS_PER_PAGE = 10;

export default function CommentModeration() {
  const [items, setItems] = useState<ModeratedItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'pending' | 'approved' | 'all'>('all');
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    let active = true;

    async function fetchAllComments() {
      if (!isFirebaseConfigured || !db) {
        if (active) setLoading(false);
        return;
      }

      const collected: ModeratedItem[] = [];
      const targetCollections = ['products', 'services'];

      for (const colName of targetCollections) {
        try {
          const parentSnap = await getDocs(
            collection(db, 'sites', siteId, colName)
          );
          for (const parentDoc of parentSnap.docs) {
            const viewUrl = `/${colName}`;

            const commentsSnap = await getDocs(
              collection(
                db,
                'sites',
                siteId,
                colName,
                parentDoc.id,
                'comments'
              )
            );

            for (const cDoc of commentsSnap.docs) {
              const cData = cDoc.data();
              const ms = parseAnyTimestampMs(cData.createdAt);
              collected.push({
                id: `c-${cDoc.id}`,
                docPath: `sites/${siteId}/${colName}/${parentDoc.id}/comments/${cDoc.id}`,
                collectionName: colName,
                docId: parentDoc.id,
                isReply: false,
                userName: cData.userName || 'Reader',
                userEmail: cData.userEmail || '',
                text: cData.text || '',
                status: cData.status === 'approved' ? 'approved' : 'pending',
                createdAtMs: ms,
                dateFormatted: formatDateTimeDDMMYYYY(ms || Date.now()),
                viewUrl,
              });

              const repliesSnap = await getDocs(
                collection(
                  db,
                  'sites',
                  siteId,
                  colName,
                  parentDoc.id,
                  'comments',
                  cDoc.id,
                  'replies'
                )
              );

              for (const rDoc of repliesSnap.docs) {
                const rData = rDoc.data();
                const rms = parseAnyTimestampMs(rData.createdAt);
                collected.push({
                  id: `r-${rDoc.id}`,
                  docPath: `sites/${siteId}/${colName}/${parentDoc.id}/comments/${cDoc.id}/replies/${rDoc.id}`,
                  collectionName: colName,
                  docId: parentDoc.id,
                  isReply: true,
                  userName: rData.userName || 'Reader',
                  userEmail: rData.userEmail || '',
                  text: rData.text || '',
                  status: rData.status === 'approved' ? 'approved' : 'pending',
                  createdAtMs: rms,
                  dateFormatted: formatDateTimeDDMMYYYY(rms || Date.now()),
                  viewUrl,
                });
              }
            }
          }
        } catch (err) {
          console.warn(`Error scanning ${colName} comments:`, err);
        }
      }

      collected.sort((a, b) => b.createdAtMs - a.createdAtMs);
      if (active) {
        setItems(collected);
        setLoading(false);
      }
    }

    fetchAllComments();
    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(() => {
    if (filter === 'all') return items;
    return items.filter((i) => i.status === filter);
  }, [items, filter]);

  const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE);
  const paginated = filtered.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  const handleApprove = async (item: ModeratedItem) => {
    if (!db) return;
    await updateDoc(doc(db, item.docPath), { status: 'approved' });
    setItems((prev) =>
      prev.map((i) => (i.id === item.id ? { ...i, status: 'approved' } : i))
    );
  };

  const handleDelete = async (item: ModeratedItem) => {
    if (!db) return;
    if (!window.confirm('Delete this comment permanently?')) return;
    await deleteDoc(doc(db, item.docPath));
    setItems((prev) => prev.filter((i) => i.id !== item.id));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-2">
        {(['all', 'pending', 'approved'] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => {
              setFilter(tab);
              setCurrentPage(1);
            }}
            className={`px-5 py-2 rounded-xl text-xs font-bold capitalize cursor-pointer transition-colors ${
              filter === tab
                ? 'bg-stone-900 text-white'
                : 'bg-white text-stone-600 border border-stone-200 hover:bg-stone-50'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="bg-white rounded-2xl p-12 text-center border border-stone-200 text-sm text-stone-500">
          Loading comments...
        </div>
      ) : paginated.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 text-center border border-stone-200 text-sm text-stone-500">
          No comments found under &ldquo;{filter}&rdquo;.
        </div>
      ) : (
        <div className="space-y-4">
          {paginated.map((item) => (
            <div
              key={item.id}
              className="bg-white rounded-2xl p-6 border border-stone-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-bold text-stone-900 text-sm">
                    {item.userName}
                  </span>
                  <span className="text-xs text-stone-500">
                    ({item.userEmail})
                  </span>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase ${
                      item.status === 'approved'
                        ? 'bg-green-100 text-green-700'
                        : 'bg-yellow-100 text-yellow-700'
                    }`}
                  >
                    {item.status}
                  </span>
                  {item.isReply && (
                    <span className="text-[11px] font-semibold text-stone-500 bg-stone-100 px-2 py-0.5 rounded-full">
                      Reply
                    </span>
                  )}
                </div>

                <p className="text-sm text-stone-700 leading-relaxed">
                  {item.text}
                </p>

                <div className="flex items-center gap-4 text-xs text-stone-400 tabular-nums">
                  <span>{item.dateFormatted}</span>
                  <span className="capitalize">{item.collectionName}</span>
                  <a
                    href={item.viewUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-lime-700 font-semibold hover:underline"
                  >
                    View Page
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {item.status === 'pending' && (
                  <button
                    type="button"
                    onClick={() => handleApprove(item)}
                    className="inline-flex items-center gap-1.5 bg-lime-600 hover:bg-lime-700 text-white text-xs font-bold px-4 py-2 rounded-xl cursor-pointer"
                  >
                    <Check className="w-3.5 h-3.5" />
                    Approve
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => handleDelete(item)}
                  className="inline-flex items-center gap-1.5 bg-red-50 hover:bg-red-100 text-red-600 text-xs font-bold px-4 py-2 rounded-xl cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={setCurrentPage}
      />
    </div>
  );
}
