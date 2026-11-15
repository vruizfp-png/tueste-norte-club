# Club Tueste Norte - Dashboard de Socios

Aplicación web desarrollada como área de cliente y catálogo para **Club Tueste Norte**, construida con **Next.js 16 (App Router)**, **Turbopack** y **Tailwind CSS**.

## 🚀 Cómo arrancar el proyecto

Asegúrate de tener instalado [Node.js](https://nodejs.org/). Clona el repositorio y ejecuta los siguientes comandos en tu terminal:

\`\`\`bash
# 1. Instalar las dependencias
npm install

# 2. Iniciar el servidor de desarrollo
npm run dev
\`\`\`

La aplicación estará disponible en [http://localhost:3000](http://localhost:3000).

---

## ☕ Fuente de Datos
* **Elegida**: Archivo estático local en TypeScript ubicado en `data/cafes.ts`.
* **Por qué**: Para esta fase del proyecto, el uso de un conjunto de datos local simulado permite un rendimiento inmediato, evita la necesidad de configurar bases de datos externas o APIs de terceros, y garantiza que el tipado estricto con TypeScript (`interface` / `type`) funcione de manera fluida en las rutas dinámicas y componentes.

---

## 🛠️ Justificación de Componentes y Arquitectura
* **App Router de Next.js**: Se ha empleado la estructura basada en carpetas dentro de `app/` para definir las rutas principales:
  * `/` (Dashboard / Página principal de bienvenida)
  * `/cafes` (Catálogo de cafés del mes)
  * `/cafes/[slug]` (Ficha de detalle individual dinámica con manejo de `params` asíncronos)
  * `/metodos` (Guías de extracción)
  * `/blog` (Historias de origen)
* **Server Components y Client Components**: Por defecto, las páginas de Next.js actúan como **Server Components**, lo que optimiza la carga inicial y el rendimiento de la aplicación al renderizar el catálogo y los detalles del servidor. Se han extraído elementos visuales reutilizables como la barra de navegación (`components/Navbar.tsx`) y las etiquetas de tueste (`components/EtiquetaTueste.tsx`) para mantener una arquitectura modular y limpia.

🚀 Implementación - Semana 7: Catálogo y Suscripción Interactiva
En esta fase del proyecto Tueste Norte, se ha ampliado la experiencia del usuario incorporando interactividad avanzada en el frontend y lógica del lado del servidor utilizando el App Router de Next.js.

Características Añadidas:
Catálogo de Cafés Interactivo (/cafes):

Componente de cliente (BuscadorCafes) para filtrar el catálogo en tiempo real por nombre u origen.

Tarjetas informativas con detalles de tueste, notas de cata y precios.

Server Action de Suscripción (suscribirClub):

Lógica ejecutada de forma segura en el servidor ('use server') para validar el correo electrónico del usuario y procesar la selección de su perfil de café preferido.

Simulación de latencia de red y manejo de respuestas tipadas mediante interfaces (FormState).

Formulario Dinámico con useActionState:

Componente interactivo de cliente (FormularioSuscripcion) que gestiona los estados de carga (isPending) y muestra de manera reactiva mensajes de éxito o error sin recargar la página.

🚀 Implementación - Semana 8: Autenticación, Área de Socio y Base de Datos

En esta fase final del proyecto "Club Tueste Norte", se ha integrado un sistema robusto de autenticación, persistencia de datos mediante SQLite con Drizzle ORM, y seguridad avanzada en el App Router de Next.js.

### Características Añadidas:

- **Sistema de Autenticación Completo (`better-auth`):**
  - Flujos seguros de registro (`/registro`) y acceso de socios (`/login`).
  - Control interactivo de visibilidad de contraseña (mostrar/ocultar) y campos blindados con `autoComplete="off"` y `new-password` para evitar el autocompletado intrusivo del navegador.
  - Verificación matemática anti-bots integrada en tiempo real tanto en el acceso como en el registro.

- **Persistencia de Datos y ORM (Drizzle & SQLite):**
  - Configuración de base de datos local SQLite (`sqlite.db`) gestionada mediante Drizzle ORM y sincronizada a través de `drizzle-kit push`.
  - Vinculación automática mediante ganchos en el servidor para que, al registrarse un nuevo usuario, se cree de forma automática su correspondiente fila en la tabla relacional `clientes`, asignándole un número de socio único.

- **Protección de Rutas y Sesiones:**
  - Área privada de socio (`/club/perfil`) protegida directamente desde el servidor validando la sesión activa (`auth.api.getSession`), con redirección automática a `/login` si el usuario no está autenticado.
  - Barra de navegación dinámica adaptada al estado de sesión (mostrando el nombre del socio y el botón de acceso o perfil) y componente dedicado de cierre de sesión (`BotonCerrarSesion`).
  - Resolución de los flujos dinámicos de Next.js optimizados para rutas privadas mediante directivas de control de renderizado.
