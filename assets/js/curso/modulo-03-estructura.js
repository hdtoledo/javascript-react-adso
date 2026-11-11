/* Módulo 3 · Estructura de directorios */
(function () {
  const INDEX_HTML = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/svg+xml" href="/vite.svg" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Vite + React</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>`;

  const MAIN_JSX = `import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)`;

  const APP_JSX = `import { useState } from 'react'
import reactLogo from './assets/react.svg'
import viteLogo from '/vite.svg'
import './App.css'

function App() {
  const [count, setCount] = useState(0)

  return (
    <>
      <div>
        <a href="https://vite.dev" target="_blank">
          <img src={viteLogo} className="logo" alt="Vite logo" />
        </a>
        <a href="https://react.dev" target="_blank">
          <img src={reactLogo} className="logo react" alt="React logo" />
        </a>
      </div>
      <h1>Vite + React</h1>
      <div className="card">
        <button onClick={() => setCount((count) => count + 1)}>
          count is {count}
        </button>
        <p>
          Edit <code>src/App.jsx</code> and save to test HMR
        </p>
      </div>
      <p className="read-the-docs">
        Click on the Vite and React logos to learn more
      </p>
    </>
  )
}

export default App`;

  const VITE_CONFIG = `import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
})`;

  const PACKAGE_JSON = `{
  "name": "mi-app",
  "private": true,
  "version": "0.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "lint": "eslint .",
    "preview": "vite preview"
  },
  "dependencies": {
    "react": "^19.1.0",
    "react-dom": "^19.1.0"
  },
  "devDependencies": {
    "@eslint/js": "^9.29.0",
    "@types/react": "^19.1.8",
    "@types/react-dom": "^19.1.6",
    "@vitejs/plugin-react": "^4.5.2",
    "eslint": "^9.29.0",
    "eslint-plugin-react-hooks": "^5.2.0",
    "eslint-plugin-react-refresh": "^0.4.20",
    "globals": "^16.2.0",
    "vite": "^7.0.0"
  }
}`;

  const ESLINT = `import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{js,jsx}'],
    extends: [
      js.configs.recommended,
      reactHooks.configs['recommended-latest'],
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      ecmaVersion: 2020,
      globals: globals.browser,
      parserOptions: {
        ecmaVersion: 'latest',
        ecmaFeatures: { jsx: true },
        sourceType: 'module',
      },
    },
    rules: {
      'no-unused-vars': ['error', { varsIgnorePattern: '^[A-Z_]' }],
    },
  },
])`;

  const GITIGNORE = `# Logs
logs
*.log
npm-debug.log*

node_modules
dist
dist-ssr
*.local

# Editor directories and files
.vscode/*
!.vscode/extensions.json
.idea
.DS_Store`;

  const ARBOL_VITE = [
    { n: 'node_modules', etiqueta: 'No tocar', cerrado: true, abierto: false, explica: '<p>Contiene el código de <strong>todas las dependencias</strong> instaladas con <code>npm install</code> (React, Vite, ESLint y cientos de paquetes internos).</p><ul><li>❌ No se edita a mano.</li><li>❌ No se sube a GitHub (está en <code>.gitignore</code>).</li><li>✅ Se puede borrar y regenerar con <code>npm install</code>.</li></ul>', hijos: [
      { n: 'react', explica: 'El paquete de React descargado desde npm.', etiqueta: 'No tocar', tono: 'no' },
      { n: 'vite', explica: 'La herramienta Vite que ejecuta <code>npm run dev</code> y <code>npm run build</code>.', etiqueta: 'No tocar', tono: 'no' }
    ] },
    { n: 'public', explica: '<p>Archivos estáticos que se copian <strong>tal cual</strong> a la raíz del sitio, sin procesar. Se referencian con ruta absoluta: <code>/vite.svg</code>.</p><p>Úsala para: <code>favicon</code>, <code>robots.txt</code>, imágenes que no importas desde JS o archivos que necesitan un nombre fijo.</p>', hijos: [
      { n: 'vite.svg', explica: 'Logo de Vite usado como favicon en <code>index.html</code> (<code>href="/vite.svg"</code>). Puedes reemplazarlo por el logo de tu proyecto.', etiqueta: 'Estático' }
    ] },
    { n: 'src', etiqueta: 'Tu código', explica: '<p><strong>Aquí vive tu aplicación.</strong> Todo lo que está en <code>src/</code> pasa por Vite: se transforma, optimiza y empaqueta. El 95% de tu trabajo diario ocurre en esta carpeta.</p>', hijos: [
      { n: 'assets', explica: '<p>Recursos que <strong>importas desde JavaScript</strong> (imágenes, íconos, fuentes). Vite los optimiza y les agrega un hash al nombre para la caché.</p>', hijos: [
        { n: 'react.svg', explica: 'Logo de React. Se usa con <code>import reactLogo from \'./assets/react.svg\'</code> en App.jsx.', etiqueta: 'Importado' }
      ] },
      { n: 'App.css', explica: 'Estilos del componente <code>App</code>, importados con <code>import \'./App.css\'</code>. Ojo: aunque esté "junto" a App, este CSS es <strong>global</strong> (afecta a toda la página).', codigo: `.logo {\n  height: 6em;\n  padding: 1.5em;\n  will-change: filter;\n  transition: filter 300ms;\n}\n.logo:hover {\n  filter: drop-shadow(0 0 2em #646cffaa);\n}\n.card {\n  padding: 2em;\n}`, lenguaje: 'css', etiqueta: 'Se edita', tono: 'si' },
      { n: 'App.jsx', inicial: true, explica: '<p>El <strong>componente raíz</strong> de tu aplicación. Todo lo que ves en pantalla nace aquí. Es el primer archivo que modificarás.</p><ul><li>Importa <code>useState</code> para el contador.</li><li>Importa imágenes y CSS.</li><li>Exporta <code>App</code> por defecto para que <code>main.jsx</code> lo use.</li></ul>', codigo: APP_JSX, resaltar: '6,30', etiqueta: 'Se edita a diario', tono: 'si' },
      { n: 'index.css', explica: 'Estilos <strong>globales</strong> de toda la app (fuentes, colores base, <code>body</code>). Se importa una sola vez en <code>main.jsx</code>. Si usas Tailwind, aquí va <code>@import "tailwindcss";</code>.', codigo: `:root {\n  font-family: system-ui, Avenir, Helvetica, Arial, sans-serif;\n  line-height: 1.5;\n  color-scheme: light dark;\n}\n\nbody {\n  margin: 0;\n  min-width: 320px;\n  min-height: 100vh;\n}`, lenguaje: 'css', etiqueta: 'Global' },
      { n: 'main.jsx', explica: '<p>El <strong>punto de entrada</strong> de React. Se ejecuta una sola vez y hace tres cosas:</p><ol><li>Busca el <code>&lt;div id="root"&gt;</code> del index.html.</li><li>Crea la raíz de React con <code>createRoot</code>.</li><li>Renderiza <code>&lt;App /&gt;</code> dentro de <code>&lt;StrictMode&gt;</code>.</li></ol><p>Casi nunca se modifica, salvo para agregar proveedores globales (router, contexto, etc.).</p>', codigo: MAIN_JSX, resaltar: '6-10', etiqueta: 'Punto de entrada' }
    ] },
    { n: '.gitignore', explica: 'Lista de archivos y carpetas que <strong>Git ignora</strong>. Ya incluye <code>node_modules</code>, <code>dist</code> y archivos <code>*.local</code> (como <code>.env.local</code>).', codigo: GITIGNORE, lenguaje: 'bash', etiqueta: 'Git' },
    { n: 'eslint.config.js', explica: 'Configuración de <strong>ESLint</strong> (formato "flat config"). Activa las reglas recomendadas de JavaScript, las reglas de los Hooks de React y la compatibilidad con React Refresh (HMR).', codigo: ESLINT, etiqueta: 'Calidad' },
    { n: 'index.html', explica: '<p>La <strong>única página HTML</strong> de la SPA y la puerta de entrada de Vite (por eso está en la raíz, no en <code>public</code>).</p><ul><li><code>&lt;div id="root"&gt;</code>: el contenedor donde React dibuja todo.</li><li><code>&lt;script type="module" src="/src/main.jsx"&gt;</code>: carga tu código.</li></ul><p>✍️ Aquí cambias el <code>&lt;title&gt;</code>, el idioma (<code>lang="es"</code>) y el favicon.</p>', codigo: INDEX_HTML, lenguaje: 'html', resaltar: '11-12', etiqueta: 'Entrada de Vite' },
    { n: 'package.json', explica: 'La "cédula" del proyecto: nombre, scripts (<code>dev</code>, <code>build</code>, <code>preview</code>, <code>lint</code>) y dependencias. <code>"type": "module"</code> habilita <code>import/export</code> en los archivos de configuración.', codigo: PACKAGE_JSON, lenguaje: 'json', resaltar: '6-11', etiqueta: 'Configuración' },
    { n: 'package-lock.json', explica: 'Generado automáticamente por npm. Fija las versiones exactas de cada dependencia. <strong>No se edita a mano, pero sí se sube a Git.</strong>', etiqueta: 'Automático', tono: 'no' },
    { n: 'README.md', explica: 'Documentación del proyecto en Markdown. Reemplázalo por la descripción de tu proyecto: qué hace, cómo instalarlo y cómo ejecutarlo.', etiqueta: 'Docs' },
    { n: 'vite.config.js', explica: '<p>Configuración de Vite. Por defecto solo activa el plugin de React (<code>@vitejs/plugin-react</code>), que habilita JSX y Fast Refresh.</p><p>Aquí se agregan después: alias de rutas (<code>@/</code>), Tailwind, proxy para la API, el puerto, etc.</p>', codigo: VITE_CONFIG, resaltar: '6', etiqueta: 'Configuración' }
  ];

  const archivo = (n, explica, codigo, extra) => Object.assign({ n, explica, codigo }, extra || {});

  const ARBOL_TIPO = [
    { n: 'src', hijos: [
      { n: 'assets', explica: 'Imágenes, íconos y fuentes que se importan desde los componentes.', hijos: [archivo('logo-sena.svg', 'Logo importado con <code>import logo from \'@/assets/logo-sena.svg\'</code>.')] },
      { n: 'components', etiqueta: 'UI reutilizable', explica: '<p>Componentes <strong>reutilizables y genéricos</strong> que se usan en varias páginas: botones, tarjetas, modales, navbar.</p><p>Regla: un componente por archivo, nombre en PascalCase.</p>', hijos: [
        { n: 'ui', explica: 'Piezas básicas de diseño (el "kit" visual de la app).', hijos: [
          archivo('Boton.jsx', 'Botón reutilizable con variantes (<code>primario</code>, <code>secundario</code>).', `export default function Boton({ children, variante = 'primario', ...props }) {\n  return (\n    <button className={\`btn btn-\${variante}\`} {...props}>\n      {children}\n    </button>\n  );\n}`, { inicial: true }),
          archivo('Tarjeta.jsx', 'Contenedor con borde y sombra que recibe <code>children</code>.')
        ] },
        archivo('Navbar.jsx', 'Barra de navegación presente en todas las páginas.'),
        archivo('TarjetaCurso.jsx', 'Muestra un curso. Recibe el curso por props.')
      ] },
      { n: 'pages', etiqueta: 'Pantallas', explica: 'Componentes que representan una <strong>pantalla completa</strong> (una ruta). Combinan componentes de <code>components/</code> y lógica de <code>hooks/</code>.', hijos: [archivo('Inicio.jsx', 'Página de inicio.'), archivo('Catalogo.jsx', 'Página que lista los cursos.'), archivo('NoEncontrada.jsx', 'Página 404.')] },
      { n: 'hooks', etiqueta: 'Lógica', explica: 'Custom hooks: lógica reutilizable con estado. Siempre empiezan con <code>use</code>.', hijos: [archivo('useCursos.js', 'Hook que carga los cursos desde la API y maneja loading/error.', `import { useEffect, useState } from 'react';\nimport { obtenerCursos } from '@/services/cursosService';\n\nexport function useCursos() {\n  const [cursos, setCursos] = useState([]);\n  const [cargando, setCargando] = useState(true);\n  const [error, setError] = useState(null);\n\n  useEffect(() => {\n    obtenerCursos()\n      .then(setCursos)\n      .catch(setError)\n      .finally(() => setCargando(false));\n  }, []);\n\n  return { cursos, cargando, error };\n}`)] },
      { n: 'services', etiqueta: 'API', explica: 'Funciones que se comunican con el backend (fetch/axios). Los componentes no llaman a <code>fetch</code> directamente: usan estos servicios.', hijos: [archivo('cursosService.js', 'Centraliza las peticiones HTTP de cursos.', `const API_URL = import.meta.env.VITE_API_URL;\n\nexport async function obtenerCursos() {\n  const respuesta = await fetch(\`\${API_URL}/cursos\`);\n  if (!respuesta.ok) throw new Error('No se pudieron cargar los cursos');\n  return respuesta.json();\n}`)] },
      { n: 'context', explica: 'Contextos de React para estado global (usuario autenticado, tema, carrito).', hijos: [archivo('AuthContext.jsx', 'Provee el usuario autenticado a toda la app.')] },
      { n: 'utils', explica: 'Funciones puras de apoyo, sin React: formatear moneda, fechas, validaciones.', hijos: [archivo('formatos.js', 'Funciones de formato reutilizables.', `export const formatearPesos = (valor) =>\n  new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP' }).format(valor);`)] },
      archivo('App.jsx', 'Componente raíz: define el layout y las rutas.'),
      archivo('index.css', 'Estilos globales.'),
      archivo('main.jsx', 'Punto de entrada: monta <code>&lt;App /&gt;</code> en el DOM.')
    ] }
  ];

  const ARBOL_FEATURE = [
    { n: 'src', hijos: [
      { n: 'features', etiqueta: 'Por dominio', explica: '<p>En proyectos grandes, el código se agrupa por <strong>funcionalidad de negocio</strong>. Cada feature contiene sus propios componentes, hooks y servicios.</p><p>Ventaja: todo lo relacionado con "cursos" está en un solo lugar; puedes trabajar en una feature sin tocar las demás.</p>', hijos: [
        { n: 'cursos', explica: 'Todo lo del dominio "cursos".', hijos: [
          { n: 'components', hijos: [archivo('TarjetaCurso.jsx', 'Componente exclusivo de la feature cursos.', null, { inicial: true }), archivo('ListaCursos.jsx', 'Lista de cursos con filtro.')] },
          { n: 'hooks', hijos: [archivo('useCursos.js', 'Lógica de carga de cursos.')] },
          { n: 'services', hijos: [archivo('cursosApi.js', 'Peticiones HTTP de cursos.')] },
          archivo('index.js', 'Punto de exportación público de la feature (lo que otras partes pueden usar).', `export { default as ListaCursos } from './components/ListaCursos';\nexport { useCursos } from './hooks/useCursos';`)
        ] },
        { n: 'auth', explica: 'Feature de autenticación: login, registro, sesión.', hijos: [{ n: 'components', hijos: [archivo('FormularioLogin.jsx', 'Formulario de inicio de sesión.')] }, { n: 'hooks', hijos: [archivo('useAuth.js', 'Hook de sesión.')] }] }
      ] },
      { n: 'shared', etiqueta: 'Compartido', explica: 'Lo que usan varias features: componentes de UI genéricos, utilidades, hooks comunes.', hijos: [{ n: 'components', hijos: [archivo('Boton.jsx', 'Botón genérico del sistema de diseño.')] }, { n: 'utils', hijos: [archivo('formatos.js', 'Formato de moneda y fechas.')] }] },
      { n: 'pages', explica: 'Pantallas que ensamblan features.', hijos: [archivo('CatalogoPage.jsx', 'Usa <code>ListaCursos</code> desde <code>features/cursos</code>.')] },
      archivo('App.jsx', 'Componente raíz.'),
      archivo('main.jsx', 'Punto de entrada.')
    ] }
  ];

  (window.CURSO_MODULOS = window.CURSO_MODULOS || []).push({
    id: 'm3',
    num: 3,
    titulo: 'Estructura de directorios',
    corto: 'Directorios',
    icono: '📂',
    color: '#0F3647',
    descripcion: 'Qué es cada archivo del proyecto, cómo arranca la app desde index.html hasta App y cómo organizar carpetas que escalen.',
    slides: [
      // ------------------------------------------------------------------
      {
        id: 'm3s1',
        titulo: 'Anatomía del proyecto generado por Vite',
        subtitulo: 'Explora cada archivo de la plantilla: qué hace, si se edita o no, y su contenido real.',
        conceptos: {
          items: [
            '<strong>Raíz del proyecto:</strong> archivos de configuración (<code>package.json</code>, <code>vite.config.js</code>, <code>eslint.config.js</code>) y el <code>index.html</code>.',
            '<strong><code>src/</code>:</strong> tu código fuente. Aquí trabajarás el 95% del tiempo.',
            '<strong><code>public/</code>:</strong> archivos estáticos que se copian sin procesar.',
            '<strong><code>node_modules/</code>:</strong> dependencias instaladas. No se toca ni se sube a Git.'
          ]
        },
        pasos: [
          {
            titulo: 'Vista general en el explorador de VS Code',
            corto: 'Vista general',
            texto: '<p>Al abrir la carpeta <code>mi-app</code> en VS Code verás esta estructura. Memoriza las 4 zonas: <strong>configuración</strong>, <strong>public</strong>, <strong>src</strong> y <strong>node_modules</strong>.</p>',
            archivo: 'mi-app/',
            lenguaje: 'text',
            codigo: `mi-app/
├── node_modules/      ← dependencias (no tocar)
├── public/            ← estáticos sin procesar
│   └── vite.svg
├── src/               ← TU CÓDIGO
│   ├── assets/
│   │   └── react.svg
│   ├── App.css
│   ├── App.jsx        ← componente raíz
│   ├── index.css
│   └── main.jsx       ← punto de entrada
├── .gitignore
├── eslint.config.js
├── index.html         ← página única de la SPA
├── package.json
├── package-lock.json
├── README.md
└── vite.config.js`,
            resaltar: '5,9,11,14'
          },
          {
            titulo: '¿Qué extensión usar: .js o .jsx?',
            corto: '.js vs .jsx',
            texto: '<ul><li><code>.jsx</code>: archivos que contienen JSX (componentes). Ej.: <code>App.jsx</code>, <code>TarjetaCurso.jsx</code>.</li><li><code>.js</code>: JavaScript sin JSX (servicios, utilidades, hooks que no retornan JSX). Ej.: <code>formatos.js</code>.</li></ul><p>Vite exige <code>.jsx</code> para archivos con JSX: si escribes JSX en un <code>.js</code>, obtendrás un error.</p>'
          },
          {
            titulo: 'Explora tú mismo cada archivo',
            corto: 'Explorar',
            texto: '<p>Usa el explorador interactivo de abajo: haz clic en cada carpeta y archivo para ver <strong>su contenido real</strong> y su propósito. Fíjate en las etiquetas: <span class="font-bold text-[#2D8200]">Se edita</span> vs. <span class="font-bold text-rose-700">No tocar</span>.</p>'
          }
        ],
        widgets: [{
          tipo: 'explorador',
          titulo: 'Explorador interactivo: plantilla React de Vite',
          descripcion: 'Haz clic en las carpetas para abrirlas y en los archivos para ver su contenido y explicación.',
          arbol: ARBOL_VITE
        }]
      },
      // ------------------------------------------------------------------
      {
        id: 'm3s2',
        titulo: '¿Cómo arranca la app? De index.html a &lt;App /&gt;',
        subtitulo: 'El recorrido exacto que hace el navegador desde que abres <code>localhost:5173</code> hasta que ves tu componente.',
        conceptos: {
          items: [
            '<strong>index.html</strong> → carga <code>/src/main.jsx</code> como módulo.',
            '<strong>main.jsx</strong> → crea la raíz de React en <code>#root</code> y renderiza <code>&lt;App /&gt;</code>.',
            '<strong>App.jsx</strong> → retorna el JSX (y usa otros componentes).',
            '<strong>React DOM</strong> → convierte ese JSX en elementos reales del navegador.'
          ]
        },
        pasos: [
          {
            titulo: 'El navegador pide index.html',
            corto: 'index.html',
            texto: '<p>Vite entrega el <code>index.html</code> de la raíz. Tiene un <code>&lt;div id="root"&gt;</code> <strong>vacío</strong> y un script de tipo <code>module</code> que apunta a <code>main.jsx</code>.</p><p>Si abres "Ver código fuente" en el navegador verás ese div vacío: todo el contenido lo pone React con JavaScript.</p>',
            archivo: 'index.html',
            lenguaje: 'html',
            codigo: INDEX_HTML,
            resaltar: '11-12'
          },
          {
            titulo: 'main.jsx importa React, los estilos y App',
            corto: 'Imports',
            texto: '<ul><li><code>StrictMode</code>: modo estricto que detecta problemas durante el desarrollo.</li><li><code>createRoot</code>: función de <code>react-dom/client</code> que conecta React con el DOM.</li><li><code>./index.css</code>: estilos globales.</li><li><code>App</code>: tu componente raíz.</li></ul>',
            archivo: 'src/main.jsx',
            codigo: MAIN_JSX,
            resaltar: '1-4'
          },
          {
            titulo: 'createRoot conecta React con el div#root',
            corto: 'createRoot',
            texto: '<p><code>document.getElementById(\'root\')</code> busca el div del index.html. <code>createRoot(...)</code> le dice a React: <em>"a partir de aquí, este nodo es tuyo"</em>.</p><p>Esta es <strong>la única vez</strong> que usamos <code>getElementById</code> en un proyecto React.</p>',
            archivo: 'src/main.jsx',
            codigo: MAIN_JSX,
            resaltar: '6'
          },
          {
            titulo: 'render dibuja <App /> dentro de <StrictMode>',
            corto: 'render',
            texto: '<p><code>.render(&lt;StrictMode&gt;&lt;App /&gt;&lt;/StrictMode&gt;)</code> ejecuta el componente App y pinta su resultado.</p><p><strong>StrictMode</strong> solo actúa en desarrollo: ejecuta dos veces algunos componentes y efectos para ayudarte a encontrar errores. En producción no tiene efecto.</p>',
            archivo: 'src/main.jsx',
            codigo: MAIN_JSX,
            resaltar: '7-9'
          },
          {
            titulo: 'App retorna el JSX que ves en pantalla',
            corto: 'App',
            texto: '<p><code>App</code> es una función que retorna JSX. Desde aquí empiezas a construir tu aplicación: reemplaza el contenido de la plantilla por tus propios componentes.</p>',
            archivo: 'src/App.jsx',
            codigo: `function App() {
  return (
    <main>
      <h1>Catálogo de cursos ADSO</h1>
    </main>
  );
}

export default App;`,
            resaltar: '9'
          }
        ],
        widgets: [{
          tipo: 'flujo',
          titulo: 'Recorrido animado del arranque',
          descripcion: 'Presiona "Animar recorrido" o haz clic en cada caja para ver qué ocurre en ese punto.',
          nodos: [
            { icono: '🌐', titulo: 'Navegador', archivo: 'localhost:5173', texto: 'El usuario abre la URL. Vite responde con el <code>index.html</code> de la raíz del proyecto.' },
            { icono: '📄', titulo: 'index.html', archivo: 'index.html', texto: 'Tiene el contenedor vacío <code>&lt;div id="root"&gt;</code> y carga el script <code>/src/main.jsx</code> como módulo ES.', codigo: INDEX_HTML, resaltar: '11-12' },
            { icono: '🚪', titulo: 'main.jsx', archivo: 'src/main.jsx', texto: 'Punto de entrada: crea la raíz de React sobre <code>#root</code> y renderiza <code>&lt;App /&gt;</code>.', codigo: MAIN_JSX, resaltar: '6-10' },
            { icono: '⚛️', titulo: 'App.jsx', archivo: 'src/App.jsx', texto: 'El componente raíz retorna JSX y compone otros componentes (Navbar, páginas, tarjetas...).' },
            { icono: '🖥️', titulo: 'DOM real', archivo: '<div id="root">…</div>', texto: 'React DOM convierte el árbol de componentes en elementos HTML reales dentro de <code>#root</code>. ¡La app es visible!' }
          ]
        }]
      },
      // ------------------------------------------------------------------
      {
        id: 'm3s3',
        titulo: 'public/ vs src/assets: ¿dónde van las imágenes?',
        subtitulo: 'Dos carpetas para archivos estáticos con comportamientos distintos. Elegir bien evita imágenes rotas al publicar.',
        conceptos: {
          items: [
            '<strong><code>src/assets/</code> + <code>import</code>:</strong> Vite procesa el archivo, le pone un hash en el nombre (caché) y si no existe, <strong>falla al compilar</strong> (te avisa del error).',
            '<strong><code>public/</code> + ruta absoluta <code>/archivo</code>:</strong> se copia tal cual. Si la ruta está mal, solo lo descubres en el navegador (imagen rota).',
            '<strong>Regla práctica:</strong> imágenes de componentes → <code>src/assets</code>. Favicon, <code>robots.txt</code>, archivos con nombre fijo → <code>public</code>.'
          ]
        },
        pasos: [
          {
            titulo: 'Importar una imagen desde src/assets',
            corto: 'src/assets',
            texto: '<p>Al importar, la variable recibe la URL final que Vite genera. En producción será algo como <code>/assets/logo-sena-B3kd9.png</code>.</p>',
            archivo: 'src/components/Encabezado.jsx',
            codigo: `import logoSena from '../assets/logo-sena.png';

export default function Encabezado() {
  return (
    <header>
      <img src={logoSena} alt="Logo del SENA" width="64" height="64" />
    </header>
  );
}`,
            resaltar: '1,6'
          },
          {
            titulo: 'Usar un archivo de public/',
            corto: 'public',
            texto: '<p>Los archivos de <code>public/</code> se sirven desde la raíz. <strong>No escribas "public" en la ruta</strong>: <code>public/fondo.jpg</code> se usa como <code>/fondo.jpg</code>.</p>',
            archivo: 'src/components/Hero.jsx',
            codigo: `export default function Hero() {
  // ✅ public/fondo.jpg → "/fondo.jpg"
  return <img src="/fondo.jpg" alt="Campus SENA Garzón" />;

  // ❌ Incorrecto: src="/public/fondo.jpg"
}`,
            resaltar: '3'
          },
          {
            titulo: 'Siempre con alt descriptivo y tamaño',
            corto: 'Accesibilidad',
            texto: '<p>Toda imagen necesita <code>alt</code> que describa su contenido (lectores de pantalla y SEO). Si es decorativa, usa <code>alt=""</code>. Definir <code>width</code> y <code>height</code> evita saltos de contenido mientras carga.</p>'
          }
        ],
        widgets: [{
          tipo: 'quiz',
          id: 'q-m3-assets',
          titulo: 'Comprueba: ¿public o src/assets?',
          preguntas: [
            { p: 'Tienes <code>public/favicon.ico</code>. ¿Cómo lo referencias en el index.html?', opciones: ['<code>href="/public/favicon.ico"</code>', '<code>href="/favicon.ico"</code>', '<code>import favicon from "./favicon.ico"</code>'], correcta: 1, explica: 'Lo que está en public se sirve desde la raíz del sitio: <code>/favicon.ico</code>.' },
            { p: 'La foto de perfil de un componente <code>Tarjeta</code>, ¿dónde conviene guardarla?', opciones: ['En <code>src/assets</code> e importarla', 'En <code>node_modules</code>', 'En la raíz junto al package.json'], correcta: 0, explica: 'Importada desde src/assets, Vite la optimiza y valida que exista al compilar.' },
            { p: '¿Qué ventaja tiene importar imágenes con <code>import</code>?', opciones: ['Ninguna', 'Si el archivo no existe, Vite muestra error al compilar en vez de una imagen rota en producción', 'Las imágenes se ven en blanco y negro'], correcta: 1, explica: 'Además el nombre lleva un hash para que el navegador no use una versión vieja en caché.' }
          ]
        }]
      },
      // ------------------------------------------------------------------
      {
        id: 'm3s4',
        titulo: 'Limpiar la plantilla para empezar tu proyecto',
        subtitulo: 'Lo primero que se hace en un proyecto real: quitar el contenido de demostración y dejar una base limpia.',
        conceptos: {
          items: [
            '<strong>Borra lo que no usarás:</strong> logos de ejemplo y estilos de la demo.',
            '<strong>Configura el index.html:</strong> idioma <code>es</code>, título y favicon de tu proyecto.',
            '<strong>Haz un commit</strong> con la base limpia antes de empezar a programar.'
          ]
        },
        pasos: [
          {
            titulo: 'Ajusta index.html: idioma y título',
            corto: 'index.html',
            texto: '<p>Cambia <code>lang="en"</code> por <code>lang="es"</code> (mejora accesibilidad y SEO) y pon el nombre real del proyecto en el <code>&lt;title&gt;</code>.</p>',
            archivo: 'index.html',
            lenguaje: 'html',
            codigo: `<!doctype html>
<html lang="es">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="description" content="Catálogo de cursos del SENA CADPH Garzón" />
    <title>Catálogo SENA · ADSO</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>`,
            resaltar: '2,5,7,8'
          },
          {
            titulo: 'Borra los archivos de demostración',
            corto: 'Borrar',
            texto: '<ul><li><code>src/assets/react.svg</code></li><li><code>public/vite.svg</code> (reemplázalo por tu favicon)</li><li>Vacía <code>src/App.css</code> (o bórralo y quita su import)</li><li>Deja en <code>src/index.css</code> solo estilos base que vayas a usar</li></ul>',
            archivo: 'Terminal (PowerShell)',
            lenguaje: 'bash',
            codigo: `Remove-Item src/assets/react.svg
Remove-Item src/App.css`
          },
          {
            titulo: 'Simplifica App.jsx',
            corto: 'App.jsx',
            texto: '<p>Elimina los imports de logos y CSS borrados (si no, Vite mostrará error) y deja un componente mínimo.</p>',
            archivo: 'src/App.jsx',
            codigo: `function App() {
  return (
    <main>
      <h1>Catálogo SENA</h1>
      <p>Proyecto base listo 🚀</p>
    </main>
  );
}

export default App;`
          },
          {
            titulo: 'Guarda la base con Git',
            corto: 'Commit',
            texto: '<p>Con la base limpia, inicializa el repositorio y haz el primer commit.</p>',
            archivo: 'Terminal (PowerShell)',
            lenguaje: 'bash',
            codigo: `git init
git add .
git commit -m "chore: proyecto base con Vite y React"`
          }
        ],
        widgets: [{
          tipo: 'playground',
          titulo: 'Tu App.jsx limpio',
          descripcion: 'Este es el punto de partida de cualquier proyecto. Personalízalo con el nombre de tu proyecto.',
          codigo: `function App() {
  return (
    <main className="p-6">
      <h1 className="text-3xl font-extrabold text-green-700">Catálogo SENA</h1>
      <p className="text-slate-600">Proyecto base listo 🚀</p>
    </main>
  );
}

export default App;`,
          reto: 'Agrega un <code>&lt;footer&gt;</code> con el texto "ADSO 3314621 · CADPH Garzón".'
        }]
      },
      // ------------------------------------------------------------------
      {
        id: 'm3s5',
        titulo: 'Estructura escalable: organizar por tipo y por feature',
        subtitulo: 'Cuando el proyecto crece, necesitas carpetas con responsabilidades claras. Hay dos enfoques profesionales.',
        conceptos: {
          items: [
            '<strong>Por tipo (proyectos pequeños y medianos):</strong> <code>components/</code>, <code>pages/</code>, <code>hooks/</code>, <code>services/</code>, <code>utils/</code>.',
            '<strong>Por feature/dominio (proyectos grandes):</strong> <code>features/cursos</code>, <code>features/auth</code>, cada una con sus propios componentes, hooks y servicios.',
            '<strong>Reglas que no cambian:</strong> un componente por archivo, nombre en PascalCase, hooks con prefijo <code>use</code>, sin lógica de API dentro de los componentes visuales.'
          ]
        },
        pasos: [
          {
            titulo: 'Responsabilidad de cada carpeta',
            corto: 'Responsabilidades',
            texto: '<table><thead><tr><th>Carpeta</th><th>Contiene</th><th>Ejemplo</th></tr></thead><tbody><tr><td><code>components/</code></td><td>UI reutilizable</td><td><code>Boton.jsx</code></td></tr><tr><td><code>pages/</code></td><td>Pantallas completas</td><td><code>Catalogo.jsx</code></td></tr><tr><td><code>hooks/</code></td><td>Lógica con estado reutilizable</td><td><code>useCursos.js</code></td></tr><tr><td><code>services/</code></td><td>Comunicación con la API</td><td><code>cursosService.js</code></td></tr><tr><td><code>context/</code></td><td>Estado global</td><td><code>AuthContext.jsx</code></td></tr><tr><td><code>utils/</code></td><td>Funciones puras sin React</td><td><code>formatos.js</code></td></tr></tbody></table>'
          },
          {
            titulo: 'Alias @ para evitar rutas ../../..',
            corto: 'Alias @',
            texto: '<p>En carpetas profundas los imports se vuelven ilegibles: <code>../../../components/Boton</code>. Configura un alias para que <code>@</code> signifique <code>src/</code>:</p>',
            archivo: 'vite.config.js',
            codigo: `import path from 'node:path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, './src'),
    },
  },
})

// Uso: import Boton from '@/components/ui/Boton'`,
            resaltar: '7-11'
          },
          {
            titulo: '¿Cuándo pasar de "por tipo" a "por feature"?',
            corto: 'Cuándo cambiar',
            texto: '<p>Empieza <strong>por tipo</strong>: es simple y suficiente para la mayoría de proyectos formativos. Cuando <code>components/</code> tenga decenas de archivos de dominios distintos (cursos, usuarios, pagos...) y sea difícil encontrar las cosas, migra a <strong>features</strong>.</p><p>No hagas sobreingeniería: la mejor estructura es la que tu equipo entiende y mantiene.</p>'
          }
        ],
        widgets: [{
          tipo: 'explorador',
          titulo: 'Compara las dos estructuras',
          descripcion: 'Cambia entre "Por tipo" y "Por feature" y explora qué va en cada carpeta.',
          variantes: [
            { nombre: '📁 Por tipo', arbol: ARBOL_TIPO },
            { nombre: '🧩 Por feature', arbol: ARBOL_FEATURE }
          ]
        }]
      }
    ],
    lab: {
      id: 'lab-m3',
      titulo: 'Reto del Módulo 3: ¿dónde va cada archivo?',
      descripcion: 'Eres el líder técnico del proyecto "Catálogo SENA". Decide la ubicación correcta de cada archivo y responde sobre el arranque de la app.',
      widgets: [{
        tipo: 'quiz',
        id: 'quiz-m3',
        titulo: 'Quiz: organización del proyecto',
        descripcion: '7 decisiones de arquitectura de carpetas.',
        preguntas: [
          { p: 'Creaste el componente <code>TarjetaCurso.jsx</code>, que se reutiliza en 3 páginas. ¿Dónde va?', opciones: ['<code>src/components/</code>', '<code>public/</code>', '<code>node_modules/</code>', 'En la raíz del proyecto'], correcta: 0, explica: 'Los componentes reutilizables viven en <code>src/components/</code>.' },
          { p: 'Una función <code>formatearPesos(valor)</code> que no usa React. ¿Dónde va?', opciones: ['<code>src/hooks/</code>', '<code>src/utils/</code>', '<code>src/pages/</code>'], correcta: 1, explica: 'Las funciones puras sin estado ni JSX van en <code>utils/</code>.' },
          { p: 'La función que hace <code>fetch</code> a <code>/api/cursos</code>. ¿Dónde va?', opciones: ['Dentro del JSX del botón', '<code>src/services/</code>', '<code>public/</code>'], correcta: 1, explica: 'Separar la comunicación con la API en <code>services/</code> facilita cambiarla, probarla y reutilizarla.' },
          { p: '<code>useCursos</code> carga cursos y maneja <code>loading</code> y <code>error</code> con useState/useEffect. ¿Dónde va?', opciones: ['<code>src/hooks/useCursos.js</code>', '<code>src/components/useCursos.jsx</code>', '<code>src/utils/cursos.js</code>'], correcta: 0, explica: 'Es un custom hook: lógica con estado reutilizable, prefijo <code>use</code>, carpeta <code>hooks/</code>.' },
          { p: '¿Qué archivo conecta React con el <code>&lt;div id="root"&gt;</code>?', opciones: ['<code>App.jsx</code>', '<code>main.jsx</code> con <code>createRoot</code>', '<code>vite.config.js</code>'], correcta: 1, explica: '<code>main.jsx</code> llama a <code>createRoot(document.getElementById(\'root\')).render(&lt;App /&gt;)</code>.' },
          { p: 'Quieres que la pestaña del navegador diga "Catálogo SENA". ¿Qué archivo editas?', opciones: ['<code>App.jsx</code>', '<code>index.html</code> (etiqueta <code>&lt;title&gt;</code>)', '<code>package.json</code>'], correcta: 1, explica: 'El título del documento está en el <code>index.html</code> de la raíz.' },
          { p: 'Tu compañero subió <code>node_modules</code> al repositorio. ¿Qué archivo debió evitarlo?', opciones: ['<code>.gitignore</code>', '<code>README.md</code>', '<code>eslint.config.js</code>'], correcta: 0, explica: 'El <code>.gitignore</code> de Vite ya incluye <code>node_modules</code>; si se subió, probablemente se borró esa línea o se forzó con <code>git add -f</code>.' }
        ]
      }]
    }
  });
})();
