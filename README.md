# Rumbo

Rumbo organiza postulaciones, entrevistas y próximos pasos de una búsqueda laboral.

[Probar la app](https://job-tracker-web-gamma-six.vercel.app) · [API REST](https://github.com/LeandroRubio-73456/job-tracker-api) · [Portafolio](https://leandrorubio-73456.github.io/portafolio/proyectos/rumbo.html)

<p align="center">
  <img src="docs/screenshots/inicio.png" alt="Pantalla de acceso de Rumbo en escritorio" width="74%">
  <img src="docs/screenshots/movil.png" alt="Pantalla de acceso de Rumbo en móvil" width="22%">
</p>

## Funciones principales

- Registrar y actualizar oportunidades con estado, fechas, notas y enlace a la oferta.
- Ver el progreso y los próximos hitos desde un panel.
- Descargar recordatorios de entrevista en formato `.ics`.
- Mantener cada cuenta aislada mediante la API.

## Tecnologías

React 19 · Vite 8 · Laravel 13 · Sanctum · MySQL · Docker Compose.

## Desarrollo local

Requiere Docker Desktop con integración WSL. Primero configura y levanta la [API](https://github.com/LeandroRubio-73456/job-tracker-api), luego ejecuta la web:

```bash
cp .env.example .env
docker compose up -d
```

Abre `http://localhost:5174`. La web espera la API en `http://localhost:8000`.

## Alcance actual

Las postulaciones se registran desde Rumbo; no se importan automáticamente desde portales de empleo. Las entrevistas pueden añadirse al calendario importando el archivo `.ics`.

La guía de despliegue está en [docs/despliegue.md](docs/despliegue.md).
