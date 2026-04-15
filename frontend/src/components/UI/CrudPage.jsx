/**
 * Composant générique CRUD réutilisé par toutes les pages de liste
 */
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import api from '../../api/axios';
import DataTable from './DataTable';
import Modal from './Modal';

export default function CrudPage({
  title,
  icon,
  queryKey,
  endpoint,
  columns,
  FormComponent,
  defaultForm = {},
  canCreate = true,
  canEdit   = true,
  canDelete = true,
  searchPlaceholder = 'Rechercher…',
}) {
  const queryClient = useQueryClient();
  const [search,     setSearch]     = useState('');
  const [page,       setPage]       = useState(1);
  const [modalOpen,  setModalOpen]  = useState(false);
  const [editing,    setEditing]    = useState(null); // null = création
  const [deleteId,   setDeleteId]   = useState(null);
  const [form,       setForm]       = useState(defaultForm);

  // ── Fetch ─────────────────────────────────────────────────
  const { data, isLoading } = useQuery({
    queryKey: [queryKey, page, search],
    queryFn:  () =>
      api.get(endpoint, { params: { page, limit: 15, search: search || undefined } })
         .then((r) => r.data),
    keepPreviousData: true,
  });

  // ── Save (create / update) ────────────────────────────────
  const saveMutation = useMutation({
    mutationFn: (payload) =>
      editing
        ? api.put(`${endpoint}/${editing.id}`, payload).then((r) => r.data)
        : api.post(endpoint, payload).then((r) => r.data),
    onSuccess: () => {
      queryClient.invalidateQueries([queryKey]);
      toast.success(editing ? 'Mis à jour avec succès' : 'Créé avec succès');
      closeModal();
    },
    onError: (err) => toast.error(err.response?.data?.error || 'Erreur lors de l\'enregistrement'),
  });

  // ── Delete ─────────────────────────────────────────────────
  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(`${endpoint}/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries([queryKey]);
      toast.success('Supprimé avec succès');
      setDeleteId(null);
    },
    onError: (err) => toast.error(err.response?.data?.error || 'Impossible de supprimer'),
  });

  // ── Helpers ───────────────────────────────────────────────
  const openCreate = () => {
    setEditing(null);
    setForm(defaultForm);
    setModalOpen(true);
  };

  const openEdit = (row) => {
    setEditing(row);
    setForm(row);
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditing(null);
    setForm(defaultForm);
  };

  // Colonnes + actions
  const allColumns = [
    ...columns,
    {
      key: '_actions',
      label: 'Actions',
      width: '120px',
      render: (row) => (
        <div className="flex gap-1">
          {canEdit && (
            <button
              onClick={() => openEdit(row)}
              className="btn btn-secondary text-xs px-2 py-1"
            >
              ✏️
            </button>
          )}
          {canDelete && (
            <button
              onClick={() => setDeleteId(row.id)}
              className="btn btn-danger text-xs px-2 py-1"
            >
              🗑
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      {/* En-tête */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{icon} {title}</h1>
          <p className="text-sm text-gray-500 mt-0.5">{data?.total ?? 0} enregistrement(s)</p>
        </div>
        {canCreate && (
          <button className="btn-primary" onClick={openCreate}>
            + Nouveau
          </button>
        )}
      </div>

      {/* Barre de recherche */}
      <div className="flex gap-3">
        <input
          type="text"
          className="input max-w-sm"
          placeholder={searchPlaceholder}
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
        />
      </div>

      {/* Tableau */}
      <DataTable columns={allColumns} data={data?.data} loading={isLoading} />

      {/* Pagination */}
      {data && data.pages > 1 && (
        <div className="flex items-center justify-between text-sm text-gray-600">
          <span>Page {page} / {data.pages}</span>
          <div className="flex gap-2">
            <button
              className="btn-secondary px-3 py-1.5 disabled:opacity-40"
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
            >
              ← Préc.
            </button>
            <button
              className="btn-secondary px-3 py-1.5 disabled:opacity-40"
              disabled={page >= data.pages}
              onClick={() => setPage((p) => p + 1)}
            >
              Suiv. →
            </button>
          </div>
        </div>
      )}

      {/* Modal création / édition */}
      <Modal
        open={modalOpen}
        onClose={closeModal}
        title={editing ? `Modifier — ${title}` : `Nouveau — ${title}`}
        size="lg"
      >
        <FormComponent
          form={form}
          setForm={setForm}
          onSubmit={() => saveMutation.mutate(form)}
          loading={saveMutation.isPending}
          isEdit={!!editing}
        />
      </Modal>

      {/* Confirmation suppression */}
      <Modal
        open={!!deleteId}
        onClose={() => setDeleteId(null)}
        title="Confirmer la suppression"
        size="sm"
      >
        <p className="text-gray-600 mb-6">Cette action est irréversible. Continuer ?</p>
        <div className="flex gap-3 justify-end">
          <button className="btn-secondary" onClick={() => setDeleteId(null)}>Annuler</button>
          <button
            className="btn-danger"
            disabled={deleteMutation.isPending}
            onClick={() => deleteMutation.mutate(deleteId)}
          >
            {deleteMutation.isPending ? 'Suppression…' : 'Supprimer'}
          </button>
        </div>
      </Modal>
    </div>
  );
}
