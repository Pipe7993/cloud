# Frontend — pipe-cloud

Cliente web construido con Vite, React y TypeScript. Usa `pnpm` en desarrollo.

Comandos comunes:

```bash
cd frontend
pnpm install
pnpm dev      # desarrollo
pnpm build    # construir para producción
pnpm preview  # previsualizar build
```

Configuración:

- Variables de entorno en `frontend/.env` o `frontend/.env.local` según Vite.
- El código principal está en `src/` y las páginas en `src/app/pages/`.

Notas:

- No incluir `node_modules/` ni builds en el control de versiones.
- Revisar `src/services/api.ts` para la URL base de la API en desarrollo.
