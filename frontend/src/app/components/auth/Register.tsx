import React, { useState } from 'react';
import { motion } from 'motion/react';
import { HardDrive, Eye, EyeOff, UserPlus } from 'lucide-react';
import { useAuth } from '@context/AuthContext';

interface RegisterProps {
  onSwitchToLogin: () => void;
}

export const Register: React.FC<RegisterProps> = ({ onSwitchToLogin }) => {
  const { register, isLoading } = useAuth();
  const [usuario, setUsuario] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [almacenamientoLimite, setAlmacenamientoLimite] = useState<number>(100 * 1024 * 1024 * 1024);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // Validaciones
    if (!usuario || !password || !confirmPassword) {
      setError('Por favor completa todos los campos');
      return;
    }

    if (usuario.length < 3) {
      setError('El usuario debe tener al menos 3 caracteres');
      return;
    }

    if (password.length < 6) {
      setError('La contraseña debe tener al menos 6 caracteres');
      return;
    }

    if (password !== confirmPassword) {
      setError('Las contraseñas no coinciden');
      return;
    }

    try {
      await register({ usuario, password, almacenamiento_limite: almacenamientoLimite });
    } catch (err: any) {
      setError(err.detail || 'Error al crear la cuenta');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6" style={{ background: 'var(--background)' }}>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        {/* Logo y título */}
        <div className="text-center mb-8">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', damping: 15 }}
            className="inline-flex items-center justify-center size-16 bg-primary rounded-2xl mb-4"
          >
            <HardDrive className="size-8 text-primary-foreground" strokeWidth={2.5} />
          </motion.div>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '2.5rem', fontWeight: 600 }} className="text-foreground mb-2">
            Archivo
          </h1>
          <p className="text-muted-foreground" style={{ fontFamily: 'var(--font-sans)' }}>
            Crea tu cuenta y comienza a almacenar
          </p>
        </div>

        {/* Formulario */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-card border border-border rounded-2xl p-8 shadow-lg"
        >
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Error */}
            {error && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="bg-destructive/10 text-destructive px-4 py-3 rounded-lg border border-destructive/20"
                style={{ fontFamily: 'var(--font-sans)', fontSize: '0.9rem' }}
              >
                {error}
              </motion.div>
            )}

            {/* Usuario */}
            <div>
              <label className="block text-foreground mb-2" style={{ fontFamily: 'var(--font-sans)', fontSize: '0.9rem' }}>
                Usuario
              </label>
              <input
                type="text"
                value={usuario}
                onChange={(e) => setUsuario(e.target.value)}
                placeholder="tu_usuario"
                className="w-full px-4 py-3 bg-input-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-ring/30 transition-shadow"
                style={{ fontFamily: 'var(--font-sans)' }}
                disabled={isLoading}
              />
            </div>

            {/* Contraseña */}
            <div>
              <label className="block text-foreground mb-2" style={{ fontFamily: 'var(--font-sans)', fontSize: '0.9rem' }}>
                Contraseña
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-4 py-3 pr-12 bg-input-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-ring/30 transition-shadow"
                  style={{ fontFamily: 'var(--font-sans)' }}
                  disabled={isLoading}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                >
                  {showPassword ? <EyeOff className="size-5" /> : <Eye className="size-5" />}
                </button>
              </div>
            </div>

            {/* Confirmar contraseña */}
            <div>
              <label className="block text-foreground mb-2" style={{ fontFamily: 'var(--font-sans)', fontSize: '0.9rem' }}>
                Confirmar contraseña
              </label>
              <input
                type={showPassword ? 'text' : 'password'}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-4 py-3 bg-input-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-ring/30 transition-shadow"
                style={{ fontFamily: 'var(--font-sans)' }}
                disabled={isLoading}
              />
            </div>

            {/* Botón */}
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              type="submit"
              disabled={isLoading}
              className="w-full px-6 py-3 bg-primary text-primary-foreground rounded-lg hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              style={{ fontFamily: 'var(--font-sans)' }}
            >
              {isLoading ? (
                <>
                  <div className="size-5 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                  Creando cuenta...
                </>
              ) : (
                <>
                  <UserPlus className="size-5" />
                  Crear cuenta
                </>
              )}
            </motion.button>

            <div className="mt-4">
              <label className="text-sm text-muted-foreground">Plan de almacenamiento</label>
              <select value={almacenamientoLimite} onChange={(e) => setAlmacenamientoLimite(Number(e.target.value))} className="w-full mt-1 px-3 py-2 bg-input-background border border-border rounded-lg">
                <option value={25 * 1024 * 1024 * 1024}>25 GB</option>
                <option value={50 * 1024 * 1024 * 1024}>50 GB</option>
                <option value={100 * 1024 * 1024 * 1024}>100 GB</option>
                <option value={200 * 1024 * 1024 * 1024}>200 GB</option>
                <option value={250 * 1024 * 1024 * 1024}>250 GB</option>
              </select>
            </div>
          </form>

          {/* Enlace a login */}
          <div className="mt-6 text-center">
            <p className="text-muted-foreground" style={{ fontFamily: 'var(--font-sans)', fontSize: '0.9rem' }}>
              ¿Ya tienes cuenta?{' '}
              <button
                onClick={onSwitchToLogin}
                className="text-accent hover:underline"
                style={{ fontFamily: 'var(--font-sans)', fontWeight: 500 }}
                disabled={isLoading}
              >
                Inicia sesión
              </button>
            </p>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
};
