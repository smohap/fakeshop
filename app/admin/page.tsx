'use client'
import { useCallback, useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useAuth } from '@/context/AuthProvider'
import { formatCoins } from '@/lib/format'
import { Glass } from '@/components/ui/Glass'
import type { AdminUserRow, AppConfig, ProductRow } from '@/lib/supabase/types'

export default function AdminPage() {
  const { user, profile, loading, authDisabled, openAuth } = useAuth()

  // Demo mode (no Supabase): the admin subsystem needs the database.
  if (authDisabled) {
    return (
      <Gate emoji="🛠️" title="Admin is unavailable in demo mode">
        Configure Supabase to enable the admin dashboard.
      </Gate>
    )
  }
  if (loading) return <div className="py-16 text-center text-ink-faint">Loading…</div>
  if (!user) {
    return (
      <Gate emoji="🔒" title="Sign in to continue">
        <button
          onClick={() => openAuth()}
          className="mt-4 rounded-xl bg-ink px-5 py-2.5 text-sm font-bold text-paper transition hover:bg-intent-dark"
        >
          Sign in
        </button>
      </Gate>
    )
  }
  if (!profile?.is_admin) {
    return (
      <Gate emoji="⛔" title="Not authorized">
        This area is restricted to WishMart administrators.
      </Gate>
    )
  }

  return <AdminDashboard />
}

function Gate({ emoji, title, children }: { emoji: string; title: string; children: React.ReactNode }) {
  return (
    <div className="animate-fadeup mx-auto max-w-md py-16 text-center">
      <div className="mb-3 text-4xl">{emoji}</div>
      <h2 className="font-display text-xl font-extrabold">{title}</h2>
      <div className="mx-auto mt-2 max-w-sm text-[13.5px] text-ink-soft">{children}</div>
    </div>
  )
}

function AdminDashboard() {
  const [config, setConfig] = useState<AppConfig | null>(null)
  const [users, setUsers] = useState<AdminUserRow[]>([])
  const [products, setProducts] = useState<ProductRow[]>([])
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    const supabase = createClient()
    const [cfg, usr, prd] = await Promise.all([
      supabase.from('app_config').select('*').eq('id', 1).single(),
      supabase.rpc('admin_list_users'),
      supabase.from('products').select('*').order('created_at', { ascending: false }),
    ])
    if (cfg.error) setError(cfg.error.message)
    setConfig((cfg.data as AppConfig) ?? null)
    if (usr.error) setError(usr.error.message)
    setUsers((usr.data as AdminUserRow[]) ?? [])
    if (prd.error) setError(prd.error.message)
    setProducts((prd.data as ProductRow[]) ?? [])
  }, [])

  useEffect(() => {
    // load() is async — state updates happen after the awaited fetches, not synchronously.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load()
  }, [load])

  return (
    <div className="animate-fadeup">
      <div className="mb-4 mt-1 flex items-baseline justify-between">
        <h2 className="font-display text-lg font-extrabold">🛠️ Admin dashboard</h2>
        <span className="font-mono text-[11px] text-ink-faint">SUPER-ADMIN</span>
      </div>

      {error && (
        <p role="alert" className="mb-4 text-[13px] font-semibold text-tag-crowd">
          {error}
        </p>
      )}

      {config && <ConfigForm config={config} onSaved={load} onError={setError} />}
      <UsersTable users={users} onChanged={load} onError={setError} />
      <ListingsTable products={products} onChanged={load} onError={setError} />
    </div>
  )
}

type ConfigEditableKey =
  | 'default_wc'
  | 'credits_per_usd'
  | 'premium_monthly_usd'
  | 'premium_yearly_usd'

const CONFIG_FIELDS: { key: ConfigEditableKey; label: string; step: number }[] = [
  { key: 'default_wc', label: 'Starting credits (new users)', step: 100 },
  { key: 'credits_per_usd', label: 'Credits per $1', step: 100 },
  { key: 'premium_monthly_usd', label: 'Premium monthly (USD)', step: 1 },
  { key: 'premium_yearly_usd', label: 'Premium yearly (USD)', step: 1 },
]

function ConfigForm({
  config,
  onSaved,
  onError,
}: {
  config: AppConfig
  onSaved: () => void
  onError: (m: string | null) => void
}) {
  const [form, setForm] = useState({
    default_wc: config.default_wc,
    credits_per_usd: config.credits_per_usd,
    premium_monthly_usd: config.premium_monthly_usd,
    premium_yearly_usd: config.premium_yearly_usd,
  })
  const [status, setStatus] = useState<'idle' | 'saving' | 'saved'>('idle')

  async function save(e: React.FormEvent) {
    e.preventDefault()
    setStatus('saving')
    onError(null)
    const { error } = await createClient().rpc('admin_update_config', {
      p_default_wc: form.default_wc,
      p_credits_per_usd: form.credits_per_usd,
      p_premium_monthly_usd: form.premium_monthly_usd,
      p_premium_yearly_usd: form.premium_yearly_usd,
    })
    if (error) {
      setStatus('idle')
      onError(error.message)
      return
    }
    setStatus('saved')
    setTimeout(() => setStatus('idle'), 2000)
    onSaved()
  }

  return (
    <Glass padded className="mb-4">
      <h3 className="mb-1 font-display text-[15px] font-bold">Economy config</h3>
      <p className="mb-3 text-xs text-ink-soft">
        Changes take effect immediately for new sign-ups, credit purchases, and subscriptions.
      </p>
      <form onSubmit={save} className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {CONFIG_FIELDS.map((f) => (
          <label key={f.key}>
            <span className="mb-1 block font-mono text-[10px] uppercase tracking-wide text-ink-faint">
              {f.label}
            </span>
            <input
              type="number"
              min={0}
              step={f.step}
              value={form[f.key]}
              onChange={(e) => setForm((s) => ({ ...s, [f.key]: Number(e.target.value) }))}
              className="w-full rounded-lg border border-line bg-paper px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-intent"
            />
          </label>
        ))}
        <div className="flex items-center gap-3 sm:col-span-2">
          <button
            type="submit"
            disabled={status === 'saving'}
            className="rounded-xl bg-ink px-5 py-2.5 text-sm font-bold text-paper transition hover:bg-intent-dark disabled:opacity-50"
          >
            {status === 'saving' ? 'Saving…' : 'Save config'}
          </button>
          {status === 'saved' && (
            <span role="status" className="text-[12px] font-semibold text-intent-dark">
              Saved ✓
            </span>
          )}
        </div>
      </form>
    </Glass>
  )
}

