import React, { useState, useMemo } from 'react';
import {
  Shield,
  Zap,
  Clock,
  CircleSlash,
  Plus,
  Upload,
  Search,
  RefreshCw,
  Play,
  Pencil,
  Trash2,
  Copy,
  ClipboardCopy,
  UserCircle,
  Globe,
} from 'lucide-react';
import { useProxyStore } from '../../stores/proxyStore';
import SearchInput from '../UI/SearchInput';
import FilterDropdown from '../UI/FilterDropdown';
import GradientButton from '../UI/GradientButton';
import OutlineButton from '../UI/OutlineButton';
import StatusBadge from '../UI/StatusBadge';
import StatCard from '../UI/StatCard';
import ProxyImport from '../Bulk/ProxyImport';

// ============================================
// Constants
// ============================================
const TYPE_FILTER_OPTIONS = [
  { value: '', label: 'All Types' },
  { value: 'http', label: 'HTTP' },
  { value: 'https', label: 'HTTPS' },
  { value: 'socks4', label: 'SOCKS4' },
  { value: 'socks5', label: 'SOCKS5' },
];

const STATUS_FILTER_OPTIONS = [
  { value: '', label: 'All Status' },
  { value: 'fast', label: 'Fast' },
  { value: 'slow', label: 'Slow' },
  { value: 'untested', label: 'Untested' },
  { value: 'dead', label: 'Dead' },
];

const PROXY_TYPE_LABELS = {
  http: 'HTTP',
  https: 'HTTPS',
  socks4: 'SOCKS4',
  socks5: 'SOCKS5',
};

// ============================================
// Stats Cards
// ============================================
function ProxyStatsCards({ proxies }) {
  const stats = useMemo(() => {
    const total = proxies.length;
    const fast = proxies.filter((p) => p.latency && p.latency < 600 && p.latency > 0).length;
    const slow = proxies.filter((p) => p.latency && p.latency >= 600).length;
    const untested = proxies.filter((p) => !p.latency || p.latency <= 0).length;
    return { total, fast, slow, untested };
  }, [proxies]);

  const cards = [
    { key: 'total', label: 'Total Proxies', value: stats.total, icon: Shield, accent: '#6366F1', sub: 'All configured proxies' },
    { key: 'fast', label: 'Fast (<600ms)', value: stats.fast, icon: Zap, accent: '#10B981', sub: 'Healthy connections' },
    { key: 'slow', label: 'Slow', value: stats.slow, icon: Clock, accent: '#F59E0B', sub: 'Above 600ms latency' },
    { key: 'untested', label: 'Untested', value: stats.untested, icon: CircleSlash, accent: '#64748B', sub: 'Not yet checked' },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((card) => (
        <StatCard key={card.key} label={card.label} accent={card.accent} icon={card.icon} value={card.value} sub={card.sub} />
      ))}
    </div>
  );
}

