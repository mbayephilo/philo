import { useQuery } from '@tanstack/react-query';
import {
  Chart as ChartJS,
  CategoryScale, LinearScale, BarElement, LineElement,
  PointElement, Title, Tooltip, Legend, Filler,
} from 'chart.js';
import { Bar } from 'react-chartjs-2';
import api from '../api/axios';
import StatCard from '../components/UI/StatCard';
import Badge from '../components/UI/Badge';

ChartJS.register(CategoryScale, LinearScale, BarElement, LineElement, PointElement, Title, Tooltip, Legend, Filler);

const fmt = (n) => new Intl.NumberFormat('fr-FR').format(Math.round(n));

export default function Dashboard() {
  const { data, isLoading } = useQuery({
    queryKey: ['dashboard'],
    queryFn:  () => api.get('/dashboard/stats').then((r) => r.data),
    refetchInterval: 60_000,
  });

  const kpis = data?.kpis || {};
  const caData = data?.graphique_ca || [];
  const expiring = data?.titres_expirant_bientot || [];

  const chartData = {
    labels: caData.map((d) => d.mois),
    datasets: [{
      label: 'CA mensuel (FCFA)',
      data: caData.map((d) => parseFloat(d.ca) || 0),
      backgroundColor: 'rgba(34,197,94,0.7)',
      borderColor: 'rgb(34,197,94)',
      borderWidth: 1,
      borderRadius: 4,
    }],
  };

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: {
          label: (ctx) => `${fmt(ctx.parsed.y)} FCFA`,
        },
      },
    },
    scales: {
      y: { ticks: { callback: (v) => `${fmt(v)}` } },
    },
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Tableau de bord</h1>
        <p className="text-gray-500 text-sm mt-1">Vue d'ensemble COGEFOR Numérique</p>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard title="Forêts actives"      value={isLoading ? '…' : kpis.forets_actives}     icon="🌲" color="green" />
        <StatCard title="Parcelles exploitées" value={isLoading ? '…' : kpis.parcelles_actives}  icon="🗺️"  color="teal" />
        <StatCard title="Clients actifs"       value={isLoading ? '…' : kpis.clients_actifs}     icon="🏢" color="blue" />
        <StatCard title="Opérations en cours"  value={isLoading ? '…' : kpis.operations_actives} icon="⚙️"  color="amber" />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          title="CA annuel"
          value={isLoading ? '…' : `${fmt(kpis.ca_annuel || 0)} FCFA`}
          icon="💰"
          color="green"
          subtitle="Recettes de l'année en cours"
        />
        <StatCard
          title="Dépenses annuelles"
          value={isLoading ? '…' : `${fmt(kpis.depenses_annuelles || 0)} FCFA`}
          icon="📉"
          color="red"
          subtitle="Charges de l'année en cours"
        />
        <StatCard
          title="Résultat net"
          value={isLoading ? '…' : `${fmt(kpis.resultat_annuel || 0)} FCFA`}
          icon="📊"
          color={(kpis.resultat_annuel || 0) >= 0 ? 'green' : 'red'}
          subtitle="CA − Dépenses"
        />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Graphique CA */}
        <div className="xl:col-span-2 card">
          <h3 className="text-base font-semibold text-gray-800 mb-4">Chiffre d'affaires — 6 derniers mois</h3>
          <Bar data={chartData} options={chartOptions} height={100} />
        </div>

        {/* Titres expirant */}
        <div className="card">
          <h3 className="text-base font-semibold text-gray-800 mb-4">
            ⚠️ Titres expirant dans 30 jours
          </h3>
          {expiring.length === 0 ? (
            <p className="text-sm text-gray-400">Aucun titre à renouveler.</p>
          ) : (
            <ul className="space-y-3">
              {expiring.map((t) => (
                <li key={t.id} className="flex items-start gap-2 text-sm">
                  <span className="text-amber-500">⚠</span>
                  <div>
                    <div className="font-medium text-gray-800">{t.numero_titre}</div>
                    <div className="text-gray-500 text-xs">{t.foret?.nom} — expire le {t.date_expiration}</div>
                    <Badge value={t.statut} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