function UsersTable({
  users,
  onChanged,
  onError,
}: {
  users: AdminUserRow[]
  onChanged: () => void
  onError: (m: string | null) => void
}) {
  async function call(fn: string, args: Record<string, unknown>) {
    onError(null)
    const { error } = await createClient().rpc(fn, args)
    if (error) {
      onError(error.message)
      return
    }
    onChanged()
  }

  return (
    <Glass padded className="mb-4 overflow-x-auto">
      <h3 className="mb-3 font-display text-[15px] font-bold">Users ({users.length})</h3>
      <table className="w-full min-w-[640px] text-left text-[13px]">
        <thead>
          <tr className="border-b border-line font-mono text-[10px] uppercase tracking-wide text-ink-faint">
            <th className="py-2 pr-3">User</th>
            <th className="py-2 pr-3">Credits</th>
            <th className="py-2 pr-3">Premium</th>
            <th className="py-2 pr-3">Admin</th>
            <th className="py-2">Actions</th>
          </tr>
        </thead>
        <tbody>
          {users.map((u) => (
            <tr key={u.id} className="border-b border-line/60">
              <td className="py-2 pr-3">
                <div className="font-semibold">{u.display_name || '—'}</div>
                <div className="font-mono text-[10px] text-ink-faint">{u.email}</div>
              </td>
              <td className="py-2 pr-3 font-mono">{formatCoins(u.wish_balance)}</td>
              <td className="py-2 pr-3">
                {u.is_premium ? `⭐ ${u.premium_plan ?? 'yes'}` : 'Free'}
              </td>
              <td className="py-2 pr-3">{u.is_admin ? '✓' : '—'}</td>
              <td className="py-2">
                <div className="flex flex-wrap gap-1.5">
                  {u.is_premium ? (
                    <ActionButton onClick={() => call('admin_set_premium', { p_uid: u.id, p_premium: false })}>
                      Revoke premium
                    </ActionButton>
                  ) : (
                    <ActionButton
                      onClick={() =>
                        call('admin_set_premium', { p_uid: u.id, p_premium: true, p_plan: 'monthly' })
                      }
                    >
                      Grant premium
                    </ActionButton>
                  )}
                  <ActionButton onClick={() => call('admin_set_admin', { p_uid: u.id, p_is_admin: !u.is_admin })}>
                    {u.is_admin ? 'Revoke admin' : 'Make admin'}
                  </ActionButton>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </Glass>
  )
}

function ListingsTable({
  products,
  onChanged,
  onError,
}: {
  products: ProductRow[]
  onChanged: () => void
  onError: (m: string | null) => void
}) {
  async function remove(id: string) {
    onError(null)
    const { error } = await createClient().rpc('admin_delete_product', { p_pid: id })
    if (error) {
      onError(error.message)
      return
    }
    onChanged()
  }

  return (
    <Glass padded className="overflow-x-auto">
      <h3 className="mb-3 font-display text-[15px] font-bold">Listings ({products.length})</h3>
      {products.length === 0 ? (
        <p className="text-[13px] text-ink-faint">No user listings yet.</p>
      ) : (
        <table className="w-full min-w-[560px] text-left text-[13px]">
          <thead>
            <tr className="border-b border-line font-mono text-[10px] uppercase tracking-wide text-ink-faint">
              <th className="py-2 pr-3">Product</th>
              <th className="py-2 pr-3">Kind</th>
              <th className="py-2 pr-3">Price</th>
              <th className="py-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.id} className="border-b border-line/60">
                <td className="py-2 pr-3">
                  {p.emoji} <span className="font-semibold">{p.name}</span>
                </td>
                <td className="py-2 pr-3">{p.kind}</td>
                <td className="py-2 pr-3 font-mono">${formatCoins(Math.round(p.price_usd))}</td>
                <td className="py-2">
                  <ActionButton onClick={() => remove(p.id)} danger>
                    Delete
                  </ActionButton>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </Glass>
  )
}

function ActionButton({
  onClick,
  danger,
  children,
}: {
  onClick: () => void
  danger?: boolean
  children: React.ReactNode
}) {
  return (
    <button
      onClick={onClick}
      className={`rounded-full border px-3 py-1.5 text-[12px] font-semibold transition ${
        danger
          ? 'border-tag-crowd/40 text-tag-crowd hover:bg-tag-crowd/10'
          : 'border-line text-ink-soft hover:bg-black/5'
      }`}
    >
      {children}
    </button>
  )
}
