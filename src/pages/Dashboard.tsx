import React, { useMemo } from 'react';
import { useStore } from '../store';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Users, CheckCircle2, Clock, XCircle, TrendingUp } from 'lucide-react';

export function Dashboard() {
  const { stats, realtors } = useStore();

  const chartData = useMemo(() => {
    return realtors.map(r => ({
      name: r.name,
      Agendadas: stats.visitsByRealtor[r.id]?.scheduled || 0,
      Confirmadas: stats.visitsByRealtor[r.id]?.confirmed || 0,
      Canceladas: stats.visitsByRealtor[r.id]?.canceled || 0,
    })).sort((a,b) => (b.Confirmadas + b.Agendadas) - (a.Confirmadas + a.Agendadas));
  }, [realtors, stats]);

  const totalVisits = stats.totalConfirmed + stats.totalCanceled + stats.totalScheduled;
  const confirmRate = totalVisits === 0 ? 0 : Math.round((stats.totalConfirmed / totalVisits) * 100);
  const cancelRate = totalVisits === 0 ? 0 : Math.round((stats.totalCanceled / totalVisits) * 100);

  const topRealtor = useMemo(() => {
    let best = null;
    let highestRate = -1;
    for (const r of realtors) {
      const s = stats.visitsByRealtor[r.id];
      if (!s) continue;
      const total = s.scheduled + s.confirmed + s.canceled;
      if (total === 0) continue;
      const rate = (s.confirmed / total) * 100;
      if (rate > highestRate && s.confirmed > 0) {
        highestRate = rate;
        best = { ...r, rate: Math.round(rate) };
      }
    }
    return best;
  }, [realtors, stats]);

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Dashboard de Métricas</h2>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm relative overflow-hidden group hover:shadow-md transition-all duration-300">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Conversão (Confirmadas)</h3>
            <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg group-hover:scale-110 transition-transform">
              <TrendingUp className="w-5 h-5" />
            </div>
          </div>
          <p className="text-4xl font-bold text-slate-900">{confirmRate}%</p>
          <div className="mt-4 flex items-center text-sm text-slate-500">
            <span>{stats.totalConfirmed} / {totalVisits} visitas</span>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm relative overflow-hidden group hover:shadow-md transition-all duration-300">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Cancelamentos</h3>
            <div className="p-2 bg-red-50 text-red-600 rounded-lg group-hover:scale-110 transition-transform">
              <XCircle className="w-5 h-5" />
            </div>
          </div>
          <p className="text-4xl font-bold text-slate-900">{cancelRate}%</p>
          <div className="mt-4 flex items-center text-sm text-slate-500">
            <span>{stats.totalCanceled} / {totalVisits} visitas</span>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm relative overflow-hidden group hover:shadow-md transition-all duration-300">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Top Corretor</h3>
            <div className="p-2 bg-blue-50 text-blue-600 rounded-lg group-hover:scale-110 transition-transform">
              <Users className="w-5 h-5" />
            </div>
          </div>
          <p className="text-xl font-bold text-slate-900 truncate">
            {topRealtor ? topRealtor.name : '-'}
          </p>
          <div className="mt-2 flex items-center text-sm text-slate-500">
            <span>{topRealtor ? `${topRealtor.rate}% de conversão` : 'Sem dados suficientes'}</span>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm relative overflow-hidden group hover:shadow-md transition-all duration-300">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Aguardando</h3>
            <div className="p-2 bg-amber-50 text-amber-600 rounded-lg group-hover:scale-110 transition-transform">
              <Clock className="w-5 h-5" />
            </div>
          </div>
          <p className="text-4xl font-bold text-slate-900">{stats.totalScheduled}</p>
          <div className="mt-4 flex items-center text-sm text-slate-500">
            <span>Pendentes de confirmação</span>
          </div>
        </div>
      </div>

      <div className="bg-white p-6 md:p-8 rounded-2xl border border-slate-200 shadow-sm">
        <div className="flex items-center mb-8">
          <Users className="w-5 h-5 text-slate-400 mr-3" />
          <h3 className="text-lg font-bold text-slate-900">Desempenho da Equipe</h3>
        </div>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartData}
              margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="4 4" vertical={false} stroke="#e2e8f0" />
              <XAxis 
                dataKey="name" 
                axisLine={false} 
                tickLine={false} 
                tick={{fill: '#64748b', fontSize: 12, fontWeight: 500}} 
                dy={10}
              />
              <YAxis 
                axisLine={false} 
                tickLine={false} 
                tick={{fill: '#64748b', fontSize: 12}}
                dx={-10}
              />
              <Tooltip 
                cursor={{fill: '#f8fafc'}}
                contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
              />
              <Bar dataKey="Agendadas" stackId="a" fill="#f59e0b" radius={[0, 0, 4, 4]} />
              <Bar dataKey="Confirmadas" stackId="a" fill="#10b981" />
              <Bar dataKey="Canceladas" stackId="a" fill="#ef4444" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
