# 🎮 GameZone — Encuesta de Videojuegos

Aplicación móvil y web desarrollada con **Ionic + Angular (Standalone)** y backend en **Supabase**. Permite registrar encuestas sobre hábitos de videojuegos, gestionar un catálogo de gadgets tecnológicos y visualizar estadísticas en tiempo real.

---

## 📋 Tabla de contenidos

- [Descripción general](#descripción-general)
- [Tecnologías utilizadas](#tecnologías-utilizadas)
- [Funcionalidades](#funcionalidades)
- [Estructura del proyecto](#estructura-del-proyecto)
- [Instalación y configuración](#instalación-y-configuración)
- [Variables de entorno](#variables-de-entorno)
- [Uso de la aplicación](#uso-de-la-aplicación)
- [Uso de Inteligencia Artificial](#uso-de-inteligencia-artificial)
- [APIs externas](#apis-externas)

---

## Descripción general

GameZone es una PWA (Progressive Web App) desarrollada como proyecto académico. Su propósito principal es recolectar y analizar encuestas sobre videojuegos: plataformas preferidas, géneros, títulos más jugados y perfil del encuestado. Adicionalmente incluye un módulo de catálogo de gadgets tecnológicos con soporte multimedia (imagen y audio).

La autenticación está manejada completamente por Supabase Auth, y todos los datos se almacenan en la nube (Supabase Database + Storage), lo que permite acceso desde cualquier dispositivo.

---

## Tecnologías utilizadas

| Tecnología | Versión | Uso |
|---|---|---|
| Angular | 20 | Framework principal (componentes standalone) |
| Ionic Framework | 8 | UI components y navegación móvil |
| Capacitor | 8 | Compilación nativa Android |
| Supabase | 2.x | Base de datos, autenticación y almacenamiento |
| RAWG Video Games API | — | Búsqueda y autocompletado de videojuegos |
| TypeScript | 5.9 | Lenguaje principal |
| RxJS | 7.8 | Manejo reactivo de estados y sesión |

---

### ICONO

<img width="1024" height="1024" alt="image" src="https://github.com/user-attachments/assets/db1af0ad-7bea-4c80-bd1a-fba5eb2b9185" />


### SPLASH SCREEN

<img width="1024" height="1024" alt="image" src="https://github.com/user-attachments/assets/18e308fe-8729-4a17-acb1-4fd053513325" />



## Funcionalidades

### Autenticación
- Registro e inicio de sesión con correo y contraseña (Supabase Auth)
- Guard de ruta (`authGuard`) que protege todas las páginas privadas
- Sesión persistente con `BehaviorSubject` reactivo
- Toggle para mostrar/ocultar contraseña en el formulario de login

### Módulo de Encuestas
- **Listado** de encuestas propias con cards visuales
- **Crear / Editar** encuesta con los campos: alias, edad, rol, videojuego, plataforma, género, comentario
- **Búsqueda automática de videojuego** mediante la API de RAWG — autocompleta plataforma y género
- **Captura de ubicación GPS** con geocodificación inversa (Nominatim / OpenStreetMap)
- **Subida de imagen** desde galería con preview local inmediato
- **Eliminar** encuesta con confirmación
- **Vista de detalle** por encuesta

### Dashboard / Estadísticas
- Gráficos de distribución por plataforma, género y rol (barras con porcentaje)
- Top 8 juegos más registrados
- Contadores: registros de hoy, juegos únicos, plataformas únicas
- Buscador en tiempo real sobre todas las encuestas
- Acceso a detalle individual desde la tabla

### Módulo de Gadgets
- CRUD completo: crear, listar, editar, eliminar gadgets tecnológicos
- Campos: nombre, marca, precio, stock, categoría, descripción
- Subida de **imagen** (bucket `gadgets-imagenes`) y **audio** (bucket `gadgets-audios`)
- Vista de detalle con reproductor de audio integrado

---

## Estructura del proyecto

```
src/
├── app/
│   ├── guards/
│   │   └── auth.guard.ts           # Protección de rutas privadas
│   ├── pages/
│   │   ├── bienvenida/             # Pantalla de inicio con acceso a login/registro y QR
│   │   ├── login/                  # Login y registro de usuario
│   │   ├── encuestas/              # Listado de encuestas
│   │   ├── encuesta-form/          # Crear / editar encuesta
│   │   ├── encuesta-detalle/       # Detalle de una encuesta
│   │   ├── dashboard/              # Estadísticas y gráficos
│   │   ├── gadgets/                # Listado de gadgets
│   │   ├── gadget-form/            # Crear / editar gadget
│   │   └── gadget-detalle/         # Detalle de un gadget
│   ├── services/
│   │   ├── supabase.service.ts     # Autenticación y estado de sesión reactivo
│   │   ├── encuesta.service.ts     # CRUD encuestas + subida de imagen + GPS
│   │   ├── gadgets.ts              # CRUD gadgets + subida imagen/audio
│   │   └── rawg.service.ts         # Integración con RAWG API (videojuegos)
│   ├── app.routes.ts               # Definición de rutas con lazy loading
│   └── app.component.ts
├── environments/
│   ├── environment.ts              # Configuración desarrollo (Supabase keys)
│   └── environment.prod.ts         # Configuración producción
└── assets/
    ├── icons/                      # Íconos PWA en múltiples resoluciones
    └── qr.png                      # QR de acceso a la app desplegada
```

---

## Instalación y configuración

### Requisitos previos

- Node.js 18 o superior
- npm 9 o superior
- Angular CLI 20: `npm install -g @angular/cli`
- Ionic CLI: `npm install -g @ionic/cli`

### Pasos

```bash
# 1. Clonar el repositorio
git clone https://github.com/tu-usuario/gamezone.git
cd gamezone

# 2. Instalar dependencias
npm install

# 3. Configurar variables de entorno (ver sección siguiente)

# 4. Ejecutar en modo desarrollo
ionic serve
# o bien:
ng serve
```

### Compilar para Android

```bash
# Construir la app
ionic build

# Sincronizar con Capacitor
npx cap sync android

# Abrir en Android Studio
npx cap open android
```

---

## Variables de entorno

Edita el archivo `src/environments/environment.ts` con tus propias credenciales:

```typescript
export const environment = {
  production: false,
  supabaseUrl: 'TU_SUPABASE_URL',
  supabaseKey: 'TU_SUPABASE_ANON_KEY'
};
```

> ⚠️ **Importante:** No subas tus claves reales a un repositorio público. Agrega `src/environments/environment.ts` a tu `.gitignore` si el proyecto es público, y usa variables de entorno del servidor en producción.

### Configuración en Supabase

Se necesitan las siguientes tablas y buckets:

**Tablas** (Supabase Database):
- `encuestas` — con columnas: `id`, `alias`, `edad`, `rol`, `videojuego`, `plataforma`, `genero`, `comentario`, `latitud`, `longitud`, `lugar`, `fecha_hora`, `imagen_url`, `user_id`
- `gadgets` — con columnas: `id`, `nombre`, `marca`, `precio`, `stock`, `categoria`, `descripcion`, `imagen_url`, `video_url`, `audio_url`

**Storage buckets**:
- `encuestas-imagenes` — público
- `gadgets-imagenes` — público
- `gadgets-audios` — público

**RAWG API Key** (`src/app/services/rawg.service.ts`):
Reemplaza el valor de `API_KEY` con tu propia clave gratuita obtenida en [rawg.io/apidocs](https://rawg.io/apidocs).

---

## Uso de la aplicación

1. **Bienvenida** — pantalla inicial con opciones de iniciar sesión, registrarse o escanear el QR de la app
2. **Login / Registro** — formulario con validación, manejo de errores traducidos al español y toggle de contraseña
3. **Encuestas** — lista de tus encuestas registradas; botón `+` para nueva, iconos para editar/eliminar
4. **Nueva encuesta** — completa los campos; usa el botón 🔍 para autocompletar datos del videojuego desde RAWG, 📍 para capturar tu ubicación y 🖼 para subir una foto desde la galería
5. **Dashboard** — accede desde el ícono de estadísticas; visualiza distribuciones, usa el buscador para filtrar registros
6. **Gadgets** — catálogo independiente de gadgets tecnológicos con soporte de imagen y audio

---

## Uso de Inteligencia Artificial

Este proyecto utilizó **Claude (Anthropic)** como asistente de desarrollo a lo largo de todo el ciclo de vida del proyecto. A continuación se detalla de qué forma se empleó:

### Áreas donde se usó IA

**Diagnóstico y corrección de bugs**
- Identificación de un *race condition* entre el login de Supabase y el `authGuard` de Angular: la sesión no se propagaba al `BehaviorSubject` antes de que el guard evaluara el acceso, haciendo que el usuario viera la pantalla de bienvenida pero no avanzara. La IA analizó el flujo completo y propuso agregar `waitForSession()` con timeout para esperar la confirmación de sesión antes de navegar.
- Corrección del problema de imágenes que no aparecían en las cards al volver del formulario: la IA identificó que faltaba el hook `ionViewWillEnter()` (Angular reutiliza el componente cacheado y `ngOnInit` no se re-ejecuta), y que el CDN de Supabase Storage cacheaba las imágenes. La solución combinó recarga en `ionViewWillEnter` + `cacheControl: '0'` en el upload + parámetro `?t=timestamp` en la URL.
- Corrección del toggle de mostrar/ocultar contraseña: `ion-input` de Ionic es un web component que no propaga cambios dinámicos en el atributo `[type]`, por lo que se reemplazó por un `<input>` nativo con estilos equivalentes.

**Mejoras de robustez**
- Adición de `timeout(5000)` + `catchError` en el `authGuard` y en `waitForSession()` para evitar que la app se congele indefinidamente si Supabase no responde.
- Adición de `try/catch` y mensajes de error con toast en `gadgets.page.ts` (la página no manejaba errores de red al cargar o eliminar).
- Limpieza correcta del estado `tipoMensaje` en `toggleModo()` del login para evitar estados residuales visuales.

**Revisión de arquitectura**
- La IA revisó el flujo completo de autenticación (servicio → guard → páginas) y detectó que el `logout()` en algunas páginas no redirigía al usuario, dejándolo en rutas protegidas.

### Criterio de uso

La IA se utilizó como herramienta de apoyo técnico para acelerar la detección de errores sutiles (especialmente los relacionados con asincronía, ciclo de vida de componentes Ionic y comportamiento de CDN), no como generador automático de código. Toda implementación fue revisada, comprendida y adaptada manualmente antes de integrarse al proyecto.

---

## APIs externas

### Supabase
- Autenticación de usuarios (email + password)
- Base de datos PostgreSQL en la nube
- Storage para imágenes y audios
- Documentación: [supabase.com/docs](https://supabase.com/docs)

### RAWG Video Games Database
- Búsqueda de videojuegos por nombre
- Retorna: plataformas, géneros, rating, imagen de portada
- API gratuita con registro: [rawg.io/apidocs](https://rawg.io/apidocs)
- Límite gratuito: 20,000 requests/mes

### Nominatim / OpenStreetMap
- Geocodificación inversa (coordenadas → nombre de lugar)
- Sin API key requerida
- Documentación: [nominatim.org](https://nominatim.org)

---

## Licencia

Proyecto académico — uso educativo.
