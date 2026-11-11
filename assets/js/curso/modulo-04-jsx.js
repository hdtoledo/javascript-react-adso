/* Módulo 4 · JSX y estilos */
(window.CURSO_MODULOS = window.CURSO_MODULOS || []).push({
  id: 'm4',
  num: 4,
  titulo: 'JSX y estilos',
  corto: 'JSX',
  icono: '🧩',
  color: '#0EA5E9',
  descripcion: 'La sintaxis que parece HTML pero es JavaScript: cómo se transforma, sus 6 reglas de oro, expresiones con llaves y formas de dar estilos.',
  slides: [
    // ------------------------------------------------------------------
    {
      id: 'm4s1',
      titulo: '¿Qué es JSX y en qué se convierte?',
      subtitulo: 'JSX es una <strong>extensión de sintaxis</strong> de JavaScript que te permite escribir la interfaz con etiquetas parecidas a HTML. No es HTML: es azúcar sintáctico para crear objetos.',
      conceptos: {
        items: [
          '<strong>JSX = JavaScript + XML:</strong> mezcla etiquetas y lógica en el mismo archivo <code>.jsx</code>.',
          '<strong>Se transforma antes de llegar al navegador:</strong> Vite (con esbuild/Babel) convierte cada etiqueta en una llamada de función.',
          '<strong>Por eso hay diferencias con HTML:</strong> <code>class</code> y <code>for</code> son palabras reservadas de JavaScript, así que en JSX se escriben <code>className</code> y <code>htmlFor</code>.'
        ]
      },
      pasos: [
        {
          titulo: 'Escribes algo que parece HTML',
          corto: 'Lo que escribes',
          texto: '<p>Dentro de un componente puedes escribir etiquetas, atributos y contenido como si fuera HTML, pero dentro de un archivo JavaScript.</p>',
          archivo: 'Saludo.jsx',
          codigo: `function Saludo() {
  return <h1 className="titulo">Hola, ADSO</h1>;
}`
        },
        {
          titulo: 'Vite lo transforma en llamadas de función',
          corto: 'Transformación',
          texto: '<p>Cada etiqueta se convierte en una llamada a <code>React.createElement(tipo, props, hijos)</code> (forma clásica) o <code>jsx(tipo, props)</code> (forma moderna, la que usa Vite hoy).</p><p>El resultado es un <strong>objeto</strong> que describe la interfaz: un elemento de React.</p>',
          archivo: 'Saludo.js (generado)',
          codigo: `function Saludo() {
  return React.createElement(
    'h1',                       // tipo de elemento
    { className: 'titulo' },    // props (atributos)
    'Hola, ADSO'                // hijos (contenido)
  );
}`
        },
        {
          titulo: 'Las etiquetas anidadas son llamadas anidadas',
          corto: 'Anidación',
          texto: '<p>Por eso JSX necesita <strong>un solo elemento raíz</strong>: una función solo puede retornar <em>un</em> valor. Dos etiquetas hermanas sin padre serían dos valores de retorno, algo imposible en JavaScript.</p><p>Experimenta en el transpilador de abajo: escribe JSX a la izquierda y mira el JavaScript resultante a la derecha.</p>'
        }
      ],
      widgets: [{
        tipo: 'transpilador',
        titulo: 'Transpilador en vivo: JSX → JavaScript',
        descripcion: 'Modifica el JSX y observa qué genera Babel. Cambia entre la transformación clásica y la moderna.',
        codigo: `function TarjetaCurso() {
  const horas = 40;
  return (
    <article className="tarjeta">
      <h3>React desde cero</h3>
      <p>Duración: {horas} horas</p>
      <button onClick={() => alert('¡Inscrito!')}>
        Inscribirme
      </button>
    </article>
  );
}`
      }],
      nota: {
        tipo: 'info',
        titulo: 'Dato curioso',
        texto: 'Podrías usar React sin JSX escribiendo <code>React.createElement</code> a mano, pero nadie lo hace: JSX es mucho más legible. Lo importante es saber que <strong>JSX es JavaScript</strong>, por eso puedes usar variables, funciones y expresiones dentro de él.'
      }
    },
    // ------------------------------------------------------------------
    {
      id: 'm4s2',
      titulo: 'Las 6 reglas de oro de JSX',
      subtitulo: 'Los errores más comunes al empezar con React vienen de escribir HTML en lugar de JSX. Aprende estas reglas y evitarás el 90% de ellos.',
      conceptos: {
        titulo: '📌 Resumen de las reglas',
        items: [
          '<strong>1. Un solo elemento raíz</strong> (usa <code>&lt;&gt;...&lt;/&gt;</code> si no quieres un div extra).',
          '<strong>2. Cierra todas las etiquetas:</strong> <code>&lt;img /&gt;</code>, <code>&lt;input /&gt;</code>, <code>&lt;br /&gt;</code>.',
          '<strong>3. <code>className</code></strong> en lugar de <code>class</code>. <strong>4. <code>htmlFor</code></strong> en lugar de <code>for</code>.',
          '<strong>5. Atributos y eventos en camelCase:</strong> <code>onClick</code>, <code>tabIndex</code>, <code>maxLength</code>. <strong>6. <code>style</code> recibe un objeto:</strong> <code>style={{ color: \'red\' }}</code>.'
        ]
      },
      pasos: [
        {
          titulo: 'Regla 1 · Un único elemento padre (o un Fragment)',
          corto: 'Un padre',
          texto: '<p>Un componente debe retornar <strong>un solo elemento</strong>. Si no quieres agregar un <code>&lt;div&gt;</code> innecesario al DOM, usa un <strong>Fragment</strong>: <code>&lt;&gt;</code> y <code>&lt;/&gt;</code>. El Fragment agrupa sin crear ninguna etiqueta real.</p>',
          archivo: 'Perfil.jsx',
          codigo: `// ❌ Error: dos elementos hermanos sin padre
return (
  <h2>Ana</h2>
  <p>Aprendiz ADSO</p>
);

// ✅ Correcto: Fragment
return (
  <>
    <h2>Ana</h2>
    <p>Aprendiz ADSO</p>
  </>
);`,
          resaltar: '9,12'
        },
        {
          titulo: 'Regla 2 · Todas las etiquetas se cierran',
          corto: 'Cerrar',
          texto: '<p>En HTML algunas etiquetas no tienen cierre (<code>&lt;img&gt;</code>, <code>&lt;input&gt;</code>, <code>&lt;br&gt;</code>, <code>&lt;hr&gt;</code>). En JSX <strong>todas</strong> deben cerrarse; las vacías se <em>autocierran</em> con <code>/&gt;</code>.</p>',
          archivo: 'Formulario.jsx',
          codigo: `// ❌ HTML
<img src="logo.png" alt="Logo">
<input type="text">
<br>

// ✅ JSX
<img src="logo.png" alt="Logo" />
<input type="text" />
<br />`,
          resaltar: '7-9'
        },
        {
          titulo: 'Reglas 3 y 4 · className y htmlFor',
          corto: 'className / htmlFor',
          texto: '<p><code>class</code> y <code>for</code> son palabras reservadas de JavaScript (clases y ciclos). En JSX se usan sus nombres de propiedad del DOM: <code>className</code> y <code>htmlFor</code>.</p>',
          archivo: 'Campo.jsx',
          codigo: `<div className="campo">
  <label htmlFor="nombre">Nombre</label>
  <input id="nombre" className="input" />
</div>`,
          resaltar: '1-3'
        },
        {
          titulo: 'Regla 5 · Atributos y eventos en camelCase',
          corto: 'camelCase',
          texto: '<p>Los atributos compuestos se escriben en camelCase: <code>onclick</code> → <code>onClick</code>, <code>tabindex</code> → <code>tabIndex</code>, <code>maxlength</code> → <code>maxLength</code>, <code>readonly</code> → <code>readOnly</code>.</p><p>Excepción: los atributos <code>aria-*</code> y <code>data-*</code> se escriben igual que en HTML.</p>',
          archivo: 'Buscador.jsx',
          codigo: `<input
  type="search"
  maxLength={40}
  autoComplete="off"
  aria-label="Buscar curso"
  onChange={manejarCambio}
/>`
        },
        {
          titulo: 'Regla 6 · style recibe un objeto de JavaScript',
          corto: 'style',
          texto: '<p>El atributo <code>style</code> no recibe un texto, sino un <strong>objeto</strong> con propiedades en camelCase. Las <strong>dobles llaves</strong> no son una sintaxis especial: las de afuera abren una expresión JavaScript y las de adentro son el objeto.</p>',
          archivo: 'Aviso.jsx',
          codigo: `// ❌ HTML: style="color: red; font-size: 18px"

// ✅ JSX: objeto con propiedades camelCase
<p style={{ color: 'red', fontSize: '18px' }}>
  Entrega el viernes
</p>`,
          resaltar: '4'
        }
      ],
      widgets: [{
        tipo: 'playground',
        titulo: '🐞 Arregla este JSX lleno de errores',
        descripcion: 'Este componente fue escrito como HTML. Lee el error que aparece en la vista previa/consola, corrígelo y repite hasta que se vea bien.',
        codigo: `function App() {
  return (
    <h2 class="text-xl font-bold">Registro de aprendiz</h2>
    <form>
      <label for="nombre">Nombre</label>
      <input id="nombre" type="text" maxlength="30">
      <br>
      <p style="color: green">Ficha 3314621</p>
      <button onclick="alert('Enviado')">Enviar</button>
    </form>
  );
}`,
        reto: 'Hay <strong>7 errores</strong>: dos elementos raíz, <code>class</code>, <code>for</code>, <code>maxlength</code>, etiquetas sin cerrar, <code>style</code> como texto y <code>onclick</code> como texto. Para el botón usa <code>onClick={() =&gt; alert(\'Enviado\')}</code>.'
      }]
    },
    // ------------------------------------------------------------------
    {
      id: 'm4s3',
      titulo: 'Expresiones de JavaScript con llaves { }',
      subtitulo: 'Las llaves son una "ventana" a JavaScript dentro del JSX: todo lo que pongas entre <code>{ }</code> se evalúa y su resultado se muestra.',
      conceptos: {
        items: [
          '<strong>Sí se puede:</strong> variables, operaciones (<code>{precio * 2}</code>), llamadas a funciones (<code>{nombre.toUpperCase()}</code>), ternarios y template literals.',
          '<strong>No se puede:</strong> sentencias como <code>if</code>, <code>for</code>, <code>while</code> o declaraciones <code>const</code> dentro de las llaves. Para eso se usa el ternario y <code>.map()</code> (Módulo 6).',
          '<strong>En atributos:</strong> <code>src={urlFoto}</code> (sin comillas). Comillas = texto fijo; llaves = valor de JavaScript.'
        ]
      },
      pasos: [
        {
          titulo: 'Mostrar variables y operaciones',
          corto: 'Variables',
          texto: '<p>Calcula los datos <strong>antes del return</strong> y muéstralos con llaves. Así el JSX queda limpio y legible.</p>',
          archivo: 'Resumen.jsx',
          codigo: `function Resumen() {
  const curso = 'React con Vite';
  const horas = 40;
  const semanas = horas / 10;

  return (
    <p>
      {curso}: {horas} horas ({semanas} semanas)
    </p>
  );
}`,
          resaltar: '8'
        },
        {
          titulo: 'Llamar funciones y métodos',
          corto: 'Funciones',
          texto: '<p>Cualquier expresión que devuelva un valor funciona: métodos de string, de arreglos, formateo de números y fechas.</p>',
          archivo: 'Precio.jsx',
          codigo: `const precio = 125000;
const formato = new Intl.NumberFormat('es-CO', {
  style: 'currency', currency: 'COP', maximumFractionDigits: 0,
});

function Precio() {
  return <strong>{formato.format(precio)}</strong>; // $ 125.000
}`
        },
        {
          titulo: 'Atributos dinámicos: llaves en lugar de comillas',
          corto: 'Atributos',
          texto: '<p>Si el valor viene de una variable, usa llaves. Para combinar texto fijo con variables usa un <strong>template literal</strong> con comillas invertidas.</p>',
          archivo: 'Avatar.jsx',
          codigo: `const usuario = { nombre: 'Laura', foto: '/fotos/laura.jpg', activo: true };

<img
  src={usuario.foto}
  alt={\`Foto de \${usuario.nombre}\`}
  className={usuario.activo ? 'avatar activo' : 'avatar'}
/>`,
          resaltar: '4-6'
        },
        {
          titulo: 'Lo que NO funciona dentro de las llaves',
          corto: 'Errores',
          texto: '<ul><li><code>{if (x) ...}</code> → error de sintaxis. Usa <code>{x ? a : b}</code>.</li><li><code>{usuario}</code> siendo un objeto → error <em>"Objects are not valid as a React child"</em>. Muestra una propiedad: <code>{usuario.nombre}</code>.</li><li><code>{true}</code>, <code>{false}</code>, <code>{null}</code> y <code>{undefined}</code> no muestran nada (útil para condicionales).</li></ul>'
        }
      ],
      widgets: [{
        tipo: 'playground',
        titulo: 'Juega con expresiones en JSX',
        descripcion: 'Modifica los datos del objeto curso y observa cómo se actualiza todo. Usa console.log para inspeccionar valores.',
        codigo: `const curso = {
  nombre: 'React desde cero',
  instructor: 'Ing. Carolina Pérez',
  horas: 40,
  precio: 0,
  temas: ['JSX', 'Componentes', 'Props', 'Estado'],
};

function App() {
  const gratis = curso.precio === 0;
  console.log('Temas del curso:', curso.temas);

  return (
    <article className="tarjeta">
      <h2>{curso.nombre.toUpperCase()}</h2>
      <p>👩‍🏫 {curso.instructor}</p>
      <p>⏱️ {curso.horas} horas · {curso.temas.length} temas</p>
      <p>Temas: {curso.temas.join(' · ')}</p>
      <span className={gratis ? 'badge ok' : 'badge'}>
        {gratis ? '¡Gratis en el SENA!' : \`$\${curso.precio}\`}
      </span>
    </article>
  );
}`,
        reto: 'Agrega una propiedad <code>cupos: 25</code> al objeto y muestra "Quedan 25 cupos". Luego intenta escribir <code>{curso}</code> directamente y lee el error.'
      }]
    },
    // ------------------------------------------------------------------
    {
      id: 'm4s4',
      titulo: 'Estilos en React: CSS, CSS Modules y Tailwind',
      subtitulo: 'Tres formas profesionales de dar estilo a tus componentes en un proyecto Vite, y cuándo usar cada una.',
      conceptos: {
        items: [
          '<strong>CSS global:</strong> <code>import \'./index.css\'</code>. Simple, pero las clases pueden chocar entre componentes.',
          '<strong>CSS Modules:</strong> archivos <code>.module.css</code>; Vite genera nombres de clase únicos por componente. Cero choques.',
          '<strong>Tailwind CSS:</strong> clases utilitarias directamente en el <code>className</code>. Es el estándar más usado hoy en proyectos React.',
          '<strong>style en línea:</strong> solo para valores dinámicos puntuales (ej. un ancho calculado).'
        ]
      },
      pasos: [
        {
          titulo: 'CSS global importado',
          corto: 'CSS global',
          texto: '<p>Importas el archivo CSS en el componente o en <code>main.jsx</code>. Vite lo inyecta en la página. Ojo: <strong>todas las clases son globales</strong>; una clase <code>.titulo</code> en dos archivos distintos se pisa.</p>',
          archivo: 'src/components/Boton.jsx',
          codigo: `import './Boton.css';

export default function Boton({ texto }) {
  return <button className="boton">{texto}</button>;
}`
        },
        {
          titulo: 'CSS Modules: estilos con alcance local',
          corto: 'CSS Modules',
          texto: '<p>Nombra el archivo <code>Boton.module.css</code> e impórtalo como objeto. Vite transforma <code>.boton</code> en algo como <code>_boton_x7k2a</code>, único para este componente.</p>',
          archivo: 'src/components/Boton.jsx',
          codigo: `import estilos from './Boton.module.css';

export default function Boton({ texto }) {
  return <button className={estilos.boton}>{texto}</button>;
}

/* Boton.module.css
.boton { background: #39A900; color: white; border-radius: 12px; }
*/`,
          resaltar: '1,4'
        },
        {
          titulo: 'Tailwind CSS v4 con Vite: instalación',
          corto: 'Tailwind: instalar',
          texto: '<p>Tailwind se integra con Vite mediante su plugin oficial. Son tres pasos:</p><ol><li>Instalar los paquetes.</li><li>Agregar el plugin en <code>vite.config.js</code>.</li><li>Importar Tailwind en <code>src/index.css</code>.</li></ol>',
          archivo: 'Terminal + vite.config.js + index.css',
          codigo: `// 1. Terminal
// npm install tailwindcss @tailwindcss/vite

// 2. vite.config.js
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
})

// 3. src/index.css
// @import "tailwindcss";`,
          resaltar: '7,10'
        },
        {
          titulo: 'Tailwind CSS: usar clases utilitarias',
          corto: 'Tailwind: usar',
          texto: '<p>Cada clase aplica una propiedad CSS: <code>p-4</code> (padding), <code>rounded-xl</code> (bordes), <code>bg-green-600</code> (fondo), <code>hover:</code> (estado), <code>md:</code> (responsive). Pruébalo en el playground: aquí Tailwind ya está activo.</p>',
          archivo: 'src/components/TarjetaCurso.jsx',
          codigo: `export default function TarjetaCurso() {
  return (
    <article className="p-4 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
      <h3 className="text-lg font-bold text-slate-900">React desde cero</h3>
      <p className="text-sm text-slate-500">40 horas</p>
    </article>
  );
}`
        }
      ],
      widgets: [{
        tipo: 'playground',
        titulo: 'Diseña una tarjeta con Tailwind',
        descripcion: 'Tailwind está disponible en este playground. Cambia colores, bordes y espaciados. Prueba también el style en línea dinámico de la barra de progreso.',
        codigo: `function App() {
  const avance = 65; // porcentaje del curso

  return (
    <article className="max-w-sm mx-auto p-5 rounded-2xl border border-slate-200 shadow-md bg-white">
      <span className="text-xs font-bold px-2 py-1 rounded-full bg-green-100 text-green-800">
        MÓDULO 4
      </span>
      <h3 className="mt-3 text-xl font-extrabold text-slate-900">JSX y estilos</h3>
      <p className="text-sm text-slate-500">Avance del aprendiz: {avance}%</p>

      <div className="mt-3 h-2 rounded-full bg-slate-100 overflow-hidden">
        {/* style en línea: valor dinámico calculado */}
        <div className="h-full bg-green-600" style={{ width: \`\${avance}%\` }} />
      </div>

      <button className="mt-4 w-full py-2 rounded-xl bg-slate-900 text-white font-bold hover:bg-slate-700">
        Continuar
      </button>
    </article>
  );
}`,
        reto: 'Cambia el avance a 100 y haz que la barra sea <code>bg-amber-500</code> cuando el avance sea menor a 50 (usa un ternario en el <code>className</code>).'
      }]
    }
  ],
  lab: {
    id: 'lab-m4',
    titulo: 'Laboratorio 4: JSX sin errores',
    descripcion: 'Cuatro retos donde el validador renderiza tu componente y revisa la estructura del DOM, los atributos y las advertencias de React.',
    ejercicios: [
      {
        id: 'm4e1',
        corto: 'Tarjeta de perfil',
        titulo: 'Tarjeta de perfil que cumple las reglas de JSX',
        componente: 'TarjetaPerfil',
        archivo: 'TarjetaPerfil.jsx',
        enunciado: '<p>Crea el componente <code>TarjetaPerfil</code> que retorne:</p><ul><li>Un único <code>&lt;article&gt;</code> con <code>className="perfil"</code> como elemento padre.</li><li>Una <code>&lt;img&gt;</code> autocerrada con un <code>alt</code> descriptivo.</li><li>Un <code>&lt;h2&gt;</code> con el nombre <strong>Ana Gómez</strong>.</li><li>Un <code>&lt;p&gt;</code> con el texto <strong>Aprendiz ADSO · Ficha 3314621</strong>.</li></ul>',
        uso: '<TarjetaPerfil />',
        esperado: 'Tarjeta con foto, "Ana Gómez" y "Aprendiz ADSO · Ficha 3314621"',
        react: 'Cada componente que construyas en Vite retornará JSX. Si olvidas una regla, Vite muestra un overlay de error y no compila: dominar estas reglas es el primer paso.',
        pista: 'Escribe <code>className</code> (no <code>class</code>), cierra la imagen con <code>/&gt;</code> y deja el <code>&lt;p&gt;</code> <strong>dentro</strong> del <code>&lt;article&gt;</code>.',
        plantilla: `// Reglas: un solo padre, className, etiquetas cerradas, alt descriptivo
function TarjetaPerfil() {
  return (
    <article>
      {/* 1. Agrega className="perfil" al article */}
      {/* 2. Imagen: https://api.dicebear.com/9.x/initials/svg?seed=AG */}
      {/* 3. <h2> con el nombre y <p> con el programa */}
    </article>
  );
}

export default TarjetaPerfil;`,
        depurar: `function TarjetaPerfil() {
  return (
    <article class="perfil">
      <img src="https://api.dicebear.com/9.x/initials/svg?seed=AG" alt="Foto de Ana Gómez">
      <h2>Ana Gómez</h2>
    </article>
    <p>Aprendiz ADSO · Ficha 3314621</p>
  );
}

export default TarjetaPerfil;`,
        solucion: `function TarjetaPerfil() {
  return (
    <article className="perfil">
      <img
        src="https://api.dicebear.com/9.x/initials/svg?seed=AG"
        alt="Foto de Ana Gómez"
        width="96"
        height="96"
      />
      <h2>Ana Gómez</h2>
      <p>Aprendiz ADSO · Ficha 3314621</p>
    </article>
  );
}

export default TarjetaPerfil;`,
        explicacion: {
          facil: '<p>El componente devuelve <strong>una sola caja</strong> (el <code>&lt;article&gt;</code>) y todo lo demás va adentro. La imagen se cierra sola con <code>/&gt;</code> porque no tiene contenido, y usamos <code>className</code> porque <code>class</code> ya significa otra cosa en JavaScript.</p>',
          tecnica: '<p>El JSX se compila a <code>React.createElement(\'article\', { className: \'perfil\' }, img, h2, p)</code>: una sola llamada raíz con tres hijos. <code>className</code> corresponde a la propiedad <code>element.className</code> del DOM. El <code>alt</code> es leído por lectores de pantalla y se muestra si la imagen no carga; <code>width</code>/<code>height</code> reservan el espacio y evitan saltos de diseño (CLS).</p>',
          error: '<ol><li><code>class="perfil"</code> → debe ser <code>className</code>.</li><li><code>&lt;img ...&gt;</code> sin cerrar → Babel muestra <em>"Expected corresponding JSX closing tag for &lt;img&gt;"</em>.</li><li>El <code>&lt;p&gt;</code> quedó fuera del <code>&lt;article&gt;</code>: dos elementos raíz → <em>"Adjacent JSX elements must be wrapped in an enclosing tag"</em>.</li></ol>'
        },
        pruebas: [
          { desc: 'Renderiza un <article> con className "perfil"', fn: async (t) => {
            await t.render();
            t.expect(t.$('article.perfil'), 'No encontré <article className="perfil">. Recuerda: en JSX se escribe className, no class.');
          } },
          { desc: 'Todo está dentro de un único elemento padre', fn: async (t) => {
            await t.render();
            const hijos = t.container.children;
            t.expect(hijos.length === 1 && hijos[0].tagName === 'ARTICLE', 'El componente debe retornar solo el <article>; el <h2> y el <p> van dentro de él.');
          } },
          { desc: 'La imagen está dentro del article y tiene un alt descriptivo', fn: async (t) => {
            await t.render();
            const img = t.$('article img');
            t.expect(img, 'No hay ninguna <img /> dentro del article.');
            t.expect((img.getAttribute('alt') || '').trim().length >= 5, 'El alt debe describir la imagen (por ejemplo "Foto de Ana Gómez").');
          } },
          { desc: 'Muestra el nombre en un <h2> y el programa en un <p>', fn: async (t) => {
            await t.render();
            const h2 = t.$('article h2'); const p = t.$('article p');
            t.expect(h2 && /Ana Gómez/.test(h2.textContent), 'El <h2> debe decir "Ana Gómez".');
            t.expect(p && /ADSO/.test(p.textContent) && /3314621/.test(p.textContent), 'El <p> debe decir "Aprendiz ADSO · Ficha 3314621".');
          } },
          { desc: 'React no reporta atributos inválidos', fn: async (t) => {
            await t.render();
            t.expect(!t.hasWarning(/Invalid DOM property/i) && !/\sclass=/.test(t.source), 'Encontré el atributo class en tu JSX. En React se escribe className.');
          } }
        ]
      },
      {
        id: 'm4e2',
        corto: 'Expresiones con { }',
        titulo: 'Bienvenida con expresiones de JavaScript',
        componente: 'Bienvenida',
        archivo: 'Bienvenida.jsx',
        enunciado: '<p>Usando <strong>solo expresiones con llaves</strong> sobre el objeto <code>aprendiz</code> (sin escribir los datos a mano), muestra:</p><ul><li><code>&lt;h1&gt;</code>: <strong>Hola, LAURA</strong> (nombre en mayúsculas con <code>toUpperCase()</code>).</li><li><code>&lt;p&gt;</code>: <strong>Ficha: 3314621</strong></li><li><code>&lt;p&gt;</code>: <strong>Tareas pendientes: 3</strong> (usa <code>.length</code>).</li></ul>',
        uso: '<Bienvenida />',
        esperado: 'Hola, LAURA\nFicha: 3314621\nTareas pendientes: 3',
        react: 'En un proyecto real los datos llegan de una API o del estado: nunca escribes "LAURA" a mano. Mostrar datos con <code>{ }</code> es lo que hace dinámica tu interfaz.',
        pista: 'Dentro del JSX: <code>{aprendiz.nombre.toUpperCase()}</code>, <code>{aprendiz.ficha}</code> y <code>{aprendiz.tareas.length}</code>.',
        plantilla: `const aprendiz = {
  nombre: 'Laura',
  ficha: 3314621,
  tareas: ['JSX', 'Props', 'Estado'],
};

function Bienvenida() {
  return (
    <section>
      {/* Muestra los datos usando expresiones con llaves { } */}
    </section>
  );
}

export default Bienvenida;`,
        depurar: `const aprendiz = {
  nombre: 'Laura',
  ficha: 3314621,
  tareas: ['JSX', 'Props', 'Estado'],
};

function Bienvenida() {
  return (
    <section>
      <h1>Hola, aprendiz.nombre.toUpperCase()</h1>
      <p>Ficha: {aprendiz}</p>
      <p>Tareas pendientes: {aprendiz.tareas}</p>
    </section>
  );
}

export default Bienvenida;`,
        solucion: `const aprendiz = {
  nombre: 'Laura',
  ficha: 3314621,
  tareas: ['JSX', 'Props', 'Estado'],
};

function Bienvenida() {
  return (
    <section>
      <h1>Hola, {aprendiz.nombre.toUpperCase()}</h1>
      <p>Ficha: {aprendiz.ficha}</p>
      <p>Tareas pendientes: {aprendiz.tareas.length}</p>
    </section>
  );
}

export default Bienvenida;`,
        explicacion: {
          facil: '<p>Las llaves <code>{ }</code> le dicen a React: <em>"esto no es texto, es JavaScript: calcúlalo y muestra el resultado"</em>. Así el nombre, la ficha y la cantidad de tareas salen del objeto y si el objeto cambia, la pantalla también.</p>',
          tecnica: '<p>Cada <code>{expresión}</code> se evalúa durante el render y su valor se convierte en un nodo de texto. Los <em>strings</em> y <em>números</em> se muestran; <code>true/false/null/undefined</code> no muestran nada; los <strong>objetos</strong> lanzan error porque React no sabe cómo convertirlos en texto. Un arreglo de strings sí se muestra (concatenado sin separador), por eso se usa <code>.length</code> o <code>.join()</code> según lo que se quiera.</p>',
          error: '<ol><li><code>Hola, aprendiz.nombre.toUpperCase()</code> sin llaves se muestra como <strong>texto literal</strong>.</li><li><code>{aprendiz}</code> intenta mostrar un objeto completo → <em>"Objects are not valid as a React child"</em>.</li><li><code>{aprendiz.tareas}</code> muestra "JSXPropsEstado" en vez de la cantidad: faltó <code>.length</code>.</li></ol>'
        },
        pruebas: [
          { desc: 'El <h1> muestra "Hola, LAURA"', fn: async (t) => {
            await t.render();
            const h1 = t.$('h1');
            t.expect(h1, 'No encontré el <h1>.');
            t.expect(t.text(h1) === 'Hola, LAURA', 'El <h1> muestra "' + t.text(h1) + '". Debe ser "Hola, LAURA" usando {aprendiz.nombre.toUpperCase()}.');
          } },
          { desc: 'Muestra "Ficha: 3314621"', fn: async (t) => {
            await t.render();
            t.expect(t.$$('p').some((p) => t.text(p) === 'Ficha: 3314621'), 'Falta un <p> con "Ficha: 3314621".');
          } },
          { desc: 'Muestra "Tareas pendientes: 3" usando .length', fn: async (t) => {
            await t.render();
            t.expect(t.$$('p').some((p) => t.text(p) === 'Tareas pendientes: 3'), 'Falta un <p> con "Tareas pendientes: 3".');
            t.expect(/tareas\.length/.test(t.source), 'Calcula la cantidad con aprendiz.tareas.length en lugar de escribir el 3.');
          } },
          { desc: 'Los datos salen del objeto (no están escritos a mano)', fn: async (t) => {
            t.expect(!/LAURA/.test(t.source), 'No escribas "LAURA" a mano: usa toUpperCase().');
            t.expect(/\{\s*aprendiz\.nombre/.test(t.source) && /\{\s*aprendiz\.ficha\s*\}/.test(t.source), 'Usa {aprendiz.nombre...} y {aprendiz.ficha} dentro del JSX.');
          } }
        ]
      },
      {
        id: 'm4e3',
        corto: 'Fragment y style',
        titulo: 'Alerta con Fragment y estilo en línea',
        componente: 'Alerta',
        archivo: 'Alerta.jsx',
        enunciado: '<p>Crea <code>Alerta</code> que retorne <strong>dos elementos hermanos sin div contenedor</strong> (usa un Fragment):</p><ul><li><code>&lt;h3&gt;</code> con el texto <strong>⚠️ Recordatorio</strong>.</li><li><code>&lt;p&gt;</code> con <strong>La entrega del proyecto es el viernes.</strong> en color <code>#b91c1c</code> y negrita, usando el atributo <code>style</code>.</li></ul>',
        uso: '<Alerta />',
        esperado: '⚠️ Recordatorio\nLa entrega del proyecto es el viernes. (rojo y negrita)',
        react: 'Los Fragments evitan "divs fantasma" que rompen layouts de CSS Grid/Flex y tablas (<code>&lt;tr&gt;</code> no puede tener un <code>&lt;div&gt;</code> como hijo).',
        pista: 'Fragment: <code>&lt;&gt; ... &lt;/&gt;</code>. Estilo: <code>style={{ color: \'#b91c1c\', fontWeight: \'bold\' }}</code>.',
        plantilla: `function Alerta() {
  return (
    // Usa un Fragment <>...</> como padre
    // h3 + p con style={{ ... }}
    null
  );
}

export default Alerta;`,
        depurar: `function Alerta() {
  return (
    <h3>⚠️ Recordatorio</h3>
    <p style="color: #b91c1c; font-weight: bold">
      La entrega del proyecto es el viernes.
    </p>
  );
}

export default Alerta;`,
        solucion: `function Alerta() {
  return (
    <>
      <h3>⚠️ Recordatorio</h3>
      <p style={{ color: '#b91c1c', fontWeight: 'bold' }}>
        La entrega del proyecto es el viernes.
      </p>
    </>
  );
}

export default Alerta;`,
        explicacion: {
          facil: '<p>El Fragment <code>&lt;&gt;&lt;/&gt;</code> es una "bolsa invisible": agrupa el título y el párrafo para cumplir la regla del único padre, pero no aparece en la página. El estilo se escribe como un objeto de JavaScript, con las propiedades en camelCase.</p>',
          tecnica: '<p><code>&lt;&gt;</code> es la abreviatura de <code>&lt;React.Fragment&gt;</code>. En el DOM final el contenedor del componente tendrá exactamente dos hijos: <code>h3</code> y <code>p</code>. La prop <code>style</code> espera un objeto <code>{ propiedad: valor }</code>; React lo aplica con <code>element.style.color = ...</code>. Las propiedades CSS con guion pasan a camelCase: <code>font-weight</code> → <code>fontWeight</code>.</p>',
          error: '<ol><li>Dos elementos raíz sin Fragment → error de compilación de JSX.</li><li><code>style="..."</code> como texto → React lanza <em>"The style prop expects a mapping from style properties to values, not a string"</em>.</li></ol>'
        },
        pruebas: [
          { desc: 'Retorna exactamente dos elementos hermanos: <h3> y <p> (sin div)', fn: async (t) => {
            await t.render();
            const hijos = Array.from(t.container.children).map((e) => e.tagName);
            t.expect(hijos.join(',') === 'H3,P', 'Se esperaban los hijos H3,P directamente; se obtuvo: ' + (hijos.join(',') || 'nada') + '. Usa un Fragment <>...</> en lugar de un div.');
          } },
          { desc: 'El título dice "⚠️ Recordatorio"', fn: async (t) => {
            await t.render();
            t.expect(t.$('h3') && /Recordatorio/.test(t.$('h3').textContent), 'El <h3> debe decir "⚠️ Recordatorio".');
          } },
          { desc: 'El párrafo es rojo (#b91c1c) y en negrita usando style', fn: async (t) => {
            await t.render();
            const p = t.$('p');
            t.expect(p && /viernes/.test(p.textContent), 'El <p> debe decir "La entrega del proyecto es el viernes."');
            t.expect(p.style.color === 'rgb(185, 28, 28)', 'El color del <p> debe ser #b91c1c (style={{ color: \'#b91c1c\' }}).');
            t.expect(p.style.fontWeight === 'bold' || p.style.fontWeight === '700', 'Falta fontWeight: \'bold\' en el objeto style.');
          } }
        ]
      },
      {
        id: 'm4e4',
        corto: 'Campo accesible',
        titulo: 'Campo de correo accesible (htmlFor y camelCase)',
        componente: 'CampoCorreo',
        archivo: 'CampoCorreo.jsx',
        enunciado: '<p>Crea <code>CampoCorreo</code> con:</p><ul><li>Un <code>&lt;div className="campo"&gt;</code> como padre.</li><li>Un <code>&lt;label&gt;</code> con el texto <strong>Correo institucional</strong> asociado al input con <code>htmlFor="correo"</code>.</li><li>Un <code>&lt;input&gt;</code> con <code>id="correo"</code>, <code>type="email"</code>, un <code>placeholder</code> con un correo de ejemplo y un máximo de <strong>50</strong> caracteres (<code>maxLength</code>).</li></ul>',
        uso: '<CampoCorreo />',
        esperado: 'Etiqueta "Correo institucional" + campo de correo (máx. 50 caracteres)',
        react: 'Formularios accesibles: el <code>htmlFor</code> conecta la etiqueta con el campo, así al hacer clic en la etiqueta se enfoca el input y los lectores de pantalla lo anuncian correctamente.',
        pista: 'En JSX: <code>htmlFor</code> (no <code>for</code>), <code>maxLength={50}</code> (no <code>maxlength</code>) y el input se autocierra.',
        plantilla: `function CampoCorreo() {
  return (
    <div className="campo">
      {/* label con htmlFor="correo" */}
      {/* input id="correo" type="email" placeholder maxLength */}
    </div>
  );
}

export default CampoCorreo;`,
        depurar: `function CampoCorreo() {
  return (
    <div className="campo">
      <label for="correo">Correo institucional</label>
      <input
        id="correo"
        type="email"
        placeholder="aprendiz@soy.sena.edu.co"
        maxlength="50"
      />
    </div>
  );
}

export default CampoCorreo;`,
        solucion: `function CampoCorreo() {
  return (
    <div className="campo">
      <label htmlFor="correo">Correo institucional</label>
      <input
        id="correo"
        type="email"
        placeholder="aprendiz@soy.sena.edu.co"
        maxLength={50}
        autoComplete="email"
      />
    </div>
  );
}

export default CampoCorreo;`,
        explicacion: {
          facil: '<p>La etiqueta y el campo se "conectan" porque el <code>htmlFor</code> del label tiene el mismo valor que el <code>id</code> del input. En JSX los atributos de dos palabras van en camelCase: <code>maxLength</code>, <code>autoComplete</code>.</p>',
          tecnica: '<p>JSX usa los nombres de <strong>propiedades del DOM</strong>, no los de atributos HTML: <code>label.htmlFor</code>, <code>input.maxLength</code>. Con <code>maxLength={50}</code> se pasa un número (llaves); con comillas sería el texto "50" (también lo acepta, pero es mejor ser explícito con el tipo). React en modo desarrollo advierte cuando usas el nombre HTML: <em>"Invalid DOM property `for`. Did you mean `htmlFor`?"</em>.</p>',
          error: '<ol><li><code>for="correo"</code> → React advierte: usa <code>htmlFor</code>.</li><li><code>maxlength="50"</code> → React advierte: usa <code>maxLength</code>.</li></ol><p>Aunque el navegador "lo tolere", las advertencias indican código incorrecto que ESLint y React marcarán en tu proyecto.</p>'
        },
        pruebas: [
          { desc: 'El label está asociado al input con htmlFor="correo"', fn: async (t) => {
            await t.render();
            const label = t.$('label');
            t.expect(label && /Correo institucional/.test(label.textContent), 'Falta el <label> con el texto "Correo institucional".');
            t.expect(label.htmlFor === 'correo', 'El label debe tener htmlFor="correo".');
          } },
          { desc: 'El input tiene id="correo" y type="email"', fn: async (t) => {
            await t.render();
            const input = t.$('input#correo');
            t.expect(input, 'No encontré <input id="correo" />.');
            t.expect(input.type === 'email', 'El input debe ser type="email".');
            t.expect((input.placeholder || '').includes('@'), 'Agrega un placeholder con un correo de ejemplo.');
          } },
          { desc: 'Máximo 50 caracteres con maxLength', fn: async (t) => {
            await t.render();
            t.expect(t.$('input#correo') && t.$('input#correo').maxLength === 50, 'El input debe limitar a 50 caracteres (maxLength={50}).');
          } },
          { desc: 'Sin advertencias de atributos HTML en JSX', fn: async (t) => {
            await t.render();
            t.expect(!t.hasWarning(/Invalid DOM property/i), 'React reporta atributos con nombre de HTML (for / maxlength). Usa htmlFor y maxLength.');
            t.expect(!/\sfor=/.test(t.source), 'Encontré el atributo for en tu JSX. En React se escribe htmlFor.');
            t.expect(!/\smaxlength=/.test(t.source), 'Encontré maxlength en minúsculas. En JSX se escribe maxLength (camelCase).');
          } }
        ]
      }
    ]
  }
});
