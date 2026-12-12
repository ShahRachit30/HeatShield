import { useMemo, useState } from 'react';
import { Loader2, UserPlus, Users } from 'lucide-react';
import type { SiteRecord, WorkerProfile } from '../types/heatshield';

interface TeamRosterViewProps {
  sites: SiteRecord[];
  workers: WorkerProfile[];
  onAddWorker: (payload: {
    name: string;
    email: string;
    phone: string;
    assignedSiteId: string;
  }) => Promise<void>;
}

const inputClass =
  'mt-1 w-full rounded-xl border border-stone-300/80 bg-white/75 px-3 py-2 text-xs text-stone-900 focus:border-orange-500 focus:outline-none';

export function TeamRosterView({ sites, workers, onAddWorker }: TeamRosterViewProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [siteId, setSiteId] = useState(sites[0]?.id ?? '');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [filterSiteId, setFilterSiteId] = useState('all');

  const effectiveSiteId = sites.some((s) => s.id === siteId) ? siteId : (sites[0]?.id ?? '');

  const siteName = (id: string) => sites.find((s) => s.id === id)?.name ?? 'Unassigned site';

  const visibleWorkers = useMemo(
    () =>
      workers
        .filter((w) => w.role === 'Worker')
        .filter((w) => filterSiteId === 'all' || w.assignedSiteId === filterSiteId)
        .sort((a, b) => a.name.localeCompare(b.name)),
    [workers, filterSiteId],
  );

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    if (!name.trim() || !email.includes('@') || !effectiveSiteId) {
      setError('Enter the worker\u2019s name, a valid email, and choose a worksite.');
      return;
    }
    setSubmitting(true);
    try {
      await onAddWorker({
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        assignedSiteId: effectiveSiteId,
      });
      setSuccess(`${name.trim()} was added to ${siteName(effectiveSiteId)}.`);
      setName('');
      setEmail('');
      setPhone('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to add worker.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <form onSubmit={handleSubmit} className="glass-panel space-y-4 rounded-2xl p-5 lg:col-span-5">
        <div>
          <h2 className="flex items-center gap-2 text-base font-semibold text-stone-900">
            <UserPlus className="h-4 w-4 text-orange-600" aria-hidden="true" />
            Add Worker to Your Crew
          </h2>
          <p className="mt-0.5 text-xs text-stone-500">
            Workers who later create an account with the same email are linked to this site automatically at check-in.
          </p>
        </div>

        {error && (
          <div role="alert" className="rounded-xl border border-red-200/80 bg-red-50/85 px-3 py-2 text-xs font-medium text-red-800">
            {error}
          </div>
        )}
        {success && (
          <div role="status" className="rounded-xl border border-emerald-200/80 bg-emerald-50/85 px-3 py-2 text-xs text-emerald-900">
            {success}
          </div>
        )}

        <div>
          <label htmlFor="roster-name" className="block text-xs font-medium text-stone-700">Full name</label>
          <input id="roster-name" value={name} onChange={(e) => setName(e.target.value)} className={inputClass} placeholder="e.g. Suresh Parmar" />
        </div>
        <div>
          <label htmlFor="roster-email" className="block text-xs font-medium text-stone-700">Email</label>
          <input id="roster-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} className={inputClass} placeholder="worker@company.in" />
        </div>
        <div>
          <label htmlFor="roster-phone" className="block text-xs font-medium text-stone-700">Phone (optional)</label>
          <input id="roster-phone" value={phone} onChange={(e) => setPhone(e.target.value)} className={inputClass} placeholder="+91 90000 00000" />
        </div>
        <div>
          <label htmlFor="roster-site" className="block text-xs font-medium text-stone-700">Assigned worksite</label>
          <select id="roster-site" value={effectiveSiteId} onChange={(e) => setSiteId(e.target.value)} className={inputClass}>
            {sites.map((s) => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-orange-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-orange-700 disabled:opacity-60"
        >
          {submitting ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <UserPlus className="h-4 w-4" aria-hidden="true" />}
          <span>{submitting ? 'Adding...' : 'Add Worker'}</span>
        </button>
      </form>

      <section className="glass-panel rounded-2xl p-5 lg:col-span-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="flex items-center gap-2 text-base font-semibold text-stone-900">
            <Users className="h-4 w-4 text-orange-600" aria-hidden="true" />
            Team Roster ({visibleWorkers.length})
          </h2>
          <select
            aria-label="Filter roster by worksite"
            value={filterSiteId}
            onChange={(e) => setFilterSiteId(e.target.value)}
            className="rounded-xl border border-stone-300/80 bg-white/75 px-3 py-1.5 text-xs text-stone-900 focus:border-orange-500 focus:outline-none"
          >
            <option value="all">All worksites</option>
            {sites.map((s) => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>
        </div>

        {visibleWorkers.length === 0 ? (
          <p className="mt-6 text-center text-xs text-stone-500">
            No workers on the roster yet. Add your first crew member using the form.
          </p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-stone-200/70 text-stone-500">
                  <th className="py-2 pr-3 font-medium">Name</th>
                  <th className="py-2 pr-3 font-medium">Email</th>
                  <th className="py-2 pr-3 font-medium">Phone</th>
                  <th className="py-2 font-medium">Worksite</th>
                </tr>
              </thead>
              <tbody>
                {visibleWorkers.map((w) => (
                  <tr key={w.id} className="border-b border-stone-100/70 text-stone-800">
                    <td className="py-2 pr-3 font-medium">{w.name}</td>
                    <td className="py-2 pr-3">{w.email}</td>
                    <td className="py-2 pr-3">{w.phone || '\u2014'}</td>
                    <td className="py-2">{siteName(w.assignedSiteId)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
