/* Módulo 2 · Instalación con Vite */
(function () {
  // Pasos reutilizables del asistente "npm create vite"
  const NOMBRE_VALIDO = /^[a-z0-9][a-z0-9-]*$/;

  const pasoCrear = {
    tipo: 'cmd',
    corto: 'npm create vite@latest',
    instruccion: 'Crea el proyecto con el asistente oficial: npm create vite@latest',
    reto: 'Ejecuta el comando oficial que crea un proyecto nuevo con Vite (usa la última versión).',
    porQue: '<code>npm create vite@latest</code> descarga temporalmente el asistente <em>create-vite</em> en su última versión y genera la plantilla del proyecto.',
    esperado: /^npm\s+create\s+vite(?:@latest)?(?:\s+([a-z0-9][\w-]*))?(?:\s+--\s+--template\s+(react(?:-ts)?))?\s*$/i,
    alCoincidir: (m, v) => {
      if (m[1]) {
        if (NOMBRE_VALIDO.test(m[1])) { v.proyecto = m[1]; v.saltar.push('nombre'); }
      }
      if (m[2]) v.saltar.push('framework', 'variante');
    },
    salida: 'Need to install the following packages:\n  create-vite@latest\nOk to proceed? (y) y\n\n┌  create-vite',
    pista: 'Escribe: npm create vite@latest',
    errores: [
      { patron: /create-react-app|npx\s+create-react-app/i, mensaje: 'Create React App está obsoleto (deprecado desde 2025). Usa Vite: npm create vite@latest' },
      { patron: /^npm\s+install\s+vite/i, mensaje: 'npm install vite instala la herramienta en un proyecto existente; para CREAR uno nuevo usa npm create vite@latest' },
      { patron: /^npm\s+create\s+vite.*[A-Z ]/, mensaje: 'El nombre del proyecto debe ir en minúsculas y sin espacios (usa guiones: mi-app).' }
    ]
  };

  const pasoNombre = {
    tipo: 'input', id: 'nombre', corto: 'Project name', pregunta: 'Project name:', defecto: 'vite-project', variable: 'proyecto',
    instruccion: 'Escribe el nombre del proyecto en minúsculas y con guiones, por ejemplo: mi-app',
    validar: NOMBRE_VALIDO,
    error: 'Usa solo minúsculas, números y guiones. Sin espacios, tildes ni mayúsculas (ej. catalogo-sena).',
    pista: 'Escribe mi-app y presiona Enter.',
    explica: 'El nombre será el nombre de la carpeta y el campo "name" del package.json.'
  };

  const pasoFramework = {
    tipo: 'select', id: 'framework', corto: 'Select a framework', pregunta: 'Select a framework:',
    opciones: ['Vanilla', 'Vue', 'React', 'Preact', 'Lit', 'Svelte', 'Solid', 'Qwik', 'Angular', 'Others'],
    correcta: 'React',
    instruccion: 'Selecciona React en la lista de frameworks.',
    error: 'En este curso trabajamos con React. ¡Pero Vite también sirve para Vue, Svelte y más!',
    pista: 'Haz clic en "React".',
    explica: 'Vite es agnóstico: el mismo motor sirve para React, Vue, Svelte...'
  };

  const pasoVariante = {
    tipo: 'select', id: 'variante', corto: 'Select a variant', pregunta: 'Select a variant:',
    opciones: ['TypeScript', 'TypeScript + SWC', 'JavaScript', 'JavaScript + SWC', 'React Router v7 ↗'],
    correcta: 'JavaScript',
    instruccion: 'Elige la variante JavaScript (archivos .jsx).',
    error: 'Para aprender los fundamentos usamos JavaScript. TypeScript lo verás después (plantilla react-ts).',
    pista: 'Haz clic en "JavaScript".',
    explica: 'JavaScript genera archivos .jsx. La variante TypeScript genera .tsx con tipado estático.'
  };

  const pasoInstalarAhora = {
    tipo: 'select', id: 'instalar', corto: 'Install and start now?', pregunta: 'Install with npm and start now?',
    opciones: ['Yes', 'No'], correcta: 'No',
    instruccion: 'Responde No: haremos la instalación paso a paso para entender cada comando.',
    error: 'En clase respondemos No para ejecutar cada comando manualmente y entender qué hace.',
    pista: 'Haz clic en "No".',
    salida: '◇  Scaffolding project in C:\\Users\\aprendiz\\proyectos\\{proyecto}...\n│\n└  Done. Now run:\n\n  cd {proyecto}\n  npm install\n  npm run dev',
    explica: 'Las versiones recientes de create-vite ofrecen instalar y arrancar automáticamente.'
  };

  const pasoCd = {
    tipo: 'cmd', corto: 'cd {proyecto}',
    instruccion: 'Entra a la carpeta del proyecto: cd {proyecto}',
    reto: 'Muévete dentro de la carpeta que se acaba de crear.',
    porQue: 'Todos los comandos de npm se ejecutan dentro de la carpeta donde está el <code>package.json</code>.',
    esperado: '^cd\\s+(\\.\\/|\\.\\\\)?{proyecto}[\\\\/]?$',
    cwd: 'C:\\Users\\aprendiz\\proyectos\\{proyecto}',
    pista: 'Escribe: cd {proyecto}',
    errores: [{ patron: /^npm/i, mensaje: 'Primero entra a la carpeta del proyecto con cd; si no, npm no encontrará el package.json.' }],
    explica: 'Ahora la terminal está dentro de la carpeta del proyecto.'
  };

  const pasoInstall = {
    tipo: 'cmd', corto: 'npm install',
    instruccion: 'Instala las dependencias: npm install',
    reto: 'Descarga las dependencias definidas en el package.json.',
    porQue: 'Lee el <code>package.json</code>, descarga React, Vite y demás librerías en <code>node_modules/</code> y crea <code>package-lock.json</code>.',
    esperado: /^npm\s+(install|i)\s*$/i,
    salida: '\nadded 156 packages, and audited 157 packages in 14s\n\n33 packages are looking for funding\n  run `npm fund` for details\n\nfound 0 vulnerabilities',
    pista: 'Escribe: npm install (o su forma corta npm i)',
    errores: [{ patron: /^npm\s+(run\s+)?(dev|start)/i, mensaje: 'Aún no hay dependencias instaladas: sin npm install, el comando vite no existe. Ejecuta primero npm install.' }],
    explica: 'Se creó la carpeta node_modules/ con todas las dependencias.'
  };

  const pasoDev = {
    tipo: 'cmd', corto: 'npm run dev',
    instruccion: 'Levanta el servidor de desarrollo: npm run dev',
    reto: 'Arranca el servidor de desarrollo de Vite.',
    porQue: 'Ejecuta el script <code>"dev": "vite"</code> del package.json: un servidor local con recarga en caliente (HMR).',
    esperado: /^npm\s+run\s+dev\s*$/i,
    salida: '\n> {proyecto}@0.0.0 dev\n> vite\n\n  VITE v7.2.2  ready in 386 ms\n\n  ➜  Local:   http://localhost:5173/\n  ➜  Network: use --host to expose\n  ➜  press h + enter to show help',
    navegador: true,
    pista: 'Escribe: npm run dev',
    errores: [
      { patron: /^npm\s+start/i, mensaje: 'En los proyectos Vite no existe el script "start". El script de desarrollo se llama "dev": npm run dev' },
      { patron: /^npm\s+dev/i, mensaje: 'Los scripts personalizados se ejecutan con "run": npm run dev' }
    ],
    explica: 'Servidor activo. Abre http://localhost:5173 (Ctrl + clic sobre el enlace en VS Code).'
  };

  const pasoNode = {
    tipo: 'cmd', corto: 'node -v',
    instruccion: 'Verifica la versión de Node.js: node -v',
    reto: 'Comprueba qué versión de Node.js tienes instalada.',
    porQue: 'Vite necesita Node.js 20.19+ o 22.12+. Si la versión es menor, el proyecto no arrancará.',
    esperado: /^node\s+(-v|--version)\s*$/i,
    salida: 'v22.12.0',
    pista: 'Escribe: node -v',
    explica: 'Node 22 LTS: compatible con Vite.'
  };

  const pasoNpm = {
    tipo: 'cmd', corto: 'npm -v',
    instruccion: 'Verifica la versión de npm: npm -v',
    reto: 'Comprueba que el gestor de paquetes está disponible.',
    esperado: /^npm\s+(-v|--version)\s*$/i,
    salida: '10.9.0',
    pista: 'Escribe: npm -v',
    explica: 'npm viene incluido con Node.js.'
  };

  (window.CURSO_MODULOS = window.CURSO_MODULOS || []).push({
    id: 'm2',
    num: 2,
    titulo: 'Instalación con Vite',
    corto: 'Vite',
    icono: '⚡',
    color: '#7C3AED',
    descripcion: 'Crea tu primer proyecto React con Vite paso a paso: asistente, dependencias, servidor de desarrollo, HMR y scripts.',
    slides: [
      // ------------------------------------------------------------------
      {
        id: 'm2s1',
        titulo: '¿Qué es Vite y por qué no usar Create React App?',
        subtitulo: 'Vite (se pronuncia <em>"vit"</em>, "rápido" en francés) es la herramienta recomendada hoy para crear y ejecutar proyectos React en el navegador.',
        conceptos: {
          items: [
            '<strong>Herramienta de construcción (build tool):</strong> convierte tu JSX, CSS e imágenes en archivos que el navegador entiende, y te da un servidor local para desarrollar.',
            '<strong>Servidor de desarrollo instantáneo:</strong> no empaqueta toda la app al arrancar; sirve los archivos como <em>módulos ES nativos</em> a medida que el navegador los pide.',
            '<strong>HMR (Hot Module Replacement):</strong> al guardar un archivo, solo ese módulo se reemplaza en el navegador sin perder el estado.',
            '<strong>Create React App (CRA) está obsoleto:</strong> el equipo de React lo deprecó en febrero de 2025. Los tutoriales con <code>npx create-react-app</code> ya no se deben seguir.'
          ]
        },
        pasos: [
          {
            titulo: 'El navegador no entiende JSX directamente',
            corto: 'Por qué una herramienta',
            texto: '<p>Si abres un archivo <code>.jsx</code> directamente en el navegador, obtendrás un error de sintaxis: el navegador solo entiende HTML, CSS y JavaScript estándar.</p><p>Necesitamos una herramienta que <strong>transforme</strong> el JSX en JavaScript, resuelva los <code>import</code> de paquetes de npm y optimice todo para producción. Esa herramienta es Vite.</p>'
          },
          {
            titulo: 'Modo desarrollo: rápido gracias a los módulos ES',
            corto: 'npm run dev',
            texto: '<p>Las herramientas antiguas (como Webpack en CRA) <strong>empaquetaban toda la aplicación</strong> antes de mostrarte algo: en proyectos grandes, arrancar podía tardar minutos.</p><p>Vite arranca en milisegundos porque deja que el navegador pida cada archivo con <code>import</code> y solo transforma el que se necesita en ese momento (usando <strong>esbuild</strong>, escrito en Go, muy rápido).</p>'
          },
          {
            titulo: 'Modo producción: un paquete optimizado',
            corto: 'npm run build',
            texto: '<p>Para publicar, <code>npm run build</code> genera la carpeta <code>dist/</code> con archivos <strong>minificados</strong>, con nombres únicos (hash) para la caché y divididos para cargar rápido.</p><p>Esos archivos son estáticos: se pueden subir a cualquier hosting (Netlify, Vercel, GitHub Pages, un servidor Nginx...).</p>'
          },
          {
            titulo: 'Vite no es solo para React',
            corto: 'Agnóstico',
            texto: '<p>Vite funciona con React, Vue, Svelte, Solid, Preact y JavaScript puro. También es la base de frameworks como Astro, SvelteKit, Nuxt y React Router. Lo que aprendas aquí te sirve en muchos proyectos.</p>'
          }
        ],
        comparar: {
          mal: {
            titulo: 'Create React App (obsoleto)',
            etiqueta: 'No usar',
            archivo: 'Terminal',
            lenguaje: 'bash',
            codigo: `# ❌ Deprecado desde febrero de 2025
npx create-react-app mi-app
cd mi-app
npm start
# Arranque lento, sin mantenimiento,
# dependencias con vulnerabilidades`,
            explica: 'Muchos videos y blogs antiguos aún lo enseñan. Si ves <code>react-scripts</code> en un package.json, es un proyecto CRA.'
          },
          bien: {
            titulo: 'Vite (recomendado)',
            etiqueta: 'Estándar actual',
            archivo: 'Terminal',
            lenguaje: 'bash',
            codigo: `# ✅ Herramienta moderna y mantenida
npm create vite@latest mi-app
cd mi-app
npm install
npm run dev
# Listo en milisegundos en http://localhost:5173`,
            explica: 'Arranque instantáneo, HMR muy rápido y build optimizado para producción.'
          }
        },
        widgets: [{
          tipo: 'quiz',
          id: 'q-m2-vite',
          titulo: 'Comprueba: Vite en 3 preguntas',
          preguntas: [
            { p: '¿Por qué no podemos abrir un archivo <code>.jsx</code> directamente en el navegador?', opciones: ['Porque el navegador no entiende la sintaxis JSX: hay que transformarla a JavaScript', 'Porque los archivos .jsx son privados', 'Porque necesitan internet'], correcta: 0, explica: 'Vite (con esbuild/Babel) convierte el JSX en llamadas de JavaScript normales.' },
            { p: '¿Qué comando genera la versión optimizada para publicar?', opciones: ['<code>npm run dev</code>', '<code>npm run build</code>', '<code>npm start</code>'], correcta: 1, explica: '<code>build</code> crea la carpeta <code>dist/</code> lista para producción.' },
            { p: 'Un tutorial te pide ejecutar <code>npx create-react-app</code>. ¿Qué haces?', opciones: ['Lo sigo igual', 'Uso <code>npm create vite@latest</code> porque CRA está deprecado', 'Instalo Webpack a mano'], correcta: 1, explica: 'CRA fue deprecado oficialmente en 2025. Vite es la opción recomendada para SPA.' }
          ]
        }]
      },
      // ------------------------------------------------------------------
      {
        id: 'm2s2',
        titulo: 'Paso 1 · Crear el proyecto con npm create vite',
        subtitulo: 'El asistente interactivo <code>create-vite</code> te hace unas preguntas y genera la estructura completa del proyecto.',
        conceptos: {
          items: [
            '<strong>Ubícate primero</strong> en tu carpeta de proyectos con <code>cd</code>: el asistente crea una subcarpeta nueva ahí.',
            '<strong>Nombre del proyecto:</strong> minúsculas, sin espacios ni tildes, palabras separadas con guion (<em>kebab-case</em>): <code>catalogo-sena</code>.',
            '<strong>Framework:</strong> React. <strong>Variante:</strong> JavaScript (en este curso) o TypeScript (más adelante).'
          ]
        },
        pasos: [
          {
            titulo: 'Abre la terminal en tu carpeta de proyectos',
            corto: 'Ubicarse',
            texto: '<p>En VS Code abre la carpeta donde guardas tus proyectos (<em>Archivo → Abrir carpeta</em>) y luego la terminal integrada con <kbd>Ctrl</kbd> + <kbd>ñ</kbd>.</p><p>El texto antes de <code>&gt;</code> te indica en qué carpeta estás.</p>',
            archivo: 'Terminal (PowerShell)',
            lenguaje: 'bash',
            codigo: `PS C:\\Users\\aprendiz> cd proyectos
PS C:\\Users\\aprendiz\\proyectos>`
          },
          {
            titulo: 'Ejecuta el asistente de Vite',
            corto: 'Ejecutar',
            texto: '<p><code>npm create vite@latest</code> descarga el paquete <em>create-vite</em> en su última versión y lo ejecuta. La primera vez npm te pregunta si deseas instalarlo: responde <kbd>y</kbd>.</p>',
            archivo: 'Terminal (PowerShell)',
            lenguaje: 'bash',
            codigo: `npm create vite@latest`
          },
          {
            titulo: 'Responde las preguntas del asistente',
            corto: 'Preguntas',
            texto: '<ol><li><strong>Project name:</strong> <code>mi-app</code></li><li><strong>Select a framework:</strong> React (muévete con las flechas ↑ ↓ y confirma con Enter)</li><li><strong>Select a variant:</strong> JavaScript</li><li><strong>Install with npm and start now?</strong> No (lo haremos paso a paso)</li></ol>',
            nota: 'Según la versión de create-vite pueden aparecer preguntas adicionales o variantes nuevas en la lista. Las respuestas clave son siempre: <strong>React</strong> y <strong>JavaScript</strong>.'
          },
          {
            titulo: 'Atajo: todo en un solo comando',
            corto: 'Atajo',
            texto: '<p>Cuando ya conozcas el proceso, puedes pasar el nombre y la plantilla directamente y saltarte las preguntas. El <code>--</code> separa los argumentos de npm de los argumentos que recibe create-vite.</p>',
            archivo: 'Terminal (PowerShell)',
            lenguaje: 'bash',
            codigo: `# JavaScript
npm create vite@latest mi-app -- --template react

# TypeScript
npm create vite@latest mi-app -- --template react-ts`
          }
        ],
        widgets: [{
          tipo: 'terminal',
          id: 'term-crear',
          titulo: 'Simulador: crea tu proyecto con el asistente de Vite',
          descripcion: 'Escribe los comandos como lo harías en VS Code. Si te equivocas, el simulador te explica el error.',
          modo: 'guiado',
          final: 'Tu proyecto <strong>{proyecto}</strong> fue creado. En la siguiente slide instalarás las dependencias y lo ejecutarás.',
          pasos: [pasoNode, pasoNpm, pasoCrear, pasoNombre, pasoFramework, pasoVariante, pasoInstalarAhora]
        }]
      },
      // ------------------------------------------------------------------
      {
        id: 'm2s3',
        titulo: 'Paso 2 · Instalar dependencias y levantar el servidor',
        subtitulo: 'Tres comandos que repetirás en cada proyecto: <code>cd</code>, <code>npm install</code> y <code>npm run dev</code>.',
        conceptos: {
          items: [
            '<strong><code>npm install</code></strong> lee el <code>package.json</code> y descarga las dependencias en <code>node_modules/</code>. Se ejecuta una vez al crear o clonar un proyecto.',
            '<strong><code>npm run dev</code></strong> arranca el servidor de desarrollo de Vite en <code>http://localhost:5173</code>.',
            '<strong><kbd>Ctrl</kbd> + <kbd>C</kbd></strong> detiene el servidor. Mientras esté corriendo, esa terminal queda ocupada: abre otra (<kbd>+</kbd>) para más comandos.'
          ]
        },
        pasos: [
          {
            titulo: 'Entra a la carpeta del proyecto',
            corto: 'cd',
            texto: '<p>El asistente creó la carpeta, pero tu terminal sigue afuera. Si ejecutas npm fuera de la carpeta verás el error <em>"Could not read package.json"</em>.</p>',
            archivo: 'Terminal (PowerShell)',
            lenguaje: 'bash',
            codigo: `cd mi-app`,
            nota: 'Mejor aún: en VS Code usa <em>Archivo → Abrir carpeta</em> y abre <code>mi-app</code>. Así la terminal y el explorador quedan ubicados en el proyecto.'
          },
          {
            titulo: 'Instala las dependencias',
            corto: 'npm install',
            texto: '<p>Se crean dos cosas nuevas:</p><ul><li><code>node_modules/</code>: el código de React, Vite y sus dependencias (cientos de paquetes). <strong>Nunca se sube a Git.</strong></li><li><code>package-lock.json</code>: registra la versión exacta instalada de cada paquete para que todo el equipo tenga lo mismo. <strong>Sí se sube a Git.</strong></li></ul>',
            archivo: 'Terminal (PowerShell)',
            lenguaje: 'bash',
            codigo: `npm install
# added 156 packages in 14s`
          },
          {
            titulo: 'Arranca el servidor de desarrollo',
            corto: 'npm run dev',
            texto: '<p>Vite muestra la URL local. En VS Code puedes abrirla con <kbd>Ctrl</kbd> + clic. Verás la página de bienvenida de Vite + React con un contador.</p>',
            archivo: 'Terminal (PowerShell)',
            lenguaje: 'bash',
            codigo: `npm run dev

  VITE v7.2.2  ready in 386 ms
  ➜  Local:   http://localhost:5173/`
          },
          {
            titulo: 'Al clonar un proyecto de GitHub',
            corto: 'Clonar',
            texto: '<p>Como <code>node_modules/</code> no está en el repositorio, después de clonar siempre debes instalar:</p>',
            archivo: 'Terminal (PowerShell)',
            lenguaje: 'bash',
            codigo: `git clone https://github.com/usuario/proyecto.git
cd proyecto
npm install      # ← sin esto, npm run dev falla
npm run dev`
          }
        ],
        widgets: [{
          tipo: 'terminal',
          id: 'term-dev',
          titulo: 'Simulador: instala y ejecuta tu proyecto',
          descripcion: 'Continúa desde donde quedó el asistente. Al final verás tu app corriendo en el navegador simulado.',
          modo: 'guiado',
          final: 'Tu app React está corriendo en <strong>http://localhost:5173</strong>. ¡Haz clic en el contador del navegador simulado!',
          pasos: [pasoCd, pasoInstall, pasoDev]
        }]
      },
      // ------------------------------------------------------------------
      {
        id: 'm2s4',
        titulo: 'HMR: ve tus cambios en vivo al guardar',
        subtitulo: 'Con el servidor de desarrollo corriendo, cada vez que guardas un archivo (<kbd>Ctrl</kbd> + <kbd>S</kbd>) el navegador se actualiza en milisegundos.',
        conceptos: {
          items: [
            '<strong>Hot Module Replacement:</strong> Vite reemplaza solo el módulo que cambió, sin recargar toda la página.',
            '<strong>Se conserva el estado:</strong> si el contador va en 5 y cambias un texto, sigue en 5 (gracias a React Refresh).',
            '<strong>Activa el autoguardado</strong> en VS Code (<em>File → Auto Save</em>) o guarda con <kbd>Ctrl</kbd> + <kbd>S</kbd> para ver los cambios.'
          ]
        },
        pasos: [
          {
            titulo: 'Abre src/App.jsx y modifica un texto',
            corto: 'Editar',
            texto: '<p>Con <code>npm run dev</code> corriendo, abre <code>src/App.jsx</code>, cambia el texto del <code>&lt;h1&gt;</code> y guarda. El navegador se actualiza solo.</p>',
            archivo: 'src/App.jsx',
            codigo: `<h1>Vite + React</h1>
{/* cámbialo por: */}
<h1>Mi primera app ADSO 🚀</h1>`
          },
          {
            titulo: 'Observa que el estado se conserva',
            corto: 'Estado',
            texto: '<p>Haz clic en el contador varias veces, luego cambia otro texto y guarda. El número <strong>no vuelve a 0</strong>: Vite y React Refresh actualizan el componente manteniendo su estado.</p>'
          },
          {
            titulo: 'Si cometes un error, Vite te avisa',
            corto: 'Errores',
            texto: '<p>Si guardas con un error de sintaxis, Vite muestra un <strong>overlay rojo</strong> en el navegador con el archivo y la línea exacta. Corrige, guarda y desaparece. Revisa también la terminal y la consola del navegador (F12).</p>'
          }
        ],
        widgets: [{
          tipo: 'playground',
          titulo: 'Practica el HMR: edita y observa',
          descripcion: 'Este es el App.jsx de la plantilla de Vite (simplificado). Haz clic en el contador y después cambia los textos: el contador se reinicia aquí al recompilar, pero en tu proyecto Vite real se conserva.',
          codigo: `import { useState } from 'react';

function App() {
  const [count, setCount] = useState(0);

  return (
    <div className="text-center p-6">
      <div className="text-5xl mb-2">⚡ ⚛️</div>
      <h1>Vite + React</h1>
      <div className="card">
        <button onClick={() => setCount((count) => count + 1)}>
          count is {count}
        </button>
        <p>
          Edit <code>src/App.jsx</code> and save to test HMR
        </p>
      </div>
      <p className="text-slate-400 text-sm">
        Click on the Vite and React logos to learn more
      </p>
    </div>
  );
}

export default App;`,
          reto: 'Traduce todos los textos al español y cambia <code>count is</code> por <code>Clics:</code>.'
        }]
      },
      // ------------------------------------------------------------------
      {
        id: 'm2s5',
        titulo: 'Los scripts y las dependencias del package.json',
        subtitulo: 'El <code>package.json</code> es la "cédula" del proyecto: nombre, scripts disponibles y librerías que necesita.',
        conceptos: {
          items: [
            '<strong>scripts:</strong> atajos que se ejecutan con <code>npm run &lt;nombre&gt;</code>: <code>dev</code>, <code>build</code>, <code>preview</code>, <code>lint</code>.',
            '<strong>dependencies:</strong> lo que tu app necesita para funcionar en el navegador (<code>react</code>, <code>react-dom</code>).',
            '<strong>devDependencies:</strong> herramientas solo para desarrollar (<code>vite</code>, <code>eslint</code>, plugins).',
            '<strong>El símbolo <code>^</code>:</strong> permite actualizaciones menores compatibles (<code>^19.1.0</code> acepta 19.2.0 pero no 20.0.0).'
          ]
        },
        pasos: [
          {
            titulo: 'Lee la sección scripts',
            corto: 'scripts',
            texto: '<table><thead><tr><th>Comando</th><th>Qué hace</th></tr></thead><tbody><tr><td><code>npm run dev</code></td><td>Servidor de desarrollo con HMR (puerto 5173).</td></tr><tr><td><code>npm run build</code></td><td>Genera la versión de producción en <code>dist/</code>.</td></tr><tr><td><code>npm run preview</code></td><td>Sirve <code>dist/</code> localmente para probar el build (puerto 4173).</td></tr><tr><td><code>npm run lint</code></td><td>Revisa el código con ESLint.</td></tr></tbody></table>',
            archivo: 'package.json',
            lenguaje: 'json',
            codigo: `{
  "name": "mi-app",
  "private": true,
  "version": "0.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "lint": "eslint .",
    "preview": "vite preview"
  }
}`,
            resaltar: '6-11'
          },
          {
            titulo: 'dependencies vs devDependencies',
            corto: 'Dependencias',
            texto: '<p>Para instalar una librería nueva:</p><ul><li><code>npm install axios</code> → va a <strong>dependencies</strong> (la usa la app).</li><li><code>npm install -D prettier</code> → va a <strong>devDependencies</strong> (solo la usas tú al programar).</li></ul>',
            archivo: 'package.json',
            lenguaje: 'json',
            codigo: `"dependencies": {
  "react": "^19.1.0",
  "react-dom": "^19.1.0"
},
"devDependencies": {
  "@vitejs/plugin-react": "^4.5.2",
  "eslint": "^9.29.0",
  "vite": "^7.0.0"
}`,
            nota: 'Los números exactos de versión cambian con el tiempo; lo importante es entender para qué sirve cada sección.'
          },
          {
            titulo: 'Construye y previsualiza la versión de producción',
            corto: 'build y preview',
            texto: '<p><code>npm run build</code> crea <code>dist/</code> con HTML, CSS y JS minificados. <code>npm run preview</code> la sirve en <code>localhost:4173</code> para que verifiques que todo funciona antes de publicar.</p>',
            archivo: 'Terminal (PowerShell)',
            lenguaje: 'bash',
            codigo: `npm run build
# dist/index.html                 0.46 kB
# dist/assets/index-BxQz3k1a.css  1.39 kB
# dist/assets/index-D4kP0mTq.js 195.12 kB

npm run preview
# ➜  Local:   http://localhost:4173/`
          }
        ],
        widgets: [{
          tipo: 'terminal',
          id: 'term-build',
          titulo: 'Simulador: build, preview y lint',
          descripcion: 'Practica los scripts que usarás antes de entregar o publicar un proyecto.',
          modo: 'guiado',
          cwdProyecto: true,
          final: 'Generaste la versión de producción, la previsualizaste y revisaste el código. ¡Ese es el flujo antes de cada entrega!',
          pasos: [
            {
              tipo: 'cmd', corto: 'npm run lint', instruccion: 'Revisa la calidad del código: npm run lint',
              porQue: 'ESLint detecta variables sin usar, hooks mal ubicados y otros errores comunes antes de que lleguen a producción.',
              esperado: /^npm\s+run\s+lint\s*$/i, salida: '\n> mi-app@0.0.0 lint\n> eslint .\n\n✔ Sin problemas encontrados', pista: 'Escribe: npm run lint', explica: 'Código sin errores de ESLint.'
            },
            {
              tipo: 'cmd', corto: 'npm run build', instruccion: 'Genera la versión de producción: npm run build',
              porQue: 'Vite empaqueta, minifica y agrega un hash a los nombres de archivo para la caché del navegador.',
              esperado: /^npm\s+run\s+build\s*$/i,
              salida: '\n> mi-app@0.0.0 build\n> vite build\n\nvite v7.2.2 building for production...\n✓ 32 modules transformed.\ndist/index.html                   0.46 kB │ gzip:  0.30 kB\ndist/assets/react-CHdo91hT.svg    4.13 kB │ gzip:  2.05 kB\ndist/assets/index-D8b4DHJx.css    1.39 kB │ gzip:  0.71 kB\ndist/assets/index-DkC6sYbQ.js   195.12 kB │ gzip: 61.25 kB\n✓ built in 1.12s',
              errores: [{ patron: /^npm\s+build/i, mensaje: 'Falta "run": npm run build' }],
              pista: 'Escribe: npm run build', explica: 'Se creó la carpeta dist/ lista para publicar.'
            },
            {
              tipo: 'cmd', corto: 'npm run preview', instruccion: 'Prueba el build localmente: npm run preview',
              porQue: 'El servidor de desarrollo y el build no son idénticos: siempre prueba el build antes de publicar.',
              esperado: /^npm\s+run\s+preview\s*$/i,
              salida: '\n> mi-app@0.0.0 preview\n> vite preview\n\n  ➜  Local:   http://localhost:4173/\n  ➜  Network: use --host to expose',
              pista: 'Escribe: npm run preview', explica: 'La versión de producción corre en el puerto 4173.'
            }
          ]
        }]
      },
      // ------------------------------------------------------------------
      {
        id: 'm2s6',
        titulo: 'Solución de problemas comunes al instalar',
        subtitulo: 'Los errores más frecuentes en el aula y cómo resolverlos en minutos.',
        conceptos: {
          items: [
            '<strong>Lee el mensaje completo:</strong> la terminal casi siempre dice qué falló y en qué archivo.',
            '<strong>Verifica dónde estás:</strong> la mayoría de errores de npm vienen de ejecutar comandos fuera de la carpeta del proyecto.',
            '<strong>Ante la duda, reinstala:</strong> borrar <code>node_modules</code> y ejecutar <code>npm install</code> soluciona muchos problemas extraños.'
          ]
        },
        pasos: [
          {
            titulo: '"npm no se reconoce como un comando"',
            corto: 'npm no existe',
            texto: '<p>Node.js no está instalado o la terminal se abrió antes de instalarlo. Instala Node LTS, <strong>cierra VS Code por completo</strong> y vuelve a abrirlo.</p>'
          },
          {
            titulo: '"la ejecución de scripts está deshabilitada"',
            corto: 'PowerShell',
            texto: '<p>Política de seguridad de PowerShell. Permite scripts firmados solo para tu usuario:</p>',
            archivo: 'Terminal (PowerShell)',
            lenguaje: 'bash',
            codigo: `Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned`
          },
          {
            titulo: '"Could not read package.json" / "ENOENT"',
            corto: 'Carpeta incorrecta',
            texto: '<p>Estás fuera de la carpeta del proyecto. Revisa el prompt (<code>PS C:\\...\\&gt;</code>), usa <code>cd mi-app</code> o abre la carpeta correcta en VS Code.</p>'
          },
          {
            titulo: '"Port 5173 is in use"',
            corto: 'Puerto ocupado',
            texto: '<p>Ya tienes otro servidor de Vite corriendo (quizás en otra terminal). Vite usará automáticamente el siguiente puerto (5174). Para liberar el puerto, ve a la otra terminal y presiona <kbd>Ctrl</kbd> + <kbd>C</kbd>.</p>'
          },
          {
            titulo: 'Errores raros de dependencias: reinstalación limpia',
            corto: 'Reinstalar',
            texto: '<p>Si aparecen errores extraños después de cambiar versiones o copiar el proyecto entre equipos:</p>',
            archivo: 'Terminal (PowerShell)',
            lenguaje: 'bash',
            codigo: `Remove-Item -Recurse -Force node_modules
npm install
npm run dev`,
            nota: 'Nunca copies la carpeta <code>node_modules</code> en una USB o la subas a Drive/GitHub: es enorme y depende del sistema operativo. Comparte el proyecto sin ella y ejecuta <code>npm install</code>.'
          }
        ],
        widgets: [{
          tipo: 'quiz',
          id: 'q-m2-errores',
          titulo: 'Diagnóstico rápido: ¿qué harías?',
          preguntas: [
            { p: 'Ejecutas <code>npm run dev</code> y aparece <em>"Missing script: dev"</em> o <em>"Could not read package.json"</em>. ¿Causa más probable?', opciones: ['Estás en una carpeta que no es la del proyecto', 'React no está instalado en Windows', 'Falta internet'], correcta: 0, explica: 'npm busca el package.json en la carpeta actual. Usa <code>cd</code> para entrar al proyecto.' },
            { p: 'Clonaste el proyecto de un compañero y <code>npm run dev</code> dice <em>"vite no se reconoce"</em>. ¿Qué falta?', opciones: ['Ejecutar <code>npm install</code>', 'Reinstalar Windows', 'Cambiar el puerto'], correcta: 0, explica: 'node_modules no viene en el repositorio. <code>npm install</code> descarga Vite y las demás dependencias.' },
            { p: '¿Cuál de estas carpetas NO debe subirse a GitHub?', opciones: ['<code>src/</code>', '<code>public/</code>', '<code>node_modules/</code>'], correcta: 2, explica: 'node_modules se regenera con npm install. Por eso viene incluido en el <code>.gitignore</code> de la plantilla.' }
          ]
        }]
      }
    ],
    lab: {
      id: 'lab-m2',
      titulo: 'Reto del Módulo 2: instalación sin ayuda',
      descripcion: 'Modo reto: los pasos están ocultos. Crea el proyecto <strong>catalogo-sena</strong> desde cero hasta verlo en el navegador. Si te bloqueas, usa la pista (se nota en tu evidencia 😉).',
      widgets: [
        {
          tipo: 'terminal',
          id: 'term-reto-m2',
          titulo: 'Reto: del cero al navegador',
          descripcion: 'Crea un proyecto React (JavaScript) con Vite llamado <code>catalogo-sena</code>, instala dependencias y arráncalo.',
          modo: 'reto',
          vars: { proyecto: 'catalogo-sena' },
          final: '¡Creaste y ejecutaste <strong>catalogo-sena</strong> sin ayuda! Repite exactamente esto en tu computador.',
          pasos: [
            Object.assign({}, pasoCrear, {
              esperado: /^npm\s+create\s+vite(?:@latest)?(?:\s+(catalogo-sena))?(?:\s+--\s+--template\s+(react))?\s*$/i,
              alCoincidir: (m, v) => { if (m[1]) { v.proyecto = 'catalogo-sena'; v.saltar.push('nombre'); } if (m[2]) v.saltar.push('framework', 'variante'); },
              errores: pasoCrear.errores.concat([
                { patron: /--template\s+react-ts/i, mensaje: 'El reto pide la variante JavaScript: usa --template react' },
                { patron: /^npm\s+create\s+vite(@latest)?\s+(?!catalogo-sena)\S+/i, mensaje: 'El reto pide que el proyecto se llame exactamente catalogo-sena.' }
              ])
            }),
            Object.assign({}, pasoNombre, { defecto: 'catalogo-sena', validar: /^catalogo-sena$/, error: 'El reto pide que el proyecto se llame exactamente catalogo-sena.' }),
            pasoFramework, pasoVariante, pasoInstalarAhora, pasoCd, pasoInstall, pasoDev
          ]
        },
        {
          tipo: 'quiz',
          id: 'quiz-m2',
          titulo: 'Quiz: Vite y npm',
          descripcion: '6 preguntas sobre comandos, puertos y archivos del proyecto.',
          preguntas: [
            { p: '¿En qué puerto arranca por defecto el servidor de desarrollo de Vite?', opciones: ['3000', '5173', '8080', '4173'], correcta: 1, explica: '5173 para <code>dev</code> y 4173 para <code>preview</code>.' },
            { p: '¿Qué archivo garantiza que todo el equipo instale exactamente las mismas versiones?', opciones: ['<code>package-lock.json</code>', '<code>vite.config.js</code>', '<code>.gitignore</code>'], correcta: 0, explica: 'El lockfile registra la versión exacta de cada paquete instalado. Debe subirse a Git.' },
            { p: '¿Qué comando instala una herramienta solo para desarrollo, como Prettier?', opciones: ['<code>npm install prettier</code>', '<code>npm install -D prettier</code>', '<code>npm run prettier</code>'], correcta: 1, explica: '<code>-D</code> (o <code>--save-dev</code>) la guarda en devDependencies.' },
            { p: '¿Qué hace <code>npm run build</code>?', opciones: ['Arranca el servidor con HMR', 'Genera la carpeta <code>dist/</code> optimizada para producción', 'Sube el proyecto a GitHub'], correcta: 1, explica: 'El build produce archivos estáticos minificados listos para publicar.' },
            { p: '¿Cómo detienes el servidor de desarrollo en la terminal?', opciones: ['Cerrando el navegador', '<kbd>Ctrl</kbd> + <kbd>C</kbd>', 'Escribiendo <code>stop</code>'], correcta: 1, explica: 'Ctrl + C interrumpe el proceso que está corriendo en la terminal.' },
            { p: '¿Qué significa <code>"react": "^19.1.0"</code>?', opciones: ['Exactamente la 19.1.0', 'Cualquier versión compatible ≥ 19.1.0 y &lt; 20.0.0', 'Cualquier versión, incluso la 20'], correcta: 1, explica: 'El caret (^) permite actualizaciones menores y parches, no cambios de versión mayor.' }
          ]
        }
      ]
    }
  });
})();
