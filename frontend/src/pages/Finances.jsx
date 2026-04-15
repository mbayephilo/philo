import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import api from '../api/axios';
import CrudPage from '../components/UI/CrudPage';
import Badge from '../components/UI/Badge';

const fmt = (n) => n ? new Intl.NumberFormat('fr-FR').format(Math.round(n)) : '—';
const now = new Date();

function FinanceForm({ form, setForm, onSubmit, loading }) {
  const f = (field) => ({ value: form[field] || '', onChange: (e) => setForm({ ...form, [field]: e.target.value }) });
  const { data: forets } = useQuery({ queryKey:['forets-select'], queryFn: () => api.get('/forets', { params:{ limit:100 } }).then(r=>r.data) });

  return (
    <form onSubmit={(e) => { e.preventDefault(); onSubmit(); }} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="label">Type de mouvement *</label>
          <select className="select" {...f('type_mouvement')} required>
            <option value="recette">Recette</option>
            <option value="depense">Dépense</option>
          </select>
        </div>
        <div><label className="label">Date *</label><input type="date" className="input" {...f('date_mouvement')} required /></div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div><label className="label">Catégorie *</label><input className="input" placeholder="ex: Vente bois, Salaires…" {...f('categorie')} required /></div>
        <div><label className="label">Sous-catégorie</label><input className="input" {...f('sous_categorie')} /></div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div><label className="label">Montant (FCFA) *</label><input type="number" step="0.01" className="input" {...f('montant')} required /></div>
        <div><label className="label">Référence / N° pièce</label><input className="input" {...f('reference')} /></div>
      </div>
      <div>
        <label className="label">Forêt concernée</label>
        <select className="select" value={form.foret_id || ''} onChange={(e) => setForm({ ...form, foret_id: e.target.value || null })}>
          <option value="">— Aucune —</option>
          {forets?.data?.map((f) => <option key={f.id} value={f.id}>{f.nom}</option>)}
        </select>
      </div>
      <div><label className="label">Description</label><textarea className="input" rows={2} {...f('description')} /></div>
      <div className="flex justify-end pt-2">
        <button type="submit" disabled={loading} className="btn-primary">{loading ? 'Enregistrement…' : 'Enregistrer'}</button>
      </div>
    </form>
  );
}

const columns = [
  { key: 'date_mouvement',  label: 'Date' },
  { key: 'type_mouvement',  label: 'Type', render: (r) => (
    <span className={`badge ${r.type_mouvement === 'recette' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
      {r.type_mouvement === 'recette' ? '↑ Recette' : '↓ Dépense'}
    </span>
  )},
  { key: 'categorie',       label: 'Catégorie' },
  { key: 'montant',         label: 'Montant', render: (r) => (
    <span className={`font-semibold ${r.type_mouvement === 'recette' ? 'text-green-700' : 'text-red-700'}`}>
      {r.type_mouvement === 'recette' ? '+' : '-'}{fmt(r.montant)} FCFA
    </span>
  )},
  { key: 'reference',       label: 'Référence' },
  { key: 'validee',         label: 'Validé', render: (r) => r.validee ? <span className="badge bg-green-100 text-green-700">✓ Oui</span> : <span className="badge bg-gray-100 text-gray-500">Non</span> },
];

export default function Finances() {
  const [annee, setAnnee] = useState(now.getFullYear());
  const qc = useQueryClient();

  const { data: bilan } = useQuery({
    queryKey: ['bilan', annee],
    queryFn:  () => api.get('/finances/bilan', { params: { annee } }).then(r => r.data),
  });

  return (
    <div className="space-y-6">
      {/* Bilan */}
      <div>
        <div className="flex items-center gap-4 mb-4">
          <h2 className="text-xl font-bold text-gray-900">📈 Bilan financier</h2>
          <select className="select w-28" value={annee} onChange={(e) => setAnnee(e.target.value)}>
            {[2022,2023,2024,2025,2026].map(y => <option key={y} value={y}>{y}</option>)}
          </select>
        </div>
        <div className="grid grid-cols-3 gap-4">
          <div className="card border-l-4 border-green-400">
            <p className="text-xs text-gray-500 uppercase font-semibold">Recettes</p>
            <p className="text-2xl font-bold text-green-700">{fmt(bilan?.recettes)} FCFA</p>
          </div>
          <div className="card border-l-4 border-red-400">
            <p className="text-xs text-gray-500 uppercase font-semibold">Dépenses</p>
            <p className="text-2xl font-bold text-red-700">{fmt(bilan?.depenses)} FCFA</p>
          </div>
          <div className={`card border-l-4 ${(bilan?.resultat||0) >= 0 ? 'border-primary-500' : 'border-red-500'}`}>
            <p className="text-xs text-gray-500 uppercase font-semibold">Résultat net</p>
            <p className={`text-2xl font-bold ${(bilan?.resultat||0) >= 0 ? 'text-primary-700' : 'text-red-700'}`}>
              {fmt(bilan?.resultat)} FCFA
            </p>
          </div>
        </div>
      </div>

      {/* Liste mouvements */}
      <CrudPage
        title="Mouvements Financiers"
        icon="💳"
        queryKey="finances"
        endpoint="/finances"
        columns={columns}
        FormComponent={FinanceForm}
        defaultForm={{ type_mouvement:'recette', date_mouvement: now.toISOString().split('T')[0] }}
        searchPlaceholder="Rechercher un mouvement…"
      />
    </div>
  );
}
