import React, { useEffect, useState } from 'react';
import { userService } from '@services/index';
import type { Usuario } from '../../../types/index';
import { toast } from 'sonner';

interface Props {
  open: boolean;
  onClose: () => void;
  onSaved: (user: Usuario) => void;
  initial?: Usuario | null;
}

export const UserFormModal: React.FC<Props> = ({ open, onClose, onSaved, initial = null }) => {
  const [usuario, setUsuario] = useState('');
  const [password, setPassword] = useState('');
  const [rol, setRol] = useState<'usuario' | 'administrador'>('usuario');
  const [almacenamientoLimite, setAlmacenamientoLimite] = useState<number>(100 * 1024 * 1024 * 1024);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (initial) {
      setUsuario(initial.usuario);
      setRol((initial.rol as any) || 'usuario');
      setPassword('');
      setAlmacenamientoLimite(initial.almacenamiento_limite || 100 * 1024 * 1024 * 1024);
    } else {
      setUsuario('');
      setPassword('');
      setRol('usuario');
    }
  }, [initial, open]);

  if (!open) return null;

  const handleSubmit = async () => {
    if (!usuario.trim()) {
      toast.error('Ingrese usuario');
      return;
    }
    if (!initial && !password) {
      toast.error('Ingrese contraseña');
      return;
    }

    setSaving(true);
    try {
      let saved: Usuario;
      if (initial) {
        saved = await userService.update(initial.id, { usuario, ...(password ? { password } : {}), rol, almacenamiento_limite: almacenamientoLimite });
      } else {
        saved = await userService.create({ usuario, password, rol, almacenamiento_limite: almacenamientoLimite });
      }
      onSaved(saved);
      toast.success('Usuario guardado');
      onClose();
    } catch (err: any) {
      toast.error(err?.detail || 'Error al guardar usuario');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-6">
      <div className="bg-card border border-border rounded-xl p-6 max-w-md w-full">
        <h3 className="text-foreground mb-4" style={{ fontFamily: 'var(--font-sans)', fontSize: '1.1rem', fontWeight: 600 }}>
          {initial ? 'Editar usuario' : 'Crear usuario'}
        </h3>

        <div className="space-y-3">
          <input
            value={usuario}
            onChange={(e) => setUsuario(e.target.value)}
            placeholder="Usuario"
            className="w-full px-4 py-3 bg-input-background border border-border rounded-lg focus:outline-none"
          />

          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder={initial ? 'Dejar en blanco para no cambiar contraseña' : 'Contraseña'}
            className="w-full px-4 py-3 bg-input-background border border-border rounded-lg focus:outline-none"
          />

          <div>
            <label className="text-sm text-muted-foreground">Rol</label>
            <select value={rol} onChange={(e) => setRol(e.target.value as any)} className="w-full mt-1 px-3 py-2 bg-input-background border border-border rounded-lg">
              <option value="usuario">Usuario</option>
              <option value="administrador">Administrador</option>
            </select>
          </div>

          <div>
            <label className="text-sm text-muted-foreground">Almacenamiento</label>
            <select value={almacenamientoLimite} onChange={(e) => setAlmacenamientoLimite(Number(e.target.value))} className="w-full mt-1 px-3 py-2 bg-input-background border border-border rounded-lg">
              <option value={25 * 1024 * 1024 * 1024}>25 GB</option>
              <option value={50 * 1024 * 1024 * 1024}>50 GB</option>
              <option value={100 * 1024 * 1024 * 1024}>100 GB</option>
              <option value={200 * 1024 * 1024 * 1024}>200 GB</option>
              <option value={250 * 1024 * 1024 * 1024}>250 GB</option>
            </select>
          </div>
        </div>

        <div className="flex gap-3 mt-6">
          <button onClick={onClose} className="flex-1 px-4 py-2 bg-secondary text-secondary-foreground rounded-lg">Cancelar</button>
          <button onClick={handleSubmit} disabled={saving} className="flex-1 px-4 py-2 bg-primary text-primary-foreground rounded-lg">{saving ? 'Guardando...' : 'Guardar'}</button>
        </div>
      </div>
    </div>
  );
};
