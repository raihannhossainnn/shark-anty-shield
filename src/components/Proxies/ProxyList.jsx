import React, { useState } from 'react';
import { useProxyStore } from '../../stores/proxyStore';
import { ShieldCheck, Network } from 'lucide-react';

export default function ProxyList() {
  const testProxy = useProxyStore((state) => state.testProxy);
  const isTesting = useProxyStore((state) => state.isTesting);
  const [host, setHost] = useState('');
  const [port, setPort] = useState('');
  const [result, setResult] = useState(null);

  const handleTest = async () => {
    const data = { name: 'Test', protocol: 'http', host, port: parseInt(port) };
    const res = await testProxy(data);
    setResult(res);
  };

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-2xl font-black tracking-tight">Proxy Gateway Nodes</h1>
        <p className="text-sm text-muted">Tunnel virtual adapter profiles safely via structural IP layers.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 bg-card border border-border p-6 rounded-2xl flex flex-col gap-5 h-fit">
          <h2 className="font-bold tracking-tight text-base flex items-center gap-2">
            <Network className="w-4 h-4 text-primary" /> Test Connection Bridge
          </h2>
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <label className="text-[10px] font-bold tracking-wider text-muted uppercase">Target Host IP</label>
              <input
                type="text"
                placeholder="12.34.56.78"
                value={host}
                onChange={(e) => setHost(e.target.value)}
                className="w-full bg-background border border-border focus:border-primary px-4 py-3 rounded-xl text-sm outline-none font-mono"
              />
            </div>
            <div className="flex flex-col gap-2">
              <label className="text-[10px] font-bold tracking-wider text-muted uppercase">Port Number</label>
              <input
                type="text"
                placeholder="8080"
                value={port}
                onChange={(e) => setPort(e.target.value)}
                className="w-full bg-background border border-border focus:border-primary px-4 py-3 rounded-xl text-sm outline-none font-mono"
              />
            </div>
            <button
              onClick={handleTest}
              disabled={isTesting}
              className="w-full py-3 bg-accent text-white text-sm font-bold tracking-wide rounded-xl shadow-accentNeon transition-all hover:bg-accent/90 disabled:opacity-50"
            >
              {isTesting ? 'TUNNELING PING VIA NODE...' : 'EXECUTE CONNECTIVITY TEST'}
            </button>
          </div>

          {result && (
            <div className={`mt-2 p-4 rounded-xl text-xs font-bold border font-mono flex flex-col gap-1.5 ${
              result.status === 'active' ? 'bg-success/5 text-success border-success/20' : 'bg-destructive/5 text-destructive border-destructive/20'
            }`}>
              <div>STATUS CODE: {result.status.toUpperCase()}</div>
              {result.ping > 0 && <div>LATENCY VECTOR TIME: {result.ping} ms</div>}
            </div>
          )}
        </div>

        <div className="lg:col-span-2 bg-card border border-border rounded-2xl p-6">
          <h2 className="font-bold text-base mb-4">Saved Proxy Matrix Configurations</h2>
          <div className="text-sm text-muted font-medium py-16 text-center border border-dashed border-border rounded-xl">
            No secure operational proxies registered in data layers.
          </div>
        </div>
      </div>
    </div>
  );
}