// ============================================
// Proxy Table
// ============================================
function ProxyTable({ proxies, onCheck, onEdit, onDelete, onDuplicate, onCopy, onAssign }) {
  if (proxies.length === 0) return null;

  return (
    <div className="bg-card border border-border rounded-2xl overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border">
              <th className="text-left px-4 py-3 text-xs font-semibold text-text-muted uppercase tracking-wider w-12">
                #
              </th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-text-muted uppercase tracking-wider">
                Proxy
              </th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-text-muted uppercase tracking-wider w-24">
                Type
              </th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-text-muted uppercase tracking-wider w-20">
                Country
              </th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-text-muted uppercase tracking-wider">
                IP / ISP
              </th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-text-muted uppercase tracking-wider w-24">
                Latency
              </th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-text-muted uppercase tracking-wider w-32">
                Last Tested
              </th>
              <th className="text-right px-4 py-3 text-xs font-semibold text-text-muted uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {proxies.map((proxy, idx) => {
              const latencyStatus = proxy.latency > 0
                ? proxy.latency < 600
                  ? 'active'
                  : 'warning'
                : proxy.latency === 0 || proxy.latency === -1
                  ? 'error'
                  : 'idle';

              const latencyLabel = proxy.latency > 0
                ? `${proxy.latency}ms`
                : proxy.latency === -1
                  ? 'Dead'
                  : '—';

              return (
                <tr
                  key={proxy.id || idx}
                  className="border-b border-border/50 last:border-b-0 hover:bg-white/[0.02] transition-colors"
                >
                  <td className="px-4 py-3 text-xs text-text-muted font-mono">
                    {idx + 1}
                  </td>
                  <td className="px-4 py-3">
                    <span className="font-mono text-sm text-text-primary">
                      {proxy.host}:{proxy.port}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-white/5 text-xs font-medium text-text-secondary border border-border">
                      {PROXY_TYPE_LABELS[proxy.type] || proxy.type || '—'}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1.5 text-text-secondary text-xs">
                      {proxy.country ? (
                        <>
                          <span className="text-base leading-none">{proxy.flag || '🌍'}</span>
                          <span>{proxy.country}</span>
                        </>
                      ) : (
                        <span className="text-text-muted">—</span>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-col gap-0.5">
                      <span className="text-xs font-mono text-text-primary">
                        {proxy.ip || '—'}
                      </span>
                      {proxy.isp && (
                        <span className="text-[11px] text-text-muted truncate max-w-[160px]">
                          {proxy.isp}
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    {proxy.latency !== undefined && proxy.latency !== null ? (
                      <StatusBadge
                        status={latencyStatus}
                        label={latencyLabel}
                        size="sm"
                        showDot
                      />
                    ) : (
                      <span className="text-text-muted">—</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-xs text-text-muted">
                    {proxy.lastTested
                      ? new Date(proxy.lastTested).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })
                      : 'Never'}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        onClick={() => onCheck?.(proxy)}
                        title="Check proxy"
                        className="p-1.5 rounded-lg text-text-muted hover:text-[#10B981] hover:bg-[#10B981]/10 transition-all"
                      >
                        <Play size={14} strokeWidth={2} />
                      </button>
                      <button
                        onClick={() => onEdit?.(proxy)}
                        title="Edit"
                        className="p-1.5 rounded-lg text-text-muted hover:text-text-primary hover:bg-white/5 transition-all"
                      >
                        <Pencil size={14} strokeWidth={2} />
                      </button>
                      <button
                        onClick={() => onDelete?.(proxy)}
                        title="Delete"
                        className="p-1.5 rounded-lg text-text-muted hover:text-red-400 hover:bg-red-400/10 transition-all"
                      >
                        <Trash2 size={14} strokeWidth={2} />
                      </button>
                      <button
                        onClick={() => onDuplicate?.(proxy)}
                        title="Duplicate"
                        className="p-1.5 rounded-lg text-text-muted hover:text-text-primary hover:bg-white/5 transition-all"
                      >
                        <Copy size={14} strokeWidth={2} />
                      </button>
                      <button
                        onClick={() => onCopy?.(proxy)}
                        title="Copy to clipboard"
                        className="p-1.5 rounded-lg text-text-muted hover:text-text-primary hover:bg-white/5 transition-all"
                      >
                        <ClipboardCopy size={14} strokeWidth={2} />
                      </button>
                      <button
                        onClick={() => onAssign?.(proxy)}
                        title="Assign to profiles"
                        className="p-1.5 rounded-lg text-text-muted hover:text-text-primary hover:bg-white/5 transition-all"
                      >
                        <UserCircle size={14} strokeWidth={2} />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ============================================
// Empty State
// ============================================
function ProxiesEmptyState({ onAdd, onImport }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 px-6 text-center">
      <div className="flex items-center justify-center w-16 h-16 rounded-2xl bg-[#6366F1]/10 mb-5">
        <Shield size={28} strokeWidth={1.5} className="text-[#6366F1]" />
      </div>
      <h3 className="text-base font-semibold text-text-primary mb-2">No Proxies Yet</h3>
      <p className="text-sm text-text-muted max-w-sm leading-relaxed mb-6">
        Add proxies manually or import in bulk
      </p>
      <div className="flex items-center gap-3">
        <GradientButton
          size="md"
          icon={Plus}
          onClick={onAdd}
        >
          Add Proxy
        </GradientButton>
        <OutlineButton
          size="md"
          icon={Upload}
          onClick={onImport}
        >
          Import
        </OutlineButton>
      </div>
    </div>
  );
}

// ============================================
// ProxiesDashboard (Main)
// ============================================
export default function ProxiesDashboard() {
  const { proxies, testProxy, isTesting } = useProxyStore();
  const [showImport, setShowImport] = useState(false);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  // Filter proxies
  const filteredProxies = useMemo(() => {
    let result = proxies;

    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(
        (p) =>
          (p.host && p.host.toLowerCase().includes(q)) ||
          (p.ip && p.ip.toLowerCase().includes(q)) ||
          (p.isp && p.isp.toLowerCase().includes(q)) ||
          (p.country && p.country.toLowerCase().includes(q))
      );
    }

    if (typeFilter) {
      result = result.filter((p) => p.type === typeFilter);
    }

    if (statusFilter) {
      result = result.filter((p) => {
        if (statusFilter === 'fast') return p.latency > 0 && p.latency < 600;
        if (statusFilter === 'slow') return p.latency >= 600;
        if (statusFilter === 'untested') return !p.latency || p.latency <= 0;
        if (statusFilter === 'dead') return p.latency === -1;
        return true;
      });
    }

    return result;
  }, [proxies, search, typeFilter, statusFilter]);

  // Action handlers
  const handleCheck = (proxy) => {
    testProxy({
      name: proxy.name || 'Check',
      protocol: proxy.type || 'http',
      host: proxy.host,
      port: parseInt(proxy.port),
    });
  };

  const handleCopy = (proxy) => {
    const text = proxy.username
      ? `${proxy.username}:${proxy.password}@${proxy.host}:${proxy.port}`
      : `${proxy.host}:${proxy.port}`;
    navigator.clipboard?.writeText(text).catch(() => {});
  };

  const handleImported = (imported) => {
    setShowImport(false);
    // Store will be updated by the import handler
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-black tracking-tight">Proxies</h1>
        <p className="text-sm text-text-muted">
          Manage your proxy pool and monitor connection quality.
        </p>
      </div>

      {/* Stats Cards */}
      <ProxyStatsCards proxies={proxies} />

      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <GradientButton
          size="md"
          icon={Plus}
        >
          Add Proxy
        </GradientButton>

        <OutlineButton
          size="md"
          icon={Upload}
          onClick={() => setShowImport(true)}
        >
          Import
        </OutlineButton>

        <div className="flex-1 min-w-0 order-3 sm:order-none">
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Search proxies..."
            className="w-full"
          />
        </div>

        <div className="flex items-center gap-2 order-4 sm:order-none">
          <FilterDropdown
            value={typeFilter}
            onChange={setTypeFilter}
            options={TYPE_FILTER_OPTIONS}
            selectClassName="min-w-[120px]"
          />
          <FilterDropdown
            value={statusFilter}
            onChange={setStatusFilter}
            options={STATUS_FILTER_OPTIONS}
            selectClassName="min-w-[120px]"
          />
          <button
            onClick={() => {}}
            className="p-2.5 bg-card border border-border hover:border-border/80 rounded-lg text-text-muted hover:text-white transition-all"
            title="Refresh"
          >
            <RefreshCw className={`w-4 h-4 ${isTesting ? 'animate-spin text-[#6366F1]' : ''}`} />
          </button>
        </div>
      </div>

      {/* Table or Empty State */}
      {proxies.length === 0 ? (
        <div className="bg-card border border-border rounded-2xl">
          <ProxiesEmptyState
            onImport={() => setShowImport(true)}
            onAdd={() => {}}
          />
        </div>
      ) : filteredProxies.length === 0 ? (
        <div className="bg-card border border-border rounded-2xl">
          <div className="flex flex-col items-center justify-center py-16 px-6 text-center">
            <Globe size={32} className="text-text-muted mb-3" strokeWidth={1.5} />
            <p className="text-sm text-text-muted">No proxies match your filters.</p>
          </div>
        </div>
      ) : (
        <ProxyTable
          proxies={filteredProxies}
          onCheck={handleCheck}
          onEdit={() => {}}
          onDelete={() => {}}
          onDuplicate={() => {}}
          onCopy={handleCopy}
          onAssign={() => {}}
        />
      )}

      {/* Import Modal */}
      {showImport && (
        <ProxyImport
          onClose={() => setShowImport(false)}
          onImported={handleImported}
        />
      )}
    </div>
  );
}