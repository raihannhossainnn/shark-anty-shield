import React, { useState, useMemo, useCallback } from 'react';
import {
  Upload,
  FileText,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Clipboard,
  ShieldCheck,
  Hash,
  ArrowRight,
} from 'lucide-react';
import Modal from '../UI/Modal';
import ButtonGroup from '../UI/ButtonGroup';
import GradientButton from '../UI/GradientButton';
import OutlineButton from '../UI/OutlineButton';
import { useProxyStore } from '../../stores/proxyStore';

// ============================================
// Parser
// ============================================
function parseProxies(text, defaultType) {
  const lines = text.split('\n').filter((l) => l.trim());
  const results = { total: lines.length, valid: [], invalid: [], duplicates: [] };
  const seen = new Set();

  const patterns = [
    // protocol://user:pass@host:port
    /^(https?|socks[45]):\/\/([^:]+):([^@]+)@([^:]+):(\d+)$/i,
    // user:pass@host:port
    /^([^:]+):([^@]+)@([^:]+):(\d+)$/,
    // protocol://host:port
    /^(https?|socks[45]):\/\/([^:]+):(\d+)$/i,
    // host:port:user:pass
    /^([^:]+):(\d+):([^:]+):(.+)$/,
    // host:port
    /^([^:]+):(\d+)$/,
  ];

  lines.forEach((line) => {
    let matched = false;
    for (const pattern of patterns) {
      const m = line.trim().match(pattern);
      if (m) {
        const key = `${m[m.length - 2]}:${m[m.length - 1]}`;
        if (seen.has(key)) {
          results.duplicates.push(line);
        } else {
          seen.add(key);
          results.valid.push({ line, pattern: pattern.toString() });
        }
        matched = true;
        break;
      }
    }
    if (!matched && line.trim()) {
      results.invalid.push(line);
    }
  });

  return results;
}

// ============================================
// Supported Formats Display
// ============================================
const SUPPORTED_FORMATS = [
  { format: 'host:port', example: '192.168.1.1:8080' },
  { format: 'host:port:user:pass', example: '192.168.1.1:8080:user:pass' },
  { format: 'user:pass@host:port', example: 'user:pass@192.168.1.1:8080' },
  { format: 'protocol://host:port', example: 'socks5://192.168.1.1:1080' },
  { format: 'protocol://user:pass@host:port', example: 'http://user:pass@1.2.3.4:3128' },
];

const TYPE_OPTIONS = [
  { value: 'socks5', label: 'SOCKS5' },
  { value: 'socks4', label: 'SOCKS4' },
  { value: 'http', label: 'HTTP' },
  { value: 'https', label: 'HTTPS' },
];

