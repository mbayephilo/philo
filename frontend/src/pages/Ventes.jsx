import { useQuery } from '@tanstack/react-query';
import CrudPage from '../components/UI/CrudPage';
import Badge from '../components/UI/Badge';
import api from '../api/axios';

const fmt = (n) => n ? new Intl.NumberFormat('fr-FR').format(Math.round(n)) : '—';

function VenteForm({ form, setForm, onSubmit, loading }) {
  const f = (field) => ({ value: form[field] || '', onChange: (e) => setForm({ ...form, [field]: e.target.value }) });
  const { data: clients }  = useQuery({ queryKey:['clients-select'],  queryFn: () => api.get('/clients',  { params:{ limit:200 } }).then(r=>r.data) });
  const { data: essences } = useQuery({ queryKey:['essences-select'], queryFn: () => api.get('/essences', { params:{ limit:200 } }).then(r=>r.data) });
  const { data: contrats } = useQuery({ queryKey:['contrats-select'], queryFn: () => api.get('/contrats', { params:{ limit:200 } }).then(r=>r.data) });

  const montant = (parseFloat(form.volume_m3) || 0) * (parseFloat(form.prix_unitaire) || 0);

  return (
    <form onSubmit={(e) => { e.preventDefault(); onSubmit(); }} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div><label className="label">Numéro de vente *</label><input className="input" {...f('numero_vente')} required /></div>
        <div><label className="label">Date de vente *</label><input type="date" className="input" {...f('date_vente')} required /></div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="label">Client *</label>
          <select className="select" value={form.client_id || ''} onChange={(e) => setForm({ ...form, client_id: e.target.value })} required>
            <option value="">— Sélectionner —</option>
            {clients?.data?.map((c) => <option key={c.id} value={c.id}>{c.raison_sociale}</option>)}
          </select>
        </div>
        <div>
          <label className="label">Essence *</label>
          <select className="select" value={form.essence_id || ''} onChange={(e) => setForm({ ...form, essence_id: e.target.value })} required>
            <option value="">— Sélectionner —</option>
            {essences?.data?.map((e) => <option key={e.id} value={e.id}>{e.nom_commercial}</option>)}
          </select>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div><label className="label">Volume (m³) *</label><input type="number" step="0.01" className="input" {...f('volume_m3')} required /></div>
        <div><label className="label">Prix unitaire (FCFA/m³) *</label><input type="number" step="0.01" className="input" {...f('prix_unitaire')} required /></div>
      </div>
      {montant > 0 && (
        <div className="bg-green-50 border border-green-200 rounded-lg px-4 py-2 text-sm font-semibold text-green-700">
          Montant total : {fmt(montant)} FCFA
        </div>
      )}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="label">Contrat lié</label>
          <select className="select" value={form.contrat_id || ''} onChange={(e) => setForm({ ...form, contrat_id: e.target.value || null })}>
            <option value="">— Aucun —</option>
            {contrats?.data?.map((c) => <option key={c.id} value={c.id}>{c.numero_contrat}</option>)}
          </select>
        </div>
        <div>
          <label className="label">Statut paiement</label>
          <select className="select" {...f('statut_paiement')}>
            <option value="impaye">Impayé</option>
            <option value="partiellement_paye">Partiellement payé</option>
            <option value="paye">Payé</option>
          </select>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div><label className="label">Date de livraison</label><input type="date" className="input" {...f('date_livraison')} /></div>
        <div><label className="label">N° bon de livraison</label><input className="input" {...f('numero_bon')} /></div>
      </div>
      <div className="flex justify-end pt-2">
        <button type="submit" disabled={loading} className="btn-primary">{loading ? 'Enregistrement…' : 'Enregistrer'}</button>
      </div>
    </form>
  );
}

const columns = [
  { key: 'numero_vente',    label: 'N° Vente' },
  { key: 'date_vente',      label: 'Date' },
  { key: 'client',          label: 'Client', render: (r) => r.client?.raison_sociale || '—' },
  { key: 'essence',         label: 'Essence', render: (r) => r.essence?.nom_commercial || '—' },
  { key: 'volume_m3',       label: 'Volume', render: (r) => `${fmt(r.volume_m3)} m³` },
  { key: 'montant',         label: 'Montant', render: (r) => `${fmt((r.volume_m3||0) * (r.prix_unitaire||0))} FCFA` },
  { key: 'statut_paiement', label: 'Paiement', render: (r) => <Badge value={r.statut_paiement} /> },
];

export default function Ventes() {
  return (
    <CrudPage
      title="Ventes de Bois"
      icon="💰"
      queryKey="ventes"
      endpoint="/ventes"
      columns={columns}
      FormComponent={VenteForm}
      defaultForm={{ statut_paiement:'impaye' }}
      searchPlaceholder="Rechercher une vente…"
    />
  );
}
