const presets = {
  // statuts génériques
  active:       'bg-green-100 text-green-700',
  actif:        'bg-green-100 text-green-700',
  valide:       'bg-green-100 text-green-700',
  en_cours:     'bg-blue-100 text-blue-700',
  planifiee:    'bg-blue-100 text-blue-700',
  disponible:   'bg-teal-100 text-teal-700',
  paye:         'bg-green-100 text-green-700',
  impaye:       'bg-red-100 text-red-700',
  partiellement_paye: 'bg-amber-100 text-amber-700',
  expire:       'bg-red-100 text-red-700',
  expiree:      'bg-red-100 text-red-700',
  suspendu:     'bg-gray-100 text-gray-600',
  suspendue:    'bg-gray-100 text-gray-600',
  annule:       'bg-red-100 text-red-700',
  annulee:      'bg-red-100 text-red-700',
  terminee:     'bg-gray-100 text-gray-600',
  termine:      'bg-gray-100 text-gray-600',
  protegee:     'bg-purple-100 text-purple-700',
  protegee_:    'bg-purple-100 text-purple-700',
  en_exploitation: 'bg-amber-100 text-amber-700',
  exploitee:    'bg-gray-100 text-gray-500',
  en_regeneration: 'bg-teal-100 text-teal-700',
  en_renouvellement: 'bg-amber-100 text-amber-700',
  en_attente:   'bg-yellow-100 text-yellow-700',
  principale:   'bg-green-100 text-green-700',
  secondaire:   'bg-blue-100 text-blue-700',
  rare:         'bg-purple-100 text-purple-700',
  inactif:      'bg-gray-100 text-gray-500',
};

const labels = {
  en_cours:           'En cours',
  en_exploitation:    'En exploitation',
  en_regeneration:    'En régénération',
  en_renouvellement:  'En renouvellement',
  en_cours_renouvellement: 'En renouvellement',
  en_attente:         'En attente',
  partiellement_paye: 'Part. payé',
  planifiee:          'Planifiée',
  terminee:           'Terminée',
};

export default function Badge({ value }) {
  if (!value) return <span className="text-gray-400 text-xs">—</span>;
  const cls = presets[value] || 'bg-gray-100 text-gray-600';
  const txt = labels[value] || value.replace(/_/g, ' ');
  return (
    <span className={`badge capitalize ${cls}`}>{txt}</span>
  );
}
