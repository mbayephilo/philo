import { useQuery } from '@tanstack/react-query';
import CrudPage from '../components/UI/CrudPage';
import Badge from '../components/UI/Badge';
import api from '../api/axios';

function ParcelleForm({ form, setForm, onSubmit, loading }) {
  const f = (field) => ({ value: form[field] || '', onChange: (e) => setForm({ ...form, [field]: e.target.value }) });
  const { data: forets } = useQuery({ queryKey:['forets-select'], queryFn: () => api.get('/forets', { params:{ limit:100 } }).then(r=>r.data) });

  return (
    <form onSubmit={(e) => { e.preventDefault(); onSubmit(); }} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div><label className="label">Code *</label><input className="input" {...f('code')} required /></div>
        <div><label className="label">Nom</label><input className="input" {...f('nom')} /></div>
      </div>
      <div>
        <label className="label">Forêt *</label>
        <select className="select" value={form.foret_id || ''} onChange={(e) => setForm({ ...form, foret_id: e.target.value })} required>
          <option value="">— Sélectionner —</option>
          {forets?.data?.map((f) => <option key={f.id} value={f.id}>{f.nom} ({f.code})</option>)}
        </select>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div><label className="label">Superficie (ha)</label><input type="number" step="0.01" className="input" {...f('superficie_ha')} /></div>
        <div>
          <label className="label">Statut</label>
          <select className="select" {...f('statut')}>
            <option value="disponible">Disponible</option>
            <option value="en_exploitation">En exploitation</option>
            <option value="exploitee">Exploitée</option>
            <option value="en_regeneration">En régénération</option>
            <option value="protegee">Protégée</option>
          </select>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div><label className="label">Année d'ouverture</label><input type="number" className="input" {...f('annee_ouverture')} /></div>
        <div><label className="label">Année de fermeture</label><input type="number" className="input" {...f('annee_fermeture')} /></div>
      </div>
      <div><label className="label">Notes</label><textarea className="input" rows={2} {...f('notes')} /></div>
      <div className="flex justify-end pt-2">
        <button type="submit" disabled={loading} className="btn-primary">{loading ? 'Enregistrement…' : 'Enregistrer'}</button>
      </div>
    </form>
  );
}

const columns = [
  { key: 'code',         label: 'Code' },
  { key: 'nom',          label: 'Nom' },
  { key: 'foret',        label: 'Forêt', render: (r) => r.foret?.nom || '—' },
  { key: 'superficie_ha',label: 'Superficie', render: (r) => r.superficie_ha ? `${parseFloat(r.superficie_ha).toLocaleString('fr-FR')} ha` : '—' },
  { key: 'statut',       label: 'Statut', render: (r) => <Badge value={r.statut} /> },
  { key: 'annee_ouverture', label: 'Ouverture' },
];

export default function Parcelles() {
  return (
    <CrudPage
      title="Parcelles"
      icon="🗺️"
      queryKey="parcelles"
      endpoint="/parcelles"
      columns={columns}
      FormComponent={ParcelleForm}
      defaultForm={{ code:'', nom:'', statut:'disponible' }}
      searchPlaceholder="Rechercher une parcelle…"
    />
  );
}
