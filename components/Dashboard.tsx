import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, PieChart, Pie, AreaChart, Area } from 'recharts';
import { Tender, TenderStatus } from '../types';
import { Activity, Calendar, Award, TrendingUp, MoreHorizontal, ArrowUpRight, Clock, CheckCircle2 } from 'lucide-react';

interface DashboardProps {
  tenders: Tender[];
  onSelectTender: (id: string) => void;
}

const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444'];
const GRADIENTS = ['from-indigo-500 to-purple-600', 'from-emerald-400 to-emerald-600', 'from-amber-400 to-orange-500', 'from-red-400 to-rose-600'];

export const Dashboard: React.FC<DashboardProps> = ({ tenders, onSelectTender }) => {
  const statusCounts = [
    { name: 'Planning', value: tenders.filter(t => t.status === TenderStatus.PLANNING).length },
    { name: 'Drafting', value: tenders.filter(t => t.status === TenderStatus.DRAFTING).length },
    { name: 'Review', value: tenders.filter(t => t.status === TenderStatus.REVIEW).length },
    { name: 'Submitted', value: tenders.filter(t => t.status === TenderStatus.SUBMITTED).length },
  ];

  const valueData = tenders.map(t => ({
    name: t.client.length > 15 ? t.client.substring(0, 15) + '...' : t.client,
    value: parseFloat(t.value.replace(/[^0-9.]/g, '')) || 0,
    fullValue: t.value
  }));

  return (
    <div className="space-y-8 animate-fade-in pb-12">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
            icon={<Activity size={20} className="text-indigo-600" />} 
            title="Active Bids" 
            value={tenders.length.toString()} 
            trend="+2 this week" 
            trendUp={true}
        />
        <StatCard 
            icon={<Clock size={20} className="text-amber-600" />} 
            title="Pending Deadlines" 
            value="3" 
            trend="Next: 48h" 
            trendUp={false}
        />
        <StatCard 
            icon={<Award size={20} className="text-emerald-600" />} 
            title="Win Rate" 
            value="68%" 
            trend="+4% vs last Q" 
            trendUp={true}
        />
        <StatCard 
            icon={<TrendingUp size={20} className="text-blue-600" />} 
            title="Pipeline Value" 
            value="$4.2M" 
            trend="Weighted" 
            trendUp={true}
        />
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Pipeline Distribution */}
        <div className="lg:col-span-1 bg-white p-6 rounded-2xl shadow-[0_2px_10px_-3px_rgba(6,81,237,0.1)] border border-slate-100 flex flex-col">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wide">Pipeline Status</h3>
            <button className="text-slate-400 hover:text-slate-600"><MoreHorizontal size={16}/></button>
          </div>
          <div className="flex-1 relative min-h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusCounts}
                  cx="50%"
                  cy="50%"
                  innerRadius={70}
                  outerRadius={90}
                  paddingAngle={5}
                  dataKey="value"
                  stroke="none"
                  cornerRadius={4}
                >
                  {statusCounts.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }} 
                    itemStyle={{ fontSize: '12px', fontWeight: 600, color: '#1e293b' }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-4xl font-black text-slate-800 tracking-tighter">{tenders.length}</span>
                <span className="text-xs text-slate-500 font-semibold uppercase tracking-widest mt-1">Total Bids</span>
            </div>
          </div>
           <div className="mt-6 flex justify-center gap-x-6 gap-y-3 flex-wrap">
              {statusCounts.map((item, index) => (
                  <div key={index} className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS[index] }}></span>
                      <span className="text-xs font-medium text-slate-600">{item.name}</span>
                  </div>
              ))}
          </div>
        </div>

        {/* Value Chart */}
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl shadow-[0_2px_10px_-3px_rgba(6,81,237,0.1)] border border-slate-100 flex flex-col">
          <div className="flex justify-between items-center mb-8">
            <div>
                <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wide">Projected Value</h3>
                <p className="text-xs text-slate-400 mt-1">Estimated revenue based on active opportunities</p>
            </div>
            <select className="bg-slate-50 border border-slate-200 text-xs font-medium text-slate-600 rounded-lg px-2 py-1 outline-none">
                <option>This Quarter</option>
                <option>Last Quarter</option>
            </select>
          </div>
          <div className="flex-1 min-h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={valueData} barSize={40}>
                <defs>
                    <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#6366f1" stopOpacity={1}/>
                        <stop offset="100%" stopColor="#6366f1" stopOpacity={0.6}/>
                    </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis 
                    dataKey="name" 
                    tick={{fontSize: 11, fill: '#94a3b8', fontWeight: 500}} 
                    axisLine={false} 
                    tickLine={false} 
                    dy={10}
                />
                <YAxis 
                    tick={{fontSize: 11, fill: '#94a3b8', fontWeight: 500}} 
                    axisLine={false} 
                    tickLine={false} 
                    tickFormatter={(value) => `$${value/1000000}M`}
                />
                <Tooltip 
                    cursor={{fill: '#f8fafc', radius: 4}}
                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', padding: '12px' }}
                    itemStyle={{ color: '#6366f1', fontWeight: 600, fontSize: '13px' }}
                    labelStyle={{ color: '#64748b', fontSize: '11px', marginBottom: '4px' }}
                />
                <Bar dataKey="value" fill="url(#colorValue)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Table Section */}
      <div className="bg-white rounded-2xl shadow-[0_2px_10px_-3px_rgba(6,81,237,0.1)] border border-slate-100 overflow-hidden">
        <div className="px-8 py-6 border-b border-slate-100 flex justify-between items-center bg-white">
          <div>
            <h3 className="text-base font-bold text-slate-900">Recent Opportunities</h3>
            <p className="text-xs text-slate-500 mt-0.5">Prioritized by deadline</p>
          </div>
          <button className="text-xs text-indigo-600 hover:text-indigo-800 font-semibold uppercase tracking-wide flex items-center gap-1 transition-colors">
            View All Tenders <ArrowUpRight size={14} />
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/50 text-slate-500 text-[11px] font-bold uppercase tracking-wider border-b border-slate-100">
                <th className="px-8 py-4">Tender Details</th>
                <th className="px-6 py-4">Client</th>
                <th className="px-6 py-4">Deadline</th>
                <th className="px-6 py-4">Value</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50/50">
              {tenders.map((tender) => (
                <tr key={tender.id} className="hover:bg-slate-50/80 transition-colors group">
                  <td className="px-8 py-5">
                    <span className="font-semibold text-slate-800 block mb-0.5 text-sm">{tender.title}</span>
                    <span className="text-[10px] text-slate-400 font-mono bg-slate-100 px-1.5 py-0.5 rounded">ID: {tender.id.padStart(4, '0')}</span>
                  </td>
                  <td className="px-6 py-5">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center text-[10px] font-bold text-indigo-600 border border-indigo-100 shadow-sm">
                            {tender.client.substring(0,2).toUpperCase()}
                        </div>
                        <span className="text-sm font-medium text-slate-600">{tender.client}</span>
                      </div>
                  </td>
                  <td className="px-6 py-5">
                      <div className="flex items-center gap-2 text-sm text-slate-600 font-medium tabular-nums">
                        <Calendar size={14} className="text-slate-400"/>
                        {tender.deadline}
                      </div>
                  </td>
                  <td className="px-6 py-5 text-sm text-slate-900 font-bold tabular-nums tracking-tight">{tender.value}</td>
                  <td className="px-6 py-5">
                    <StatusBadge status={tender.status} />
                  </td>
                  <td className="px-6 py-5 text-right">
                    <button 
                      onClick={() => onSelectTender(tender.id)}
                      className="text-slate-400 hover:text-indigo-600 font-medium transition-colors p-2 hover:bg-indigo-50 rounded-lg"
                    >
                      <MoreHorizontal size={18} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

const StatCard = ({ icon, title, value, trend, trendUp }: any) => (
  <div className="bg-white p-6 rounded-2xl shadow-[0_2px_10px_-3px_rgba(6,81,237,0.1)] border border-slate-100 hover:border-indigo-100 hover:shadow-md transition-all group cursor-default">
    <div className="flex justify-between items-start mb-5">
        <div className="p-2.5 bg-slate-50 rounded-xl group-hover:bg-indigo-50 group-hover:scale-110 transition-all duration-300 shadow-sm border border-slate-100">{icon}</div>
        {trendUp !== undefined && (
            <span className={`text-[11px] font-bold px-2 py-1 rounded-full border ${trendUp ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-rose-50 text-rose-600 border-rose-100'}`}>
                {trend}
            </span>
        )}
    </div>
    <div>
      <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-1">{title}</p>
      <h4 className="text-3xl font-black text-slate-900 tracking-tighter">{value}</h4>
    </div>
  </div>
);

const StatusBadge = ({ status }: { status: TenderStatus }) => {
    // Dot style badge with glow
    const colors = {
        [TenderStatus.PLANNING]: 'bg-slate-400',
        [TenderStatus.DRAFTING]: 'bg-blue-500',
        [TenderStatus.REVIEW]: 'bg-amber-500',
        [TenderStatus.SUBMITTED]: 'bg-emerald-500',
    };
    
    const bgColors = {
        [TenderStatus.PLANNING]: 'bg-slate-100 text-slate-600 border-slate-200',
        [TenderStatus.DRAFTING]: 'bg-blue-50 text-blue-700 border-blue-200',
        [TenderStatus.REVIEW]: 'bg-amber-50 text-amber-700 border-amber-200',
        [TenderStatus.SUBMITTED]: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    };

  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold border uppercase tracking-wide ${bgColors[status]}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${colors[status]} shadow-sm`}></span>
      {status}
    </span>
  );
};
