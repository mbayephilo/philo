import { useQuery } from '@tanstack/react-query';
import CrudPage from '../components/UI/CrudPage';
import Badge from '../components/UI/Badge';
import api from '../api/axios';

const fmt = (n) => n ? new Intl.NumberFormat('fr-FR').format(n) : '—';

function ContratForm({ form, setForm, onSubmit, loading }) {
  const f = (field) => ({ value: form[field] || '', onChange: (e) => setForm({ ...form, [field]: e.target.value }) });
  const { data: clients } = useQuery({ queryKey:['clients-select'], queryFn: () => api.get('/clients', { params:{ limit:200 } }).then(r=>r.data) });
  const { data: forets }  = useQuery({ queryKey:['forets-select'],  queryFn: () => api.get('/forets',  { params:{ limit:100 } }).then(r=>r.data) });

  return (
    <form onSubmit={(e) => { e.preventDefault(); onSubmit(); }} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div><label className="label">Numéro de contrat *</label><input className="input" {...f('numero_contrat')} required /></div>
        <div>
          <label className="label">Type de contrat</label>
          <select className="select" {...f('type_contrat')}>
            <option value="vente_bois">Vente de bois</option>
            <option value="prestation">Prestation de service</option>
            <option value="approvisionnement">Approvisionnement</option>
            <option value="autre">Autre</option>
          </select>
        </div>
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
          <label className="label">Forêt concernée</label>
          <select className="select" value={form.foret_id || ''} onChange={(e) => setForm({ ...form, foret_id: e.target.value })}>
            <option value="">— Aucune —</option>
            {forets?.data?.map((f) => <option key={f.id} value={f.id}>{f.nom}</option>)}
          </select>
        </div>
      </div>
      <div className="grid grid-cols-3 gap-4">
        <div><label className="label">Date de signature *</label><input type="date" className="input" {...f('date_signature')} required /></div>
        <div><label className="label">Date de début</label><input type="date" className="input" {...f('date_debut')} /></div>
        <div><label className="label">Date de fin</label><input type="date" className="input" {...f('date_fin')} /></div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div><label className="label">Montant total (FCFA)</label><input type="number" step="0.01" className="input" {...f('montant_total')} /></div>
        <div>
          <label className="label">Statut</label>
          <select className="select" {...f('statut')}>
            <option value="en_attente">En attente</option>
            <option value="en_cours">En cours</option>
            <option value="termine">Terminé</option>
            <option value="suspendu">Suspendu</option>
            <option value="annule">Annulé</option>
          </select>
        </div>
      </div>
      <div><label className="label">Description / Objet</label><textarea className="input" rows={2} {...f('description')} /></div>
      <div className="flex justify-end pt-2">
        <button type="submit" disabled={loading} className="btn-primary">{loading ? 'Enregistrement…' : 'Enregistrer'}</button>
      </div>
    </form>
  );
}

const columns = [
  { key: 'numero_contrat', label: 'N° Contrat' },
  { key: 'client',         label: 'Client', render: (r) => r.client?.raison_sociale || '—' },
  { key: 'type_contrat',   label: 'Type', render: (r) => r.type_contrat?.replace(/_/g,' ') },
  { key: 'date_signature', label: 'Signature' },
  { key: 'montant_total',  label: 'Montant', render: (r) => `${fmt(r.montant_total)} FCFA` },
  { key: 'statut',         label: 'Statut', render: (r) => <Badge value={r.statut} /> },
];

export default function Contrats() {
  return (
    <CrudPage
      title="Contrats"
      icon="📝"
      queryKey="contrats"
      endpoint="/contrats"
      columns={columns}
      FormComponent={ContratForm}
      defaultForm={{ type_contrat:'vente_bois', statut:'en_attente', montant_total:0 }}
      searchPlaceholder="Rechercher un contrat…"
    />
  );
}
