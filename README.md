<p align="center">
  <img src="public/favicon.svg" alt="Símbolo de Rumbo" width="76">
</p>

<h1 align="center">Rumbo</h1>

<p align="center">
  Tu búsqueda de empleo, organizada en una bitácora.<br>
  Fechas, ofertas y entrevistas para que el próximo paso no se pierda.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-19-149ECA?style=for-the-badge&logo=react&logoColor=white" alt="React 19">
  <img src="https://img.shields.io/badge/Vite-8-646CFF?style=for-the-badge&logo=vite&logoColor=white" alt="Vite 8">
  <img src="https://img.shields.io/badge/Node-22-5FA04E?style=for-the-badge&logo=nodedotjs&logoColor=white" alt="Node 22">
  <img src="https://img.shields.io/badge/Laravel_API-13-FF2D20?style=for-the-badge&logo=laravel&logoColor=white" alt="API Laravel 13">
</p>

<p align="center">
  Demo pública: pendiente de despliegue · <a href="docs/despliegue.md">Guía de despliegue</a> · <a href="docs/integraciones.md">Integraciones y hoja de ruta</a>
</p>

## Contexto

Las oportunidades, fechas y conversaciones de una búsqueda laboral pueden quedar repartidas entre varios portales y notas. Rumbo centraliza ese seguimiento en una interfaz propia conectada a una API REST.

Es un proyecto personal de portafolio. La primera versión prioriza registrar información con revisión manual, cuidar los datos por cuenta y recordar el próximo paso.

## Capturas

Las capturas de escritorio y móvil se agregarán después de completar la revisión visual y de accesibilidad en los navegadores objetivo.

## Funciones principales

- Registro e inicio de sesión.
- Panel con resumen y próximo hito, como una entrevista o una fecha límite.
- Crear, editar y eliminar oportunidades.
- Búsqueda por empresa, puesto, notas y enlace; filtro por estado.
- Guardar el enlace original de la oferta para volver al portal.
- Registrar fecha y hora de entrevista.
- Descargar un evento .ics con recordatorio para importarlo en un calendario compatible.
- Formularios con etiquetas, errores asociados, foco visible y operación por teclado.
- Diseño adaptable, contraste legible y respeto por la preferencia de movimiento reducido.

## Stack tecnológico

- React 19 y JavaScript.
- Vite 8 para desarrollo y build.
- Oxlint para análisis estático del código fuente.
- Docker Compose con Node 22 para evitar una instalación local de Node.
- API REST en Laravel 13, Sanctum y MySQL 8.4, en el repositorio job-tracker-api.

## Decisiones técnicas

- **Frontend y API separados:** facilita explicar el contrato HTTP y desplegar cada parte de forma independiente.
- **Token Bearer para las llamadas autenticadas:** la web mantiene su sesión de API y la API aplica autorización por usuario en cada recurso.
- **El enlace de la oferta se guarda como dato:** así se conserva la fuente original sin depender de extraer o copiar de forma oculta información de portales.
- **Archivo iCalendar para la primera integración:** entrega un recordatorio importable sin pedir acceso OAuth al calendario; la sincronización directa puede añadirse luego con consentimiento.
- **La revisión humana precede a una futura importación:** los portales cambian sus páginas; una futura extensión debería mostrar una vista previa y pedir confirmación antes de guardar.

## Instalación

Requisitos: Docker Desktop con integración WSL habilitada y el repositorio job-tracker-api junto a este.

Primero inicia la API:

<pre>
cd ~/proyectos/job-tracker-api
cp .env.example .env
./vendor/bin/sail up -d
./vendor/bin/sail artisan key:generate
./vendor/bin/sail artisan migrate --seed
</pre>

Luego inicia Rumbo:

<pre>
cd ~/proyectos/job-tracker-web
cp .env.example .env
docker compose up -d
</pre>

Abre http://localhost:5174. Para desarrollo, la API usa http://localhost:8000. CORS ya contempla ambos puertos locales de Vite.

Las credenciales de demostración solo sirven si ejecutaste el seeder local de la API:

<pre>
Correo: demo@example.com
Contraseña: password
</pre>

## Pruebas

Este frontend aún no tiene pruebas automatizadas de componentes. CI analiza el código fuente y comprueba el build:

<pre>
npm run lint
npm run build
</pre>

## Estructura del proyecto

<pre>
src/App.jsx                    Panel, estado de sesión y flujo de postulaciones
src/api.js                     Cliente HTTP y traducción de errores
src/calendar.js                Generación del recordatorio iCalendar
src/components/AuthScreen.jsx  Acceso y registro
src/components/ApplicationForm.jsx  Formulario accesible de oportunidades
src/components/Brand.jsx       Identidad visual compartida
src/constants.js               Estados, fechas y conversión de datos
src/index.css                  Tokens visuales y estilos adaptables
compose.yaml                   Entorno de desarrollo con Vite y Node
docs/integraciones.md          Calendarios, portales y siguientes funciones
</pre>

## Autor

Desarrollado por **Leandro Rubio**.

[Portafolio](https://leandrorubio-73456.github.io/portafolio/) · [LinkedIn](https://www.linkedin.com/in/leandro-rubio-369651367/) · leandrorubio456@gmail.com

## Licencia

Este proyecto está bajo la licencia [MIT](LICENSE).
