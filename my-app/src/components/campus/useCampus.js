import { useCallback, useEffect, useState } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { API, authHeaders, errMsg } from '../common/api';
import { useI18n } from '../../i18n/useI18n';

export const call = (method, path, data) =>
  axios({ method, url: `${API}${path}`, data, headers: authHeaders() }).then(r => r.data);

/** Loads `path` (skipped while null). -> { data, reload, setData } ; data is null while loading. */
export function useLoad(path, fallback = []) {
  const { t } = useI18n();
  const [state, setState] = useState({ path: null, data: null });
  const [tick, setTick] = useState(0);
  const [empty] = useState(fallback);
  useEffect(() => {
    if (!path) return undefined;
    let live = true;
    call('get', path)
      .then(data => { if (live) setState({ path, data }); })
      .catch(err => { if (live) { setState({ path, data: empty }); toast.error(errMsg(err, t('common.error'))); } });
    return () => { live = false; };
  }, [path, tick, t, empty]);
  const reload = useCallback(() => setTick(n => n + 1), []);
  return { data: state.path === path ? state.data : null, reload };
}

/** run(promiseFn, successText) with a busy flag and error toast. Resolves to the result, or null on failure. */
export function useAction() {
  const { t } = useI18n();
  const [busy, setBusy] = useState(false);
  const run = useCallback(async (fn, okText) => {
    setBusy(true);
    try {
      const out = await fn();
      if (okText) toast.success(okText);
      return out ?? true;
    } catch (err) {
      toast.error(errMsg(err, t('common.error')));
      return null;
    } finally {
      setBusy(false);
    }
  }, [t]);
  return { busy, run };
}

const hhmm = (time, locale) => new Date(`2000-01-01T${time}:00`).toLocaleTimeString(locale, { hour: 'numeric', minute: '2-digit' });

export function useFormat() {
  const { lang } = useI18n();
  const locale = lang === 'hi' ? 'hi-IN' : 'en-IN';
  return {
    day: (d) => new Date(/^\d{4}-\d{2}-\d{2}$/.test(d) ? `${d}T00:00:00` : d).toLocaleDateString(locale, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }),
    time: (t) => hhmm(t, locale),
    stamp: (d) => new Date(d).toLocaleString(locale, { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }),
    month: (m) => new Date(`${m}-01T00:00:00`).toLocaleDateString(locale, { month: 'long', year: 'numeric' }),
  };
}
