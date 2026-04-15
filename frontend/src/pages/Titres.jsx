import { useQuery } from '@tanstack/react-query';
import CrudPage from '../components/UI/CrudPage';
import Badge from '../components/UI/Badge';
import api from '../api/axios';

function TitreForm({ form, setForm, onSubmit, loading }) {
  const f = (field) => ({ value: form[field] || '', onChange: (e) => setForm({ ...form, [field]: e.target.value }) });
  const { data: forets } = useQuery({ queryKey:['forets-select'], queryFn: () => api.get('/forets', { params:{ limit:100 } }).then(r=>r.data) });

  return (
    <form onSubmit={(e) => { e.preventDefault(); onSubmit(); }} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div><label className="label">Numéro du titre *</label><input className="input" {...f('numero_titre')} required /></div>
        <div>
          <label className="label">Type de titre *</label>
          <select className="select" {...f('type_titre')} required>
            <option value="">— Sélectionner —</option>
            <option value="CFAD">CFAD — Concession sous Aménagement Durable</option>
            <option value="CFC">CFC — Concession Forestière Communautaire</option>
            <option value="VC">VC — Vente de Coupe</option>
            <option value="PE">PE — Permis d'Exploitation</option>
            <option value="PTE">PTE — Permis de Transformation et d'Exploitation</option>
            <option value="autorisation">Autorisation spéciale</option>
          </select>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="label">Forêt *</label>
          <select className="select" value={form.foret_id || ''} onChange={(e) => setForm({ ...form, foret_id: e.target.value })} required>
            <option value="">— Sélectionner —</option>
            {forets?.data?.map((f) => <option key={f.id} value={f.id}>{f.nom}</option>)}
          </select>
        </div>
        <div><label className="label">Titulaire</label><input className="input" {...f('titulaire')} /></div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div><label className="label">Date d'attribution</label><input type="date" className="input" {...f('date_attribution')} /></div>
        <div><label className="label">Date d'expiration *</label><input type="date" className="input" {...f('date_expiration')} required /></div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div><label className="label">Superficie (ha)</label><input type="number" step="0.01" className="input" {...f('superficie_ha')} /></div>
        <div>
          <label className="label">Statut</label>
          <select className="select" {...f('statut')}>
            <option value="valide">Valide</option>
            <option value="expire">Expiré</option>
            <option value="suspendu">Suspendu</option>
            <option value="en_renouvellement">En renouvellement</option>
            <option value="annule">Annulé</option>
          </select>
        </div>
      </div>
      <div><label className="label">Autorité de délivrance</label><input className="input" {...f('autorite_delivrance')} /></div>
      <div><label className="label">Observations</label><textarea className="input" rows={2} {...f('observations')} /></div>
      <div className="flex justify-end pt-2">
        <button type="submit" disabled={loading} className="btn-primary">{loading ? 'Enregistrement…' : 'Enregistrer'}</button>
      </div>
    </form>
  );
}

const columns = [
  { key: 'numero_titre',   label: 'N° Titre' },
  { key: 'type_titre',     label: 'Type' },
  { key: 'foret',          label: 'Forêt', render: (r) => r.foret?.nom || '—' },
  { key: 'titulaire',      label: 'Titulaire' },
  { key: 'date_expiration',label: 'Expiration' },
  { key: 'statut',         label: 'Statut', render: (r) => <Badge value={r.statut} /> },
];

export default function Titres() {
  return (
    <CrudPage
      title="Titres Forestiers"
      icon="📋"
      queryKey="titres"
      endpoint="/titres"
      columns={columns}
      FormComponent={TitreForm}
      defaultForm={{ statut:'valide' }}
      searchPlaceholder="Rechercher un titre…"
    />
  );
}
