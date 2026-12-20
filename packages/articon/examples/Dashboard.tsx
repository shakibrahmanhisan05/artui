'use client';
// Dashboard: hover/focus motion on navigation, and play() as completion feedback after real work finishes.
import { useRef, useState } from 'react';
import { LayoutDashboard, ChartLine, Users, Settings, TrendingUp, TrendingDown, Download, Send, RefreshCw, type IconHandle } from '@tarunno/articon/react';

export function Dashboard({ exportReport }: { exportReport: () => Promise<void> }) {
  const done = useRef<IconHandle>(null);
  const [status, setStatus] = useState('');
  async function onExport() {
    setStatus('Exporting report…');
    await exportReport();
    done.current?.play(); // motion (and sound, if the user enabled it) confirms completion
    setStatus('Report exported.');
  }
  return (
    <div className="dash">
      <nav aria-label="Dashboard">
        <a href="/" aria-current="page"><LayoutDashboard /> Overview</a>
        <a href="/analytics"><ChartLine /> Analytics</a>
        <a href="/customers"><Users /> Customers</a>
        <a href="/settings"><Settings /> Settings</a>
      </nav>
      <section>
        <p>Revenue $48,210 <TrendingUp size={16} animate={false} /> 12% vs last month</p>
        <p>Churn 2.4% <TrendingDown size={16} animate={false} /> 0.6 points lower</p>
        <button type="button" onClick={onExport}><Download ref={done} animate={false} /> Export report</button>
        <button type="button"><Send animate="click" /> Send invoice</button>
        <button type="button"><RefreshCw animate="click" /> Refresh</button>
        <p role="status">{status}</p>
      </section>
    </div>
  );
}
