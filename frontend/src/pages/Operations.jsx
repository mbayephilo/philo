import { useQuery } from '@tanstack/react-query';
import CrudPage from '../components/UI/CrudPage';
import Badge from '../components/UI/Badge';
import api from '../api/axios';

const fmt = (n) => n ? new Intl.NumberFormat('fr-FR').format(n) : '—';

function OperationForm({ form, setForm, onSubmit, loading }) {
  const f = (field) => ({ value: form[field] || '', onChange: (e) => setForm({ ...form, [field]: e.target.value }) });
  const { data: parcelles } = useQuery({ queryKey:['parcelles-select'], queryFn: () => api.get('/parcelles', { params:{ limit:200 } }).then(r=>r.data) });

  return (
    <form onSubmit={(e) => { e.preventDefault(); onSubmit(); }} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="label">Parcelle *</label>
          <select className="select" value={form.parcelle_id || ''} onChange={(e) => setForm({ ...form, parcelle_id: e.target.value })} required>
            <option value="">— Sélectionner —</option>
            {parcelles?.data?.map((p) => <option key={p.id} value={p.id}>{p.code} — {p.nom || p.code}</option>)}
          </select>
        </div>
        <div>
          <label className="label">Type d'opération *</label>
          <select className="select" {...f('type_operation')} required>
            <option value="abattage">Abattage</option>
            <option value="debardage">Débardage</option>
            <option value="reboisement">Reboisement</option>
            <option value="entretien">Entretien</option>
            <option value="inventaire">Inventaire</option>
            <option value="patrouille">Patrouille</option>
            <option value="autre">Autre</option>
          </select>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div><label className="label">Date de début *</label><input type="date" className="input" {...f('date_debut')} required /></div>
        <div><label className="label">Date de fin</label><input type="date" className="input" {...f('date_fin')} /></div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="label">Statut</label>
          <select className="select" {...f('statut')}>
            <option value="planifiee">Planifiée</option>
            <option value="en_cours">En cours</option>
            <option value="terminee">Terminée</option>
            <option value="suspendue">Suspendue</option>
            <option value="annulee">Annulée</option>
          </select>
        </div>
        <div><label className="label">Nombre d'agents</label><input type="number" className="input" {...f('nombre_agents')} /></div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div><label className="label">Volume prévu (m³)</label><input type="number" step="0.01" className="input" {...f('volume_prevu_m3')} /></div>
        <div><label className="label">Volume réalisé (m³)</label><input type="number" step="0.01" className="input" {...f('volume_realise_m3')} /></div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div><label className="label">Coût estimé (FCFA)</label><input type="number" step="0.01" className="input" {...f('cout_estime')} /></div>
        <div><label className="label">Coût réel (FCFA)</label><input type="number" step="0.01" className="input" {...f('cout_reel')} /></div>
      </div>
      <div><label className="label">Observations</label><textarea className="input" rows={2} {...f('observations')} /></div>
      <div className="flex justify-end pt-2">
        <button type="submit" disabled={loading} className="btn-primary">{loading ? 'Enregistrement…' : 'Enregistrer'}</button>
      </div>
    </form>
  );
}

const columns = [
  { key: 'parcelle',          label: 'Parcelle', render: (r) => r.parcelle?.code || '—' },
  { key: 'type_operation',    label: 'Type', render: (r) => r.type_operation?.replace('_',' ') },
  { key: 'date_debut',        label: 'Début' },
  { key: 'date_fin',          label: 'Fin' },
  { key: 'volume_realise_m3', label: 'Volume réalisé', render: (r) => r.volume_realise_m3 ? `${fmt(r.volume_realise_m3)} m³` : '—' },
  { key: 'statut',            label: 'Statut', render: (r) => <Badge value={r.statut} /> },
];

export default function Operations() {
  return (
    <CrudPage
      title="Opérations Terrain"
      icon="⚙️"
      queryKey="operations"
      endpoint="/operations"
      columns={columns}
      FormComponent={OperationForm}
      defaultForm={{ type_operation:'abattage', statut:'planifiee', nombre_agents:0 }}
      searchPlaceholder="Rechercher une opération…"
    />
  );
}
