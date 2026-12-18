import { useEffect, useState } from 'react';
import { signOut } from 'firebase/auth';
import { useNavigate } from 'react-router-dom';
import { auth } from '../firebase';

export const ADMIN_IDLE_TIMEOUT_MS = 30 * 60 * 1000;
export const LAST_ACTIVITY_KEY = 'admin_last_activity';

export function useIdleTimeout(enabled = true) {
  const navigate = useNavigate();
  const [remainingMs, setRemainingMs] = useState<number>(ADMIN_IDLE_TIMEOUT_MS);

  useEffect(() => {
    if (!enabled) return;

    if (!localStorage.getItem(LAST_ACTIVITY_KEY)) {
      localStorage.setItem(LAST_ACTIVITY_KEY, Date.now().toString());
    }

    const interval = setInterval(async () => {
      const stored = localStorage.getItem(LAST_ACTIVITY_KEY);
      const lastActivity = stored ? Number(stored) : Date.now();
      const elapsed = Date.now() - lastActivity;
      const left = Math.max(0, ADMIN_IDLE_TIMEOUT_MS - elapsed);
      setRemainingMs(left);

      if (left <= 0) {
        clearInterval(interval);
        localStorage.removeItem(LAST_ACTIVITY_KEY);
        if (auth) {
          try {
            await signOut(auth);
          } catch {
            // Ignore signOut failure
          }
        }
        navigate('/admin/login', { replace: true });
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [enabled, navigate]);

  const totalSeconds = Math.ceil(remainingMs / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  const isExpiringSoon = remainingMs < 5 * 60 * 1000;

  return { minutes, seconds, isExpiringSoon };
}
