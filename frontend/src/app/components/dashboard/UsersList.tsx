import React, { useEffect, useMemo, useState } from 'react';
import { userService } from '@services/index';
import type { Usuario } from '../../../types/index';
import { toast } from 'sonner';
import { UserFormModal } from './UserFormModal';

export const UsersList: React.FC = () => {
  const [users, setUsers] = useState<Usuario[]>([]);
  const [loading, setLoading] = useState(false);
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<Usuario | null>(null);

  const fetch = async () => {
    setLoading(true);
    try {
      const u = await userService.list();
      setUsers(u);
    } catch (err: any) {
      toast.error(err?.detail || 'No se pudo cargar usuarios');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetch();
  }, []);

  const handleDelete = async (id: number) => {
    if (!confirm('¿Eliminar usuario?')) return;
    try {
      await userService.remove(id);
      setUsers((prev) => prev.filter((p) => p.id !== id));
      toast.success('Usuario eliminado');
    } catch (err: any) {
      toast.error(err?.detail || 'Error al eliminar');
    }
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return users;
    return users.filter((u) => u.usuario.toLowerCase().includes(q) || String(u.id) === q);
  }, [users, query]);

  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / perPage));

  const pageItems = useMemo(() => {
    const start = (page - 1) * perPage;
    return filtered.slice(start, start + perPage);
  }, [filtered, page, perPage]);

  const openCreate = () => {
    setEditing(null);
    setShowModal(true);
  };

  const openEdit = (u: Usuario) => {
    setEditing(u);
    setShowModal(true);
  };

  const onSaved = (u: Usuario) => {
    setUsers((prev) => {
      const idx = prev.findIndex((p) => p.id === u.id);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = u;
        return next;
      }
      return [u, ...prev];
    });
  };

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-foreground" style={{ fontFamily: 'var(--font-sans)', fontSize: '1.1rem', fontWeight: 600 }}>
          Usuarios
        </h2>
        <div className="flex gap-2">
          <button onClick={openCreate} className="px-4 py-2 bg-primary text-primary-foreground rounded-lg">Crear usuario</button>
        </div>
      </div>

      <div className="flex items-center gap-3 mb-4">
        <input value={query} onChange={(e) => { setQuery(e.target.value); setPage(1); }} placeholder="Buscar por usuario o ID" className="px-3 py-2 bg-input-background border border-border rounded w-full max-w-md" />
        <select value={perPage} onChange={(e) => { setPerPage(Number(e.target.value)); setPage(1); }} className="px-3 py-2 bg-input-background border border-border rounded">
          <option value={5}>5</option>
          <option value={10}>10</option>
          <option value={20}>20</option>
        </select>
      </div>

      {loading && <div>Cargando...</div>}

      {!loading && (
        <div className="bg-card border border-border rounded-lg overflow-hidden">
          <table className="w-full text-left">
            <thead className="bg-muted text-muted-foreground">
              <tr>
                <th className="px-4 py-3">ID</th>
                <th className="px-4 py-3">Usuario</th>
                <th className="px-4 py-3">Rol</th>
                <th className="px-4 py-3">Creado</th>
                <th className="px-4 py-3">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {pageItems.map((u) => (
                <tr key={u.id} className="border-t border-border">
                  <td className="px-4 py-3">{u.id}</td>
                  <td className="px-4 py-3">{u.usuario}</td>
                  <td className="px-4 py-3">{u.rol || 'usuario'}</td>
                  <td className="px-4 py-3">{new Date(u.fecha_creacion).toLocaleString()}</td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <button onClick={() => navigator.clipboard.writeText(String(u.id))} className="px-3 py-1 bg-secondary text-secondary-foreground rounded">Copiar ID</button>
                      <button onClick={() => openEdit(u)} className="px-3 py-1 bg-muted text-foreground rounded">Editar</button>
                      <button onClick={() => handleDelete(u.id)} className="px-3 py-1 bg-destructive text-destructive-foreground rounded">Eliminar</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="flex items-center justify-between mt-4">
        <div className="text-muted-foreground">Mostrando {Math.min((page-1)*perPage+1, total)} - {Math.min(page*perPage, total)} de {total}</div>
        <div className="flex items-center gap-2">
          <button onClick={() => setPage((p) => Math.max(1, p-1))} className="px-3 py-1 bg-muted rounded">Anterior</button>
          <div className="px-3">{page} / {totalPages}</div>
          <button onClick={() => setPage((p) => Math.min(totalPages, p+1))} className="px-3 py-1 bg-muted rounded">Siguiente</button>
        </div>
      </div>

      <UserFormModal open={showModal} onClose={() => setShowModal(false)} initial={editing} onSaved={onSaved} />
    </div>
  );
};
