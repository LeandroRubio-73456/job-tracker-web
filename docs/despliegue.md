# Despliegue de Rumbo Web

El despliegue público usa Vercel para alojar la aplicación React y Railway para la API Laravel. Sigue primero la guía [de despliegue de la API](https://github.com/LeandroRubio-73456/job-tracker-api/blob/main/docs/despliegue.md).

## Configuración de Vercel

1. Importa `LeandroRubio-73456/job-tracker-web` desde GitHub.
2. Deja el directorio raíz en `.`; `vercel.json` declara Vite, el comando de build y `dist` como salida.
3. En las variables de entorno de producción, define `VITE_API_URL` con el dominio HTTPS público de Railway, sin `/api`.
4. Despliega y copia el dominio HTTPS de Vercel.
5. En Railway, define `FRONTEND_URL` con ese origen exacto y redepliega la API.

No pongas secretos en variables `VITE_*`: Vite las incorpora al JavaScript público. La URL de la API sí es pública y no es un secreto.
