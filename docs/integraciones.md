# Integraciones de Rumbo

Este documento separa las funciones disponibles de las que necesitan credenciales, autorización o una extensión de navegador.

## Calendarios

### Disponible ahora: archivo de evento

Cuando una oportunidad está en estado **Entrevista** y tiene fecha, Rumbo permite descargar un archivo .ics. Incluye la empresa, el puesto y un aviso 30 minutos antes si se registró una hora; si solo hay fecha, el evento ocupa todo el día con aviso el día anterior. El usuario abre el archivo y confirma su importación en su calendario.

Es una primera versión interoperable con Google Calendar, Outlook y calendarios compatibles con iCalendar. No sincroniza cambios ni crea eventos silenciosamente.

### Siguiente nivel: sincronización directa

La Calendar API de Google puede crear eventos en el calendario autorizado, pero necesita un flujo OAuth, consentimiento explícito y un alcance de calendario apropiado. La API oficial documenta events.insert y el scope calendar.events.

Para sincronizar de forma confiable, el modelo deberá guardar el proveedor y el identificador del evento. Al cambiar la entrevista, Rumbo actualizaría ese evento; al borrar o cancelar la entrevista, lo eliminaría o marcaría cancelado. Los tokens OAuth deben guardarse cifrados en el backend. Nunca se deben poner secretos de Google en React ni subirlos a Git.

Microsoft Outlook sería una integración independiente mediante Microsoft Graph. Antes de implementarla hay que escoger qué calendarios se van a soportar y configurar las aplicaciones OAuth correspondientes.

## Guardar ofertas desde portales de empleo

### Ruta recomendada: extensión de navegador con revisión

Una extensión pequeña puede añadir una acción explícita **Guardar en Rumbo** mientras la persona mira una oferta. Al pulsarla:

1. Lee el título, el enlace y campos visibles de la pestaña activa.
2. Reconoce el portal si existe un adaptador específico; si no, intenta una extracción genérica.
3. Abre una vista previa editable con empresa, puesto, enlace y fecha.
4. Espera a que la persona confirme y envía los datos al endpoint autenticado POST /api/job-applications.

La extensión debe pedir el mínimo de permisos. Chrome documenta activeTab: da acceso temporal a la pestaña actual cuando el usuario invoca la extensión. Eso es más limitado que leer todas las páginas siempre.

No conviene enviar la postulación por la persona ni leer CV, contraseñas o formularios privados. Las páginas cambian, sus datos no siempre son consistentes y cada portal tiene sus propias reglas. La persona debe revisar la información y hacer clic en Guardar.

Para guardar en la API, la extensión necesitará iniciar sesión en Rumbo y guardar el token con almacenamiento propio de la extensión. El backend debe permitir solicitudes de la extensión sin abrir CORS a cualquier origen; una extensión de Chrome puede realizar la llamada desde su service worker con permisos de host específicos.

### APIs oficiales de portales

No hay que asumir que un portal ofrece una API pública para que una persona sincronice sus propias postulaciones. La documentación de LinkedIn para Job Posting describe acceso de terceros autorizados y flujos para clientes o socios. Si se busca una integración directa con un portal, primero hay que verificar su documentación, condiciones, permisos y disponibilidad para este uso. La extensión con confirmación manual es una opción más realista para el portafolio.

## Funciones que aportarían identidad al producto

Rumbo debe ayudar a llevar una búsqueda laboral completa, no solo cambiar estados de una lista. Orden sugerido:

1. **Próxima acción**, ya visible en el panel: entrevista o fecha límite más cercana.
2. **Historial de actividad** por oportunidad: llamada, correo, entrevista, seguimiento y nota.
3. **Preparación de entrevista**: contacto, preguntas pendientes y notas ligadas a esa empresa.
4. **Recordatorios**: calendario y notificación de seguimiento; no enviar mensajes automáticamente.
5. **Exportación y privacidad**: CSV, exportar o borrar la propia cuenta y sus postulaciones.
6. **Indicadores útiles**: tiempos de respuesta y conversión entre etapas, sin presentar porcentajes engañosos con pocas postulaciones.

La importación de ofertas, la integración OAuth de calendario y las notificaciones deben entrar después de cerrar el flujo principal, documentar permisos y cubrir errores de duplicados, revocación de acceso y cambios de fecha.
