/* Módulo 12 · MERN lección 3 · Frontend base y landing page responsiva */
(window.CURSO_MODULOS = window.CURSO_MODULOS || []).push({
  id: 'mern3',
  num: 12,
  sesion: 'mern',
  leccion: 'mern-03',
  titulo: 'Frontend base y landing page responsiva',
  corto: 'Frontend y landing',
  icono: 'layout-template',
  color: '#B45309',
  descripcion: 'Cliente con Vite, Tailwind v4 y Lucide; routing y layout; cliente HTTP con manejo de errores; hook useProducts con estado discriminado y una landing con skeletons, estados vacío y error.',
  slides: [
    // ------------------------------------------------------------------
    {
      id: 'mern3s1',
      titulo: 'Crear el cliente con Vite, Tailwind y Lucide',
      subtitulo: 'Levantamos el frontend de «Café Origen Huila» junto a la API de las lecciones 1 y 2. Al terminar tendrás el cliente en el puerto 5173 hablando con el servidor del 4000 sin pelear con CORS.',
      conceptos: {
        titulo: 'Lo esencial en 4 ideas',
        items: [
          '<strong>Vite</strong> es el servidor de desarrollo y el empaquetador: arranca en milisegundos y recarga al guardar.',
          '<strong>Proxy de desarrollo:</strong> el navegador llama a <code>/api/...</code> en el 5173 y Vite reenvía la petición al 4000. Para el navegador es el mismo origen, así que no hay CORS.',
          '<strong>Tokens de marca en <code>@theme</code>:</strong> color y tipografía se definen una vez y Tailwind v4 genera las clases (<code>bg-crema</code>, <code>text-grano</code>).',
          '<strong>Variables <code>VITE_</code> son públicas:</strong> terminan dentro del JavaScript que descarga cualquier visitante. Nunca llevan secretos.'
        ]
      },
      pasos: [
        {
          titulo: 'Crear el proyecto e instalar dependencias',
          corto: 'Crear proyecto',
          texto: '<p>Desde la raíz del monorepo <code>cafe-origen-huila/</code> (donde ya vive <code>server/</code>) crea la carpeta <code>client/</code>. Instalamos el router, los iconos Lucide y Tailwind con su plugin oficial para Vite.</p><p><strong>Verifica:</strong> al final, <code>client/package.json</code> debe listar <code>react-router-dom</code>, <code>lucide-react</code>, <code>tailwindcss</code> y <code>@tailwindcss/vite</code>.</p>',
          archivo: 'Terminal (PowerShell) · raíz del monorepo',
          lenguaje: 'bash',
          codigo: `npm create vite@latest client -- --template react
cd client
npm i
npm i react-router-dom lucide-react
npm i tailwindcss @tailwindcss/vite`
        },
        {
          titulo: 'vite.config.js: plugin de Tailwind y proxy a la API',
          corto: 'vite.config.js',
          texto: '<p>El plugin <code>tailwindcss()</code> procesa tus clases. El bloque <code>server.proxy</code> reenvía todo lo que empiece por <code>/api</code> a Express. Así en desarrollo no configuras CORS: el navegador cree que habla con el mismo origen.</p><p>Reinicia <code>npm run dev</code> cada vez que cambies este archivo.</p>',
          archivo: 'client/vite.config.js',
          lenguaje: 'js',
          codigo: `import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    proxy: {
      // /api/products -> http://localhost:4000/api/products
      '/api': {
        target: 'http://localhost:4000',
        changeOrigin: true,
      },
    },
  },
});`,
          resaltar: '6,10-14'
        },
        {
          titulo: 'index.css: Tailwind y tokens de marca',
          corto: 'Tokens @theme',
          texto: '<p>En Tailwind v4 no hay <code>tailwind.config.js</code>: los tokens viven en CSS dentro de <code>@theme</code>. Cada variable <code>--color-*</code> se convierte en clases de color y <code>--font-*</code> en familias tipográficas.</p><p>La marca sale del producto: grano tostado, crema de fondo, cereza como único acento de acción y verde hoja para estados positivos. Fraunces da carácter a los títulos y Plus Jakarta Sans mantiene el texto legible.</p>',
          archivo: 'client/src/index.css',
          lenguaje: 'css',
          codigo: `@import "tailwindcss";

@theme {
  --color-grano: #2B1A12;
  --color-crema: #F6EFE6;
  --color-cereza: #B3261E;
  --color-hoja: #3F6B3A;

  --font-display: "Fraunces", Georgia, serif;
  --font-sans: "Plus Jakarta Sans", system-ui, sans-serif;
}

@layer base {
  body {
    @apply bg-crema font-sans text-grano antialiased;
  }
  h1, h2, h3 {
    @apply font-display;
  }
  /* Foco visible y consistente para teclado */
  :focus-visible {
    outline: 2px solid var(--color-cereza);
    outline-offset: 2px;
  }
}`
        },
        {
          titulo: 'Cargar las tipografías y limpiar la plantilla',
          corto: 'index.html y limpieza',
          texto: '<p>Añade las fuentes en el <code>&lt;head&gt;</code>, pon <code>lang="es"</code> y un título propio. Luego borra lo que trae la plantilla de Vite: <code>App.css</code>, <code>assets/react.svg</code> y el contenido de <code>App.jsx</code> (lo reescribimos en la siguiente slide).</p>',
          archivo: 'client/index.html',
          lenguaje: 'html',
          codigo: `<!doctype html>
<html lang="es">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Café Origen Huila · Café de productores del Huila</title>
    <meta name="description" content="Café de especialidad directo de fincas del Huila." />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link
      href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,600;9..144,700&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap"
      rel="stylesheet"
    />
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>`
        },
        {
          titulo: 'Estructura de carpetas y .env.example',
          corto: 'Estructura y .env',
          texto: '<p>Organizamos por responsabilidad: <code>components/ui</code> (piezas genéricas), <code>components/layout</code> (navbar, footer), <code>features/products</code> (todo lo del catálogo junto), <code>pages</code>, <code>lib</code> (utilidades) y <code>hooks</code>.</p><p>El archivo <code>.env.example</code> se sube a Git; el real (<code>.env.local</code>) no. <strong>Todo lo que empiece por <code>VITE_</code> es público</strong>: cualquiera lo lee en DevTools → Sources. Aquí solo va la URL de la API, y vacía para usar el proxy en desarrollo. Contraseñas, llaves y cadenas de conexión de la base de datos viven solo en el servidor.</p>',
          archivo: 'Terminal (PowerShell) · dentro de client/',
          lenguaje: 'bash',
          codigo: `mkdir src/components/ui, src/components/layout, src/features/products, src/pages, src/lib, src/hooks
Remove-Item src/App.css, src/assets/react.svg

# .env.example (se versiona; sin secretos)
Set-Content .env.example "# Vacío en desarrollo: se usa el proxy de Vite (/api)\`nVITE_API_URL="`
        }
      ],
      comparar: {
        mal: {
          titulo: 'URL fija en el código',
          archivo: 'client/src/features/products/api.js',
          codigo: `// Origen distinto (4000) -> el navegador exige CORS
// y la URL queda pegada al código: en producción se rompe.
export function getProducts() {
  return fetch('http://localhost:4000/api/products')
    .then((res) => res.json());
}`,
          explica: 'Al llamar a otro origen necesitas configurar CORS en Express, y la dirección queda fija en el código: al publicar, cada cambio de dominio obliga a editar archivos.'
        },
        bien: {
          titulo: 'Ruta relativa + proxy + variable pública',
          archivo: 'client/src/lib/api.js',
          codigo: `// VITE_API_URL vacío en desarrollo -> '/api/products' pasa por el proxy.
// En producción se define con la URL pública de la API (dato público).
const BASE_URL = import.meta.env.VITE_API_URL ?? '';

export function getProducts() {
  return fetch(BASE_URL + '/api/products').then((res) => res.json());
}`,
          explica: 'El navegador habla con su mismo origen, no hay CORS en desarrollo, y la URL cambia por entorno sin tocar el código. Recuerda: lo que va en VITE_ es público.'
        }
      },
      nota: {
        tipo: 'seguridad',
        titulo: 'El proxy es solo para desarrollo',
        texto: 'El proxy de Vite no existe en producción. Allí el cliente y la API se publican bajo el mismo dominio (por ejemplo con un proxy inverso) o configuras CORS en Express con una lista exacta de orígenes y <code>credentials: true</code>; nunca con <code>*</code>. Y recuerda: un valor privado (llave, clave de base de datos) en una variable <code>VITE_</code> queda legible para cualquier visitante.'
      }
    },
    // ------------------------------------------------------------------
    {
      id: 'mern3s2',
      titulo: 'Routing, layout y componentes base',
      subtitulo: 'Montamos el esqueleto navegable: rutas, una barra de navegación accesible en móvil, el pie de página y las piezas reutilizables Button y Skeleton.',
      conceptos: {
        titulo: 'Lo esencial en 4 ideas',
        items: [
          '<strong>BrowserRouter</strong> envuelve la app una sola vez en <code>main.jsx</code>; <code>Routes</code> y <code>Route</code> deciden qué página dibujar según la URL.',
          '<strong>Menú móvil accesible:</strong> un <code>&lt;button&gt;</code> real con <code>aria-expanded</code> y <code>aria-controls</code>, que además se cierra con <kbd>Escape</kbd>.',
          '<strong>Button con variantes</strong> (primary, secondary, ghost) y foco visible: una sola fuente de verdad para todos los botones.',
          '<strong>Skeleton primitivo:</strong> un bloque con <code>animate-pulse</code> que respeta <code>motion-reduce</code>. Cada componente compondrá su propio skeleton con él.'
        ]
      },
      pasos: [
        {
          titulo: 'main.jsx y App con rutas',
          corto: 'Rutas',
          texto: '<p><code>BrowserRouter</code> va en <code>main.jsx</code>. En <code>App</code> declaramos las rutas dentro de un layout común (Navbar + contenido + Footer). Las rutas <code>/login</code>, <code>/registro</code> y <code>/recuperar</code> aún no tienen lógica: usan una página «próximamente» real, con título, explicación y camino de regreso, no un texto suelto.</p>',
          archivo: 'client/src/main.jsx · client/src/App.jsx',
          lenguaje: 'jsx',
          codigo: `// ---------- main.jsx ----------
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.jsx';
import './index.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
);

// ---------- App.jsx ----------
import { Routes, Route } from 'react-router-dom';
import Navbar from './components/layout/Navbar.jsx';
import Footer from './components/layout/Footer.jsx';
import HomePage from './pages/HomePage.jsx';
import ComingSoonPage from './pages/ComingSoonPage.jsx';

export default function App() {
  return (
    <div className="flex min-h-dvh flex-col">
      <a
        href="#contenido"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-grano focus:px-4 focus:py-2 focus:text-crema"
      >
        Saltar al contenido
      </a>
      <Navbar />
      <main id="contenido" className="flex-1">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route
            path="/login"
            element={<ComingSoonPage titulo="Iniciar sesión" detalle="Estamos terminando el acceso para clientes. Mientras tanto puedes explorar el catálogo." />}
          />
          <Route
            path="/registro"
            element={<ComingSoonPage titulo="Crear cuenta" detalle="El registro se habilita en la próxima lección, junto con la autenticación." />}
          />
          <Route
            path="/recuperar"
            element={<ComingSoonPage titulo="Recuperar contraseña" detalle="Pronto podrás restablecer tu contraseña desde aquí." />}
          />
          <Route
            path="*"
            element={<ComingSoonPage titulo="Página no encontrada" detalle="La dirección que escribiste no existe en nuestra tienda." />}
          />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}`
        },
        {
          titulo: 'Utilidad cn y componente Button',
          corto: 'cn y Button',
          texto: '<p><code>cn</code> une clases ignorando los valores vacíos. <code>Button</code> define las tres variantes en un objeto; exporta también <code>buttonClasses</code> para aplicar el mismo estilo a un enlace (<code>&lt;a&gt;</code> o <code>&lt;Link&gt;</code>), porque navegar no es lo mismo que ejecutar una acción y cada cosa debe usar su etiqueta correcta.</p><p>El foco visible lo da la regla global de <code>:focus-visible</code> que pusimos en <code>index.css</code>.</p>',
          archivo: 'client/src/lib/cn.js · client/src/components/ui/Button.jsx',
          lenguaje: 'jsx',
          codigo: `// ---------- lib/cn.js ----------
export function cn(...clases) {
  return clases.filter(Boolean).join(' ');
}

// ---------- components/ui/Button.jsx ----------
import { cn } from '../../lib/cn.js';

const base =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-5 text-sm font-semibold transition-colors duration-200 ease-in-out motion-reduce:transition-none disabled:cursor-not-allowed disabled:opacity-60';

const variantes = {
  primary: 'bg-cereza text-white hover:bg-[#8F1D17]',
  secondary: 'border border-grano/30 bg-transparent text-grano hover:bg-grano/5',
  ghost: 'bg-transparent text-grano hover:bg-grano/10',
};

export function buttonClasses(variant = 'primary', className) {
  return cn(base, variantes[variant], className);
}

export default function Button({ variant = 'primary', className, type = 'button', ...props }) {
  return <button type={type} className={buttonClasses(variant, className)} {...props} />;
}`
        },
        {
          titulo: 'Skeleton: la primitiva de carga',
          corto: 'Skeleton',
          texto: '<p>Un bloque que pulsa suavemente. Es <code>aria-hidden</code> porque no aporta información a un lector de pantalla; el contenedor que carga anunciará «Cargando…» con <code>aria-busy</code> (lo verás en la slide 4). <code>motion-reduce:animate-none</code> respeta a quien pidió menos animación en su sistema.</p><p>Importante: esta primitiva <strong>no</strong> es «el skeleton de la app». Cada componente (ProductCard, una tabla, un formulario) construye el suyo con estas piezas, copiando su geometría.</p>',
          archivo: 'client/src/components/ui/Skeleton.jsx',
          lenguaje: 'jsx',
          codigo: `import { cn } from '../../lib/cn.js';

export default function Skeleton({ className }) {
  return (
    <div
      aria-hidden="true"
      className={cn('animate-pulse rounded-md bg-grano/10 motion-reduce:animate-none', className)}
    />
  );
}`
        },
        {
          titulo: 'Navbar responsivo con menú móvil accesible',
          corto: 'Navbar',
          texto: '<p>En móvil el menú está colapsado detrás de un botón. Puntos de accesibilidad: <code>aria-expanded</code> refleja el estado, <code>aria-controls</code> apunta al menú, el botón tiene <code>aria-label</code> (solo trae icono) y <kbd>Escape</kbd> cierra y devuelve el foco al botón. Los iconos <code>Menu</code>, <code>X</code>, <code>Coffee</code> y <code>User</code> son de Lucide y decorativos (<code>aria-hidden</code>).</p>',
          archivo: 'client/src/components/layout/Navbar.jsx',
          lenguaje: 'jsx',
          codigo: `import { useEffect, useId, useRef, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Coffee, Menu, User, X } from 'lucide-react';
import { cn } from '../../lib/cn.js';

const enlaces = [
  { to: '/', label: 'Inicio', end: true },
  { to: '/#catalogo', label: 'Catálogo' },
];

export default function Navbar() {
  const [abierto, setAbierto] = useState(false);
  const botonRef = useRef(null);
  const menuId = useId();

  useEffect(() => {
    if (!abierto) return undefined;
    function alPulsar(e) {
      if (e.key === 'Escape') {
        setAbierto(false);
        botonRef.current?.focus();
      }
    }
    document.addEventListener('keydown', alPulsar);
    return () => document.removeEventListener('keydown', alPulsar);
  }, [abierto]);

  const cerrar = () => setAbierto(false);

  return (
    <header className="sticky top-0 z-40 border-b border-grano/10 bg-crema">
      <nav aria-label="Principal" className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <Link to="/" className="flex items-center gap-2 font-display text-lg font-bold" onClick={cerrar}>
          <Coffee size={20} aria-hidden="true" className="text-cereza" />
          Café Origen Huila
        </Link>

        {/* Escritorio */}
        <ul className="hidden items-center gap-6 md:flex">
          {enlaces.map((e) => (
            <li key={e.label}>
              <NavLink to={e.to} end={e.end} className="text-sm font-medium hover:text-cereza">
                {e.label}
              </NavLink>
            </li>
          ))}
          <li>
            <Link to="/login" className="inline-flex items-center gap-2 text-sm font-semibold hover:text-cereza">
              <User size={18} aria-hidden="true" />
              Ingresar
            </Link>
          </li>
        </ul>

        {/* Botón móvil */}
        <button
          ref={botonRef}
          type="button"
          className="inline-flex size-11 items-center justify-center rounded-lg hover:bg-grano/10 md:hidden"
          aria-label={abierto ? 'Cerrar menú' : 'Abrir menú'}
          aria-expanded={abierto}
          aria-controls={menuId}
          onClick={() => setAbierto((v) => !v)}
        >
          {abierto ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
        </button>
      </nav>

      {/* Menú móvil */}
      <ul
        id={menuId}
        className={cn('border-t border-grano/10 bg-crema px-4 py-2 md:hidden', !abierto && 'hidden')}
      >
        {enlaces.map((e) => (
          <li key={e.label}>
            <NavLink to={e.to} end={e.end} onClick={cerrar} className="block min-h-11 py-3 text-sm font-medium">
              {e.label}
            </NavLink>
          </li>
        ))}
        <li>
          <Link to="/login" onClick={cerrar} className="flex min-h-11 items-center gap-2 py-3 text-sm font-semibold">
            <User size={18} aria-hidden="true" />
            Ingresar
          </Link>
        </li>
      </ul>
    </header>
  );
}`
        },
        {
          titulo: 'Footer y página «próximamente»',
          corto: 'Footer y página',
          texto: '<p>El pie de página es sobrio: marca, origen y navegación. La página «próximamente» le dice al usuario qué pasa y le ofrece volver al catálogo, que es la acción útil; así una ruta a medias no se siente rota.</p>',
          archivo: 'client/src/components/layout/Footer.jsx · client/src/pages/ComingSoonPage.jsx',
          lenguaje: 'jsx',
          codigo: `// ---------- components/layout/Footer.jsx ----------
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="bg-grano text-crema">
      <div className="mx-auto grid max-w-6xl gap-6 px-4 py-10 sm:grid-cols-2">
        <div>
          <p className="font-display text-lg font-bold">Café Origen Huila</p>
          <p className="mt-2 max-w-sm text-sm text-crema/80">
            Café de productores del Huila, tostado en lotes y enviado a tu casa.
          </p>
        </div>
        <ul className="space-y-2 text-sm sm:justify-self-end">
          <li><Link to="/" className="hover:underline">Inicio</Link></li>
          <li><Link to="/login" className="hover:underline">Iniciar sesión</Link></li>
          <li><Link to="/registro" className="hover:underline">Crear cuenta</Link></li>
        </ul>
      </div>
      <p className="border-t border-crema/15 px-4 py-4 text-center text-xs text-crema/70">
        Proyecto de formación SENA · ADSO
      </p>
    </footer>
  );
}

// ---------- pages/ComingSoonPage.jsx ----------
import { Link } from 'react-router-dom';
import { buttonClasses } from '../components/ui/Button.jsx';

export default function ComingSoonPage({ titulo, detalle }) {
  return (
    <section className="mx-auto max-w-2xl px-4 py-20">
      <p className="text-sm font-semibold uppercase tracking-wide text-cereza">Próximamente</p>
      <h1 className="mt-2 text-3xl font-bold sm:text-4xl">{titulo}</h1>
      <p className="mt-4 text-base text-grano/80">{detalle}</p>
      <Link to="/" className={buttonClasses('primary', 'mt-8')}>
        Volver al catálogo
      </Link>
    </section>
  );
}`
        }
      ],
      nota: {
        tipo: 'tip',
        titulo: 'Probar con teclado',
        texto: 'Antes de seguir: en 360px abre el menú con <kbd>Tab</kbd> + <kbd>Enter</kbd>, recórrelo con <kbd>Tab</kbd> y ciérralo con <kbd>Escape</kbd>. Si el foco se pierde o no se ve, hay un bug de accesibilidad.'
      }
    },
    // ------------------------------------------------------------------
    {
      id: 'mern3s3',
      titulo: 'Consumir la API: cliente HTTP y hook useProducts',
      subtitulo: 'Centralizamos las llamadas en <code>lib/api.js</code>, traducimos los errores del servidor a una clase propia y encapsulamos la carga del catálogo en un hook con estados claros.',
      conceptos: {
        titulo: 'Lo esencial en 4 ideas',
        items: [
          '<strong>Un solo cliente HTTP:</strong> ningún componente llama a <code>fetch</code> directamente. Así el manejo de errores y las cookies (<code>credentials: \'include\'</code>) se escriben una vez.',
          '<strong>ApiError</strong> lee <code>statusCode</code>, <code>message</code>, <code>code</code> y <code>fieldErrors</code> de la respuesta. Si es un 5xx muestra un mensaje genérico propio: nunca el texto crudo del servidor.',
          '<strong>Estado discriminado:</strong> <code>status</code> es <code>loading</code>, <code>success</code>, <code>empty</code> o <code>error</code>; la UI hace un <code>switch</code> sobre él y es imposible mostrar «cargando» y «error» a la vez.',
          '<strong>Cleanup con AbortController:</strong> al cambiar la búsqueda o desmontar, se cancela la petición anterior para que una respuesta lenta no pise a una más reciente.'
        ]
      },
      pasos: [
        {
          titulo: 'lib/api.js: fetch, ApiError y AbortSignal',
          corto: 'Cliente HTTP',
          texto: '<p>El servidor responde los errores con <code>{ success:false, statusCode, error, message, code, timestamp, path, fieldErrors? }</code>. <code>ApiError</code> conserva solo lo que la UI necesita. Si el servidor falla (5xx) o no hay red, el mensaje es uno nuestro: el texto del servidor podría revelar detalles internos y, además, al usuario no le sirve.</p><p>Con <code>VITE_API_URL</code> vacío las rutas son relativas (<code>/api/...</code>) y pasan por el proxy de Vite.</p>',
          archivo: 'client/src/lib/api.js',
          lenguaje: 'js',
          codigo: `const BASE_URL = import.meta.env.VITE_API_URL ?? '';

const MENSAJE_SERVIDOR = 'Tuvimos un problema en el servidor. Intenta de nuevo en unos minutos.';
const MENSAJE_RED = 'No pudimos conectar con la tienda. Revisa tu conexión e intenta de nuevo.';
const MENSAJE_GENERICO = 'No pudimos completar la solicitud.';

export class ApiError extends Error {
  constructor({ status = 0, code = 'UNKNOWN', message = MENSAJE_GENERICO, fieldErrors } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.fieldErrors = fieldErrors ?? null;
  }
}

async function parsearError(res) {
  const cuerpo = await res.json().catch(() => null);
  const status = typeof cuerpo?.statusCode === 'number' ? cuerpo.statusCode : res.status;

  // 5xx: jamás mostramos el texto del servidor
  const message =
    status >= 500
      ? MENSAJE_SERVIDOR
      : typeof cuerpo?.message === 'string'
        ? cuerpo.message
        : MENSAJE_GENERICO;

  return new ApiError({
    status,
    code: typeof cuerpo?.code === 'string' ? cuerpo.code : 'UNKNOWN',
    message,
    fieldErrors: status < 500 ? cuerpo?.fieldErrors : undefined,
  });
}

export async function apiFetch(path, { signal, ...opciones } = {}) {
  let res;
  try {
    res = await fetch(\`\${BASE_URL}\${path}\`, {
      credentials: 'include',
      headers: { Accept: 'application/json', ...opciones.headers },
      ...opciones,
      signal,
    });
  } catch (err) {
    if (err.name === 'AbortError') throw err; // cancelación: no es un error de red
    throw new ApiError({ status: 0, code: 'NETWORK_ERROR', message: MENSAJE_RED });
  }
  if (!res.ok) throw await parsearError(res);
  return res.json();
}

// features/products/api.js
export function getProducts({ q = '', cursor = null, limit = 12, signal } = {}) {
  const params = new URLSearchParams({ limit: String(limit) });
  if (q.trim()) params.set('q', q.trim());
  if (cursor) params.set('cursor', cursor);
  return apiFetch(\`/api/products?\${params.toString()}\`, { signal });
}`
        },
        {
          titulo: 'Un debounce reutilizable',
          corto: 'useDebouncedValue',
          texto: '<p>Si lanzas una petición por cada tecla, saturas la API. <code>useDebouncedValue</code> devuelve el valor solo después de que el usuario dejó de escribir un momento. Fíjate en el <code>return</code> del efecto: cancela el temporizador pendiente (otro cleanup).</p>',
          archivo: 'client/src/hooks/useDebouncedValue.js',
          lenguaje: 'js',
          codigo: `import { useEffect, useState } from 'react';

export default function useDebouncedValue(valor, retrasoMs = 350) {
  const [debounced, setDebounced] = useState(valor);

  useEffect(() => {
    const id = setTimeout(() => setDebounced(valor), retrasoMs);
    return () => clearTimeout(id);
  }, [valor, retrasoMs]);

  return debounced;
}`
        },
        {
          titulo: 'useProducts: estado discriminado y cancelación',
          corto: 'useProducts',
          texto: '<p>El hook expone <code>status</code>, <code>items</code>, <code>error</code>, <code>reintentar</code>, <code>cargarMas</code> y banderas para la paginación. Reglas que cumple:</p><ul><li>Cada efecto crea su <code>AbortController</code> y lo cancela en el cleanup.</li><li>Un <code>AbortError</code> se ignora: no es un fallo, es una petición reemplazada.</li><li>«Cargar más» <strong>añade</strong> al listado (<code>[...prev.items, ...pagina.data]</code>), nunca lo reemplaza.</li><li>Al buscar de nuevo se conserva el contenido anterior con un indicador sutil (<code>actualizando</code>) en lugar de volver al skeleton.</li></ul>',
          archivo: 'client/src/features/products/useProducts.js',
          lenguaje: 'js',
          codigo: `import { useCallback, useEffect, useRef, useState } from 'react';
import { ApiError } from '../../lib/api.js';
import useDebouncedValue from '../../hooks/useDebouncedValue.js';
import { getProducts } from './api.js';

const INICIAL = { status: 'loading', items: [], nextCursor: null, error: null };

export default function useProducts(busqueda = '') {
  const q = useDebouncedValue(busqueda, 350);
  const [estado, setEstado] = useState(INICIAL);
  const [actualizando, setActualizando] = useState(false);
  const [cargandoMas, setCargandoMas] = useState(false);
  const [errorMas, setErrorMas] = useState(null);
  const [intento, setIntento] = useState(0);
  const masRef = useRef(null);

  // Primera página (y cada vez que cambia la búsqueda o se reintenta)
  useEffect(() => {
    const controller = new AbortController();
    setActualizando(true);
    setCargandoMas(false);
    setErrorMas(null);

    getProducts({ q, signal: controller.signal })
      .then(({ data, nextCursor }) => {
        setEstado(
          data.length === 0
            ? { status: 'empty', items: [], nextCursor: null, error: null }
            : { status: 'success', items: data, nextCursor, error: null },
        );
      })
      .catch((err) => {
        if (err.name === 'AbortError') return;
        const error = err instanceof ApiError ? err : new ApiError();
        setEstado({ status: 'error', items: [], nextCursor: null, error });
      })
      .finally(() => {
        if (!controller.signal.aborted) setActualizando(false);
      });

    return () => {
      controller.abort();
      masRef.current?.abort();
    };
  }, [q, intento]);

  const cargarMas = useCallback(async () => {
    if (!estado.nextCursor || cargandoMas) return;
    const controller = new AbortController();
    masRef.current = controller;
    setCargandoMas(true);
    setErrorMas(null);
    try {
      const pagina = await getProducts({ q, cursor: estado.nextCursor, signal: controller.signal });
      // Se AÑADE al listado: el usuario no pierde lo que ya veía
      setEstado((prev) => ({
        ...prev,
        items: [...prev.items, ...pagina.data],
        nextCursor: pagina.nextCursor,
      }));
    } catch (err) {
      if (err.name === 'AbortError') return;
      setErrorMas(err instanceof ApiError ? err : new ApiError());
    } finally {
      if (!controller.signal.aborted) setCargandoMas(false);
    }
  }, [q, estado.nextCursor, cargandoMas]);

  const reintentar = useCallback(() => {
    setEstado(INICIAL);
    setIntento((n) => n + 1);
  }, []);

  return {
    status: estado.status, // 'loading' | 'success' | 'empty' | 'error'
    items: estado.items,
    error: estado.error,
    hayMas: estado.nextCursor !== null,
    actualizando,
    cargandoMas,
    errorMas,
    cargarMas,
    reintentar,
  };
}`
        },
        {
          titulo: 'Cómo se usa desde un componente',
          corto: 'Uso del hook',
          texto: '<p>El componente solo decide qué dibujar según <code>status</code>. No sabe nada de <code>fetch</code>, cursores ni cancelaciones. Ese es el beneficio de encapsular: lo verás completo en la slide 4.</p>',
          archivo: 'Ejemplo de uso',
          lenguaje: 'jsx',
          codigo: `const { status, items, error, reintentar } = useProducts(busqueda);

if (status === 'loading') return <ProductGridSkeleton />;
if (status === 'error') return <ErrorState mensaje={error.message} onRetry={reintentar} />;
if (status === 'empty') return <EmptyState onClear={() => setBusqueda('')} />;
return <ProductGrid items={items} />;`
        }
      ],
      comparar: {
        mal: {
          titulo: 'useEffect sin cleanup ni manejo de error',
          archivo: 'useProducts.js (versión frágil)',
          codigo: `const [products, setProducts] = useState([]);

useEffect(() => {
  fetch('http://localhost:4000/api/products?q=' + busqueda)
    .then((res) => res.json())
    .then((json) => setProducts(json.data));
}, [busqueda]);

return products.map((p) => <ProductCard key={p._id} product={p} />);`,
          explica: 'Si la API falla, el usuario ve una pantalla vacía sin explicación. Si escribe rápido, una respuesta lenta puede llegar después de una nueva y mostrar resultados que no corresponden. Si el componente se desmonta, intenta actualizar estado que ya no existe. No hay estado de carga ni de error, y la URL fija obliga a configurar CORS.'
        },
        bien: {
          titulo: 'Cancelación, errores y estados explícitos',
          archivo: 'useProducts.js (versión correcta)',
          codigo: `useEffect(() => {
  const controller = new AbortController();

  getProducts({ q, signal: controller.signal })
    .then(({ data, nextCursor }) => {
      setEstado(data.length === 0
        ? { status: 'empty', items: [], nextCursor: null, error: null }
        : { status: 'success', items: data, nextCursor, error: null });
    })
    .catch((err) => {
      if (err.name === 'AbortError') return;
      setEstado({ status: 'error', items: [], nextCursor: null,
        error: err instanceof ApiError ? err : new ApiError() });
    });

  return () => controller.abort(); // cleanup
}, [q, intento]);`,
          explica: 'Cada cambio cancela la petición anterior, los errores se traducen a un estado que la UI puede mostrar, y «vacío» es distinto de «cargando». Una sola fuente de verdad: status.'
        }
      },
      nota: {
        tipo: 'tip',
        titulo: 'StrictMode ejecuta el efecto dos veces',
        texto: 'En desarrollo verás dos peticiones por cada carga: React monta, desmonta y vuelve a montar para comprobar que tu cleanup funciona. La primera se cancela con <code>abort()</code>; en el panel Network aparecerá como «cancelled». Es la prueba de que tu código está bien escrito.'
      }
    },
    // ------------------------------------------------------------------
    {
      id: 'mern3s4',
      titulo: 'La landing page',
      subtitulo: 'Juntamos todo: un hero alineado a la izquierda, una banda con los municipios de origen, el catálogo con skeleton propio, estados vacío y error diseñados, y una sección de confianza.',
      conceptos: {
        titulo: 'Brief de diseño (antes de codificar)',
        items: [
          '<strong>Usuario y momento:</strong> alguien desde el celular, curioso por un buen café del Huila, sin mucha prisa pero sin ganas de leer de más.',
          '<strong>Tarea principal:</strong> ver el café de esta cosecha. El CTA dice exactamente eso, no «Comenzar».',
          '<strong>Tono:</strong> cálido y artesanal. Fraunces en titulares, tostados y crema, un solo acento (cereza) para la acción.',
          '<strong>Lo memorable:</strong> el origen como protagonista: cada tarjeta dice la finca y el municipio, y el skeleton replica exactamente la tarjeta.'
        ]
      },
      pasos: [
        {
          titulo: 'Hero alineado a la izquierda',
          corto: 'Hero',
          texto: '<p>Nada de héroe centrado con degradado. El texto va a la izquierda con el titular y un CTA concreto; a la derecha, un bloque tostado construido solo con CSS (círculos concéntricos que evocan un grano y una etiqueta de lote). En móvil se apila: primero el mensaje, luego el bloque. Sin cifras inventadas.</p>',
          archivo: 'client/src/features/products/Hero.jsx',
          lenguaje: 'jsx',
          codigo: `import { MapPin } from 'lucide-react';
import { buttonClasses } from '../../components/ui/Button.jsx';

export default function Hero() {
  return (
    <section className="mx-auto grid max-w-6xl items-center gap-8 px-4 py-10 md:grid-cols-2 md:py-16">
      <div>
        <p className="text-sm font-semibold uppercase tracking-wide text-hoja">Cosecha del Huila</p>
        <h1 className="mt-3 text-4xl font-bold leading-tight sm:text-5xl">
          Café de fincas que conocemos por su nombre
        </h1>
        <p className="mt-4 max-w-prose text-base text-grano/80 sm:text-lg">
          Compramos directo a familias caficultoras del Huila y lo tostamos en lotes pequeños para que
          llegue fresco a tu taza.
        </p>
        <a href="#catalogo" className={buttonClasses('primary', 'mt-8')}>
          Ver el café de esta cosecha
        </a>
      </div>

      {/* Bloque tostado hecho solo con CSS */}
      <div
        aria-hidden="true"
        className="relative flex aspect-[4/3] items-end overflow-hidden rounded-3xl bg-grano p-6 text-crema"
      >
        <div className="absolute -right-16 -top-16 size-64 rounded-full border-[28px] border-crema/10" />
        <div className="absolute -right-4 top-6 size-40 rounded-full border-[18px] border-cereza/60" />
        <div className="absolute right-12 top-16 h-20 w-10 rotate-12 rounded-full bg-crema/15" />
        <p className="relative flex items-center gap-2 text-sm font-medium">
          <MapPin size={16} />
          Lote de Acevedo · tueste medio
        </p>
      </div>
    </section>
  );
}`
        },
        {
          titulo: 'Banda de origen: los municipios',
          corto: 'Banda de origen',
          texto: '<p>Una franja horizontal que ancla la marca en el territorio. Es una lista (<code>&lt;ul&gt;</code>) para que el lector de pantalla anuncie «lista de 6 elementos». Los nombres son reales de municipios cafeteros del Huila.</p>',
          archivo: 'client/src/features/products/OriginBand.jsx',
          lenguaje: 'jsx',
          codigo: `const MUNICIPIOS = ['Acevedo', 'Pitalito', 'Palestina', 'Garzón', 'La Plata', 'Tarqui'];

export default function OriginBand() {
  return (
    <section aria-labelledby="origen-titulo" className="bg-grano text-crema">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-6 md:flex-row md:items-center md:gap-8">
        <h2 id="origen-titulo" className="shrink-0 text-lg font-semibold">
          Cultivado en el sur del Huila
        </h2>
        <ul className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-crema/85">
          {MUNICIPIOS.map((m) => (
            <li key={m}>{m}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}`
        },
        {
          titulo: 'ProductCard y ProductCardSkeleton con la misma geometría',
          corto: 'Tarjeta + skeleton',
          texto: '<p>La tarjeta tiene: imagen con <code>aspect-[4/3]</code> (o un bloque tostado con icono si <code>imageUrl</code> viene vacío), título, origen, tueste con icono y precio formateado con <code>Intl.NumberFormat(\'es-CO\')</code> en pesos colombianos.</p><p>El skeleton vive <strong>al lado</strong> de la tarjeta y repite su contenedor, su padding, su <code>aspect-ratio</code> y el alto de cada línea. Resultado: cuando llegan los datos nada se mueve (cero salto de layout). Si cambias la tarjeta, cambias su skeleton en el mismo commit.</p>',
          archivo: 'client/src/features/products/ProductCard.jsx · ProductCardSkeleton.jsx',
          lenguaje: 'jsx',
          codigo: `// ---------- ProductCard.jsx ----------
import { Coffee, Flame, MapPin } from 'lucide-react';

const COP = new Intl.NumberFormat('es-CO', {
  style: 'currency',
  currency: 'COP',
  maximumFractionDigits: 0,
});

const TUESTE = { claro: 'Tueste claro', medio: 'Tueste medio', oscuro: 'Tueste oscuro' };

export default function ProductCard({ product }) {
  const { name, origin, roast, price, imageUrl } = product;

  return (
    <article className="flex h-full flex-col overflow-hidden rounded-xl border border-grano/10 bg-white">
      <div className="aspect-[4/3] bg-grano/90">
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={name}
            loading="lazy"
            className="size-full object-cover"
          />
        ) : (
          <div className="flex size-full items-center justify-center text-crema/70">
            <Coffee size={40} aria-hidden="true" />
          </div>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <h3 className="truncate text-lg font-semibold leading-6">{name}</h3>
        <p className="flex items-center gap-1.5 text-sm leading-5 text-grano/70">
          <MapPin size={16} aria-hidden="true" />
          {origin}
        </p>
        <p className="flex items-center gap-1.5 text-sm leading-5 text-grano/70">
          <Flame size={16} aria-hidden="true" />
          {TUESTE[roast] ?? roast}
        </p>
        <p className="mt-auto pt-2 text-xl font-bold leading-7">{COP.format(price)}</p>
      </div>
    </article>
  );
}

// ---------- ProductCardSkeleton.jsx ----------
import Skeleton from '../../components/ui/Skeleton.jsx';

export default function ProductCardSkeleton() {
  return (
    <div className="flex h-full flex-col overflow-hidden rounded-xl border border-grano/10 bg-white">
      <Skeleton className="aspect-[4/3] w-full rounded-none" />
      <div className="flex flex-1 flex-col gap-2 p-4">
        <Skeleton className="h-6 w-2/3" />   {/* título: leading-6 */}
        <Skeleton className="h-5 w-1/2" />   {/* origen: leading-5 */}
        <Skeleton className="h-5 w-2/5" />   {/* tueste: leading-5 */}
        <Skeleton className="mt-auto h-7 w-1/3" /> {/* precio: leading-7 */}
      </div>
    </div>
  );
}`
        },
        {
          titulo: 'Catálogo: búsqueda, estados y grid 1/2/4',
          corto: 'Catálogo',
          texto: '<p>El grid es mobile-first: 1 columna, 2 desde <code>sm</code> y 4 desde <code>lg</code>. El buscador es parte estática (se pinta siempre). Los estados:</p><ul><li><strong>Carga:</strong> 8 <code>ProductCardSkeleton</code> con <code>aria-busy</code> y un texto solo para lectores.</li><li><strong>Vacío:</strong> dice qué pasó y ofrece la acción «Limpiar búsqueda».</li><li><strong>Error:</strong> dice qué pasó y ofrece «Reintentar». El mensaje viene de <code>ApiError</code>, ya seguro para mostrar.</li><li><strong>Éxito:</strong> las tarjetas, y «Cargar más» al final si hay <code>nextCursor</code>; al cargar más solo aparecen skeletons al final.</li></ul>',
          archivo: 'client/src/features/products/ProductCatalog.jsx',
          lenguaje: 'jsx',
          codigo: `import { useState } from 'react';
import { AlertCircle, Search, SearchX } from 'lucide-react';
import Button from '../../components/ui/Button.jsx';
import ProductCard from './ProductCard.jsx';
import ProductCardSkeleton from './ProductCardSkeleton.jsx';
import useProducts from './useProducts.js';
import { cn } from '../../lib/cn.js';

const GRID = 'grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4';

function Skeletons({ cantidad }) {
  return Array.from({ length: cantidad }, (_, i) => <li key={i}><ProductCardSkeleton /></li>);
}

export default function ProductCatalog() {
  const [busqueda, setBusqueda] = useState('');
  const { status, items, error, hayMas, actualizando, cargandoMas, errorMas, cargarMas, reintentar } =
    useProducts(busqueda);

  return (
    <section id="catalogo" aria-labelledby="catalogo-titulo" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-12">
      <h2 id="catalogo-titulo" className="text-3xl font-bold">El café de esta cosecha</h2>
      <p className="mt-2 text-grano/80">Lotes pequeños, cada uno con finca y municipio de origen.</p>

      <div className="relative mt-6 max-w-md">
        <label htmlFor="buscar" className="sr-only">Buscar café por nombre</label>
        <Search size={18} aria-hidden="true" className="pointer-events-none absolute left-3 top-3.5 text-grano/60" />
        <input
          id="buscar"
          type="search"
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          placeholder="Buscar: Finca El Mirador, Acevedo…"
          className="h-11 w-full rounded-lg border border-grano/30 bg-white pl-10 pr-3 text-sm"
        />
      </div>

      <div className="mt-8" aria-busy={status === 'loading'} aria-live="polite">
        {status === 'loading' && (
          <>
            <p className="sr-only">Cargando café</p>
            <ul className={GRID}><Skeletons cantidad={8} /></ul>
          </>
        )}

        {status === 'error' && (
          <div role="alert" className="flex max-w-lg flex-col items-start gap-3 rounded-xl border border-cereza/30 bg-white p-6">
            <AlertCircle aria-hidden="true" className="text-cereza" />
            <h3 className="text-lg font-semibold">No pudimos cargar el café</h3>
            <p className="text-sm text-grano/80">{error.message}</p>
            <Button onClick={reintentar}>Reintentar</Button>
          </div>
        )}

        {status === 'empty' && (
          <div className="flex max-w-lg flex-col items-start gap-3 rounded-xl border border-grano/15 bg-white p-6">
            <SearchX aria-hidden="true" className="text-grano/60" />
            <h3 className="text-lg font-semibold">Ningún café coincide con «{busqueda}»</h3>
            <p className="text-sm text-grano/80">Prueba con el nombre de una finca o un municipio, por ejemplo Pitalito.</p>
            <Button variant="secondary" onClick={() => setBusqueda('')}>Limpiar búsqueda</Button>
          </div>
        )}

        {status === 'success' && (
          <>
            <ul className={cn(GRID, 'transition-opacity duration-200 motion-reduce:transition-none', actualizando && 'opacity-60')}>
              {items.map((p) => (
                <li key={p._id}><ProductCard product={p} /></li>
              ))}
              {cargandoMas && <Skeletons cantidad={4} />}
            </ul>

            {errorMas && (
              <p role="alert" className="mt-4 text-sm text-cereza">{errorMas.message}</p>
            )}
            {hayMas && (
              <div className="mt-8">
                <Button variant="secondary" onClick={cargarMas} disabled={cargandoMas}>
                  {cargandoMas ? 'Cargando…' : 'Cargar más'}
                </Button>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}`
        },
        {
          titulo: 'Sección de confianza y HomePage',
          corto: 'Confianza y HomePage',
          texto: '<p>Para generar confianza sin inventar cifras, explicamos <strong>cómo llega el café a tu casa</strong> con una lista numerada y pasos de longitud distinta (no tres tarjetas idénticas). Después ensamblamos la página en el orden de prioridad: hero, origen, catálogo, confianza.</p>',
          archivo: 'client/src/features/products/TrustSection.jsx · client/src/pages/HomePage.jsx',
          lenguaje: 'jsx',
          codigo: `// ---------- TrustSection.jsx ----------
const PASOS = [
  {
    titulo: 'La finca entrega el grano',
    texto: 'Trabajamos con caficultores del Huila y registramos de qué finca y municipio viene cada lote.',
  },
  {
    titulo: 'Tostamos por lotes',
    texto: 'Tostamos en cantidades pequeñas, así el café sale fresco.',
  },
  {
    titulo: 'Te lo enviamos',
    texto: 'Empacamos tu pedido y te avisamos cuando sale. Si algo no llega bien, escríbenos y lo resolvemos.',
  },
];

export default function TrustSection() {
  return (
    <section aria-labelledby="confianza-titulo" className="border-t border-grano/10 bg-white">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-14 md:grid-cols-[1fr_2fr]">
        <h2 id="confianza-titulo" className="text-3xl font-bold">Del cafetal a tu taza, sin intermediarios</h2>
        <ol className="space-y-6">
          {PASOS.map((p, i) => (
            <li key={p.titulo} className="flex gap-4">
              <span className="font-display text-3xl font-bold text-cereza" aria-hidden="true">{i + 1}</span>
              <div>
                <h3 className="text-lg font-semibold">{p.titulo}</h3>
                <p className="mt-1 text-grano/80">{p.texto}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

// ---------- pages/HomePage.jsx ----------
import Hero from '../features/products/Hero.jsx';
import OriginBand from '../features/products/OriginBand.jsx';
import ProductCatalog from '../features/products/ProductCatalog.jsx';
import TrustSection from '../features/products/TrustSection.jsx';

export default function HomePage() {
  return (
    <>
      <Hero />
      <OriginBand />
      <ProductCatalog />
      <TrustSection />
    </>
  );
}`
        }
      ],
      nota: {
        tipo: 'tip',
        titulo: 'Checklist responsive y de accesibilidad',
        texto: '<strong>Responsive:</strong> en <strong>360px</strong> (1 columna, sin scroll horizontal, menú móvil usable), <strong>768px</strong> (2 columnas, hero en dos columnas) y <strong>1280px</strong> (4 columnas, contenido centrado en <code>max-w-6xl</code>). <strong>Accesibilidad:</strong> todo se maneja con teclado y el foco se ve; el contraste del texto es AA; las imágenes tienen <code>alt</code> y los iconos decorativos <code>aria-hidden</code>; los estados de carga usan <code>aria-busy</code>; el error se anuncia con <code>role="alert"</code>; con «reducir movimiento» activo no hay animaciones. Prueba también con Network en «Slow 4G» para ver el skeleton y apagando la API para ver el error.'
      }
    }
  ],
  lab: {
    id: 'lab-mern3',
    titulo: 'Laboratorio MERN 3: tu landing de Café Origen Huila',
    descripcion: 'Comprueba lo aprendido con el quiz y verifica tu cliente con el checklist antes de entregar la evidencia.',
    widgets: [
      {
        tipo: 'quiz',
        id: 'q-mern3',
        titulo: 'Comprueba: frontend base y landing',
        preguntas: [
          {
            p: '¿Por qué en desarrollo no necesitas configurar CORS cuando usas el proxy de Vite?',
            opciones: [
              'Porque Vite desactiva la seguridad del navegador',
              'Porque el navegador llama al mismo origen (5173) y Vite reenvía la petición a la API en el 4000',
              'Porque Express acepta cualquier origen por defecto'
            ],
            correcta: 1,
            explica: 'CORS aplica entre orígenes distintos. Con el proxy, el navegador solo habla con <code>localhost:5173</code>; la petición al 4000 la hace Vite desde el servidor de desarrollo. En producción el proxy no existe y debes resolverlo de otra forma.'
          },
          {
            p: '¿Qué puedes poner con seguridad en una variable <code>VITE_</code>?',
            opciones: [
              'La cadena de conexión de la base de datos, si el repositorio es privado',
              'El secreto para firmar tokens de sesión',
              'Datos públicos, como la URL base de la API'
            ],
            correcta: 2,
            explica: 'Vite incrusta las variables <code>VITE_</code> en el JavaScript que descarga cualquier visitante. Todo lo que pongas ahí es público, aunque el repositorio sea privado.'
          },
          {
            p: '¿Por qué el skeleton de una tarjeta debe tener la misma geometría que la tarjeta real?',
            opciones: [
              'Para que el diseño no «salte» (CLS) cuando llegan los datos',
              'Para que la animación se vea más bonita',
              'Porque Tailwind lo exige'
            ],
            correcta: 0,
            explica: 'Si el skeleton tiene otras medidas, al llegar los datos todo el contenido se desplaza. Con el mismo <code>aspect-ratio</code>, padding y alto de línea, el cambio es imperceptible.'
          },
          {
            p: '¿Para qué sirve el <code>return () => controller.abort()</code> del useEffect que hace fetch?',
            opciones: [
              'Para acelerar la respuesta del servidor',
              'Para cancelar la petición anterior y evitar que una respuesta tardía pise a una más reciente o actualice un componente desmontado',
              'Para que el efecto se ejecute solo una vez'
            ],
            correcta: 1,
            explica: 'Es el cleanup del efecto: se ejecuta antes de la siguiente ejecución y al desmontar. Sin él pueden aparecer resultados desordenados al escribir rápido.'
          },
          {
            p: '¿Qué ventaja da un estado discriminado <code>status: \'loading\' | \'success\' | \'error\' | \'empty\'</code> frente a varios booleanos?',
            opciones: [
              'Es más corto de escribir',
              'Evita combinaciones imposibles (por ejemplo, cargando y con error a la vez) y la UI decide con un solo valor',
              'Hace que fetch sea más rápido'
            ],
            correcta: 1,
            explica: 'Con <code>isLoading</code>, <code>isError</code> y <code>isEmpty</code> separados es fácil quedar en estados contradictorios. Un único <code>status</code> solo puede tener un valor.'
          },
          {
            p: 'La API responde 500 con un mensaje interno detallado. ¿Qué debe mostrar <code>ApiError</code> al usuario?',
            opciones: [
              'El mensaje del servidor tal cual, para ser transparentes',
              'Un mensaje genérico propio del cliente, sin detalles internos',
              'El stack del error para que lo reporten'
            ],
            correcta: 1,
            explica: 'Los textos de un 5xx pueden revelar rutas, consultas o librerías. El cliente muestra un mensaje genérico y amable; el detalle se queda en los logs del servidor.'
          }
        ]
      },
      {
        tipo: 'checklist',
        id: 'ck-mern3',
        titulo: 'Checklist de entrega: cliente y landing',
        descripcion: 'Verifica cada punto con la API encendida antes de entregar tu evidencia.',
        items: [
          { t: 'El cliente corre en el puerto 5173', d: 'El navegador abre la app y el proxy reenvía <code>/api</code> al 4000.', cmd: 'npm run dev' },
          { t: 'Tailwind aplica los tokens de marca', d: 'El fondo es crema, el texto grano y los títulos usan Fraunces; <code>bg-cereza</code> pinta el botón primario.' },
          { t: 'La landing carga los 8 productos del seed', d: 'Si no aparecen, ejecuta primero el seed en <code>server/</code>.', cmd: 'npm run seed' },
          { t: 'El skeleton se ve con throttling de red', d: 'DevTools → Network → Slow 4G. Las 8 tarjetas skeleton ocupan el mismo espacio que las reales, sin saltos.' },
          { t: 'Probado en 360px, 768px y 1280px', d: '1, 2 y 4 columnas; sin scroll horizontal; menú móvil con <kbd>Escape</kbd>.' },
          { t: 'Con la API apagada aparece el estado de error con «Reintentar»', d: 'Detén el servidor, recarga y comprueba el mensaje seguro; al encenderlo y pulsar Reintentar, el catálogo carga.' },
          { t: 'Sin secretos en el cliente', d: 'Solo <code>VITE_API_URL</code> en <code>.env.example</code>; <code>.env.local</code> está en <code>.gitignore</code>.' },
          { t: 'Lint y build sin errores', cmd: 'npm run lint; npm run build' }
        ]
      }
    ]
  }
});
