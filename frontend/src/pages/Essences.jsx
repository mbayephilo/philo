import CrudPage from '../components/UI/CrudPage';
import Badge from '../components/UI/Badge';

const fmt = (n) => n ? new Intl.NumberFormat('fr-FR').format(n) : '—';

function EssenceForm({ form, setForm, onSubmit, loading }) {
  const f = (field) => ({ value: form[field] || '', onChange: (e) => setForm({ ...form, [field]: e.target.value }) });
  return (
    <form onSubmit={(e) => { e.preventDefault(); onSubmit(); }} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div><label className="label">Nom commercial *</label><input className="input" {...f('nom_commercial')} required /></div>
        <div><label className="label">Nom scientifique</label><input className="input" {...f('nom_scientifique')} /></div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div><label className="label">Nom local</label><input className="input" {...f('nom_local')} /></div>
        <div><label className="label">Famille botanique</label><input className="input" {...f('famille')} /></div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="label">Catégorie</label>
          <select className="select" {...f('categorie')}>
            <option value="principale">Principale</option>
            <option value="secondaire">Secondaire</option>
            <option value="protegee">Protégée</option>
            <option value="rare">Rare</option>
          </select>
        </div>
        <div><label className="label">DMEC (cm)</label><input type="number" className="input" {...f('dmec_cm')} /></div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div><label className="label">Densité (kg/m³)</label><input type="number" className="input" {...f('densite_kg_m3')} /></div>
        <div><label className="label">Valeur marchande (FCFA/m³)</label><input type="number" step="0.01" className="input" {...f('valeur_marchande')} /></div>
      </div>
      <div><label className="label">Description</label><textarea className="input" rows={2} {...f('description')} /></div>
      <div className="flex justify-end pt-2">
        <button type="submit" disabled={loading} className="btn-primary">{loading ? 'Enregistrement…' : 'Enregistrer'}</button>
      </div>
    </form>
  );
}

const columns = [
  { key: 'nom_commercial',   label: 'Nom commercial' },
  { key: 'nom_scientifique', label: 'Nom scientifique', render: (r) => r.nom_scientifique ? <em className="text-gray-500">{r.nom_scientifique}</em> : '—' },
  { key: 'famille',          label: 'Famille' },
  { key: 'categorie',        label: 'Catégorie', render: (r) => <Badge value={r.categorie} /> },
  { key: 'dmec_cm',          label: 'DMEC', render: (r) => r.dmec_cm ? `${r.dmec_cm} cm` : '—' },
  { key: 'valeur_marchande', label: 'Prix/m³', render: (r) => r.valeur_marchande ? `${fmt(r.valeur_marchande)} FCFA` : '—' },
];

export default function Essences() {
  return (
    <CrudPage
      title="Essences Forestières"
      icon="🌿"
      queryKey="essences"
      endpoint="/essences"
      columns={columns}
      FormComponent={EssenceForm}
      defaultForm={{ categorie:'secondaire' }}
      searchPlaceholder="Rechercher une essence…"
    />
  );
}
