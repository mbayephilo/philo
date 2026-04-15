import CrudPage from '../components/UI/CrudPage';
import Badge from '../components/UI/Badge';

function ClientForm({ form, setForm, onSubmit, loading }) {
  const f = (field) => ({ value: form[field] || '', onChange: (e) => setForm({ ...form, [field]: e.target.value }) });
  return (
    <form onSubmit={(e) => { e.preventDefault(); onSubmit(); }} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div><label className="label">Code client *</label><input className="input" {...f('code_client')} required /></div>
        <div><label className="label">Raison sociale *</label><input className="input" {...f('raison_sociale')} required /></div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="label">Type de client</label>
          <select className="select" {...f('type_client')}>
            <option value="entreprise">Entreprise</option>
            <option value="particulier">Particulier</option>
            <option value="etat">État / Institution</option>
            <option value="cooperative">Coopérative</option>
          </select>
        </div>
        <div><label className="label">Pays</label><input className="input" {...f('pays')} /></div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div><label className="label">Ville</label><input className="input" {...f('ville')} /></div>
        <div><label className="label">Téléphone</label><input className="input" {...f('telephone')} /></div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div><label className="label">Email</label><input type="email" className="input" {...f('email')} /></div>
        <div><label className="label">Nom du contact</label><input className="input" {...f('contact_nom')} /></div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div><label className="label">N° Registre de commerce</label><input className="input" {...f('num_registre')} /></div>
        <div>
          <label className="label">Statut</label>
          <select className="select" {...f('statut')}>
            <option value="actif">Actif</option>
            <option value="inactif">Inactif</option>
            <option value="suspendu">Suspendu</option>
          </select>
        </div>
      </div>
      <div><label className="label">Adresse complète</label><textarea className="input" rows={2} {...f('adresse')} /></div>
      <div className="flex justify-end pt-2">
        <button type="submit" disabled={loading} className="btn-primary">{loading ? 'Enregistrement…' : 'Enregistrer'}</button>
      </div>
    </form>
  );
}

const columns = [
  { key: 'code_client',   label: 'Code' },
  { key: 'raison_sociale',label: 'Raison sociale' },
  { key: 'type_client',   label: 'Type', render: (r) => r.type_client?.replace('_',' ') },
  { key: 'pays',          label: 'Pays' },
  { key: 'telephone',     label: 'Téléphone' },
  { key: 'statut',        label: 'Statut', render: (r) => <Badge value={r.statut} /> },
];

export default function Clients() {
  return (
    <CrudPage
      title="Clients & Acheteurs"
      icon="🏢"
      queryKey="clients"
      endpoint="/clients"
      columns={columns}
      FormComponent={ClientForm}
      defaultForm={{ type_client:'entreprise', pays:'Cameroun', statut:'actif' }}
      searchPlaceholder="Rechercher un client…"
    />
  );
}