// ============================================
// Live Parser Stats
// ============================================
function LiveParserStats({ parsed }) {
  const stats = [
    {
      label: 'Total Lines',
      value: parsed.total,
      icon: Hash,
      color: 'text-text-secondary',
      bg: 'bg-white/5',
    },
    {
      label: 'Valid',
      value: parsed.valid.length,
      icon: CheckCircle2,
      color: 'text-[#10B981]',
      bg: 'bg-[#10B981]/10',
    },
    {
      label: 'Invalid',
      value: parsed.invalid.length,
      icon: XCircle,
      color: 'text-[#EF4444]',
      bg: 'bg-[#EF4444]/10',
    },
    {
      label: 'Duplicate',
      value: parsed.duplicates.length,
      icon: AlertTriangle,
      color: 'text-[#F59E0B]',
      bg: 'bg-[#F59E0B]/10',
    },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
      {stats.map((stat) => {
        const Icon = stat.icon;
        return (
          <div
            key={stat.label}
            className="bg-[#1E2532] rounded-lg p-3 flex items-center gap-3 border border-transparent"
          >
            <div className={`flex items-center justify-center w-8 h-8 rounded-lg ${stat.bg}`}>
              <Icon className={`w-4 h-4 ${stat.color}`} strokeWidth={2} />
            </div>
            <div className="flex flex-col gap-0.5">
              <span className="text-lg font-black tracking-tight text-text-primary leading-none">
                {stat.value}
              </span>
              <span className="text-[10px] font-medium text-text-muted uppercase tracking-wider">
                {stat.label}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ============================================
// Overview Panel (Right Side)
// ============================================
function OverviewPanel({ parsed, defaultType }) {
  const isReady = parsed.valid.length > 0;

  return (
    <div className="w-64 bg-[#151C28] rounded-xl p-4 flex flex-col gap-5 flex-shrink-0">
      <h3 className="text-xs font-bold text-text-muted uppercase tracking-wider">
        Overview
      </h3>

      {/* Status */}
      <div className="flex flex-col gap-1">
        <span className="text-[10px] font-semibold text-text-muted uppercase tracking-wider">
          Status
        </span>
        <div className="flex items-center gap-2">
          <span
            className={`w-2 h-2 rounded-full ${
              isReady ? 'bg-[#10B981] shadow-[0_0_6px_rgba(16,185,129,0.4)]' : 'bg-[#64748B]'
            }`}
          />
          <span className="text-sm font-medium text-text-primary">
            {isReady ? 'Ready to import' : 'Ready'}
          </span>
        </div>
      </div>

      {/* Divider */}
      <div className="h-px bg-border" />

      {/* Stats Rows */}
      <div className="flex flex-col gap-3">
        <StatRow label="Total" value={parsed.total} />
        <StatRow label="Valid" value={parsed.valid.length} valueColor="text-[#10B981]" />
        <StatRow label="Invalid" value={parsed.invalid.length} valueColor="text-[#EF4444]" />
        <StatRow label="Default Type" value={defaultType.toUpperCase()} mono />
      </div>

      {/* Divider */}
      <div className="h-px bg-border" />

      {/* Tip */}
      <div className="flex items-start gap-2 p-3 bg-[#6366F1]/10 rounded-lg border border-[#6366F1]/20">
        <ShieldCheck className="w-4 h-4 text-[#6366F1] mt-0.5 flex-shrink-0" strokeWidth={2} />
        <p className="text-[11px] text-text-muted leading-relaxed">
          Duplicate entries will be skipped. Invalid lines will not be imported.
        </p>
      </div>
    </div>
  );
}

function StatRow({ label, value, valueColor = 'text-text-primary', mono = false }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-xs text-text-muted">{label}</span>
      <span
        className={`text-sm font-semibold ${valueColor} ${mono ? 'font-mono text-xs' : ''}`}
      >
        {value}
      </span>
    </div>
  );
}

// ============================================
// ProxyImport (Main Modal)
// ============================================
export default function ProxyImport({ onClose, onImported }) {
  const { addProxies } = useProxyStore();
  const [text, setText] = useState('');
  const [defaultType, setDefaultType] = useState('socks5');
  const [isImporting, setIsImporting] = useState(false);

  // Live parsing
  const parsed = useMemo(() => parseProxies(text, defaultType), [text, defaultType]);

  const handleTextChange = useCallback((e) => {
    setText(e.target.value);
  }, []);

  const handleImport = useCallback(() => {
    if (parsed.valid.length === 0) return;
    setIsImporting(true);

    // Transform valid entries into proxy objects
    const proxies = parsed.valid.map((item) => {
      const line = item.line.trim();

      // protocol://user:pass@host:port
      const m1 = line.match(/^(https?|socks[45]):\/\/([^:]+):([^@]+)@([^:]+):(\d+)$/i);
      if (m1) {
        return {
          type: m1[1].toLowerCase(),
          username: m1[2],
          password: m1[3],
          host: m1[4],
          port: parseInt(m1[5]),
        };
      }

      // user:pass@host:port
      const m2 = line.match(/^([^:]+):([^@]+)@([^:]+):(\d+)$/);
      if (m2) {
        return {
          type: defaultType,
          username: m2[1],
          password: m2[2],
          host: m2[3],
          port: parseInt(m2[4]),
        };
      }

      // protocol://host:port
      const m3 = line.match(/^(https?|socks[45]):\/\/([^:]+):(\d+)$/i);
      if (m3) {
        return {
          type: m3[1].toLowerCase(),
          host: m3[2],
          port: parseInt(m3[3]),
        };
      }

      // host:port:user:pass
      const m4 = line.match(/^([^:]+):(\d+):([^:]+):(.+)$/);
      if (m4) {
        return {
          type: defaultType,
          host: m4[1],
          port: parseInt(m4[2]),
          username: m4[3],
          password: m4[4],
        };
      }

      // host:port
      const m5 = line.match(/^([^:]+):(\d+)$/);
      if (m5) {
        return {
          type: defaultType,
          host: m5[1],
          port: parseInt(m5[2]),
        };
      }

      return null;
    }).filter(Boolean);

    // Save to store
    const added = addProxies(proxies);

    setTimeout(() => {
      setIsImporting(false);
      onImported?.(proxies);
    }, 400);
  }, [parsed, defaultType, onImported]);

  const footer = (
    <>
      <OutlineButton onClick={onClose}>Cancel</OutlineButton>
      <GradientButton
        icon={Upload}
        onClick={handleImport}
        loading={isImporting}
        disabled={parsed.valid.length === 0}
      >
        Import {parsed.valid.length > 0 ? `${parsed.valid.length} ` : ''}
        {parsed.valid.length === 1 ? 'Proxy' : 'Proxies'}
      </GradientButton>
    </>
  );

  return (
    <Modal
      isOpen
      onClose={onClose}
      title="Import Proxies"
      size="xl"
      footer={footer}
      closeOnOverlay
    >
      <div className="flex gap-5">
        {/* Left Panel — Import Area */}
        <div className="flex-1 flex flex-col gap-5 min-w-0">
          {/* Supported Formats */}
          <div>
            <h4 className="text-xs font-bold text-text-muted uppercase tracking-wider mb-2.5">
              Supported Formats
            </h4>
            <div className="grid grid-cols-1 gap-1.5">
              {SUPPORTED_FORMATS.map((item) => (
                <div
                  key={item.format}
                  className="flex items-center gap-3 bg-[#1E2532] rounded-lg px-3 py-2"
                >
                  <ArrowRight className="w-3 h-3 text-text-muted flex-shrink-0" strokeWidth={2} />
                  <code className="text-xs font-mono text-[#10B981] font-medium">
                    {item.format}
                  </code>
                  <span className="text-[11px] text-text-muted font-mono truncate">
                    {item.example}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Default Type Selector */}
          <div>
            <h4 className="text-xs font-bold text-text-muted uppercase tracking-wider mb-2.5">
              Default Type
            </h4>
            <ButtonGroup
              options={TYPE_OPTIONS}
              value={defaultType}
              onChange={setDefaultType}
              size="sm"
            />
          </div>

          {/* Textarea */}
          <div>
            <h4 className="text-xs font-bold text-text-muted uppercase tracking-wider mb-2.5">
              Paste Proxies
            </h4>
            <textarea
              value={text}
              onChange={handleTextChange}
              placeholder="Paste proxies here, one per line..."
              className="w-full min-h-[200px] bg-[#1E2532] border border-border rounded-xl px-4 py-3 text-sm font-mono text-text-primary placeholder-text-muted/60 outline-none focus:border-[#6366F1] resize-y transition-colors"
              spellCheck={false}
            />
          </div>

          {/* Live Parser Stats */}
          {text.trim().length > 0 && (
            <LiveParserStats parsed={parsed} />
          )}
        </div>

        {/* Right Panel — Overview */}
        <OverviewPanel parsed={parsed} defaultType={defaultType} />
      </div>
    </Modal>
  );
}