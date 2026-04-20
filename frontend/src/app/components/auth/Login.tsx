import React, { useState } from 'react';
import { motion } from 'motion/react';
import { HardDrive, Eye, EyeOff, LogIn } from 'lucide-react';
import { useAuth } from '@context/AuthContext';

interface LoginProps {
  onSwitchToRegister: () => void;
}

export const Login: React.FC<LoginProps> = ({ onSwitchToRegister }) => {
  const { login, isLoading } = useAuth();
  const [usuario, setUsuario] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!usuario || !password) {
      setError('Por favor completa todos los campos');
      return;
    }

    try {
      await login({ usuario, password });
    } catch (err: any) {
      setError(err.detail || 'Credenciales incorrectas');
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
            Inicia sesión en tu nube personal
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
                autoComplete="username"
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
                  autoComplete="current-password"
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
                  Iniciando sesión...
                </>
              ) : (
                <>
                  <LogIn className="size-5" />
                  Iniciar sesión
                </>
              )}
            </motion.button>
          </form>

          {/* Enlace a registro */}
          <div className="mt-6 text-center">
            <p className="text-muted-foreground" style={{ fontFamily: 'var(--font-sans)', fontSize: '0.9rem' }}>
              ¿No tienes cuenta?{' '}
              <button
                onClick={onSwitchToRegister}
                className="text-accent hover:underline"
                style={{ fontFamily: 'var(--font-sans)', fontWeight: 500 }}
                disabled={isLoading}
              >
                Regístrate aquí
              </button>
            </p>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
};
