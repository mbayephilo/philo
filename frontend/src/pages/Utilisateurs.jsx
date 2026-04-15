import CrudPage from '../components/UI/CrudPage';
import Badge from '../components/UI/Badge';
import { useAuth } from '../context/AuthContext';
import { Navigate } from 'react-router-dom';

function UtilisateurForm({ form, setForm, onSubmit, loading, isEdit }) {
  const f = (field) => ({ value: form[field] || '', onChange: (e) => setForm({ ...form, [field]: e.target.value }) });
  return (
    <form onSubmit={(e) => { e.preventDefault(); onSubmit(); }} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div><label className="label">Nom *</label><input className="input" {...f('nom')} required /></div>
        <div><label className="label">Prénom *</label><input className="input" {...f('prenom')} required /></div>
      </div>
      <div><label className="label">Email *</label><input type="email" className="input" {...f('email')} required /></div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="label">{isEdit ? 'Nouveau mot de passe (laisser vide pour garder)' : 'Mot de passe *'}</label>
          <input type="password" className="input" placeholder={isEdit ? '••••••••' : ''} {...f('mot_de_passe')} required={!isEdit} />
        </div>
        <div><label className="label">Téléphone</label><input className="input" {...f('telephone')} /></div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="label">Rôle *</label>
          <select className="select" {...f('role')} required>
            <option value="lecteur">Lecteur (lecture seule)</option>
            <option value="agent">Agent de terrain</option>
            <option value="comptable">Comptable</option>
            <option value="gestionnaire">Gestionnaire</option>
            <option value="directeur">Directeur</option>
            <option value="admin">Administrateur</option>
          </select>
        </div>
        <div>
          <label className="label">Actif</label>
          <select className="select" value={form.actif !== false ? '1' : '0'} onChange={(e) => setForm({ ...form, actif: e.target.value === '1' })}>
            <option value="1">Oui</option>
            <option value="0">Non</option>
          </select>
        </div>
      </div>
      <div className="flex justify-end pt-2">
        <button type="submit" disabled={loading} className="btn-primary">{loading ? 'Enregistrement…' : 'Enregistrer'}</button>
      </div>
    </form>
  );
}

const columns = [
  { key: 'prenom', label: 'Prénom' },
  { key: 'nom',    label: 'Nom' },
  { key: 'email',  label: 'Email' },
  { key: 'role',   label: 'Rôle', render: (r) => <span className="badge bg-blue-100 text-blue-700 capitalize">{r.role}</span> },
  { key: 'telephone', label: 'Téléphone' },
  { key: 'actif',  label: 'Actif', render: (r) => r.actif ? <span className="badge bg-green-100 text-green-700">Oui</span> : <span className="badge bg-gray-100 text-gray-500">Non</span> },
  { key: 'derniere_connexion', label: 'Dernière connexion', render: (r) => r.derniere_connexion ? new Date(r.derniere_connexion).toLocaleDateString('fr-FR') : '—' },
];

export default function Utilisateurs() {
  const { hasRole } = useAuth();
  if (!hasRole('admin', 'directeur')) return <Navigate to="/" replace />;

  return (
    <CrudPage
      title="Utilisateurs"
      icon="👥"
      queryKey="utilisateurs"
      endpoint="/utilisateurs"
      columns={columns}
      FormComponent={UtilisateurForm}
      defaultForm={{ role:'lecteur', actif: true }}
      searchPlaceholder="Rechercher un utilisateur…"
    />
  );
}
