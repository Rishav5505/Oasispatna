import { useCallback, useEffect, useState } from 'react';
import { call } from './useCampus';

/** Unanswered help desk tickets, for the menu badge of admin and staff. */
export default function useOpenTickets(user) {
  const allowed = user?.role === 'admin' || user?.role === 'staff';
  const [count, setCount] = useState(0);
  const refresh = useCallback(() => {
    if (allowed) call('get', '/helpdesk/open-count').then(d => setCount(d.count)).catch(() => {});
  }, [allowed]);
  useEffect(() => {
    refresh();
    const id = setInterval(refresh, 60000);
    return () => clearInterval(id);
  }, [refresh]);
  return { count, refresh };
}
