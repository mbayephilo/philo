import CrudPage from '../components/UI/CrudPage';
import Badge from '../components/UI/Badge';

function ForetForm({ form, setForm, onSubmit, loading }) {
  const f = (field) => ({ value: form[field] || '', onChange: (e) => setForm({ ...form, [field]: e.target.value }) });
  return (
    <form onSubmit={(e) => { e.preventDefault(); onSubmit(); }} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div><label className="label">Code *</label><input className="input" {...f('code')} required /></div>
        <div><label className="label">Nom *</label><input className="input" {...f('nom')} required /></div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div><label className="label">Région</label><input className="input" {...f('region')} /></div>
        <div><label className="label">Département</label><input className="input" {...f('departement')} /></div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="label">Superficie (ha)</label>
          <input type="number" step="0.01" className="input" {...f('superficie_ha')} />
        </div>
        <div>
          <label className="label">Type de forêt</label>
          <select className="select" {...f('type_foret')}>
            <option value="naturelle">Naturelle</option>
            <option value="plantee">Plantée</option>
            <option value="mixte">Mixte</option>
            <option value="mangrove">Mangrove</option>
          </select>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="label">Statut</label>
          <select className="select" {...f('statut')}>
            <option value="active">Active</option>
            <option value="suspendue">Suspendue</option>
            <option value="expiree">Expirée</option>
            <option value="en_cours_renouvellement">En renouvellement</option>
          </select>
        </div>
        <div>
          <label className="label">Coordonnées GPS</label>
          <div className="flex gap-2">
            <input placeholder="Lat." type="number" step="any" className="input" value={form.latitude || ''} onChange={(e) => setForm({ ...form, latitude: e.target.value })} />
            <input placeholder="Lon." type="number" step="any" className="input" value={form.longitude || ''} onChange={(e) => setForm({ ...form, longitude: e.target.value })} />
          </div>
        </div>
      </div>
      <div><label className="label">Description</label><textarea className="input" rows={3} {...f('description')} /></div>
      <div className="flex justify-end gap-3 pt-2">
        <button type="submit" disabled={loading} className="btn-primary">{loading ? 'Enregistrement…' : 'Enregistrer'}</button>
      </div>
    </form>
  );
}

const columns = [
  { key: 'code',         label: 'Code' },
  { key: 'nom',          label: 'Nom' },
  { key: 'region',       label: 'Région' },
  { key: 'superficie_ha',label: 'Superficie (ha)', render: (r) => r.superficie_ha ? `${parseFloat(r.superficie_ha).toLocaleString('fr-FR')} ha` : '—' },
  { key: 'type_foret',   label: 'Type', render: (r) => <Badge value={r.type_foret} /> },
  { key: 'statut',       label: 'Statut', render: (r) => <Badge value={r.statut} /> },
];

export default function Forets() {
  return (
    <CrudPage
      title="Forêts & Massifs"
      icon="🌲"
      queryKey="forets"
      endpoint="/forets"
      columns={columns}
      FormComponent={ForetForm}
      defaultForm={{ code:'', nom:'', region:'', departement:'', type_foret:'naturelle', statut:'active' }}
      searchPlaceholder="Rechercher une forêt…"
    />
  );
}
