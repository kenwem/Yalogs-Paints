import React, { useEffect, useState } from 'react';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
} from 'firebase/firestore';
import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  type User,
} from 'firebase/auth';
import {
  Eye,
  EyeOff,
  LogIn,
  LogOut,
  MessageSquare,
  Reply,
  Send,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react';
import { auth, db, isFirebaseConfigured } from '../firebase';
import { isAdmin, siteId } from '../constants/siteConfig';
import { formatDateDDMMYYYY } from '../utils/dateFormat';

interface CommentReply {
  id: string;
  userId: string;
  userEmail: string;
  userName: string;
  userPhoto?: string | null;
  text: string;
  createdAt: unknown;
  status: 'pending' | 'approved';
}

interface CommentDoc {
  id: string;
  userId: string;
  userEmail: string;
  userName: string;
  userPhoto?: string | null;
  text: string;
  createdAt: unknown;
  status: 'pending' | 'approved';
  replies: CommentReply[];
}

interface CommentSectionProps {
  collectionName: string;
  docId: string;
}

function formatCommentDate(val: unknown): string {
  if (!val) return formatDateDDMMYYYY(new Date());
  if (typeof val === 'object' && val !== null && 'toDate' in val) {
    const ts = val as { toDate: () => Date };
    return formatDateDDMMYYYY(ts.toDate());
  }
  return formatDateDDMMYYYY(val as string | number | Date);
}

export default function CommentSection({
  collectionName,
  docId,
}: CommentSectionProps) {
  const [user, setUser] = useState<User | null>(auth?.currentUser || null);
  const [comments, setComments] = useState<CommentDoc[]>([]);
  const [newComment, setNewComment] = useState('');
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [noticeMessage, setNoticeMessage] = useState<string | null>(null);

  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin');
  const [authName, setAuthName] = useState('');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  useEffect(() => {
    if (!auth) return;
    const unsub = onAuthStateChanged(auth, (current) => {
      setUser(current);
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    if (!isFirebaseConfigured || !db || !docId) return;

    const commentsRef = collection(
      db,
      'sites',
      siteId,
      collectionName,
      docId,
      'comments'
    );
    const q = query(commentsRef, orderBy('createdAt', 'desc'));

    const replyUnsubs: Record<string, () => void> = {};

    const unsubComments = onSnapshot(
      q,
      (snapshot) => {
        const visibleDocs = snapshot.docs.filter((d) => {
          const data = d.data();
          return data.status === 'approved' || isAdmin(data.userEmail);
        });

        const baseComments: CommentDoc[] = visibleDocs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            userId: data.userId || '',
            userEmail: data.userEmail || '',
            userName: data.userName || 'Reader',
            userPhoto: data.userPhoto || null,
            text: data.text || '',
            createdAt: data.createdAt,
            status: data.status || 'pending',
            replies: [],
          };
        });

        setComments((prev) =>
          baseComments.map((c) => {
            const existing = prev.find((p) => p.id === c.id);
            return existing ? { ...c, replies: existing.replies } : c;
          })
        );

        baseComments.forEach((c) => {
          if (!replyUnsubs[c.id]) {
            const repliesRef = collection(
              db!,
              'sites',
              siteId,
              collectionName,
              docId,
              'comments',
              c.id,
              'replies'
            );
            const rq = query(repliesRef, orderBy('createdAt', 'asc'));
            replyUnsubs[c.id] = onSnapshot(
              rq,
              (rSnap) => {
                const visibleReplies: CommentReply[] = rSnap.docs
                  .filter((rd) => {
                    const rData = rd.data();
                    return (
                      rData.status === 'approved' || isAdmin(rData.userEmail)
                    );
                  })
                  .map((rd) => {
                    const rData = rd.data();
                    return {
                      id: rd.id,
                      userId: rData.userId || '',
                      userEmail: rData.userEmail || '',
                      userName: rData.userName || 'Reader',
                      userPhoto: rData.userPhoto || null,
                      text: rData.text || '',
                      createdAt: rData.createdAt,
                      status: rData.status || 'pending',
                    };
                  });

                setComments((prev) =>
                  prev.map((item) =>
                    item.id === c.id ? { ...item, replies: visibleReplies } : item
                  )
                );
              },
              () => {
                // Ignore permission errors on unapproved subcollections
              }
            );
          }
        });
      },
      (err) => {
        console.warn('Comments listener error:', err.message);
      }
    );

    return () => {
      unsubComments();
      Object.values(replyUnsubs).forEach((u) => u());
    };
  }, [collectionName, docId]);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth) {
      setAuthError('Firebase Authentication is not configured yet.');
      return;
    }
    setAuthError('');
    setAuthLoading(true);
    try {
      if (authMode === 'signup') {
        const cred = await createUserWithEmailAndPassword(
          auth,
          authEmail.trim(),
          authPassword
        );
        if (authName.trim()) {
          await updateProfile(cred.user, { displayName: authName.trim() });
        }
      } else {
        await signInWithEmailAndPassword(auth, authEmail.trim(), authPassword);
      }
      setAuthModalOpen(false);
      setAuthEmail('');
      setAuthPassword('');
      setAuthName('');
    } catch (err) {
      setAuthError(
        err instanceof Error ? err.message : 'Authentication failed.'
      );
    } finally {
      setAuthLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    if (!auth) {
      setAuthError('Firebase Authentication is not configured yet.');
      return;
    }
    setAuthError('');
    setAuthLoading(true);
    try {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: 'select_account' });
      await signInWithPopup(auth, provider);
      setAuthModalOpen(false);
    } catch (err) {
      setAuthError(
        err instanceof Error ? err.message : 'Google sign-in failed.'
      );
    } finally {
      setAuthLoading(false);
    }
  };

  const handlePostComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    if (!user) {
      setAuthModalOpen(true);
      return;
    }
    if (!isFirebaseConfigured || !db) {
      setNoticeMessage(
        'Comments will sync live once Firebase setup is completed.'
      );
      return;
    }

    setSubmitting(true);
    try {
      const status = isAdmin(user.email) ? 'approved' : 'pending';
      await addDoc(
        collection(db, 'sites', siteId, collectionName, docId, 'comments'),
        {
          userId: user.uid,
          userEmail: user.email || '',
          userName: user.displayName || user.email?.split('@')[0] || 'Reader',
          userPhoto: user.photoURL || null,
          text: newComment.trim(),
          createdAt: serverTimestamp(),
          status,
        }
      );
      setNewComment('');
      if (status === 'pending') {
        setNoticeMessage(
          'Your comment is pending approval by the administrator.'
        );
      } else {
        setNoticeMessage(null);
      }
    } catch (err) {
      console.error('Failed to post comment:', err);
      setNoticeMessage('Unable to post comment right now. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handlePostReply = async (commentId: string) => {
    if (!replyText.trim() || !user || !db) return;
    setSubmitting(true);
    try {
      const status = isAdmin(user.email) ? 'approved' : 'pending';
      await addDoc(
        collection(
          db,
          'sites',
          siteId,
          collectionName,
          docId,
          'comments',
          commentId,
          'replies'
        ),
        {
          userId: user.uid,
          userEmail: user.email || '',
          userName: user.displayName || user.email?.split('@')[0] || 'Reader',
          userPhoto: user.photoURL || null,
          text: replyText.trim(),
          createdAt: serverTimestamp(),
          status,
        }
      );
      setReplyText('');
      setReplyingTo(null);
      if (status === 'pending') {
        setNoticeMessage(
          'Your reply is pending approval by the administrator.'
        );
      }
    } catch (err) {
      console.error('Failed to post reply:', err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteComment = async (commentId: string) => {
    if (!db) return;
    try {
      await deleteDoc(
        doc(db, 'sites', siteId, collectionName, docId, 'comments', commentId)
      );
    } catch (err) {
      console.error('Delete comment failed:', err);
    }
  };

  const handleDeleteReply = async (commentId: string, replyId: string) => {
    if (!db) return;
    try {
      await deleteDoc(
        doc(
          db,
          'sites',
          siteId,
          collectionName,
          docId,
          'comments',
          commentId,
          'replies',
          replyId
        )
      );
    } catch (err) {
      console.error('Delete reply failed:', err);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-stone-100 pb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-lime-100 text-lime-700 flex items-center justify-center">
            <MessageSquare className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-stone-900">
              Discussion ({comments.length})
            </h3>
            <p className="text-xs text-stone-500">
              Share colour questions, surface prep tips, or project notes
            </p>
          </div>
        </div>

        {user ? (
          <div className="flex items-center gap-3">
            <span className="text-sm font-medium text-stone-700">
              {user.displayName || user.email}
            </span>
            <button
              type="button"
              onClick={() => auth && signOut(auth)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-500 hover:text-stone-800 px-3 py-1.5 rounded-lg border border-stone-200 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign out
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setAuthModalOpen(true)}
            className="inline-flex items-center gap-2 bg-stone-900 hover:bg-stone-800 text-white text-sm font-semibold px-5 py-2.5 rounded-full transition-colors cursor-pointer"
          >
            <LogIn className="w-4 h-4" />
            Sign in to comment
          </button>
        )}
      </div>

      {noticeMessage && (
        <div className="bg-amber-50 border border-amber-200 text-amber-800 px-4 py-3 rounded-2xl text-sm flex items-center justify-between gap-4">
          <span>{noticeMessage}</span>
          <button
            type="button"
            onClick={() => setNoticeMessage(null)}
            className="text-amber-700 hover:text-amber-900 cursor-pointer"
            aria-label="Dismiss notice"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {user && (
        <form onSubmit={handlePostComment} className="space-y-3">
          <textarea
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            rows={3}
            placeholder="Write a comment..."
            className="w-full rounded-2xl border border-stone-200 p-4 text-sm text-stone-800 focus:outline-none focus:ring-2 focus:ring-lime-500"
            required
          />
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={submitting || !newComment.trim()}
              className="inline-flex items-center gap-2 bg-lime-600 hover:bg-lime-700 disabled:opacity-50 text-white font-semibold text-sm px-6 py-2.5 rounded-full transition-colors cursor-pointer"
            >
              <Send className="w-4 h-4" />
              {submitting ? 'Posting...' : 'Post Comment'}
            </button>
          </div>
        </form>
      )}

      {comments.length === 0 ? (
        <p className="text-sm text-stone-500 py-4">
          No comments yet. Be the first to share your thoughts.
        </p>
      ) : (
        <div className="space-y-6">
          {comments.map((comment) => {
            const canDeleteComment =
              user && (user.uid === comment.userId || isAdmin(user.email));
            const authorIsAdmin = isAdmin(comment.userEmail);

            return (
              <div
                key={comment.id}
                className="group bg-stone-50 rounded-2xl p-5 border border-stone-100 space-y-4"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-lime-600 text-white font-bold text-sm flex items-center justify-center shrink-0">
                      {comment.userName.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm text-stone-900">
                          {comment.userName}
                        </span>
                        {authorIsAdmin && (
                          <span className="inline-flex items-center gap-1 bg-lime-100 text-lime-700 text-[11px] font-bold px-2 py-0.5 rounded-full">
                            <ShieldCheck className="w-3 h-3" />
                            Admin
                          </span>
                        )}
                      </div>
                      <span className="text-xs text-stone-400 tabular-nums">
                        {formatCommentDate(comment.createdAt)}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {user && (
                      <button
                        type="button"
                        onClick={() =>
                          setReplyingTo(
                            replyingTo === comment.id ? null : comment.id
                          )
                        }
                        className="inline-flex items-center gap-1 text-xs font-semibold text-stone-500 hover:text-lime-700 cursor-pointer"
                      >
                        <Reply className="w-3.5 h-3.5" />
                        Reply
                      </button>
                    )}
                    {canDeleteComment && (
                      <button
                        type="button"
                        onClick={() => handleDeleteComment(comment.id)}
                        className="opacity-0 group-hover:opacity-100 text-red-500 hover:text-red-700 p-1 rounded-lg transition-opacity cursor-pointer"
                        aria-label="Delete comment"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>

                <p className="text-sm text-stone-700 leading-relaxed whitespace-pre-line">
                  {comment.text}
                </p>

                {replyingTo === comment.id && (
                  <div className="pl-6 space-y-2">
                    <textarea
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      rows={2}
                      placeholder="Write a reply..."
                      className="w-full rounded-xl border border-stone-200 bg-white p-3 text-sm focus:outline-none focus:ring-2 focus:ring-lime-500"
                    />
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setReplyingTo(null);
                          setReplyText('');
                        }}
                        className="text-xs font-semibold text-stone-500 px-3 py-1.5 cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        disabled={submitting || !replyText.trim()}
                        onClick={() => handlePostReply(comment.id)}
                        className="bg-lime-600 hover:bg-lime-700 text-white text-xs font-semibold px-4 py-1.5 rounded-full cursor-pointer"
                      >
                        Post Reply
                      </button>
                    </div>
                  </div>
                )}

                {comment.replies.length > 0 && (
                  <div className="pl-6 space-y-3 border-l-2 border-lime-200">
                    {comment.replies.map((reply) => {
                      const canDeleteReply =
                        user &&
                        (user.uid === reply.userId || isAdmin(user.email));
                      const replyIsAdmin = isAdmin(reply.userEmail);
                      return (
                        <div
                          key={reply.id}
                          className="group/reply bg-white rounded-xl p-4 border border-stone-100 space-y-2"
                        >
                          <div className="flex items-center justify-between gap-3">
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-xs text-stone-900">
                                {reply.userName}
                              </span>
                              {replyIsAdmin && (
                                <span className="inline-flex items-center gap-1 bg-lime-100 text-lime-700 text-[10px] font-bold px-2 py-0.5 rounded-full">
                                  Admin
                                </span>
                              )}
                              <span className="text-[11px] text-stone-400 tabular-nums">
                                {formatCommentDate(reply.createdAt)}
                              </span>
                            </div>
                            {canDeleteReply && (
                              <button
                                type="button"
                                onClick={() =>
                                  handleDeleteReply(comment.id, reply.id)
                                }
                                className="opacity-0 group-hover/reply:opacity-100 text-red-500 hover:text-red-700 p-1 cursor-pointer"
                                aria-label="Delete reply"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                          <p className="text-xs text-stone-700 leading-relaxed whitespace-pre-line">
                            {reply.text}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {authModalOpen && (
        <div className="fixed inset-0 z-50 bg-stone-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-7 shadow-2xl border border-stone-100 space-y-5">
            <div className="flex items-center justify-between">
              <h4 className="text-xl font-bold text-stone-900">
                {authMode === 'signin'
                  ? 'Sign in to Comment'
                  : 'Create an Account'}
              </h4>
              <button
                type="button"
                onClick={() => setAuthModalOpen(false)}
                className="p-1.5 rounded-lg text-stone-400 hover:text-stone-700 hover:bg-stone-100 cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {!isFirebaseConfigured && (
              <div className="bg-amber-50 border border-amber-200 text-amber-800 text-xs p-3 rounded-xl">
                Firebase Authentication is pending setup. Once connected, you can
                sign in with Email or Google.
              </div>
            )}

            {authError && (
              <div className="bg-red-50 border border-red-200 text-red-700 text-xs p-3 rounded-xl">
                {authError}
              </div>
            )}

            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={authLoading}
              className="w-full py-2.5 px-4 rounded-xl border border-stone-200 hover:bg-stone-50 font-semibold text-sm text-stone-800 flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              Continue with Google
            </button>

            <div className="relative flex items-center py-1">
              <div className="flex-grow border-t border-stone-200" />
              <span className="px-3 text-xs text-stone-400">or</span>
              <div className="flex-grow border-t border-stone-200" />
            </div>

            <form onSubmit={handleAuthSubmit} className="space-y-3">
              {authMode === 'signup' && (
                <input
                  type="text"
                  value={authName}
                  onChange={(e) => setAuthName(e.target.value)}
                  placeholder="Full Name"
                  required
                  className="w-full rounded-xl border border-stone-200 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-lime-500"
                />
              )}
              <input
                type="email"
                value={authEmail}
                onChange={(e) => setAuthEmail(e.target.value)}
                placeholder="Email Address"
                required
                className="w-full rounded-xl border border-stone-200 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-lime-500"
              />
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={authPassword}
                  onChange={(e) => setAuthPassword(e.target.value)}
                  placeholder="Password"
                  required
                  className="w-full rounded-xl border border-stone-200 px-4 py-2.5 pr-10 text-sm focus:outline-none focus:ring-2 focus:ring-lime-500"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600 cursor-pointer"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
              <button
                type="submit"
                disabled={authLoading}
                className="w-full bg-lime-600 hover:bg-lime-700 text-white font-semibold py-2.5 rounded-xl text-sm transition-colors cursor-pointer"
              >
                {authLoading
                  ? 'Please wait...'
                  : authMode === 'signin'
                  ? 'Sign In'
                  : 'Create Account'}
              </button>
            </form>

            <p className="text-center text-xs text-stone-500">
              {authMode === 'signin'
                ? "Don't have an account? "
                : 'Already have an account? '}
              <button
                type="button"
                onClick={() => {
                  setAuthMode(authMode === 'signin' ? 'signup' : 'signin');
                  setAuthError('');
                }}
                className="text-lime-600 font-bold hover:underline cursor-pointer"
              >
                {authMode === 'signin' ? 'Sign up' : 'Sign in'}
              </button>
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
