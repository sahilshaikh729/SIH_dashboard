import React from 'react';
import { useGCSStore } from '../store/gcsStore';
import { Wifi, Radio, Server, Activity, ShieldCheck, Terminal, Cpu } from 'lucide-react';

export const CommunicationsPage: React.FC = () => {
  const store = useGCSStore();
  const comms = store.communicationStatus;

  return (
    <div className="p-4 space-y-4 font-sans text-slate-100 flex-1 overflow-y-auto">
      <div className="flex items-center justify-between bg-slate-900 border border-slate-800 px-4 py-2.5 rounded-lg font-mono text-xs">
        <div className="flex items-center gap-2">
          <Wifi className="w-5 h-5 text-sky-400" />
          <span className="font-bold text-sm text-slate-100">TELEMETRY LINK & NETWORK DIAGNOSTICS</span>
        </div>
        <span className={`px-2 py-0.5 rounded font-mono text-[10px] font-bold ${
          store.connectionState === 'CONNECTED' ? 'bg-emerald-950 text-emerald-300 border border-emerald-600' : 'bg-red-950 text-red-300 border border-red-600'
        }`}>
          LINK STATE: {store.connectionState}
        </span>
      </div>

      {/* Primary Link Metrics Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono text-xs">
        <div className="bg-slate-900 border border-slate-800 p-3 rounded-lg space-y-1">
          <div className="text-slate-400 text-[10px]">DRONE WI-FI LINK</div>
          <div className="text-lg font-bold text-emerald-400">{comms?.drone_link || 'CONNECTED'}</div>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-3 rounded-lg space-y-1">
          <div className="text-slate-400 text-[10px]">ROUND-TRIP LATENCY</div>
          <div className="text-lg font-bold text-sky-400">{comms?.latency_ms || 42} ms</div>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-3 rounded-lg space-y-1">
          <div className="text-slate-400 text-[10px]">PACKET LOSS RATE</div>
          <div className="text-lg font-bold text-indigo-400">{comms?.packet_loss || 0.8}%</div>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-3 rounded-lg space-y-1">
          <div className="text-slate-400 text-[10px]">SIGNAL STRENGTH (RSSI)</div>
          <div className="text-lg font-bold text-amber-400">{comms?.signal_rssi || -65} dBm</div>
        </div>
      </div>

      {/* Raspberry Pi Setup & Wi-Fi Configuration Guide */}
      <div className="bg-slate-900 border border-slate-800 rounded-lg p-4 space-y-3 font-mono text-xs">
        <div className="font-bold text-sky-400 border-b border-slate-800 pb-2 flex items-center gap-2">
          <Terminal className="w-4 h-4" />
          <span>RASPBERRY PI ONBOARD WI-FI CONNECTIVITY GUIDE</span>
        </div>

        <div className="space-y-2 text-slate-300">
          <p>For live field operation over Wi-Fi, run the provided Python client on the onboard Raspberry Pi:</p>

          <div className="bg-slate-950 border border-slate-800 p-3 rounded text-slate-200 leading-relaxed font-mono">
            <div># 1. Connect Raspberry Pi and Ground Station Laptop to same Wi-Fi network</div>
            <div># 2. Export environment variables</div>
            <div className="text-emerald-400 font-bold">export BACKEND_HOST="192.168.1.10"</div>
            <div className="text-emerald-400 font-bold">export BACKEND_PORT="8000"</div>
            <div className="mt-1"># 3. Start Raspberry Pi Telemetry Publisher</div>
            <div className="text-sky-300 font-bold">python pi_client/send_telemetry.py</div>
          </div>
        </div>
      </div>
    </div>
  );
};
