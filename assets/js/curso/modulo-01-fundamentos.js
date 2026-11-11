/* Módulo 1 · Fundamentos de React */
(window.CURSO_MODULOS = window.CURSO_MODULOS || []).push({
  id: 'm1',
  num: 1,
  titulo: 'Fundamentos de React',
  corto: 'Fundamentos',
  icono: '⚛️',
  color: '#39A900',
  descripcion: 'Qué es React, por qué es declarativo, cómo funciona el Virtual DOM y qué herramientas necesitas en tu equipo.',
  slides: [
    // ------------------------------------------------------------------
    {
      id: 'm1s1',
      titulo: '¿Qué es React y por qué lo usamos?',
      subtitulo: 'Una librería de JavaScript para construir interfaces de usuario a partir de piezas reutilizables llamadas <strong>componentes</strong>.',
      conceptos: {
        titulo: '📌 Lo esencial en 4 ideas',
        items: [
          '<strong>Librería, no framework:</strong> React se encarga solo de la <em>interfaz</em> (lo que ve el usuario). Para rutas, peticiones o estilos se combinan otras herramientas.',
          '<strong>Basado en componentes:</strong> la pantalla se divide en piezas pequeñas (<code>Header</code>, <code>TarjetaCurso</code>, <code>Footer</code>) que se reutilizan como bloques de LEGO.',
          '<strong>Declarativo:</strong> describes <em>cómo debe verse</em> la interfaz según los datos y React se encarga de actualizar el navegador.',
          '<strong>Creado por Meta (2013) y de código abierto:</strong> lo usan Facebook, Instagram, Netflix, Airbnb, Discord y miles de empresas en Colombia.'
        ]
      },
      pasos: [
        {
          titulo: 'El problema: páginas con mucha interacción',
          corto: 'El problema',
          texto: '<p>Con JavaScript "puro" (vanilla) cada vez que un dato cambia tú debes <strong>buscar el elemento en el DOM</strong> y modificarlo a mano.</p><p>En una página pequeña funciona, pero en una aplicación con carrito de compras, filtros, notificaciones y formularios, el código se llena de <code>getElementById</code>, <code>innerHTML</code> y <code>addEventListener</code>, y es muy fácil que la pantalla quede <strong>desincronizada</strong> de los datos.</p>',
          archivo: 'carrito.js (JavaScript tradicional)',
          codigo: `let cantidad = 0;
const badge = document.getElementById('badge');
const boton = document.getElementById('agregar');

boton.addEventListener('click', () => {
  cantidad++;
  badge.textContent = cantidad;          // actualizar a mano
  if (cantidad > 9) badge.classList.add('lleno');
  // ¿y el total? ¿y el resumen? ¿y el ícono del header?
  // ¡Hay que acordarse de actualizar TODO a mano!
});`,
          resaltar: '6-9'
        },
        {
          titulo: 'La idea de React: dividir la pantalla en componentes',
          corto: 'Componentes',
          texto: '<p>React propone pensar la interfaz como un <strong>árbol de componentes</strong>. Cada componente es una función que recibe datos y devuelve lo que se debe mostrar.</p><ul><li><code>App</code> es el componente raíz.</li><li>Dentro de él hay un <code>Encabezado</code>, una <code>ListaCursos</code> y un <code>PiePagina</code>.</li><li><code>ListaCursos</code> reutiliza <code>TarjetaCurso</code> tantas veces como cursos existan.</li></ul>',
          archivo: 'Árbol de componentes',
          codigo: `<App>
  <Encabezado />
  <ListaCursos>
    <TarjetaCurso nombre="React" />
    <TarjetaCurso nombre="Vite" />
    <TarjetaCurso nombre="Hooks" />
  </ListaCursos>
  <PiePagina />
</App>`
        },
        {
          titulo: 'Declarativo: describes el resultado, no los pasos',
          corto: 'Declarativo',
          texto: '<p>En React no le dices al navegador <em>"busca el badge y cámbiale el texto"</em>. Le dices: <strong>"el badge muestra la cantidad"</strong>. Cuando la cantidad cambie, React vuelve a ejecutar tu función y actualiza solo lo necesario.</p><p>Esta idea se resume en la fórmula más importante del curso:</p><p class="text-center text-base font-extrabold text-[#0F3647] py-1"><code>UI = f(estado)</code></p><p>La interfaz es el resultado de una función aplicada a los datos.</p>',
          archivo: 'Carrito.jsx (React)',
          codigo: `function Carrito() {
  const [cantidad, setCantidad] = useState(0);

  return (
    <button onClick={() => setCantidad(cantidad + 1)}>
      🛒 <span className={cantidad > 9 ? 'lleno' : ''}>{cantidad}</span>
    </button>
  );
}`,
          resaltar: '6'
        },
        {
          titulo: 'React actualiza el navegador por ti',
          corto: 'React actualiza',
          texto: '<p>Tú solo cambias el <strong>estado</strong> (los datos). React:</p><ol><li>Vuelve a ejecutar el componente.</li><li>Compara el resultado nuevo con el anterior (<em>Virtual DOM</em>).</li><li>Aplica en el navegador <strong>únicamente las diferencias</strong>.</li></ol><p>Así evitamos el error más común del JavaScript tradicional: olvidar actualizar alguna parte de la pantalla.</p>'
        },
        {
          titulo: 'El ecosistema React que vas a usar',
          corto: 'Ecosistema',
          texto: '<ul><li><strong>Vite:</strong> herramienta para crear y ejecutar proyectos React rápidamente (Módulo 2).</li><li><strong>React Router:</strong> navegación entre páginas.</li><li><strong>Next.js:</strong> framework sobre React para sitios con SEO y backend.</li><li><strong>React Native / Expo:</strong> apps móviles Android e iOS con los mismos conceptos.</li></ul><p>Aprender bien los fundamentos de React te abre todas estas puertas.</p>'
        }
      ],
      comparar: {
        mal: {
          titulo: 'Imperativo: tú manipulas el DOM',
          etiqueta: 'JS tradicional',
          archivo: 'contador.js',
          codigo: `let likes = 0;
const texto = document.querySelector('#likes');

document.querySelector('#btn').onclick = () => {
  likes++;
  texto.textContent = 'Me gusta: ' + likes;
};`,
          explica: 'Debes saber <strong>dónde</strong> está cada elemento y <strong>cómo</strong> cambiarlo. Cada nueva funcionalidad multiplica el código manual.'
        },
        bien: {
          titulo: 'Declarativo: React dibuja según el estado',
          etiqueta: 'React',
          archivo: 'Likes.jsx',
          codigo: `function Likes() {
  const [likes, setLikes] = useState(0);
  return (
    <button onClick={() => setLikes(likes + 1)}>
      Me gusta: {likes}
    </button>
  );
}`,
          explica: 'Solo describes <strong>qué</strong> se muestra. El texto siempre coincide con el estado porque React lo recalcula.'
        }
      },
      widgets: [{
        tipo: 'playground',
        titulo: 'Tu primer componente React en vivo',
        descripcion: 'Este código es React real ejecutándose en tu navegador. Haz clic en el botón y luego cambia el texto del saludo: la vista previa se actualiza sola.',
        codigo: `import { useState } from 'react';

function App() {
  const [likes, setLikes] = useState(0);

  return (
    <div className="p-6 text-center">
      <h1 className="text-2xl font-extrabold">¡Hola, ADSO 3314621! 👋</h1>
      <p className="text-slate-600">Este botón lo controla React:</p>
      <button
        onClick={() => setLikes(likes + 1)}
        className="mt-3 px-4 py-2 rounded-xl bg-green-600 text-white"
      >
        👍 Me gusta: {likes}
      </button>
    </div>
  );
}

export default App;`,
        reto: 'Cambia el texto del <code>&lt;h1&gt;</code> por tu nombre y haz que el botón sume de 2 en 2 (<code>likes + 2</code>).'
      }]
    },
    // ------------------------------------------------------------------
    {
      id: 'm1s2',
      titulo: 'SPA: aplicaciones de una sola página',
      subtitulo: 'Con React construimos <strong>Single Page Applications</strong>: el navegador carga una vez y luego JavaScript dibuja cada pantalla sin recargar.',
      conceptos: {
        items: [
          '<strong>MPA (Multi Page Application):</strong> cada clic pide un HTML nuevo al servidor y la página se recarga completa (parpadeo en blanco).',
          '<strong>SPA (Single Page Application):</strong> se descarga un <code>index.html</code> casi vacío + JavaScript. React dibuja las pantallas dentro de <code>&lt;div id="root"&gt;</code>.',
          '<strong>Datos por API:</strong> la SPA pide solo los datos (JSON) al backend con <code>fetch</code>, no páginas completas.'
        ]
      },
      pasos: [
        {
          titulo: 'Así funciona un sitio tradicional (MPA)',
          corto: 'MPA',
          texto: '<ol><li>El usuario hace clic en "Cursos".</li><li>El navegador pide <code>/cursos.html</code> al servidor.</li><li>El servidor responde con una página HTML completa.</li><li>El navegador <strong>borra todo y vuelve a dibujar</strong> desde cero.</li></ol><p>Es simple y bueno para SEO, pero cada navegación es lenta y se pierde el estado (lo que habías escrito en un formulario, por ejemplo).</p>'
        },
        {
          titulo: 'Así funciona una SPA con React',
          corto: 'SPA',
          texto: '<ol><li>La primera visita descarga <code>index.html</code> y el JavaScript de la app.</li><li>React toma el control del <code>&lt;div id="root"&gt;</code>.</li><li>Al navegar, React <strong>cambia los componentes</strong> en pantalla sin recargar.</li><li>Si necesita datos, los pide en formato JSON a una API.</li></ol>',
          archivo: 'index.html (lo único que envía el servidor)',
          lenguaje: 'html',
          codigo: `<!doctype html>
<html lang="es">
  <body>
    <!-- React dibuja TODA la aplicación aquí dentro -->
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>`,
          resaltar: '5'
        },
        {
          titulo: 'Ventajas y precauciones de una SPA',
          corto: 'Pros y contras',
          texto: '<table><thead><tr><th>✅ Ventajas</th><th>⚠️ Precauciones</th></tr></thead><tbody><tr><td>Navegación instantánea, sensación de app nativa.</td><td>La primera carga descarga más JavaScript.</td></tr><tr><td>Se conserva el estado entre pantallas.</td><td>El SEO necesita trabajo extra (por eso existe Next.js).</td></tr><tr><td>Frontend y backend separados por una API.</td><td>Toda la lógica del navegador es visible: nunca pongas secretos ahí.</td></tr></tbody></table>'
        }
      ],
      widgets: [{
        tipo: 'quiz',
        id: 'q-m1-spa',
        titulo: 'Comprueba: ¿MPA o SPA?',
        descripcion: 'Responde y lee la explicación de cada respuesta.',
        preguntas: [
          { p: 'En una SPA hecha con React, ¿qué envía el servidor en la primera visita?', opciones: ['Una página HTML distinta por cada sección', 'Un <code>index.html</code> casi vacío y el JavaScript de la aplicación', 'Solo imágenes y CSS'], correcta: 1, explica: 'El HTML inicial es mínimo: un <code>&lt;div id="root"&gt;</code>. React construye todo lo demás con JavaScript.' },
          { p: 'Un aprendiz escribe en un formulario, navega a otra sección y vuelve. ¿En cuál tipo de sitio es más fácil conservar lo escrito?', opciones: ['MPA', 'SPA'], correcta: 1, explica: 'En la SPA la página nunca se recarga, así que el estado puede mantenerse en memoria.' },
          { p: '¿Por qué nunca se deben guardar claves secretas (API keys privadas) en el código de una SPA?', opciones: ['Porque React las borra', 'Porque todo el JavaScript se descarga al navegador y cualquiera puede leerlo', 'Porque Vite no permite variables'], correcta: 1, explica: 'El código del frontend es público: se puede ver con F12. Los secretos viven en el backend.' }
        ]
      }]
    },
    // ------------------------------------------------------------------
    {
      id: 'm1s3',
      titulo: 'Virtual DOM y reconciliación',
      subtitulo: 'El "truco" que permite a React actualizar la pantalla de forma eficiente: comparar en memoria antes de tocar el navegador.',
      conceptos: {
        items: [
          '<strong>DOM real:</strong> el árbol de etiquetas HTML que el navegador dibuja. Modificarlo es <em>costoso</em> (recalcular estilos, posiciones y pintar).',
          '<strong>Virtual DOM:</strong> una copia liviana en memoria, hecha de objetos JavaScript, que describe cómo debería verse la pantalla.',
          '<strong>Reconciliación (diffing):</strong> React compara el Virtual DOM nuevo con el anterior y aplica en el DOM real <strong>solo las diferencias</strong>.'
        ]
      },
      pasos: [
        {
          titulo: 'Un elemento de React es solo un objeto',
          corto: 'Elementos',
          texto: '<p>Cuando escribes JSX como <code>&lt;h1 className="titulo"&gt;Hola&lt;/h1&gt;</code>, React no crea una etiqueta real todavía. Crea un <strong>objeto</strong> que la describe.</p><p>Crear y comparar miles de objetos en memoria es muchísimo más rápido que modificar el DOM real.</p>',
          archivo: 'Lo que React guarda en memoria',
          codigo: `// JSX:  <h1 className="titulo">Hola</h1>
// se convierte en un objeto parecido a este:
{
  type: 'h1',
  props: {
    className: 'titulo',
    children: 'Hola'
  }
}`
        },
        {
          titulo: 'Render: React construye el árbol virtual',
          corto: 'Render',
          texto: '<p>Cada vez que un componente se ejecuta, devuelve un nuevo árbol de estos objetos. A este proceso se le llama <strong>render</strong>.</p><p>⚠️ Importante: <em>"renderizar"</em> en React significa <strong>ejecutar tu función componente</strong>, no necesariamente pintar algo nuevo en pantalla.</p>'
        },
        {
          titulo: 'Diffing: comparar el árbol nuevo con el anterior',
          corto: 'Comparar',
          texto: '<p>React recorre ambos árboles y detecta qué cambió:</p><ul><li>¿Es el mismo tipo de etiqueta? → reutiliza el nodo.</li><li>¿Cambió el texto o un atributo? → actualiza solo eso.</li><li>¿Hay elementos nuevos o eliminados en una lista? → usa la prop <code>key</code> para saber cuál es cuál (Módulo 6).</li></ul>'
        },
        {
          titulo: 'Commit: aplicar los cambios mínimos al DOM real',
          corto: 'Commit',
          texto: '<p>Finalmente React aplica al navegador la <strong>lista mínima de operaciones</strong>. Si cambiaste el precio de un producto, solo se modifica ese texto; el resto de la página no se toca.</p><p>Pruébalo en el simulador de abajo: observa cuántas operaciones se ejecutan con cada acción.</p>',
          nota: 'Si haces "Re-render sin cambios", React compara todo pero aplica <strong>0 operaciones</strong>: por eso re-renderizar no es tan costoso como parece.'
        }
      ],
      widgets: [{
        tipo: 'vdom',
        titulo: 'Simulador de reconciliación del Virtual DOM',
        descripcion: 'Cada botón cambia el estado de una lista de productos. Observa el árbol anterior, el nuevo y las operaciones que React aplica al DOM real.'
      }]
    },
    // ------------------------------------------------------------------
    {
      id: 'm1s4',
      titulo: 'Componentes: la pieza fundamental',
      subtitulo: 'Un componente es una <strong>función de JavaScript que retorna JSX</strong>. Se escribe una vez y se usa como una etiqueta HTML personalizada.',
      conceptos: {
        items: [
          '<strong>Nombre en PascalCase:</strong> <code>TarjetaCurso</code>, nunca <code>tarjetaCurso</code>. React distingue componentes de etiquetas HTML por la mayúscula inicial.',
          '<strong>Retorna JSX:</strong> lo que la función devuelve es lo que se dibuja.',
          '<strong>Se usa como etiqueta:</strong> <code>&lt;TarjetaCurso /&gt;</code>. Puedes usarlo todas las veces que necesites.'
        ]
      },
      pasos: [
        {
          titulo: 'Declarar la función del componente',
          corto: 'Declarar',
          texto: '<p>Un componente es una función normal de JavaScript. Su nombre <strong>debe empezar con mayúscula</strong>.</p>',
          archivo: 'Encabezado.jsx',
          codigo: `function Encabezado() {
  return <h1>Catálogo de cursos SENA</h1>;
}`,
          resaltar: '1'
        },
        {
          titulo: 'Retornar JSX con paréntesis si ocupa varias líneas',
          corto: 'Retornar',
          texto: '<p>Si el JSX ocupa varias líneas, envuélvelo en <strong>paréntesis</strong> después del <code>return</code>. Sin ellos, JavaScript termina el return en la primera línea y el componente devuelve <code>undefined</code>.</p>',
          archivo: 'TarjetaCurso.jsx',
          codigo: `function TarjetaCurso() {
  return (
    <article className="tarjeta">
      <h3>React desde cero</h3>
      <p>40 horas · Presencial</p>
    </article>
  );
}`,
          resaltar: '2,7'
        },
        {
          titulo: 'Usar el componente dentro de otro (composición)',
          corto: 'Usar',
          texto: '<p>Ahora <code>App</code> usa los componentes como si fueran etiquetas. Esto se llama <strong>composición</strong>: construir pantallas grandes uniendo piezas pequeñas.</p>',
          archivo: 'App.jsx',
          codigo: `function App() {
  return (
    <main>
      <Encabezado />
      <TarjetaCurso />
      <TarjetaCurso />
    </main>
  );
}`,
          resaltar: '4-6'
        },
        {
          titulo: '¿Por qué la mayúscula es obligatoria?',
          corto: 'Mayúscula',
          texto: '<p>JSX usa la primera letra para decidir:</p><ul><li><code>&lt;tarjeta /&gt;</code> (minúscula) → React busca una etiqueta HTML llamada "tarjeta", que no existe.</li><li><code>&lt;Tarjeta /&gt;</code> (mayúscula) → React busca tu función <code>Tarjeta</code> y la ejecuta.</li></ul>'
        }
      ],
      widgets: [{
        tipo: 'playground',
        titulo: 'Compón una pantalla con 3 componentes',
        descripcion: 'Observa cómo App reutiliza TarjetaCurso. Agrega una cuarta tarjeta o crea un componente PiePagina nuevo.',
        codigo: `function Encabezado() {
  return (
    <header className="mb-4">
      <h1 className="text-2xl font-extrabold">📚 Catálogo ADSO</h1>
      <p className="text-slate-500">Componentes reutilizables en acción</p>
    </header>
  );
}

function TarjetaCurso() {
  return (
    <article className="tarjeta">
      <h3>⚛️ React desde cero</h3>
      <p>40 horas · Presencial</p>
    </article>
  );
}

function App() {
  return (
    <main>
      <Encabezado />
      <TarjetaCurso />
      <TarjetaCurso />
      <TarjetaCurso />
    </main>
  );
}`,
        reto: 'Crea un componente <code>PiePagina</code> que muestre "SENA · CADPH Garzón" y úsalo al final de <code>App</code>. Luego prueba escribirlo como <code>&lt;piePagina /&gt;</code> en minúscula y mira la consola.'
      }]
    },
    // ------------------------------------------------------------------
    {
      id: 'm1s5',
      titulo: 'Prepara tu entorno de desarrollo',
      subtitulo: 'Antes de crear tu primer proyecto con Vite, verifica que tu computador tenga las herramientas profesionales instaladas.',
      conceptos: {
        items: [
          '<strong>Node.js (versión LTS):</strong> permite ejecutar JavaScript fuera del navegador. Vite y npm lo necesitan. Las versiones actuales de Vite piden <strong>Node 20.19+ o 22.12+</strong>.',
          '<strong>npm:</strong> el gestor de paquetes que viene con Node. Instala librerías como React.',
          '<strong>VS Code + extensiones:</strong> editor con terminal integrada, ESLint, Prettier y snippets de React.',
          '<strong>React Developer Tools:</strong> extensión del navegador para inspeccionar componentes, props y estado.'
        ]
      },
      pasos: [
        {
          titulo: 'Instala Node.js LTS',
          corto: 'Node.js',
          texto: '<p>Descarga la versión <strong>LTS</strong> (Long Term Support) desde <code>nodejs.org</code>. LTS significa que es estable y recibe soporte por más tiempo: es la recomendada para trabajar.</p><p>Después de instalar, <strong>cierra y vuelve a abrir</strong> la terminal y verifica:</p>',
          archivo: 'Terminal (PowerShell)',
          lenguaje: 'bash',
          codigo: `node -v
# v22.12.0   ← cualquier versión 20.19+ o 22.12+ funciona

npm -v
# 10.9.0`
        },
        {
          titulo: 'Configura VS Code con las extensiones del curso',
          corto: 'VS Code',
          texto: '<ul><li><strong>ES7+ React/Redux/React-Native snippets:</strong> escribe <code>rafce</code> y genera un componente completo.</li><li><strong>ESLint:</strong> marca errores y malas prácticas mientras escribes.</li><li><strong>Prettier:</strong> formatea el código automáticamente al guardar.</li><li><strong>Error Lens</strong> (opcional): muestra los errores en la misma línea.</li></ul><p>Abre la terminal integrada con <kbd>Ctrl</kbd> + <kbd>ñ</kbd> (o <kbd>Ctrl</kbd> + <kbd>`</kbd>).</p>'
        },
        {
          titulo: 'Instala React Developer Tools en tu navegador',
          corto: 'DevTools',
          texto: '<p>Busca "React Developer Tools" en la tienda de extensiones de Chrome, Edge o Firefox. Al abrir F12 aparecerán dos pestañas nuevas:</p><ul><li><strong>⚛️ Components:</strong> el árbol de componentes con sus props y estado.</li><li><strong>⚛️ Profiler:</strong> mide qué componentes se renderizan y cuánto tardan.</li></ul>'
        },
        {
          titulo: 'Si PowerShell bloquea npm: política de ejecución',
          corto: 'PowerShell',
          texto: '<p>En algunos equipos con Windows aparece el error <em>"la ejecución de scripts está deshabilitada en este sistema"</em> al usar <code>npm</code>. Se soluciona permitiendo scripts firmados <strong>solo para tu usuario</strong>:</p>',
          archivo: 'Terminal (PowerShell)',
          lenguaje: 'bash',
          codigo: `Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned`,
          nota: 'Usa <code>-Scope CurrentUser</code>: no necesitas permisos de administrador ni cambiar la seguridad de todo el equipo.'
        }
      ],
      widgets: [{
        tipo: 'checklist',
        id: 'ck-entorno',
        titulo: 'Checklist: ¿tu equipo está listo?',
        descripcion: 'Marca cada ítem cuando lo verifiques en tu computador. Se guarda en este navegador.',
        items: [
          { t: 'Node.js LTS instalado', d: 'La versión debe ser 20.19 o superior.', cmd: 'node -v' },
          { t: 'npm disponible', d: 'Viene incluido con Node.js.', cmd: 'npm -v' },
          { t: 'VS Code con terminal integrada', d: 'Abre la terminal con <kbd>Ctrl</kbd> + <kbd>ñ</kbd>.' },
          { t: 'Extensiones ESLint y Prettier', d: 'Instaladas desde el panel de extensiones de VS Code.' },
          { t: 'Snippets de React (ES7+)', d: 'Prueba escribir <code>rafce</code> en un archivo .jsx.' },
          { t: 'React Developer Tools en el navegador', d: 'Aparecen las pestañas ⚛️ Components y ⚛️ Profiler en F12.' },
          { t: 'Git configurado', d: 'Tu nombre y correo configurados para hacer commits.', cmd: 'git --version' },
          { t: 'Carpeta de proyectos creada', d: 'Por ejemplo <code>C:\\Users\\tu-usuario\\proyectos</code>, sin espacios ni tildes en la ruta.' }
        ]
      }],
      nota: {
        tipo: 'tip',
        titulo: 'Buena práctica desde el día 1',
        texto: 'Crea tus proyectos en rutas <strong>cortas y sin espacios, tildes ni eñes</strong> (ej. <code>C:\\proyectos\\mi-app</code>). Algunas herramientas fallan con rutas como <code>C:\\Mis Documentos\\Formación SENA\\</code>.'
      }
    }
  ],
  lab: {
    id: 'lab-m1',
    titulo: 'Reto del Módulo 1: Fundamentos de React',
    descripcion: 'Demuestra que comprendes las ideas base antes de instalar tu primer proyecto. Responde el quiz: se registra tu puntaje al primer intento.',
    widgets: [{
      tipo: 'quiz',
      id: 'quiz-m1',
      titulo: 'Quiz: fundamentos de React',
      descripcion: '7 preguntas sobre componentes, enfoque declarativo y Virtual DOM.',
      preguntas: [
        { p: '¿Qué es React?', opciones: ['Un lenguaje de programación nuevo', 'Una librería de JavaScript para construir interfaces de usuario', 'Un servidor web', 'Una base de datos'], correcta: 1, explica: 'React es una librería de JavaScript enfocada en la interfaz (la "vista").' },
        { p: '¿Qué significa la fórmula <code>UI = f(estado)</code>?', opciones: ['Que la interfaz se calcula a partir de los datos actuales', 'Que el estado se calcula a partir de la interfaz', 'Que solo se puede usar una función por archivo'], correcta: 0, explica: 'La interfaz es el resultado de aplicar tu componente (una función) a los datos. Si los datos cambian, la UI se recalcula.' },
        { p: '¿Cuál nombre de componente es correcto?', opciones: ['<code>tarjetaCurso</code>', '<code>tarjeta_curso</code>', '<code>TarjetaCurso</code>', '<code>TARJETA</code>'], correcta: 2, explica: 'Los componentes se nombran en PascalCase: cada palabra con mayúscula inicial.', pistas: { 0: 'Si empieza en minúscula, React lo trata como una etiqueta HTML.' } },
        { p: '¿Qué hace React durante la reconciliación?', opciones: ['Recarga toda la página', 'Compara el Virtual DOM nuevo con el anterior y aplica solo las diferencias', 'Borra el DOM y lo vuelve a crear completo', 'Envía el HTML al servidor'], correcta: 1, explica: 'El diffing detecta los cambios mínimos y solo esos se aplican al DOM real.' },
        { p: 'En React, "renderizar" un componente significa…', opciones: ['Ejecutar la función del componente para obtener su JSX', 'Pintar píxeles en la pantalla siempre', 'Descargar el componente del servidor'], correcta: 0, explica: 'Render = ejecutar la función. Pintar el navegador ocurre después, solo si hubo diferencias (commit).' },
        { p: '¿Qué está mal en este componente?', codigo: `function saludo() {\n  return <h1>Hola</h1>;\n}`, opciones: ['Falta importar HTML', 'El nombre debe empezar con mayúscula: <code>Saludo</code>', 'Los componentes no pueden retornar <code>h1</code>'], correcta: 1, explica: 'Con minúscula, <code>&lt;saludo /&gt;</code> se interpretaría como una etiqueta HTML inexistente.' },
        { p: '¿Qué versión de Node.js debes instalar para trabajar con Vite?', opciones: ['La más antigua que encuentres', 'La versión LTS (20.19+ o 22.12+)', 'No se necesita Node.js'], correcta: 1, explica: 'Vite se ejecuta sobre Node.js; la versión LTS es estable y compatible.' }
      ]
    }]
  }
});
