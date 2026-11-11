/* Módulo 9 · Buenas prácticas y siguientes pasos */
(window.CURSO_MODULOS = window.CURSO_MODULOS || []).push({
  id: 'm9',
  num: 9,
  titulo: 'Buenas prácticas profesionales',
  corto: 'Buenas prácticas',
  icono: '🏆',
  color: '#9333EA',
  descripcion: 'Nomenclatura, componentes puros, reglas de los Hooks, estado mínimo, ESLint/Prettier, variables de entorno seguras, Git y despliegue.',
  slides: [
    // ------------------------------------------------------------------
    {
      id: 'm9s1',
      titulo: 'Nomenclatura y organización del código',
      subtitulo: 'Un código fácil de leer es un código fácil de mantener. Estas convenciones son las que encontrarás en cualquier equipo profesional de React.',
      conceptos: {
        items: [
          '<strong>Consistencia por encima de preferencias:</strong> el equipo acuerda una convención y todos la siguen.',
          '<strong>Nombres que revelan intención:</strong> <code>cursosFiltrados</code> dice más que <code>data2</code>.',
          '<strong>Archivos pequeños:</strong> si un componente supera ~200 líneas o hace varias cosas, divídelo.'
        ]
      },
      pasos: [
        {
          titulo: 'Tabla de convenciones',
          corto: 'Convenciones',
          texto: '<div class="table-scroll"><table><thead><tr><th>Elemento</th><th>Convención</th><th>Ejemplo</th></tr></thead><tbody><tr><td>Componente y su archivo</td><td>PascalCase</td><td><code>TarjetaCurso.jsx</code></td></tr><tr><td>Custom hook</td><td>camelCase con prefijo <code>use</code></td><td><code>useCursos.js</code></td></tr><tr><td>Variables y funciones</td><td>camelCase</td><td><code>totalHoras</code>, <code>calcularTotal()</code></td></tr><tr><td>Manejadores de eventos</td><td><code>manejar</code>/<code>handle</code> + evento</td><td><code>manejarEnvio</code></td></tr><tr><td>Props de eventos</td><td><code>on</code> + evento</td><td><code>onEliminar</code></td></tr><tr><td>Booleanos</td><td><code>es</code>/<code>tiene</code>/<code>esta</code></td><td><code>estaCargando</code>, <code>esAdmin</code></td></tr><tr><td>Constantes globales</td><td>UPPER_SNAKE_CASE</td><td><code>MAX_INTENTOS</code></td></tr><tr><td>Carpetas</td><td>minúsculas (kebab-case)</td><td><code>components/</code>, <code>mis-cursos/</code></td></tr></tbody></table></div>'
        },
        {
          titulo: 'Orden interno de un componente',
          corto: 'Orden interno',
          texto: '<p>Un orden predecible ayuda a encontrar todo rápido: imports → componente → hooks → valores derivados → manejadores → returns tempranos → JSX → export.</p>',
          archivo: 'src/components/CatalogoCursos.jsx',
          codigo: `import { useState } from 'react';
import TarjetaCurso from './TarjetaCurso';

export default function CatalogoCursos({ cursos }) {
  // 1. Hooks
  const [busqueda, setBusqueda] = useState('');

  // 2. Valores derivados
  const visibles = cursos.filter((c) => c.nombre.includes(busqueda));

  // 3. Manejadores
  function manejarCambio(e) {
    setBusqueda(e.target.value);
  }

  // 4. Returns tempranos
  if (cursos.length === 0) return <p>No hay cursos.</p>;

  // 5. JSX principal
  return (
    <section>
      <input value={busqueda} onChange={manejarCambio} aria-label="Buscar curso" />
      {visibles.map((c) => <TarjetaCurso key={c.id} {...c} />)}
    </section>
  );
}`
        },
        {
          titulo: 'Un componente, una responsabilidad',
          corto: 'Responsabilidad',
          texto: '<p>Si describes tu componente con "y" ("carga los cursos <strong>y</strong> los filtra <strong>y</strong> muestra el formulario de inscripción"), probablemente son tres componentes. Separa: <code>useCursos</code> (datos), <code>Buscador</code> (UI de búsqueda), <code>FormularioInscripcion</code>.</p>'
        }
      ],
      widgets: [{
        tipo: 'quiz',
        id: 'q-m9-nombres',
        titulo: 'Comprueba: ¿qué nombre es el correcto?',
        preguntas: [
          { p: 'Un custom hook que maneja el carrito de compras:', opciones: ['<code>CarritoHook.js</code>', '<code>useCarrito.js</code>', '<code>carrito_hook.js</code>'], correcta: 1, explica: 'Los hooks siempre empiezan con <code>use</code>: así React y ESLint aplican las reglas de los Hooks.' },
          { p: 'Una prop que el padre usa para enterarse de que se eliminó un curso:', opciones: ['<code>eliminar</code>', '<code>onEliminar</code>', '<code>handleEliminar</code>'], correcta: 1, explica: 'Las props de evento usan <code>on</code>. La función del padre que se pasa se suele llamar <code>manejarEliminar</code>/<code>handleEliminar</code>.' },
          { p: 'Un estado booleano que indica si el modal está abierto:', opciones: ['<code>modal</code>', '<code>estaAbierto</code>', '<code>m</code>'], correcta: 1, explica: 'Los booleanos se leen como pregunta: <code>estaAbierto</code>, <code>esAdmin</code>, <code>tieneErrores</code>.' }
        ]
      }]
    },
    // ------------------------------------------------------------------
    {
      id: 'm9s2',
      titulo: 'Componentes puros, reglas de los Hooks y custom hooks',
      subtitulo: 'Dos reglas que React da por hechas. Romperlas produce bugs extraños que StrictMode y ESLint te ayudan a detectar.',
      conceptos: {
        items: [
          '<strong>Render puro:</strong> mismas props y estado → mismo JSX. Sin modificar variables externas, sin peticiones, sin <code>Math.random()</code> para keys.',
          '<strong>Regla 1 de los Hooks:</strong> solo en el nivel superior (nunca en <code>if</code>, <code>for</code> ni funciones anidadas).',
          '<strong>Regla 2 de los Hooks:</strong> solo dentro de componentes o de otros hooks.',
          '<strong>Custom hooks:</strong> extraen lógica con estado reutilizable a una función <code>useAlgo</code>.'
        ]
      },
      pasos: [
        {
          titulo: 'Render puro: nada de efectos secundarios',
          corto: 'Render puro',
          texto: '<p>React puede ejecutar tu componente varias veces (StrictMode lo hace a propósito en desarrollo). Si el render modifica algo externo, el resultado cambia cada vez.</p>',
          archivo: 'Impuro.jsx',
          codigo: `let visitas = 0;

function Impuro() {
  visitas++;                                // ❌ modifica algo externo
  return <p>Visitas: {visitas}</p>;         // en StrictMode verás saltos de 2
}

function Puro({ visitas }) {
  return <p>Visitas: {visitas}</p>;         // ✅ solo depende de sus props
}`
        },
        {
          titulo: 'Los Hooks siempre en el mismo orden',
          corto: 'Orden de Hooks',
          texto: '<p>React identifica cada Hook por su <strong>posición</strong> en la llamada. Si un <code>useState</code> está dentro de un <code>if</code>, en algunos renders cambia el orden y React mezcla los estados.</p>',
          archivo: 'Perfil.jsx',
          codigo: `function Perfil({ esAdmin }) {
  // ❌ Hook condicional
  if (esAdmin) {
    const [permisos, setPermisos] = useState([]);
  }

  // ✅ Hook siempre; la condición va adentro o en el uso
  const [permisos, setPermisos] = useState([]);
  if (!esAdmin) return <p>Sin permisos</p>;
}`
        },
        {
          titulo: 'Custom hook: extrae y reutiliza lógica',
          corto: 'Custom hook',
          texto: '<p>Un custom hook es una función que empieza con <code>use</code> y usa otros hooks. Cada componente que lo llama obtiene <strong>su propio estado</strong> independiente.</p>',
          archivo: 'src/hooks/useContador.js',
          codigo: `import { useState } from 'react';

export function useContador(inicial = 0, paso = 1) {
  const [valor, setValor] = useState(inicial);

  const incrementar = () => setValor((v) => v + paso);
  const decrementar = () => setValor((v) => v - paso);
  const reiniciar = () => setValor(inicial);

  return { valor, incrementar, decrementar, reiniciar };
}`
        }
      ],
      widgets: [{
        tipo: 'playground',
        titulo: 'Crea y reutiliza un custom hook',
        descripcion: 'useContador encapsula la lógica. Dos componentes distintos lo usan con configuraciones diferentes y estados independientes.',
        codigo: `import { useState } from 'react';

// 📄 src/hooks/useContador.js
function useContador(inicial = 0, paso = 1) {
  const [valor, setValor] = useState(inicial);
  const incrementar = () => setValor((v) => v + paso);
  const decrementar = () => setValor((v) => v - paso);
  const reiniciar = () => setValor(inicial);
  return { valor, incrementar, decrementar, reiniciar };
}

// 📄 src/components/SelectorCantidad.jsx
function SelectorCantidad() {
  const { valor, incrementar, decrementar } = useContador(1);
  return (
    <div className="tarjeta">
      <strong>🛒 Cantidad:</strong>
      <button onClick={decrementar} disabled={valor <= 1}>−</button>
      {valor}
      <button onClick={incrementar}>+</button>
    </div>
  );
}

// 📄 src/components/Puntaje.jsx
function Puntaje() {
  const { valor, incrementar, reiniciar } = useContador(0, 10);
  return (
    <div className="tarjeta">
      <strong>🏆 Puntaje: {valor}</strong>
      <button onClick={incrementar}>+10</button>
      <button onClick={reiniciar}>Reiniciar</button>
    </div>
  );
}

function App() {
  return (
    <div className="p-3">
      <SelectorCantidad />
      <Puntaje />
    </div>
  );
}`,
        reto: 'Crea un hook <code>useAlternar(inicial)</code> que retorne <code>[valor, alternar]</code> y úsalo para mostrar/ocultar un texto.'
      }]
    },
    // ------------------------------------------------------------------
    {
      id: 'm9s3',
      titulo: 'Estado mínimo y una sola fuente de verdad',
      subtitulo: 'Cada dato debe vivir en un solo lugar. Menos estado = menos bugs de sincronización.',
      conceptos: {
        items: [
          '<strong>No guardes en estado lo que puedes calcular</strong> (totales, filtros, conteos, nombre completo).',
          '<strong>No copies props en el estado:</strong> <code>useState(props.x)</code> solo toma el valor inicial y luego se desincroniza.',
          '<strong>No dupliques objetos:</strong> guarda el <code>id</code> seleccionado, no una copia del objeto.',
          '<strong>Nunca mutes</strong> estado ni props: crea copias nuevas.'
        ]
      },
      pasos: [
        {
          titulo: 'Copiar props en el estado: el bug silencioso',
          corto: 'Props en estado',
          texto: '<p><code>useState</code> usa el argumento <strong>solo en el primer render</strong>. Si el padre luego envía otros <code>items</code>, el estado no se entera.</p>',
          archivo: 'ResumenCarrito.jsx',
          codigo: `function ResumenCarrito({ items }) {
  // ❌ se calcula una sola vez
  const [total] = useState(items.reduce((s, i) => s + i.precio, 0));

  // ✅ se recalcula en cada render
  const total = items.reduce((s, i) => s + i.precio, 0);
}`
        },
        {
          titulo: 'Guarda el id, no una copia del objeto',
          corto: 'Seleccionado',
          texto: '<p>Si guardas el objeto seleccionado completo y luego editas el curso en la lista, tienes dos versiones distintas del mismo curso. Guarda el <code>id</code> y deriva el objeto.</p>',
          archivo: 'Catalogo.jsx',
          codigo: `// ❌ const [seleccionado, setSeleccionado] = useState(cursos[0]);
const [idSeleccionado, setIdSeleccionado] = useState(null);
const seleccionado = cursos.find((c) => c.id === idSeleccionado);`
        },
        {
          titulo: 'Pregúntate: ¿esto es estado?',
          corto: 'Preguntas',
          texto: '<ol><li>¿Permanece igual con el tiempo? → <strong>No es estado</strong> (es una constante).</li><li>¿Llega del padre por props? → <strong>No es estado</strong>.</li><li>¿Se puede calcular con el estado o las props existentes? → <strong>No es estado</strong>.</li><li>Si ninguna aplica → <strong>sí es estado</strong>.</li></ol>'
        }
      ],
      comparar: {
        mal: { titulo: 'Estado redundante', archivo: 'Formulario.jsx', codigo: `const [nombre, setNombre] = useState('');
const [apellido, setApellido] = useState('');
const [completo, setCompleto] = useState('');

useEffect(() => {
  setCompleto(nombre + ' ' + apellido);
}, [nombre, apellido]);`, explica: 'Tres estados y un efecto para algo que se calcula en una línea. Render extra en cada tecla.' },
        bien: { titulo: 'Estado mínimo + valor derivado', archivo: 'Formulario.jsx', codigo: `const [nombre, setNombre] = useState('');
const [apellido, setApellido] = useState('');

const completo = \`\${nombre} \${apellido}\`.trim();`, explica: 'Dos estados reales; el resto se deriva y nunca se desincroniza.' }
      },
      nota: {
        tipo: 'tip',
        titulo: 'Rendimiento',
        texto: 'Calcular en cada render es rapidísimo para listas normales (cientos de elementos). Solo si un cálculo es realmente costoso y lo mides con el Profiler, considera memorizarlo con <code>useMemo</code>. No optimices antes de medir.'
      }
    },
    // ------------------------------------------------------------------
    {
      id: 'm9s4',
      titulo: 'Herramientas profesionales: ESLint, Prettier y React DevTools',
      subtitulo: 'Deja que las herramientas encuentren los errores y den formato por ti. Tu revisión de código se concentra en lo importante.',
      conceptos: {
        items: [
          '<strong>ESLint:</strong> detecta errores (variables sin usar, dependencias faltantes en efectos, Hooks condicionales). Ya viene configurado en la plantilla de Vite.',
          '<strong>Prettier:</strong> formatea automáticamente (comillas, sangría, punto y coma). Se acabaron las discusiones de estilo.',
          '<strong>React DevTools:</strong> inspecciona el árbol de componentes, props, estado y qué se re-renderiza.'
        ]
      },
      pasos: [
        {
          titulo: 'ESLint en tu proyecto Vite',
          corto: 'ESLint',
          texto: '<p>La plantilla incluye <code>eslint.config.js</code> con las reglas de React Hooks. Ejecuta el lint antes de cada commit y con la extensión de VS Code verás los errores subrayados mientras escribes.</p>',
          archivo: 'Terminal (PowerShell)',
          lenguaje: 'bash',
          codigo: `npm run lint

# src/App.jsx
#   12:6  warning  React Hook useEffect has a missing dependency: 'id'
#                  react-hooks/exhaustive-deps`
        },
        {
          titulo: 'Prettier: formato automático al guardar',
          corto: 'Prettier',
          texto: '<p>Instálalo como dependencia de desarrollo, crea su archivo de configuración y activa "formatear al guardar" en VS Code.</p>',
          archivo: '.prettierrc',
          lenguaje: 'json',
          codigo: `// Terminal: npm install -D prettier
{
  "semi": true,
  "singleQuote": true,
  "trailingComma": "all",
  "printWidth": 100
}`
        },
        {
          titulo: 'Configura VS Code para el proyecto',
          corto: 'VS Code',
          texto: '<p>Guarda esta configuración en <code>.vscode/settings.json</code> para que todo el equipo formatee igual al guardar.</p>',
          archivo: '.vscode/settings.json',
          lenguaje: 'json',
          codigo: `{
  "editor.formatOnSave": true,
  "editor.defaultFormatter": "esbenp.prettier-vscode",
  "editor.codeActionsOnSave": {
    "source.fixAll.eslint": "explicit"
  }
}`
        },
        {
          titulo: 'React DevTools: depura como profesional',
          corto: 'DevTools',
          texto: '<ul><li><strong>Components:</strong> selecciona un componente y mira sus props y estado en vivo; incluso puedes editarlos.</li><li><strong>"Highlight updates when components render":</strong> (en la configuración ⚙️) resalta en pantalla cada componente que se re-renderiza.</li><li><strong>Profiler:</strong> graba una interacción y mide cuánto tarda cada componente.</li></ul>'
        }
      ],
      widgets: [{
        tipo: 'terminal',
        id: 'term-calidad',
        titulo: 'Simulador: deja tu proyecto con calidad profesional',
        descripcion: 'Instala Prettier, formatea el proyecto y revisa con ESLint.',
        modo: 'guiado',
        cwdProyecto: true,
        final: 'Tu proyecto tiene formato automático y revisión de calidad. Configura también formatOnSave en VS Code.',
        pasos: [
          { tipo: 'cmd', corto: 'npm install -D prettier', instruccion: 'Instala Prettier como dependencia de desarrollo: npm install -D prettier', porQue: '<code>-D</code> lo guarda en devDependencies: es una herramienta para programar, no para la app.', esperado: /^npm\s+(install|i)\s+(-D|--save-dev)\s+prettier\s*$|^npm\s+(install|i)\s+prettier\s+(-D|--save-dev)\s*$/i, salida: '\nadded 1 package, and audited 158 packages in 2s\n\nfound 0 vulnerabilities', errores: [{ patron: /^npm\s+(install|i)\s+prettier\s*$/i, mensaje: 'Funciona, pero Prettier es una herramienta de desarrollo: agrégale -D para guardarla en devDependencies.' }], pista: 'Escribe: npm install -D prettier', explica: 'Prettier quedó en devDependencies.' },
          { tipo: 'cmd', corto: 'npx prettier . --write', instruccion: 'Formatea todos los archivos: npx prettier . --write', porQue: '<code>npx</code> ejecuta el binario instalado en node_modules; <code>--write</code> sobrescribe los archivos con el formato correcto.', esperado: /^npx\s+prettier\s+(\.\s+--write|--write\s+\.)\s*$/i, salida: 'eslint.config.js 18ms (unchanged)\nindex.html 9ms (unchanged)\nsrc/App.jsx 21ms\nsrc/main.jsx 4ms (unchanged)\nvite.config.js 3ms (unchanged)', pista: 'Escribe: npx prettier . --write', explica: 'Los archivos quedaron con un formato uniforme.' },
          { tipo: 'cmd', corto: 'npm run lint', instruccion: 'Revisa la calidad con ESLint: npm run lint', esperado: /^npm\s+run\s+lint\s*$/i, salida: '\n> mi-app@0.0.0 lint\n> eslint .\n\n✔ Sin problemas encontrados', pista: 'Escribe: npm run lint', explica: 'Sin errores de ESLint: listo para hacer commit.' }
        ]
      }]
    },
    // ------------------------------------------------------------------
    {
      id: 'm9s5',
      titulo: 'Variables de entorno y seguridad en el frontend',
      subtitulo: 'Configura URLs por entorno sin tocar el código y, sobre todo, entiende qué <strong>nunca</strong> debe ir en una aplicación React.',
      conceptos: {
        items: [
          '<strong>Archivos <code>.env</code>:</strong> Vite solo expone al código las variables con prefijo <code>VITE_</code>, mediante <code>import.meta.env.VITE_NOMBRE</code>.',
          '<strong>Todo lo que está en el frontend es público:</strong> las variables <code>VITE_</code> quedan escritas en el JavaScript que descarga el navegador.',
          '<strong>Secretos solo en el backend:</strong> claves de pago, contraseñas de base de datos o API keys privadas jamás van en React.',
          '<strong>React escapa el texto por defecto</strong> (protege de XSS); <code>dangerouslySetInnerHTML</code> desactiva esa protección.'
        ]
      },
      pasos: [
        {
          titulo: 'Crea los archivos .env',
          corto: '.env',
          texto: '<p>En la raíz del proyecto (junto a <code>package.json</code>). Vite carga <code>.env</code> siempre y <code>.env.local</code> con prioridad (este último ya está en el <code>.gitignore</code> por la regla <code>*.local</code>).</p>',
          archivo: '.env.local',
          lenguaje: 'env',
          codigo: `# Solo las variables con prefijo VITE_ llegan al navegador
VITE_API_URL=http://localhost:3000/api
VITE_NOMBRE_APP=Catálogo SENA

# ❌ Esto NUNCA en un .env del frontend:
# VITE_STRIPE_SECRET_KEY=sk_live_...`
        },
        {
          titulo: 'Úsalas con import.meta.env',
          corto: 'import.meta.env',
          texto: '<p>Vite reemplaza estas expresiones al compilar. También ofrece <code>import.meta.env.MODE</code>, <code>DEV</code> y <code>PROD</code>. Reinicia <code>npm run dev</code> después de crear o cambiar un <code>.env</code>.</p>',
          archivo: 'src/services/cursosService.js',
          codigo: `const API_URL = import.meta.env.VITE_API_URL;

export async function obtenerCursos() {
  const respuesta = await fetch(\`\${API_URL}/cursos\`);
  if (!respuesta.ok) throw new Error('No se pudieron cargar los cursos');
  return respuesta.json();
}

if (import.meta.env.DEV) console.log('API en uso:', API_URL);`,
          resaltar: '1'
        },
        {
          titulo: 'XSS: no inyectes HTML sin sanitizar',
          corto: 'XSS',
          texto: '<p>Si un comentario de un usuario contiene <code>&lt;img src=x onerror="robarSesion()"&gt;</code>, React lo muestra como <strong>texto</strong> (seguro). Con <code>dangerouslySetInnerHTML</code> ese código <strong>se ejecuta</strong>. Si realmente necesitas HTML de usuarios, sanitízalo antes (por ejemplo con DOMPurify).</p>',
          archivo: 'Comentario.jsx',
          codigo: `// ✅ Seguro: React escapa el contenido
<p>{comentario.texto}</p>

// ❌ Peligroso con datos de usuarios
<p dangerouslySetInnerHTML={{ __html: comentario.texto }} />

// ✅ Si es imprescindible: sanitizar primero
<p dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(comentario.texto) }} />`
        },
        {
          titulo: 'Más reglas de seguridad para el frontend',
          corto: 'Checklist',
          texto: '<ul><li>La validación en el frontend es para la <strong>experiencia de usuario</strong>; la validación real y la autorización ocurren en el servidor.</li><li>Ocultar un botón de "Eliminar" no protege nada: el backend debe verificar permisos.</li><li>Valida las URLs que vienen de usuarios antes de usarlas en <code>href</code> (evita <code>javascript:</code>).</li><li>Usa <code>rel="noopener noreferrer"</code> en enlaces con <code>target="_blank"</code>.</li><li>No guardes tokens sensibles en <code>localStorage</code> si puedes usar cookies <code>httpOnly</code> gestionadas por el backend.</li></ul>'
        }
      ],
      widgets: [{
        tipo: 'playground',
        titulo: 'Comprueba que React escapa el HTML',
        descripcion: 'El "comentario malicioso" se muestra como texto inofensivo en la primera tarjeta. La segunda usa dangerouslySetInnerHTML: el script del atributo se ejecuta (mira la consola).',
        codigo: `const comentario = '<img src="x" onerror="console.error(\\'💥 Código inyectado ejecutado: XSS\\')"> ¡Excelente curso!';

function App() {
  return (
    <div className="p-3 space-y-2">
      <section className="tarjeta">
        <h3>✅ Con llaves (seguro)</h3>
        <p>{comentario}</p>
      </section>
      <section className="tarjeta">
        <h3>❌ Con dangerouslySetInnerHTML</h3>
        <p dangerouslySetInnerHTML={{ __html: comentario }} />
      </section>
    </div>
  );
}`
      }],
      nota: {
        tipo: 'seguridad',
        titulo: 'Regla de oro',
        texto: 'Si un dato le daría problemas a la empresa en caso de aparecer en un pantallazo publicado en redes sociales, <strong>no puede estar en el código del frontend</strong>. Abre DevTools → Sources en cualquier SPA: todo su JavaScript es legible.'
      }
    },
    // ------------------------------------------------------------------
    {
      id: 'm9s6',
      titulo: 'Git, build y despliegue de tu proyecto',
      subtitulo: 'Del código en tu computador a una URL pública: commits semánticos, build de producción y publicación.',
      conceptos: {
        items: [
          '<strong>Commits pequeños y semánticos:</strong> <code>feat:</code>, <code>fix:</code>, <code>refactor:</code>, <code>style:</code>, <code>docs:</code>, <code>chore:</code>.',
          '<strong>Antes de publicar:</strong> <code>npm run lint</code> y <code>npm run build</code> sin errores; prueba con <code>npm run preview</code>.',
          '<strong>Hosting de sitios estáticos:</strong> Vercel, Netlify o GitHub Pages sirven la carpeta <code>dist/</code>.'
        ]
      },
      pasos: [
        {
          titulo: 'Commits semánticos (Conventional Commits)',
          corto: 'Commits',
          texto: '<p>Un mensaje claro explica <strong>qué</strong> cambió y <strong>por qué</strong>. El prefijo indica el tipo de cambio y el paréntesis el área afectada.</p>',
          archivo: 'Terminal (PowerShell)',
          lenguaje: 'bash',
          codigo: `git add src/components/TarjetaCurso.jsx
git commit -m "feat(catalogo): crear TarjetaCurso con props"

git add src/components/Buscador.jsx
git commit -m "fix(buscador): ignorar mayúsculas al filtrar"

git push origin main`
        },
        {
          titulo: 'Despliegue en Vercel o Netlify',
          corto: 'Vercel / Netlify',
          texto: '<p>Conecta tu repositorio de GitHub; detectan Vite automáticamente: comando <code>npm run build</code>, carpeta de salida <code>dist</code>. Cada <code>git push</code> publica una versión nueva. Configura allí tus variables <code>VITE_</code>.</p>'
        },
        {
          titulo: 'Despliegue en GitHub Pages: la propiedad base',
          corto: 'GitHub Pages',
          texto: '<p>GitHub Pages publica en <code>https://usuario.github.io/nombre-repo/</code>, es decir, en una subcarpeta. Indícaselo a Vite con <code>base</code>; si no, los archivos JS y CSS dan 404.</p>',
          archivo: 'vite.config.js',
          codigo: `export default defineConfig({
  plugins: [react()],
  base: '/catalogo-sena/',   // ← nombre exacto del repositorio
})`,
          resaltar: '3'
        }
      ],
      widgets: [{
        tipo: 'checklist',
        id: 'ck-entrega',
        titulo: 'Checklist de entrega de tu proyecto React',
        descripcion: 'Verifica cada punto antes de entregar tu evidencia al instructor.',
        items: [
          { t: 'Proyecto creado con Vite (no CRA)', d: 'El <code>package.json</code> tiene <code>"dev": "vite"</code>.' },
          { t: 'Plantilla limpia', d: 'Sin logos ni textos de demostración; <code>lang="es"</code> y título propio en <code>index.html</code>.' },
          { t: 'Componentes en src/components con PascalCase', d: 'Un componente por archivo.' },
          { t: 'Listas con map y key estable', d: 'Sin <code>key={index}</code> en listas dinámicas.' },
          { t: 'Estado inmutable', d: 'Sin <code>push</code>, <code>splice</code> ni mutaciones directas.' },
          { t: 'Carga de datos con loading y error', d: 'useEffect con dependencias correctas y limpieza.' },
          { t: 'Sin secretos en el código', d: 'Solo variables <code>VITE_</code> públicas; <code>.env.local</code> fuera de Git.' },
          { t: 'Lint sin errores', cmd: 'npm run lint' },
          { t: 'Build exitoso', cmd: 'npm run build' },
          { t: 'Commits semánticos en GitHub', d: 'Historial con <code>feat:</code>, <code>fix:</code>…', cmd: 'git log --oneline' }
        ]
      }]
    }
  ],
  lab: {
    id: 'lab-m9',
    titulo: 'Laboratorio 9: buenas prácticas e integrador final',
    descripcion: 'Dos retos que integran todo el curso: valores derivados sin estado redundante y un buscador completo con estado, filtros, keys y estado vacío.',
    ejercicios: [
      {
        id: 'm9e1',
        corto: 'Valor derivado',
        titulo: 'Resumen de carrito sin estado redundante',
        componente: 'ResumenCarrito',
        archivo: 'ResumenCarrito.jsx',
        enunciado: '<p>Crea <code>ResumenCarrito</code> que reciba <code>items</code> (arreglo de <code>{ id, nombre, precio }</code>) y muestre:</p><ul><li><code>&lt;p className="cantidad"&gt;</code>: <strong>N productos</strong></li><li><code>&lt;p className="total"&gt;</code>: <strong>Total: $X</strong>, con el total formateado con <code>toLocaleString(\'es-CO\')</code> (ej. <code>$45.000</code>).</li></ul><p>El total debe actualizarse cuando cambien los <code>items</code>. <strong>No uses <code>useState</code> ni <code>useEffect</code></strong>: es un valor derivado.</p>',
        uso: `<ResumenCarrito
  items={[
    { id: 1, nombre: 'Café de Garzón', precio: 18000 },
    { id: 2, nombre: 'Panela', precio: 6500 },
    { id: 3, nombre: 'Queso', precio: 20500 },
  ]}
/>`,
        esperado: '3 productos\nTotal: $45.000',
        react: 'Totales de carrito, contadores y porcentajes de avance son valores derivados: calcularlos en el render elimina toda una categoría de bugs de sincronización.',
        pista: '<code>const total = items.reduce((suma, item) =&gt; suma + item.precio, 0);</code> y en el JSX <code>Total: ${total.toLocaleString(\'es-CO\')}</code>.',
        plantilla: `function ResumenCarrito({ items }) {
  // Calcula el total con reduce (valor derivado, sin useState)

  return (
    <div>
      <p className="cantidad">0 productos</p>
      <p className="total">Total: $0</p>
    </div>
  );
}

export default ResumenCarrito;`,
        depurar: `import { useState } from 'react';

function ResumenCarrito({ items }) {
  const [total] = useState(items.reduce((suma, item) => suma + item.precio, 0));
  const [cantidad] = useState(items.length);

  return (
    <div>
      <p className="cantidad">{cantidad} productos</p>
      <p className="total">Total: \${total.toLocaleString('es-CO')}</p>
    </div>
  );
}

export default ResumenCarrito;`,
        solucion: `function ResumenCarrito({ items }) {
  const total = items.reduce((suma, item) => suma + item.precio, 0);

  return (
    <div>
      <p className="cantidad">{items.length} productos</p>
      <p className="total">Total: \${total.toLocaleString('es-CO')}</p>
    </div>
  );
}

export default ResumenCarrito;`,
        explicacion: {
          facil: '<p>El total no se "guarda": se <strong>calcula</strong> cada vez que el componente se dibuja, a partir de los productos que recibe. Si llegan otros productos, el total nuevo sale automáticamente.</p>',
          tecnica: '<p>Cuando el padre re-renderiza con nuevos <code>items</code>, React vuelve a ejecutar <code>ResumenCarrito</code> y el <code>reduce</code> se recalcula con las props actuales. <code>useState(valorInicial)</code>, en cambio, ignora su argumento después del primer render: copiar props en estado congela el valor inicial.</p>',
          error: '<p><code>useState(items.reduce(...))</code> y <code>useState(items.length)</code> solo usan los items del <strong>primer</strong> render. Si el carrito cambia, el resumen sigue mostrando los valores viejos.</p>'
        },
        pruebas: [
          { desc: 'Muestra la cantidad y el total formateado', fn: async (t) => {
            await t.render('ResumenCarrito', { items: [{ id: 1, nombre: 'Café', precio: 18000 }, { id: 2, nombre: 'Panela', precio: 6500 }, { id: 3, nombre: 'Queso', precio: 20500 }] });
            t.expect(t.$('p.cantidad') && t.text(t.$('p.cantidad')) === '3 productos', 'Se esperaba "3 productos" en p.cantidad.');
            t.expect(t.$('p.total') && t.text(t.$('p.total')) === 'Total: $45.000', 'Se esperaba "Total: $45.000" y se obtuvo "' + t.text(t.$('p.total') || undefined) + '".');
          } },
          { desc: 'Se actualiza cuando cambian los items (re-render)', fn: async (t) => {
            await t.render('ResumenCarrito', { items: [{ id: 1, nombre: 'Café', precio: 18000 }] });
            await t.rerender({ items: [{ id: 1, nombre: 'Café', precio: 18000 }, { id: 2, nombre: 'Panela', precio: 7000 }] });
            t.expect(t.text(t.$('p.cantidad')) === '2 productos' && t.text(t.$('p.total')) === 'Total: $25.000', 'Al recibir nuevos items debe mostrar "2 productos" y "Total: $25.000". Se ve: ' + t.text() + '. ¿Copiaste las props en useState?');
          } },
          { desc: 'Carrito vacío: 0 productos y $0', fn: async (t) => {
            await t.render('ResumenCarrito', { items: [] });
            t.expect(t.text(t.$('p.total')) === 'Total: $0', 'Con items=[] el total debe ser "Total: $0" (usa 0 como valor inicial del reduce).');
          } },
          { desc: 'No usa useState ni useEffect para valores derivados', fn: async (t) => {
            t.expect(!/use(State|Effect)\s*\(/.test(t.source), 'El total y la cantidad son valores derivados: calcúlalos directamente, sin useState ni useEffect.');
          } }
        ]
      },
      {
        id: 'm9e2',
        corto: 'Integrador',
        titulo: 'Integrador: buscador de cursos completo',
        componente: 'BuscadorCursos',
        archivo: 'BuscadorCursos.jsx',
        enunciado: '<p>Crea <code>BuscadorCursos</code> que reciba <code>cursos</code> (arreglo de <code>{ id, nombre }</code>) y tenga:</p><ul><li>Un <code>&lt;input&gt;</code> controlado con <code>aria-label="Buscar curso"</code>.</li><li>Filtro por nombre que <strong>ignore mayúsculas y espacios</strong> al inicio/fin de la búsqueda.</li><li><code>&lt;p className="resultados"&gt;</code> con <strong>N resultados</strong>.</li><li>Un <code>&lt;ul&gt;</code> con <code>&lt;li key={id}&gt;</code> por curso visible.</li><li>Si no hay coincidencias: <code>&lt;p className="vacio"&gt;</code> con un mensaje (y sin <code>&lt;ul&gt;</code>).</li></ul><p>No modifiques el arreglo recibido.</p>',
        uso: `<BuscadorCursos
  cursos={[
    { id: 1, nombre: 'React desde cero' },
    { id: 2, nombre: 'Vite profesional' },
    { id: 3, nombre: 'Hooks de React' },
    { id: 4, nombre: 'Node.js y Express' },
  ]}
/>`,
        esperado: '[🔎 react____]\n2 resultados\n• React desde cero\n• Hooks de React',
        react: 'Este componente reúne lo esencial de React: props, estado, evento onChange, input controlado, valores derivados, filter + map, keys y renderizado condicional.',
        pista: '<code>const termino = busqueda.trim().toLowerCase();</code> · <code>const visibles = cursos.filter((c) =&gt; c.nombre.toLowerCase().includes(termino));</code>',
        plantilla: `import { useState } from 'react';

function BuscadorCursos({ cursos }) {
  // 1. estado "busqueda"
  // 2. valor derivado "visibles" (ignora mayúsculas y espacios)

  return (
    <section>
      <input aria-label="Buscar curso" placeholder="🔎 Buscar curso…" />
      <p className="resultados">0 resultados</p>
      {/* 3. lista o estado vacío */}
    </section>
  );
}

export default BuscadorCursos;`,
        depurar: `import { useState } from 'react';

function BuscadorCursos({ cursos }) {
  const [busqueda, setBusqueda] = useState('');
  const visibles = cursos.filter((c) => c.nombre.includes(busqueda));

  return (
    <section>
      <input
        aria-label="Buscar curso"
        value={busqueda}
        onChange={(e) => setBusqueda(e.target.value)}
      />
      <p className="resultados">{visibles.length} resultados</p>
      <ul>
        {visibles.map((c, i) => <li key={i}>{c.nombre}</li>)}
      </ul>
    </section>
  );
}

export default BuscadorCursos;`,
        solucion: `import { useState } from 'react';

function BuscadorCursos({ cursos }) {
  const [busqueda, setBusqueda] = useState('');

  const termino = busqueda.trim().toLowerCase();
  const visibles = cursos.filter((curso) =>
    curso.nombre.toLowerCase().includes(termino)
  );

  return (
    <section>
      <input
        aria-label="Buscar curso"
        placeholder="🔎 Buscar curso…"
        value={busqueda}
        onChange={(e) => setBusqueda(e.target.value)}
      />
      <p className="resultados">{visibles.length} resultados</p>

      {visibles.length === 0 ? (
        <p className="vacio">No encontramos cursos para "{busqueda.trim()}"</p>
      ) : (
        <ul>
          {visibles.map((curso) => (
            <li key={curso.id}>{curso.nombre}</li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default BuscadorCursos;`,
        explicacion: {
          facil: '<p>Solo guardamos en el estado <strong>lo que el usuario escribe</strong>. La lista que se ve se calcula a partir de eso: pasamos todo a minúsculas para comparar sin importar cómo se escriba, y si no queda nada mostramos un mensaje.</p>',
          tecnica: '<p>Una sola pieza de estado (<code>busqueda</code>) y todo lo demás derivado: <code>termino</code>, <code>visibles</code> y el conteo. <code>filter</code> no muta las props. El ternario cubre las dos ramas (lista / vacío) en una expresión. La key es el <code>id</code>, estable aunque el filtro cambie las posiciones de los elementos.</p>',
          error: '<ol><li><code>includes(busqueda)</code> distingue mayúsculas: "react" no encuentra "React desde cero".</li><li>No hay <code>trim()</code>: un espacio al final rompe la búsqueda.</li><li><code>key={i}</code>: al filtrar, los índices cambian de dueño.</li><li>No hay estado vacío.</li></ol>'
        },
        pruebas: [
          { desc: 'Al iniciar muestra todos los cursos y "4 resultados"', fn: async (t) => {
            const cursos = Object.freeze([{ id: 1, nombre: 'React desde cero' }, { id: 2, nombre: 'Vite profesional' }, { id: 3, nombre: 'Hooks de React' }, { id: 4, nombre: 'Node.js y Express' }]);
            await t.render('BuscadorCursos', { cursos });
            t.expect(t.$$('ul li').length === 4, 'Al iniciar deben verse los 4 cursos.');
            t.expect(t.$('p.resultados') && t.text(t.$('p.resultados')) === '4 resultados', 'Debe mostrar "4 resultados" en p.resultados.');
          } },
          { desc: 'Filtra ignorando mayúsculas', fn: async (t) => {
            const cursos = Object.freeze([{ id: 1, nombre: 'React desde cero' }, { id: 2, nombre: 'Vite profesional' }, { id: 3, nombre: 'Hooks de React' }, { id: 4, nombre: 'Node.js y Express' }]);
            await t.render('BuscadorCursos', { cursos });
            const input = t.$('input[aria-label="Buscar curso"]');
            t.expect(input, 'Falta el <input aria-label="Buscar curso" />.');
            await t.type(input, 'react');
            const nombres = t.$$('ul li').map((li) => t.text(li));
            t.expect(nombres.join('|') === 'React desde cero|Hooks de React', 'Buscando "react" deben verse "React desde cero" y "Hooks de React". Se ve: ' + (nombres.join(', ') || 'nada') + '.');
            t.expect(t.text(t.$('p.resultados')) === '2 resultados', 'Debe decir "2 resultados".');
          } },
          { desc: 'Ignora espacios al inicio y al final', fn: async (t) => {
            await t.render('BuscadorCursos', { cursos: [{ id: 1, nombre: 'React desde cero' }, { id: 2, nombre: 'Vite profesional' }] });
            await t.type('input', '  VITE  ');
            t.expect(t.$$('ul li').length === 1 && /Vite/.test(t.text(t.$('ul li'))), 'Buscando "  VITE  " debe encontrarse "Vite profesional" (usa trim y toLowerCase).');
          } },
          { desc: 'Sin coincidencias muestra p.vacio y no muestra la lista', fn: async (t) => {
            await t.render('BuscadorCursos', { cursos: [{ id: 1, nombre: 'React desde cero' }] });
            await t.type('input', 'zzz');
            t.expect(t.$('p.vacio') && t.text(t.$('p.vacio')).length > 0, 'Sin resultados debe verse <p className="vacio"> con un mensaje.');
            t.expect(!t.$('ul'), 'Sin resultados no debe renderizarse el <ul>.');
            t.expect(t.text(t.$('p.resultados')) === '0 resultados', 'Debe decir "0 resultados".');
          } },
          { desc: 'Usa key con el id (no el índice)', fn: async (t) => {
            t.expect(/key=\{\s*[\w$]+\.id\s*\}/.test(t.source), 'Usa el id como key: key={curso.id}.');
          } }
        ]
      }
    ]
  }
});
