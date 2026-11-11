/* Módulo 5 · Componentes y props */
(window.CURSO_MODULOS = window.CURSO_MODULOS || []).push({
  id: 'm5',
  num: 5,
  titulo: 'Componentes y props',
  corto: 'Props',
  icono: '🧱',
  color: '#F59E0B',
  descripcion: 'Crea componentes en archivos propios, impórtalos, pásales datos con props, compón con children y comunica hijo → padre con funciones.',
  slides: [
    // ------------------------------------------------------------------
    {
      id: 'm5s1',
      titulo: 'Crear tu primer componente en su propio archivo',
      subtitulo: 'En un proyecto Vite real cada componente vive en su archivo <code>.jsx</code> dentro de <code>src/components/</code> y se importa donde se necesite.',
      conceptos: {
        items: [
          '<strong>Un componente por archivo</strong>, con el mismo nombre: <code>TarjetaCurso.jsx</code> exporta <code>TarjetaCurso</code>.',
          '<strong>export</strong> lo hace visible para otros archivos; <strong>import</strong> lo trae.',
          '<strong>Snippet <code>rafce</code></strong> (extensión ES7+ React snippets) genera la estructura completa en segundos.'
        ]
      },
      pasos: [
        {
          titulo: 'Crea la carpeta y el archivo',
          corto: 'Crear archivo',
          texto: '<p>En el explorador de VS Code, dentro de <code>src</code>, crea la carpeta <code>components</code> y el archivo <code>Saludo.jsx</code> (PascalCase, extensión <code>.jsx</code>).</p>',
          archivo: 'Estructura',
          lenguaje: 'text',
          codigo: `src/
├── components/
│   └── Saludo.jsx   ← nuevo
├── App.jsx
└── main.jsx`,
          resaltar: '3'
        },
        {
          titulo: 'Escribe el componente y expórtalo',
          corto: 'Exportar',
          texto: '<p>Declara la función y al final exporta el componente por defecto. También puedes escribir <code>export default function Saludo()</code> en una sola línea.</p>',
          archivo: 'src/components/Saludo.jsx',
          codigo: `function Saludo() {
  return <h2>¡Bienvenido al curso de React! 👋</h2>;
}

export default Saludo;`,
          resaltar: '5'
        },
        {
          titulo: 'Impórtalo en App.jsx',
          corto: 'Importar',
          texto: '<p>El import usa una <strong>ruta relativa</strong> desde el archivo actual. <code>./</code> significa "la carpeta donde estoy". Vite permite omitir la extensión <code>.jsx</code>.</p>',
          archivo: 'src/App.jsx',
          codigo: `import Saludo from './components/Saludo';

function App() {
  return (
    <main>
      <Saludo />
    </main>
  );
}

export default App;`,
          resaltar: '1,6'
        },
        {
          titulo: 'Acelera con el snippet rafce',
          corto: 'rafce',
          texto: '<p>En un archivo <code>.jsx</code> vacío escribe <code>rafce</code> y presiona <kbd>Enter</kbd>. El snippet genera un componente de flecha con export, usando el nombre del archivo.</p>',
          archivo: 'src/components/TarjetaCurso.jsx',
          codigo: `const TarjetaCurso = () => {
  return (
    <div>TarjetaCurso</div>
  );
};

export default TarjetaCurso;`
        }
      ],
      widgets: [{
        tipo: 'playground',
        titulo: 'Simula varios archivos en uno',
        descripcion: 'En el playground todo vive en un archivo, pero los comentarios indican dónde iría cada componente en tu proyecto Vite.',
        codigo: `// 📄 src/components/Saludo.jsx
function Saludo() {
  return <h2>¡Bienvenido al curso de React! 👋</h2>;
}

// 📄 src/components/Insignia.jsx
function Insignia() {
  return <span className="badge ok">ADSO 3314621</span>;
}

// 📄 src/App.jsx
function App() {
  return (
    <main className="p-4">
      <Insignia />
      <Saludo />
      <Saludo />
    </main>
  );
}`,
        reto: 'Crea un componente <code>Fecha</code> que muestre la fecha de hoy con <code>{new Date().toLocaleDateString(\'es-CO\')}</code> y úsalo en App.'
      }]
    },
    // ------------------------------------------------------------------
    {
      id: 'm5s2',
      titulo: 'export default vs export nombrado',
      subtitulo: 'Dos formas de exportar en módulos de JavaScript. Confundirlas produce el error más común al importar componentes.',
      conceptos: {
        items: [
          '<strong>export default:</strong> uno por archivo. Se importa <strong>sin llaves</strong> y con el nombre que quieras: <code>import Boton from \'./Boton\'</code>.',
          '<strong>export nombrado:</strong> varios por archivo. Se importan <strong>con llaves</strong> y con el nombre exacto: <code>import { Boton, Enlace } from \'./ui\'</code>.',
          '<strong>Convención del curso:</strong> componentes con <code>export default</code>; utilidades y hooks con exports nombrados.'
        ]
      },
      pasos: [
        {
          titulo: 'Export default: el "principal" del archivo',
          corto: 'default',
          texto: '<p>Cada archivo puede tener <strong>un solo</strong> export default. Al importarlo no usas llaves.</p>',
          archivo: 'Boton.jsx → App.jsx',
          codigo: `// Boton.jsx
export default function Boton() {
  return <button>Guardar</button>;
}

// App.jsx
import Boton from './components/Boton';   // ✅ sin llaves`,
          resaltar: '2,7'
        },
        {
          titulo: 'Export nombrado: varios por archivo',
          corto: 'nombrado',
          texto: '<p>Pon <code>export</code> delante de cada función. Al importar usas llaves y el <strong>nombre exacto</strong>.</p>',
          archivo: 'formatos.js → App.jsx',
          codigo: `// utils/formatos.js
export function formatearPesos(valor) { /* ... */ }
export function formatearFecha(fecha) { /* ... */ }

// App.jsx
import { formatearPesos, formatearFecha } from './utils/formatos';`,
          resaltar: '2-3,6'
        },
        {
          titulo: 'El error clásico: llaves donde no van',
          corto: 'Error clásico',
          texto: '<p>Si el archivo usa <code>export default</code> y tú importas con llaves, obtienes <code>undefined</code> y React muestra: <em>"Element type is invalid: expected a string or a class/function but got: undefined"</em>. Y al revés, Vite indica que el módulo no tiene un export default.</p>',
          archivo: 'App.jsx',
          codigo: `// Boton.jsx tiene: export default function Boton()

import { Boton } from './components/Boton'; // ❌ undefined
import Boton from './components/Boton';     // ✅`
        }
      ],
      comparar: {
        mal: { titulo: 'Import que no coincide con el export', archivo: 'App.jsx', codigo: `// TarjetaCurso.jsx → export default TarjetaCurso
import { TarjetaCurso } from './TarjetaCurso';

// useCursos.js → export function useCursos()
import useCursos from './hooks/useCursos';`, explica: 'Ambos imports devuelven <code>undefined</code> o fallan en compilación.' },
        bien: { titulo: 'Import coherente con el export', archivo: 'App.jsx', codigo: `// export default → sin llaves
import TarjetaCurso from './TarjetaCurso';

// export nombrado → con llaves
import { useCursos } from './hooks/useCursos';`, explica: 'Mira siempre cómo se exporta antes de importar.' }
      },
      widgets: [{
        tipo: 'quiz',
        id: 'q-m5-export',
        titulo: 'Comprueba: ¿con o sin llaves?',
        preguntas: [
          { p: '<code>Navbar.jsx</code> termina con <code>export default Navbar;</code>. ¿Cómo lo importas?', opciones: ['<code>import { Navbar } from \'./Navbar\'</code>', '<code>import Navbar from \'./Navbar\'</code>'], correcta: 1, explica: 'El export default se importa sin llaves.' },
          { p: '<code>hooks.js</code> tiene <code>export function useTema()</code> y <code>export function useUsuario()</code>. ¿Cómo importas ambos?', opciones: ['<code>import useTema, useUsuario from \'./hooks\'</code>', '<code>import { useTema, useUsuario } from \'./hooks\'</code>'], correcta: 1, explica: 'Los exports nombrados se importan entre llaves con su nombre exacto.' },
          { p: 'React muestra <em>"Element type is invalid… got: undefined"</em>. ¿Qué revisas primero?', opciones: ['Que el import coincida con el tipo de export (llaves o no)', 'La versión de Node', 'El puerto de Vite'], correcta: 0, explica: 'Casi siempre es un import con llaves de un export default (o al revés).' }
        ]
      }]
    },
    // ------------------------------------------------------------------
    {
      id: 'm5s3',
      titulo: 'Props: pasar datos de padre a hijo',
      subtitulo: 'Las <strong>props</strong> (propiedades) son los "parámetros" de un componente. Gracias a ellas, el mismo componente muestra datos distintos.',
      conceptos: {
        items: [
          '<strong>Se pasan como atributos:</strong> <code>&lt;TarjetaCurso nombre="React" horas={40} /&gt;</code>.',
          '<strong>Llegan como un objeto:</strong> <code>props = { nombre: \'React\', horas: 40 }</code>. Lo habitual es desestructurarlo en los parámetros.',
          '<strong>Fluyen en una sola dirección:</strong> de padre a hijo (flujo de datos unidireccional).',
          '<strong>Son de solo lectura:</strong> un componente <em>nunca</em> modifica sus props.'
        ]
      },
      pasos: [
        {
          titulo: 'El padre envía datos como atributos',
          corto: 'Enviar',
          texto: '<p>Texto fijo va entre comillas. Números, booleanos, arreglos, objetos, funciones y variables van entre <strong>llaves</strong>.</p>',
          archivo: 'App.jsx (padre)',
          codigo: `<TarjetaCurso
  nombre="React desde cero"   // string
  horas={40}                  // número
  gratis={true}               // booleano
  temas={['JSX', 'Props']}    // arreglo
/>`
        },
        {
          titulo: 'El hijo los recibe en el objeto props',
          corto: 'Recibir',
          texto: '<p>React agrupa todos los atributos en un único objeto y lo pasa como primer parámetro de la función.</p>',
          archivo: 'TarjetaCurso.jsx (hijo)',
          codigo: `function TarjetaCurso(props) {
  console.log(props);
  // { nombre: 'React desde cero', horas: 40, gratis: true, temas: [...] }

  return <h3>{props.nombre} · {props.horas} h</h3>;
}`
        },
        {
          titulo: 'Mejor práctica: desestructurar en los parámetros',
          corto: 'Desestructurar',
          texto: '<p>Desestructurar deja claro <strong>qué props espera</strong> el componente y evita repetir <code>props.</code> en todas partes.</p>',
          archivo: 'TarjetaCurso.jsx',
          codigo: `function TarjetaCurso({ nombre, horas, gratis, temas }) {
  return (
    <article className="tarjeta">
      <h3>{nombre}</h3>
      <p>{horas} horas · {temas.length} temas</p>
      {gratis && <span className="badge ok">Gratis</span>}
    </article>
  );
}`,
          resaltar: '1'
        },
        {
          titulo: 'Las props son de solo lectura',
          corto: 'Inmutables',
          texto: '<p>Un componente debe comportarse como una <strong>función pura</strong> respecto a sus props: mismas props → mismo resultado. Nunca hagas <code>props.horas = 50</code>. Si un dato debe cambiar, se usa <strong>estado</strong> (Módulo 7).</p>',
          archivo: 'TarjetaCurso.jsx',
          codigo: `function TarjetaCurso({ horas }) {
  horas = horas + 10;        // ❌ no modifiques props
  const total = horas + 10;  // ✅ calcula un valor nuevo
  return <p>{total} horas</p>;
}`
        }
      ],
      widgets: [{
        tipo: 'playground',
        titulo: 'Un componente, muchos datos',
        descripcion: 'TarjetaCurso se reutiliza con props diferentes. Agrega una cuarta tarjeta o una prop nueva.',
        codigo: `function TarjetaCurso({ nombre, instructor, horas, gratis }) {
  return (
    <article className="tarjeta">
      <h3>{nombre}</h3>
      <p>👩‍🏫 {instructor} · ⏱️ {horas} h</p>
      <span className={gratis ? 'badge ok' : 'badge'}>
        {gratis ? 'Gratis' : 'Pago'}
      </span>
    </article>
  );
}

function App() {
  return (
    <main className="grid gap-2 p-2">
      <TarjetaCurso nombre="React desde cero" instructor="Carolina" horas={40} gratis={true} />
      <TarjetaCurso nombre="Vite profesional" instructor="Andrés" horas={20} gratis={false} />
      <TarjetaCurso nombre="Hooks esenciales" instructor="Paola" horas={30} gratis />
    </main>
  );
}`,
        reto: 'Agrega la prop <code>modalidad</code> ("Presencial" o "Virtual") y muéstrala. Nota: <code>gratis</code> sin valor equivale a <code>gratis={true}</code>.'
      }]
    },
    // ------------------------------------------------------------------
    {
      id: 'm5s4',
      titulo: 'Valores por defecto y props de objetos',
      subtitulo: 'Haz tus componentes robustos: valores por defecto para props opcionales y formas limpias de pasar objetos completos.',
      conceptos: {
        items: [
          '<strong>Valores por defecto</strong> en la desestructuración: <code>function Boton({ variante = \'primario\' })</code>.',
          '<strong>Pasar un objeto completo:</strong> <code>&lt;FichaCurso curso={curso} /&gt;</code> y leer <code>curso.nombre</code> en el hijo.',
          '<strong>Spread de props:</strong> <code>&lt;TarjetaCurso {...curso} /&gt;</code> pasa cada propiedad como una prop separada.'
        ]
      },
      pasos: [
        {
          titulo: 'Valores por defecto con desestructuración',
          corto: 'Por defecto',
          texto: '<p>Si el padre no envía la prop (o envía <code>undefined</code>), se usa el valor por defecto. Así el componente nunca muestra "undefined".</p>',
          archivo: 'Boton.jsx',
          codigo: `function Boton({ texto = 'Aceptar', variante = 'primario' }) {
  return <button className={\`btn btn-\${variante}\`}>{texto}</button>;
}

<Boton />                                   // Aceptar · primario
<Boton texto="Cancelar" variante="secundario" />`,
          resaltar: '1'
        },
        {
          titulo: 'Recibir un objeto como prop',
          corto: 'Objeto',
          texto: '<p>Cuando los datos vienen de una API suelen ser objetos. Puedes pasarlos completos y desestructurar también dentro.</p>',
          archivo: 'FichaCurso.jsx',
          codigo: `const curso = { nombre: 'React', horas: 40, instructor: { nombre: 'Carolina' } };

function FichaCurso({ curso }) {
  const { nombre, horas, instructor } = curso;
  return <p>{nombre} · {horas} h · {instructor.nombre}</p>;
}

<FichaCurso curso={curso} />`
        },
        {
          titulo: 'Spread: pasar todas las propiedades de una vez',
          corto: 'Spread',
          texto: '<p><code>{...curso}</code> equivale a escribir <code>nombre={curso.nombre} horas={curso.horas} ...</code>. Úsalo con moderación: es cómodo, pero oculta qué props recibe el hijo.</p>',
          archivo: 'App.jsx',
          codigo: `<TarjetaCurso {...curso} />
// equivale a:
<TarjetaCurso nombre={curso.nombre} horas={curso.horas} instructor={curso.instructor} />`
        },
        {
          titulo: 'Cuidado con las props anidadas que pueden no existir',
          corto: 'Seguridad',
          texto: '<p>Si <code>instructor</code> puede faltar, <code>instructor.nombre</code> lanza error. Usa encadenamiento opcional y un valor de respaldo:</p>',
          archivo: 'FichaCurso.jsx',
          codigo: `<p>Instructor: {curso.instructor?.nombre ?? 'Por asignar'}</p>`
        }
      ],
      widgets: [{
        tipo: 'playground',
        titulo: 'Props por defecto y objetos',
        descripcion: 'Observa cómo responden los componentes cuando faltan props. Quita el instructor de un curso y mira el respaldo.',
        codigo: `function Boton({ texto = 'Aceptar', variante = 'primario' }) {
  return <button className={\`btn btn-\${variante}\`}>{texto}</button>;
}

function FichaCurso({ curso }) {
  const { nombre, horas, instructor } = curso;
  return (
    <div className="tarjeta">
      <strong>{nombre}</strong> · {horas} h
      <p>Instructor: {instructor?.nombre ?? 'Por asignar'}</p>
    </div>
  );
}

const cursos = [
  { id: 1, nombre: 'React', horas: 40, instructor: { nombre: 'Carolina' } },
  { id: 2, nombre: 'Node.js', horas: 30 },
];

function App() {
  return (
    <div className="p-2">
      <FichaCurso curso={cursos[0]} />
      <FichaCurso curso={cursos[1]} />
      <Boton />
      <Boton texto="Cancelar" variante="secundario" />
      <Boton texto="Eliminar" variante="peligro" />
    </div>
  );
}`,
        reto: 'Agrega una prop <code>deshabilitado = false</code> al Boton y pásala al atributo <code>disabled</code> del <code>&lt;button&gt;</code>.'
      }]
    },
    // ------------------------------------------------------------------
    {
      id: 'm5s5',
      titulo: 'children y composición de componentes',
      subtitulo: '<code>children</code> es una prop especial: contiene todo lo que pongas <strong>entre la etiqueta de apertura y la de cierre</strong> de un componente.',
      conceptos: {
        items: [
          '<strong>Componentes "contenedor":</strong> <code>Tarjeta</code>, <code>Modal</code>, <code>Layout</code> definen el marco; el contenido lo decide quien los usa.',
          '<strong>children puede ser cualquier cosa:</strong> texto, elementos, otros componentes o varios a la vez.',
          '<strong>Composición sobre configuración:</strong> en lugar de 15 props, deja que el padre inserte el contenido.'
        ]
      },
      pasos: [
        {
          titulo: 'Lo que va entre etiquetas llega como children',
          corto: 'children',
          texto: '<p>Al usar <code>&lt;Tarjeta&gt;...&lt;/Tarjeta&gt;</code>, el contenido interno se recibe en la prop <code>children</code>.</p>',
          archivo: 'Tarjeta.jsx',
          codigo: `function Tarjeta({ titulo, children }) {
  return (
    <section className="tarjeta">
      <h3>{titulo}</h3>
      <div className="tarjeta-cuerpo">{children}</div>
    </section>
  );
}`,
          resaltar: '1,5'
        },
        {
          titulo: 'El padre decide el contenido',
          corto: 'Usar',
          texto: '<p>La misma <code>Tarjeta</code> sirve para un texto, un formulario o una lista: el marco es igual, el contenido cambia.</p>',
          archivo: 'App.jsx',
          codigo: `<Tarjeta titulo="Perfil">
  <p>Ana Gómez · ADSO</p>
</Tarjeta>

<Tarjeta titulo="Acciones">
  <button>Editar</button>
  <button>Eliminar</button>
</Tarjeta>`
        },
        {
          titulo: 'Layouts: el patrón más usado con children',
          corto: 'Layout',
          texto: '<p>Un <code>Layout</code> envuelve todas las páginas con el mismo encabezado y pie. Cada página solo aporta su contenido.</p>',
          archivo: 'Layout.jsx',
          codigo: `function Layout({ children }) {
  return (
    <>
      <header>🟢 SENA · Catálogo</header>
      <main>{children}</main>
      <footer>ADSO 3314621</footer>
    </>
  );
}`
        }
      ],
      widgets: [{
        tipo: 'playground',
        titulo: 'Composición con children',
        descripcion: 'Layout y Tarjeta son contenedores reutilizables. Cambia lo que va dentro de cada uno.',
        codigo: `function Layout({ children }) {
  return (
    <div className="min-h-[200px] flex flex-col">
      <header className="px-4 py-2 bg-green-700 text-white font-bold">🟢 SENA · Catálogo</header>
      <main className="flex-1 p-3">{children}</main>
      <footer className="px-4 py-1 text-xs text-slate-500 border-t">ADSO 3314621</footer>
    </div>
  );
}

function Tarjeta({ titulo, children }) {
  return (
    <section className="tarjeta">
      <h3>{titulo}</h3>
      <div className="tarjeta-cuerpo">{children}</div>
    </section>
  );
}

function App() {
  return (
    <Layout>
      <Tarjeta titulo="👤 Perfil">
        <p>Ana Gómez · Aprendiz ADSO</p>
      </Tarjeta>
      <Tarjeta titulo="⚙️ Acciones">
        <button className="btn-primario">Editar</button>
        <button>Cerrar sesión</button>
      </Tarjeta>
    </Layout>
  );
}`,
        reto: 'Crea un componente <code>Aviso</code> con children que muestre su contenido dentro de un fondo amarillo (<code>bg-amber-100 p-3 rounded-xl</code>) y úsalo dentro de una Tarjeta.'
      }]
    },
    // ------------------------------------------------------------------
    {
      id: 'm5s6',
      titulo: 'Funciones como props: comunicación hijo → padre',
      subtitulo: 'Los datos bajan por props, pero los <strong>eventos suben</strong>: el padre le pasa una función al hijo y el hijo la llama cuando algo ocurre.',
      conceptos: {
        items: [
          '<strong>Convención de nombres:</strong> la prop se llama <code>onAlgo</code> (<code>onEliminar</code>) y la función del padre <code>manejarAlgo</code> o <code>handleAlgo</code>.',
          '<strong>Pasa la referencia, no la llamada:</strong> <code>onClick={onEliminar}</code> ✅ — <code>onClick={onEliminar()}</code> ❌ (se ejecuta al renderizar).',
          '<strong>Para pasar argumentos</strong> usa una función flecha: <code>onClick={() =&gt; onEliminar(id)}</code>.'
        ]
      },
      pasos: [
        {
          titulo: 'El padre define qué hacer',
          corto: 'Padre',
          texto: '<p>El padre es quien tiene la información y la lógica. Crea una función y se la entrega al hijo como prop.</p>',
          archivo: 'App.jsx',
          codigo: `function App() {
  function manejarInscripcion(curso) {
    console.log('Inscrito en:', curso);
  }

  return <BotonInscribir curso="React" onInscribir={manejarInscripcion} />;
}`,
          resaltar: '2-4,6'
        },
        {
          titulo: 'El hijo avisa cuando ocurre el evento',
          corto: 'Hijo',
          texto: '<p>El hijo no sabe qué hará el padre: solo llama a la función en el momento correcto, pasándole los datos necesarios.</p>',
          archivo: 'BotonInscribir.jsx',
          codigo: `function BotonInscribir({ curso, onInscribir }) {
  return (
    <button onClick={() => onInscribir(curso)}>
      Inscribirme en {curso}
    </button>
  );
}`,
          resaltar: '3'
        },
        {
          titulo: 'Error clásico: llamar la función en lugar de pasarla',
          corto: 'Error clásico',
          texto: '<p>Con <code>onClick={onInscribir(curso)}</code> la función se ejecuta <strong>durante el render</strong> (no al hacer clic) y a <code>onClick</code> le llega su resultado (<code>undefined</code>). Si esa función cambia el estado, provoca un ciclo infinito: <em>"Too many re-renders"</em>.</p>',
          archivo: 'BotonInscribir.jsx',
          codigo: `<button onClick={onInscribir(curso)}>       // ❌ se ejecuta al renderizar
<button onClick={() => onInscribir(curso)}> // ✅ se ejecuta al hacer clic`
        }
      ],
      widgets: [{
        tipo: 'playground',
        titulo: 'Eventos que suben del hijo al padre',
        descripcion: 'Haz clic en los botones y mira la consola. Luego cambia una flecha por una llamada directa para ver el error clásico.',
        codigo: `function BotonInscribir({ curso, onInscribir }) {
  return (
    <button className="btn-primario" onClick={() => onInscribir(curso)}>
      Inscribirme en {curso}
    </button>
  );
}

function App() {
  function manejarInscripcion(curso) {
    console.log('✅ El padre recibió la inscripción en:', curso);
  }

  return (
    <div className="p-3">
      <h2>Cursos disponibles</h2>
      <BotonInscribir curso="React" onInscribir={manejarInscripcion} />
      <BotonInscribir curso="Vite" onInscribir={manejarInscripcion} />
      <BotonInscribir curso="Node.js" onInscribir={manejarInscripcion} />
    </div>
  );
}`,
        reto: 'Agrega a <code>manejarInscripcion</code> un <code>alert</code> con el curso. En el Módulo 7 guardaremos la lista de inscripciones en el estado del padre.'
      }]
    }
  ],
  lab: {
    id: 'lab-m5',
    titulo: 'Laboratorio 5: componentes reutilizables con props',
    descripcion: 'El validador renderiza tus componentes con distintas props y children, y simula clics para comprobar la comunicación hijo → padre.',
    ejercicios: [
      {
        id: 'm5e1',
        corto: 'Saludo con props',
        titulo: 'Componente Saludo con la prop nombre',
        componente: 'Saludo',
        archivo: 'Saludo.jsx',
        enunciado: '<p>Crea el componente <code>Saludo</code> que reciba la prop <code>nombre</code> y renderice un <code>&lt;h2&gt;</code> con el texto <strong>Hola, {nombre} 👋</strong>.</p><p>El validador lo probará con distintos nombres: no escribas ningún nombre fijo.</p>',
        uso: `<Saludo nombre="Ana" />
<Saludo nombre="Luis" />`,
        esperado: 'Hola, Ana 👋\nHola, Luis 👋',
        react: 'Las props convierten un componente en una plantilla reutilizable: el mismo <code>Saludo</code> sirve para miles de usuarios.',
        pista: 'Desestructura en los parámetros: <code>function Saludo({ nombre })</code> y usa <code>{nombre}</code> dentro del <code>&lt;h2&gt;</code>.',
        plantilla: `// Recibe la prop "nombre" y muéstrala en un <h2>
function Saludo() {
  return <h2>Hola 👋</h2>;
}

export default Saludo;`,
        depurar: `function saludo(props) {
  return <h2>Hola, {nombre} 👋</h2>;
}

export default saludo;`,
        solucion: `function Saludo({ nombre }) {
  return <h2>Hola, {nombre} 👋</h2>;
}

export default Saludo;`,
        explicacion: {
          facil: '<p>El padre escribe <code>&lt;Saludo nombre="Ana" /&gt;</code> y el componente recibe ese dato en su parámetro. Con <code>{ nombre }</code> sacamos el valor del objeto de props y lo mostramos con llaves.</p>',
          tecnica: '<p>React llama a <code>Saludo({ nombre: \'Ana\' })</code>. La desestructuración en la firma extrae la propiedad. Cada uso del componente es una llamada independiente con su propio objeto de props, por eso dos <code>&lt;Saludo /&gt;</code> muestran nombres distintos.</p>',
          error: '<ol><li><code>saludo</code> en minúscula: <code>&lt;Saludo /&gt;</code> no lo encuentra y en JSX se trataría como etiqueta HTML.</li><li>Recibe <code>props</code> pero usa <code>nombre</code> suelto → <em>"nombre is not defined"</em>. Debe ser <code>props.nombre</code> o desestructurar <code>{ nombre }</code>.</li></ol>'
        },
        pruebas: [
          { desc: 'Existe el componente Saludo (PascalCase)', fn: async (t) => {
            await t.render('Saludo', { nombre: 'Ana' });
          } },
          { desc: 'Con nombre="Ana" muestra "Hola, Ana 👋" en un <h2>', fn: async (t) => {
            await t.render('Saludo', { nombre: 'Ana' });
            const h2 = t.$('h2');
            t.expect(h2, 'Debe renderizar un <h2>.');
            t.expect(t.text(h2) === 'Hola, Ana 👋', 'Se obtuvo "' + t.text(h2) + '" y se esperaba "Hola, Ana 👋".');
          } },
          { desc: 'Funciona con otro nombre (no está escrito a mano)', fn: async (t) => {
            await t.render('Saludo', { nombre: 'Luis' });
            t.expect(t.text(t.$('h2')) === 'Hola, Luis 👋', 'Con nombre="Luis" debería mostrar "Hola, Luis 👋". ¿Usaste la prop {nombre}?');
          } }
        ]
      },
      {
        id: 'm5e2',
        corto: 'Props por defecto',
        titulo: 'Botón con props por defecto',
        componente: 'Boton',
        archivo: 'Boton.jsx',
        enunciado: '<p>Crea <code>Boton</code> con dos props opcionales:</p><ul><li><code>texto</code>, por defecto <strong>"Aceptar"</strong>.</li><li><code>variante</code>, por defecto <strong>"primario"</strong>.</li></ul><p>Debe renderizar un <code>&lt;button&gt;</code> con <code>className</code> igual a <code>btn btn-{variante}</code> y el texto adentro.</p>',
        uso: `<Boton />
<Boton texto="Cancelar" variante="secundario" />`,
        esperado: '[Aceptar] con clase "btn btn-primario"\n[Cancelar] con clase "btn btn-secundario"',
        react: 'Los componentes de un sistema de diseño (botones, alertas, badges) siempre tienen valores por defecto para que usarlos sea sencillo: <code>&lt;Boton /&gt;</code> ya funciona.',
        pista: '<code>function Boton({ texto = \'Aceptar\', variante = \'primario\' })</code> y en className un template literal: <code>{`btn btn-${variante}`}</code>.',
        plantilla: `function Boton(/* desestructura texto y variante con valores por defecto */) {
  return <button>Botón</button>;
}

export default Boton;`,
        depurar: `function Boton({ texto, variante }) {
  return (
    <button className="btn btn-{variante}">
      {texto}
    </button>
  );
}

export default Boton;`,
        solucion: `function Boton({ texto = 'Aceptar', variante = 'primario' }) {
  return (
    <button className={\`btn btn-\${variante}\`}>
      {texto}
    </button>
  );
}

export default Boton;`,
        explicacion: {
          facil: '<p>Si quien usa el botón no dice qué texto ni qué variante quiere, el componente usa "Aceptar" y "primario". La clase se arma pegando el texto <code>btn btn-</code> con la variante.</p>',
          tecnica: '<p>Los valores por defecto de la desestructuración se aplican cuando la propiedad es <code>undefined</code> (no cuando es <code>null</code> o <code>""</code>). El template literal <code>`btn btn-${variante}`</code> se evalúa porque está dentro de llaves; entre comillas normales sería texto literal.</p>',
          error: '<ol><li>Sin valores por defecto, <code>&lt;Boton /&gt;</code> muestra un botón vacío.</li><li><code>className="btn btn-{variante}"</code> está entre comillas: las llaves se toman como texto y la clase queda literalmente <code>btn-{variante}</code>.</li></ol>'
        },
        pruebas: [
          { desc: 'Sin props muestra "Aceptar"', fn: async (t) => {
            await t.render('Boton');
            const b = t.$('button');
            t.expect(b, 'Debe renderizar un <button>.');
            t.expect(t.text(b) === 'Aceptar', 'Sin props el texto debe ser "Aceptar" y se obtuvo "' + t.text(b) + '".');
          } },
          { desc: 'Sin props usa la clase "btn btn-primario"', fn: async (t) => {
            await t.render('Boton');
            const b = t.$('button');
            t.expect(b.classList.contains('btn') && b.classList.contains('btn-primario'), 'La clase debe ser "btn btn-primario" y se obtuvo "' + b.className + '".');
          } },
          { desc: 'Respeta las props recibidas', fn: async (t) => {
            await t.render('Boton', { texto: 'Cancelar', variante: 'secundario' });
            const b = t.$('button');
            t.expect(t.text(b) === 'Cancelar', 'Con texto="Cancelar" debe mostrar "Cancelar".');
            t.expect(b.classList.contains('btn-secundario'), 'Con variante="secundario" la clase debe incluir "btn-secundario" (se obtuvo "' + b.className + '").');
          } }
        ]
      },
      {
        id: 'm5e3',
        corto: 'children',
        titulo: 'Tarjeta contenedora con children',
        componente: 'Tarjeta',
        archivo: 'Tarjeta.jsx',
        enunciado: '<p>Crea <code>Tarjeta</code> que reciba <code>titulo</code> y <code>children</code> y renderice:</p><ul><li>Un <code>&lt;section className="tarjeta"&gt;</code>.</li><li>Dentro, un <code>&lt;h3&gt;</code> con el título.</li><li>Debajo, un <code>&lt;div className="tarjeta-cuerpo"&gt;</code> con el contenido que se le pase entre etiquetas.</li></ul>',
        uso: `<Tarjeta titulo="Módulo 5">
  <p>Contenido de prueba</p>
  <button>Continuar</button>
</Tarjeta>`,
        esperado: 'Módulo 5\n  Contenido de prueba\n  [Continuar]',
        react: 'Modales, layouts, tarjetas y paneles se construyen con children: definen el marco y dejan que cada pantalla decida el contenido.',
        pista: 'Desestructura <code>{ titulo, children }</code> y coloca <code>{children}</code> dentro del div del cuerpo.',
        plantilla: `function Tarjeta({ titulo }) {
  return (
    <section className="tarjeta">
      <h3>{titulo}</h3>
      {/* Aquí debe aparecer el contenido que va entre <Tarjeta> y </Tarjeta> */}
    </section>
  );
}

export default Tarjeta;`,
        depurar: `function Tarjeta({ titulo, contenido }) {
  return (
    <section className="tarjeta">
      <h3>{titulo}</h3>
      <div className="tarjeta-cuerpo">{contenido}</div>
    </section>
  );
}

export default Tarjeta;`,
        solucion: `function Tarjeta({ titulo, children }) {
  return (
    <section className="tarjeta">
      <h3>{titulo}</h3>
      <div className="tarjeta-cuerpo">{children}</div>
    </section>
  );
}

export default Tarjeta;`,
        explicacion: {
          facil: '<p><code>children</code> es "lo que va adentro". Cuando escribes <code>&lt;Tarjeta&gt;&lt;p&gt;Hola&lt;/p&gt;&lt;/Tarjeta&gt;</code>, ese <code>&lt;p&gt;</code> llega en <code>children</code> y tú decides dónde ponerlo.</p>',
          tecnica: '<p>JSX convierte el contenido entre etiquetas en el tercer argumento de <code>createElement</code>, que React guarda en <code>props.children</code>. Puede ser un solo elemento, un texto o un arreglo de elementos; React sabe renderizar cualquiera de ellos con <code>{children}</code>.</p>',
          error: '<p>La prop se llamó <code>contenido</code>, pero lo que va entre etiquetas siempre llega con el nombre reservado <strong><code>children</code></strong>. Por eso el cuerpo de la tarjeta quedaba vacío.</p>'
        },
        pruebas: [
          { desc: 'Renderiza section.tarjeta con el <h3> del título', fn: async (t) => {
            await t.render('Tarjeta', { titulo: 'Módulo 5' }, t.h('p', null, 'Contenido de prueba'));
            t.expect(t.$('section.tarjeta'), 'Falta <section className="tarjeta">.');
            t.expect(t.text(t.$('section.tarjeta h3')) === 'Módulo 5', 'El <h3> debe mostrar el título recibido por props.');
          } },
          { desc: 'Muestra los children dentro de .tarjeta-cuerpo', fn: async (t) => {
            await t.render('Tarjeta', { titulo: 'X' }, t.h('p', null, 'Contenido de prueba'));
            const cuerpo = t.$('section.tarjeta .tarjeta-cuerpo');
            t.expect(cuerpo, 'Falta <div className="tarjeta-cuerpo"> dentro de la sección.');
            t.expect(cuerpo.querySelector('p') && /Contenido de prueba/.test(cuerpo.textContent), 'El contenido pasado entre etiquetas no aparece en el cuerpo. Usa {children}.');
          } },
          { desc: 'Acepta varios hijos (texto y botones)', fn: async (t) => {
            await t.render('Tarjeta', { titulo: 'Acciones' }, t.h('button', null, 'Editar'), t.h('button', null, 'Eliminar'));
            t.expect(t.$$('.tarjeta-cuerpo button').length === 2, 'Con dos botones como children deben aparecer ambos dentro del cuerpo.');
          } }
        ]
      },
      {
        id: 'm5e4',
        corto: 'Función como prop',
        titulo: 'BotonAccion: avisar al padre con una función',
        componente: 'BotonAccion',
        archivo: 'BotonAccion.jsx',
        enunciado: '<p>Crea <code>BotonAccion</code> que reciba <code>etiqueta</code> y <code>onAccion</code>. Debe renderizar un <code>&lt;button&gt;</code> con la etiqueta y, <strong>solo al hacer clic</strong>, llamar a <code>onAccion(etiqueta)</code>.</p>',
        uso: `<BotonAccion
  etiqueta="Guardar"
  onAccion={(e) => console.log('Acción:', e)}
/>`,
        esperado: '[Guardar] → al hacer clic, la consola muestra "Acción: Guardar"',
        react: 'Así se comunican los componentes hacia arriba: un formulario avisa "se envió", una tarjeta avisa "eliminar este curso". El padre decide qué hacer.',
        pista: 'Usa una función flecha: <code>onClick={() =&gt; onAccion(etiqueta)}</code>. Sin la flecha, la función se ejecutaría al renderizar.',
        plantilla: `function BotonAccion({ etiqueta, onAccion }) {
  // Llama a onAccion(etiqueta) solo cuando se haga clic
  return <button>{etiqueta}</button>;
}

export default BotonAccion;`,
        depurar: `function BotonAccion({ etiqueta, onAccion }) {
  return (
    <button onClick={onAccion(etiqueta)}>
      {etiqueta}
    </button>
  );
}

export default BotonAccion;`,
        solucion: `function BotonAccion({ etiqueta, onAccion }) {
  return (
    <button onClick={() => onAccion(etiqueta)}>
      {etiqueta}
    </button>
  );
}

export default BotonAccion;`,
        explicacion: {
          facil: '<p>Le damos al botón "una instrucción para después": <code>() =&gt; onAccion(etiqueta)</code>. React la guarda y la ejecuta solo cuando el usuario hace clic.</p>',
          tecnica: '<p><code>onClick</code> espera una <strong>referencia a una función</strong>. La flecha crea una función nueva que, al invocarse, llama a <code>onAccion</code> con el argumento. Con <code>onClick={onAccion(etiqueta)}</code>, la expresión se evalúa durante el render: <code>onAccion</code> se ejecuta inmediatamente (dos veces en StrictMode) y a <code>onClick</code> le llega su valor de retorno, <code>undefined</code>.</p>',
          error: '<p><code>onClick={onAccion(etiqueta)}</code> <strong>llama</strong> a la función en vez de <strong>pasarla</strong>. Resultado: se ejecuta al cargar la página y el clic no hace nada.</p>'
        },
        pruebas: [
          { desc: 'Muestra un botón con la etiqueta', fn: async (t) => {
            await t.render('BotonAccion', { etiqueta: 'Guardar', onAccion: t.fn() });
            t.expect(t.$('button') && t.text(t.$('button')) === 'Guardar', 'Debe renderizar <button>Guardar</button>.');
          } },
          { desc: 'NO llama a onAccion durante el render', fn: async (t) => {
            const spy = t.fn();
            await t.render('BotonAccion', { etiqueta: 'Guardar', onAccion: spy });
            t.expect(spy.calls.length === 0, 'onAccion se ejecutó ' + spy.calls.length + ' vez/veces sin hacer clic. Usa onClick={() => onAccion(etiqueta)}.');
          } },
          { desc: 'Al hacer clic llama a onAccion("Guardar") una vez', fn: async (t) => {
            const spy = t.fn();
            await t.render('BotonAccion', { etiqueta: 'Guardar', onAccion: spy });
            await t.click('button');
            t.expect(spy.calls.length === 1, 'Tras un clic, onAccion debe llamarse 1 vez (se llamó ' + spy.calls.length + ').');
            t.expect(spy.calls[0][0] === 'Guardar', 'onAccion debe recibir la etiqueta como argumento.');
          } }
        ]
      }
    ]
  }
});
