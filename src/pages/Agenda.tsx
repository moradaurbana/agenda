import React, { useState, useMemo, useEffect } from 'react';
import { useStore } from '../store';
import { Plus, ChevronLeft, ChevronRight, MapPin, Clock, Trash2, CalendarDays, List as ListIcon, Calendar as CalendarIcon } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/dialog';
import { format, addMonths, subMonths, addWeeks, subWeeks, addDays, subDays, startOfMonth, endOfMonth, eachDayOfInterval, startOfWeek, endOfWeek, isSameMonth, isSameDay, parseISO } from 'date-fns';
import { ptBR } from 'date-fns/locale';

const VisitTimeline = ({ visitId }: { visitId: string }) => {
  const [events, setEvents] = useState<any[]>([]);
  useEffect(() => {
    fetch(`/api/visits/${visitId}/events`)
      .then(res => {
        if (!res.ok) return [];
        return res.json();
      })
      .then(data => {
        if (Array.isArray(data)) setEvents(data);
      })
      .catch(console.error);
  }, [visitId]);

  if (!events || events.length === 0) return null;

  return (
    <div className="mt-6 pt-6 border-t border-gray-200">
      <h3 className="text-sm font-semibold text-gray-900 mb-4">Histórico de Interações</h3>
      <div className="space-y-4">
        {events.map((e, idx) => {
          const dt = new Date(e.timestamp + 'Z');
          return (
            <div key={e.id} className="relative pl-4 border-l-2 border-indigo-200">
              <div className="absolute w-2 h-2 bg-indigo-500 rounded-full -left-[5px] top-1.5 ring-4 ring-white"></div>
              <p className="text-sm text-gray-900">{e.description}</p>
              <p className="text-xs text-gray-500">{format(dt, "dd 'de' MMMM 'às' HH:mm", { locale: ptBR })}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export function Agenda() {
  const { visits, realtors, addVisit, updateVisit, deleteVisit } = useStore();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedVisit, setSelectedVisit] = useState<any>(null);
  const [viewMode, setViewMode] = useState<'day' | 'week' | 'month'>('month');

  const [formData, setFormData] = useState({
    realtorId: '',
    clientName: '',
    clientPhone: '',
    clientEmail: '',
    address: '',
    date: format(new Date(), 'yyyy-MM-dd'),
    time: '09:00',
  });

  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const weekStart = startOfWeek(currentDate, { locale: ptBR });
  const weekEnd = endOfWeek(currentDate, { locale: ptBR });

  const daysToRender = useMemo(() => {
    if (viewMode === 'month') {
      return eachDayOfInterval({ start: startOfWeek(monthStart, { locale: ptBR }), end: endOfWeek(monthEnd, { locale: ptBR }) });
    } else if (viewMode === 'week') {
      return eachDayOfInterval({ start: weekStart, end: weekEnd });
    } else {
      return [currentDate];
    }
  }, [viewMode, currentDate]);

  const handleNext = () => {
    if (viewMode === 'month') setCurrentDate(addMonths(currentDate, 1));
    else if (viewMode === 'week') setCurrentDate(addWeeks(currentDate, 1));
    else setCurrentDate(addDays(currentDate, 1));
  };
  
  const handlePrev = () => {
    if (viewMode === 'month') setCurrentDate(subMonths(currentDate, 1));
    else if (viewMode === 'week') setCurrentDate(subWeeks(currentDate, 1));
    else setCurrentDate(subDays(currentDate, 1));
  };

  const handleOpenNew = () => {
    setSelectedVisit(null);
    setFormData({
      realtorId: realtors[0]?.id || '',
      clientName: '',
      clientPhone: '',
      clientEmail: '',
      address: '',
      date: format(new Date(), 'yyyy-MM-dd'),
      time: '09:00',
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (visit: any) => {
    setSelectedVisit(visit);
    setFormData({
      realtorId: visit.realtorId,
      clientName: visit.clientName,
      clientPhone: visit.clientPhone,
      clientEmail: visit.clientEmail,
      address: visit.address,
      date: visit.date,
      time: visit.time,
    });
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedVisit) {
      updateVisit(selectedVisit.id, formData);
    } else {
      addVisit(formData);
    }
    setIsModalOpen(false);
  };

  const handleStatusChange = (status: 'agendada' | 'confirmada' | 'cancelada') => {
     if (selectedVisit) {
        updateVisit(selectedVisit.id, { status });
        setSelectedVisit({ ...selectedVisit, status });
     }
  };

  return (
    <div className="flex flex-col h-full bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden animate-in fade-in duration-500">
      {/* Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between p-4 md:p-6 border-b border-slate-200 gap-4">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center space-x-2 mr-4">
            <h2 className="text-xl md:text-2xl font-bold text-slate-900 capitalize tracking-tight w-48">
              {viewMode === 'day' 
                ? format(currentDate, "d 'de' MMMM", { locale: ptBR })
                : format(currentDate, 'MMMM yyyy', { locale: ptBR })}
            </h2>
          </div>
          
          <div className="flex bg-slate-100 p-1 rounded-lg">
            <button 
              onClick={() => setViewMode('day')} 
              className={`px-3 py-1.5 text-sm font-medium rounded-md transition-all ${viewMode === 'day' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}
            >
              Dia
            </button>
            <button 
              onClick={() => setViewMode('week')} 
              className={`px-3 py-1.5 text-sm font-medium rounded-md transition-all ${viewMode === 'week' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}
            >
              Semana
            </button>
            <button 
              onClick={() => setViewMode('month')} 
              className={`px-3 py-1.5 text-sm font-medium rounded-md transition-all ${viewMode === 'month' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}
            >
              Mês
            </button>
          </div>

          <div className="flex items-center bg-slate-100 rounded-lg p-1">
            <button onClick={handlePrev} className="p-1.5 hover:bg-white rounded-md transition-colors"><ChevronLeft className="w-5 h-5 text-slate-600" /></button>
            <button onClick={() => setCurrentDate(new Date())} className="px-3 text-sm font-medium text-slate-700 hover:text-slate-900">Hoje</button>
            <button onClick={handleNext} className="p-1.5 hover:bg-white rounded-md transition-colors"><ChevronRight className="w-5 h-5 text-slate-600" /></button>
          </div>
        </div>
        
        <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
          <DialogTrigger asChild>
            <button onClick={handleOpenNew} className="bg-orange-500 hover:bg-orange-600 text-white px-5 py-2.5 rounded-xl font-medium flex items-center transition-colors shadow-sm w-full md:w-auto justify-center">
              <Plus className="w-5 h-5 mr-2" />
              Nova Visita
            </button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{selectedVisit ? 'Detalhes da Visita' : 'Nova Visita'}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4 mt-4">
               {/* Form Grid */}
               <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                 <div className="md:col-span-2">
                   <label className="block text-sm font-medium text-gray-700 mb-1">Corretor Responsável</label>
                   <select required value={formData.realtorId} onChange={e => setFormData({...formData, realtorId: e.target.value})} className="w-full border border-gray-300 rounded-md shadow-sm px-3 py-2 text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500">
                     <option value="" disabled>Selecione um corretor</option>
                     {realtors.filter(r => r.active).map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
                   </select>
                 </div>
                 
                 <div>
                   <label className="block text-sm font-medium text-gray-700 mb-1">Nome do Cliente</label>
                   <input required type="text" value={formData.clientName} onChange={e => setFormData({...formData, clientName: e.target.value})} className="w-full border border-gray-300 rounded-md shadow-sm px-3 py-2 text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                 </div>
                 <div>
                   <label className="block text-sm font-medium text-gray-700 mb-1">Telefone (WhatsApp)</label>
                   <input required type="text" value={formData.clientPhone} onChange={e => setFormData({...formData, clientPhone: e.target.value})} className="w-full border border-gray-300 rounded-md shadow-sm px-3 py-2 text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                 </div>
                 <div className="md:col-span-2">
                   <label className="block text-sm font-medium text-gray-700 mb-1">E-mail do Cliente</label>
                   <input required type="email" value={formData.clientEmail} onChange={e => setFormData({...formData, clientEmail: e.target.value})} className="w-full border border-gray-300 rounded-md shadow-sm px-3 py-2 text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                 </div>
                 <div className="md:col-span-2">
                   <label className="block text-sm font-medium text-gray-700 mb-1">Endereço da Visita</label>
                   <input required type="text" value={formData.address} onChange={e => setFormData({...formData, address: e.target.value})} className="w-full border border-gray-300 rounded-md shadow-sm px-3 py-2 text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                 </div>
                 <div>
                   <label className="block text-sm font-medium text-gray-700 mb-1">Data</label>
                   <input required type="date" value={formData.date} onChange={e => setFormData({...formData, date: e.target.value})} className="w-full border border-gray-300 rounded-md shadow-sm px-3 py-2 text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                 </div>
                 <div>
                   <label className="block text-sm font-medium text-gray-700 mb-1">Horário</label>
                   <input required type="time" value={formData.time} onChange={e => setFormData({...formData, time: e.target.value})} className="w-full border border-gray-300 rounded-md shadow-sm px-3 py-2 text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                 </div>
               </div>
               
               {selectedVisit && (
                 <>
                   <div className="bg-gray-50 border border-gray-200 p-4 rounded-lg mt-4">
                     <p className="text-sm font-medium text-gray-700 mb-2">Status da Visita</p>
                     <div className="flex gap-2">
                       <button type="button" onClick={() => handleStatusChange('agendada')} className={`px-3 py-1.5 rounded-md text-sm font-medium border ${selectedVisit.status === 'agendada' ? 'bg-blue-100 border-blue-200 text-blue-800' : 'bg-white border-gray-200 text-gray-600'}`}>Agendada</button>
                       <button type="button" onClick={() => handleStatusChange('confirmada')} className={`px-3 py-1.5 rounded-md text-sm font-medium border ${selectedVisit.status === 'confirmada' ? 'bg-green-100 border-green-200 text-green-800' : 'bg-white border-gray-200 text-gray-600'}`}>Confirmada</button>
                       <button type="button" onClick={() => handleStatusChange('cancelada')} className={`px-3 py-1.5 rounded-md text-sm font-medium border ${selectedVisit.status === 'cancelada' ? 'bg-red-100 border-red-200 text-red-800' : 'bg-white border-gray-200 text-gray-600'}`}>Cancelada</button>
                     </div>
                   </div>
                   <VisitTimeline visitId={selectedVisit.id} />
                 </>
               )}

              <div className="pt-4 flex justify-between gap-3 border-t border-gray-200 mt-6">
                {selectedVisit ? (
                  <button type="button" onClick={() => { deleteVisit(selectedVisit.id); setIsModalOpen(false); }} className="px-4 py-2 text-red-600 hover:bg-red-50 rounded-md font-medium flex items-center">
                    <Trash2 className="w-4 h-4 mr-2" /> Excluir
                  </button>
                ) : (
                  <div></div>
                )}
                <div className="flex gap-3">
                  <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-md font-medium">Cancelar</button>
                  <button type="submit" className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-md font-medium">Salvar</button>
                </div>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Views */}
      <div className="flex-1 flex flex-col overflow-hidden bg-slate-50">
        {viewMode === 'day' ? (
          <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-4">
            {daysToRender.map(day => {
              const dateStr = format(day, 'yyyy-MM-dd');
              const dayVisits = visits.filter(v => v.date === dateStr).sort((a,b) => a.time.localeCompare(b.time));
              return (
                <div key={day.toISOString()} className="max-w-3xl mx-auto w-full">
                  {dayVisits.length === 0 ? (
                    <div className="text-center py-12 bg-white rounded-xl border border-slate-200">
                      <Clock className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                      <p className="text-slate-500 font-medium">Nenhuma visita agendada para este dia.</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {dayVisits.map(visit => {
                        const isConfirmed = visit.status === 'confirmada';
                        const isCanceled = visit.status === 'cancelada';
                        const isScheduled = visit.status === 'agendada';
                        
                        return (
                          <div 
                            key={visit.id}
                            onClick={() => handleOpenEdit(visit)}
                            className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm cursor-pointer hover:shadow-md transition-all group flex items-start gap-4"
                          >
                            <div className="flex flex-col items-center justify-center min-w-[70px]">
                              <span className="text-lg font-bold text-slate-900">{visit.time}</span>
                              {isScheduled && <span className="text-[10px] font-bold uppercase tracking-wider text-amber-600 bg-amber-50 px-2 rounded-full mt-1">Pendente</span>}
                              {isConfirmed && <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-600 bg-emerald-50 px-2 rounded-full mt-1">Confirmada</span>}
                              {isCanceled && <span className="text-[10px] font-bold uppercase tracking-wider text-red-600 bg-red-50 px-2 rounded-full mt-1">Cancelada</span>}
                            </div>
                            <div className="flex-1 min-w-0 border-l border-slate-100 pl-4">
                              <h4 className="text-base font-bold text-slate-900 truncate">{visit.clientName}</h4>
                              <div className="flex items-center text-sm text-slate-500 mt-1">
                                <MapPin className="w-3.5 h-3.5 mr-1" />
                                <span className="truncate">{visit.address}</span>
                              </div>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <>
            {/* Days of week */}
            <div className={`grid border-b border-slate-200 bg-white ${viewMode === 'week' ? 'grid-cols-7' : 'grid-cols-7'}`}>
              {['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'].map(day => (
                <div key={day} className="py-3 text-center text-xs font-semibold text-slate-500 uppercase tracking-wider border-r border-slate-100 last:border-r-0">
                  {day}
                </div>
              ))}
            </div>
            {/* Days grid */}
            <div className={`flex-1 grid overflow-y-auto ${viewMode === 'week' ? 'grid-cols-7 grid-rows-1' : 'grid-cols-7 grid-rows-5 md:grid-rows-auto'}`}>
              {daysToRender.map((day, idx) => {
                const dateStr = format(day, 'yyyy-MM-dd');
                const dayVisits = visits.filter(v => v.date === dateStr).sort((a,b) => a.time.localeCompare(b.time));
                
                return (
                  <div 
                    key={day.toISOString()} 
                    className={`min-h-[120px] p-2 border-b border-r border-slate-200 bg-white hover:bg-slate-50 transition-colors ${!isSameMonth(day, currentDate) && viewMode === 'month' ? 'bg-slate-50 opacity-50' : ''}`}
                  >
                    <div className="flex justify-between items-center mb-1.5">
                      <span className={`text-sm font-medium w-7 h-7 flex items-center justify-center rounded-full ${isSameDay(day, new Date()) ? 'bg-orange-500 text-white shadow-sm' : 'text-slate-700'}`}>
                        {format(day, 'd')}
                      </span>
                    </div>
                    <div className="space-y-1 mt-1 overflow-y-auto max-h-[140px] md:max-h-full scrollbar-thin">
                      {dayVisits.map(visit => {
                        const statusColor = visit.status === 'confirmada' ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100' :
                                            visit.status === 'cancelada' ? 'bg-red-50 text-red-700 border-red-200 hover:bg-red-100' :
                                            'bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100';
                        return (
                          <div 
                            key={visit.id}
                            onClick={() => handleOpenEdit(visit)}
                            className={`text-xs p-1.5 rounded-lg border cursor-pointer transition-all truncate flex flex-col gap-0.5 ${statusColor}`}
                          >
                            <span className="font-bold">{visit.time}</span>
                            <span className="truncate">{visit.clientName}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
