import React, { useState } from 'react';
import { useStore } from '../store';
import { Plus, Edit2, UserX, UserCheck, Trash2 } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/dialog';

export function Corretores() {
  const { realtors, addRealtor, updateRealtor, deleteRealtor } = useStore();
  const [isOpen, setIsOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
  });

  const handleOpenNew = () => {
    setEditingId(null);
    setFormData({ name: '', phone: '', email: '' });
    setIsOpen(true);
  };

  const handleOpenEdit = (realtor: any) => {
    setEditingId(realtor.id);
    setFormData({ name: realtor.name, phone: realtor.phone, email: realtor.email });
    setIsOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingId) {
      updateRealtor(editingId, formData);
    } else {
      addRealtor(formData);
    }
    setIsOpen(false);
  };

  const toggleStatus = (id: string, active: boolean) => {
    updateRealtor(id, { active: !active });
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4 mb-8">
        <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Equipe de Corretores</h2>
        
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <button onClick={handleOpenNew} className="bg-orange-500 hover:bg-orange-600 text-white px-5 py-2.5 rounded-xl font-medium flex items-center transition-colors shadow-sm w-full md:w-auto justify-center">
              <Plus className="w-5 h-5 mr-2" />
              Novo Corretor
            </button>
          </DialogTrigger>
          <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingId ? 'Editar Corretor' : 'Novo Corretor'}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4 mt-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Nome Completo</label>
                <input required type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full border border-slate-200 rounded-lg shadow-sm px-3 py-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-shadow" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Telefone (WhatsApp)</label>
                <input required type="text" placeholder="Ex: 11999999999" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} className="w-full border border-slate-200 rounded-lg shadow-sm px-3 py-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-shadow" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">E-mail</label>
                <input required type="email" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} className="w-full border border-slate-200 rounded-lg shadow-sm px-3 py-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-shadow" />
              </div>
              <div className="pt-6 flex justify-end gap-3 border-t border-slate-100 mt-6">
                <button type="button" onClick={() => setIsOpen(false)} className="px-5 py-2.5 text-slate-600 hover:bg-slate-100 rounded-lg font-medium transition-colors">Cancelar</button>
                <button type="submit" className="bg-orange-500 hover:bg-orange-600 text-white px-5 py-2.5 rounded-lg font-medium transition-colors shadow-sm">Salvar</button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-500 uppercase tracking-wider">
              <th className="p-4 md:px-6 md:py-4">Nome</th>
              <th className="p-4 md:px-6 md:py-4 hidden sm:table-cell">Contato</th>
              <th className="p-4 md:px-6 md:py-4">Status</th>
              <th className="p-4 md:px-6 md:py-4 text-right">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {realtors.map((realtor) => (
              <tr key={realtor.id} className="hover:bg-slate-50 transition-colors group">
                <td className="p-4 md:px-6 md:py-4">
                  <div className="font-bold text-slate-900">{realtor.name}</div>
                  <div className="text-sm text-slate-500 sm:hidden mt-1">{realtor.phone}</div>
                </td>
                <td className="p-4 md:px-6 md:py-4 hidden sm:table-cell">
                  <div className="text-sm font-medium text-slate-700">{realtor.phone}</div>
                  <div className="text-sm text-slate-500">{realtor.email}</div>
                </td>
                <td className="p-4 md:px-6 md:py-4">
                  <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wide ${realtor.active ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-slate-100 text-slate-600 border border-slate-200'}`}>
                    {realtor.active ? 'Ativo' : 'Inativo'}
                  </span>
                </td>
                <td className="p-4 md:px-6 md:py-4 text-right space-x-1">
                  <button onClick={() => handleOpenEdit(realtor)} className="p-2 text-slate-400 hover:text-orange-500 hover:bg-orange-50 rounded-lg transition-colors" title="Editar">
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button onClick={() => toggleStatus(realtor.id, realtor.active)} className={`p-2 rounded-lg transition-colors ${realtor.active ? 'text-slate-400 hover:text-slate-600 hover:bg-slate-100' : 'text-slate-400 hover:text-emerald-600 hover:bg-emerald-50'}`} title={realtor.active ? 'Desativar' : 'Reativar'}>
                    {realtor.active ? <UserX className="w-4 h-4" /> : <UserCheck className="w-4 h-4" />}
                  </button>
                  <button onClick={() => deleteRealtor(realtor.id)} className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors" title="Excluir">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
            {realtors.length === 0 && (
               <tr>
                 <td colSpan={4} className="p-12 text-center text-slate-500 font-medium">Nenhum corretor cadastrado na plataforma.</td>
               </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
