/* Módulo 6 · Renderizado condicional y listas */
(window.CURSO_MODULOS = window.CURSO_MODULOS || []).push({
  id: 'm6',
  num: 6,
  titulo: 'Renderizado condicional y listas',
  corto: 'Listas',
  icono: '📋',
  color: '#E11D48',
  descripcion: 'Muestra u oculta elementos según los datos, recorre arreglos con map(), entiende la prop key y filtra sin mutar.',
  slides: [
    // ------------------------------------------------------------------
    {
      id: 'm6s1',
      titulo: 'Renderizado condicional: if, ternario y &&',
      subtitulo: 'La interfaz cambia según los datos: mensajes de error, botones deshabilitados, "sin resultados"... Hay tres herramientas para decidir qué mostrar.',
      conceptos: {
        items: [
          '<strong><code>if</code> + <code>return</code> temprano:</strong> fuera del JSX, para casos que cambian todo el componente (cargando, error).',
          '<strong>Ternario <code>condición ? A : B</code>:</strong> dentro del JSX, cuando hay dos alternativas.',
          '<strong><code>condición &amp;&amp; A</code>:</strong> dentro del JSX, para mostrar algo o nada.',
          '<strong><code>return null</code>:</strong> el componente no dibuja nada.'
        ]
      },
      pasos: [
        {
          titulo: 'if con return temprano',
          corto: 'if',
          texto: '<p>Como <code>if</code> no puede ir dentro de las llaves del JSX, se usa <strong>antes del return principal</strong>. Ideal para estados que reemplazan toda la vista.</p>',
          archivo: 'ListaCursos.jsx',
          codigo: `function ListaCursos({ cargando, error, cursos }) {
  if (cargando) return <p>Cargando cursos…</p>;
  if (error) return <p className="error">No se pudo cargar.</p>;
  if (cursos.length === 0) return <p>No hay cursos.</p>;

  return <ul>{/* ...lista... */}</ul>;
}`,
          resaltar: '2-4'
        },
        {
          titulo: 'Ternario: una cosa u otra',
          corto: 'Ternario',
          texto: '<p>El operador ternario es una <strong>expresión</strong>, por eso sí funciona dentro de <code>{ }</code>. También sirve en atributos.</p>',
          archivo: 'EstadoSesion.jsx',
          codigo: `<header>
  {usuario ? <p>Hola, {usuario.nombre}</p> : <button>Iniciar sesión</button>}
  <span className={activo ? 'badge ok' : 'badge'}>{activo ? 'Activo' : 'Inactivo'}</span>
</header>`
        },
        {
          titulo: '&&: mostrar algo o nada',
          corto: '&&',
          texto: '<p><code>a &amp;&amp; b</code> devuelve <code>b</code> si <code>a</code> es verdadero; si no, devuelve <code>a</code>. React no muestra <code>false</code>, <code>null</code> ni <code>undefined</code>, así que "no aparece nada".</p>',
          archivo: 'Carrito.jsx',
          codigo: `{esAdmin && <button>Eliminar curso</button>}
{errores.length > 0 && <p className="error">Revisa el formulario</p>}`
        },
        {
          titulo: '⚠️ La trampa del 0 con &&',
          corto: 'Trampa del 0',
          texto: '<p>Si la condición es el número <code>0</code>, <code>0 &amp;&amp; algo</code> devuelve <code>0</code>... ¡y React <strong>sí muestra los números</strong>! Aparece un "0" suelto en la pantalla.</p><p>Solución: usa siempre una condición <strong>booleana</strong>: <code>cantidad &gt; 0 &amp;&amp; ...</code>.</p>',
          archivo: 'Notificaciones.jsx',
          codigo: `const cantidad = 0;

{cantidad && <span>{cantidad} nuevas</span>}      // ❌ muestra "0"
{cantidad > 0 && <span>{cantidad} nuevas</span>}  // ✅ no muestra nada`,
          resaltar: '3-4'
        }
      ],
      widgets: [{
        tipo: 'playground',
        titulo: 'Laboratorio de condiciones',
        descripcion: 'Cambia los valores de las constantes (true/false, 0/5) y observa qué se muestra. Encuentra la trampa del 0.',
        codigo: `const usuario = { nombre: 'Ana', esAdmin: false };
const notificaciones = 0;
const cupos = 3;

function App() {
  return (
    <div className="p-3 space-y-2">
      {/* Ternario */}
      <p>{usuario ? \`Hola, \${usuario.nombre}\` : 'Inicia sesión'}</p>

      {/* && con booleano */}
      {usuario.esAdmin && <button className="btn-peligro">Panel de administración</button>}

      {/* ⚠️ Trampa del 0: cambia a "notificaciones > 0 &&" */}
      <p>🔔 {notificaciones && <span className="contador">{notificaciones}</span>}</p>

      {/* Ternario en className */}
      <span className={cupos > 0 ? 'badge ok' : 'badge agotado'}>
        {cupos > 0 ? \`\${cupos} cupos\` : 'Agotado'}
      </span>
    </div>
  );
}`,
        reto: 'Corrige la trampa del 0 y cambia <code>esAdmin</code> a <code>true</code>. Después crea un componente que retorne <code>null</code> si no hay usuario.'
      }]
    },
    // ------------------------------------------------------------------
    {
      id: 'm6s2',
      titulo: 'Listas: transformar arreglos en elementos con map()',
      subtitulo: 'Los datos llegan como arreglos (de una API o del estado). <code>.map()</code> transforma cada dato en un elemento de JSX.',
      conceptos: {
        items: [
          '<strong><code>.map()</code> retorna un arreglo nuevo:</strong> de objetos de datos a elementos <code>&lt;li&gt;</code> o componentes.',
          '<strong>React sabe renderizar arreglos de elementos</strong> dentro de <code>{ }</code>.',
          '<strong><code>.forEach()</code> no sirve:</strong> no retorna nada, así que no se muestra nada.'
        ]
      },
      pasos: [
        {
          titulo: 'Los datos son un arreglo de objetos',
          corto: 'Datos',
          texto: '<p>Así lucen los datos que normalmente recibes de una API: un arreglo donde cada objeto tiene un <code>id</code> único.</p>',
          archivo: 'datos.js',
          codigo: `const aprendices = [
  { id: 101, nombre: 'Ana Gómez', ficha: 3314621 },
  { id: 102, nombre: 'Luis Rojas', ficha: 3314621 },
  { id: 103, nombre: 'Sara Muñoz', ficha: 3314621 },
];`
        },
        {
          titulo: 'map() convierte cada objeto en un <li>',
          corto: 'map',
          texto: '<p>Por cada aprendiz, la función flecha retorna un <code>&lt;li&gt;</code>. El resultado es un arreglo de 3 elementos que React dibuja dentro del <code>&lt;ul&gt;</code>.</p>',
          archivo: 'ListaAprendices.jsx',
          codigo: `function ListaAprendices() {
  return (
    <ul>
      {aprendices.map((aprendiz) => (
        <li key={aprendiz.id}>{aprendiz.nombre}</li>
      ))}
    </ul>
  );
}`,
          resaltar: '4-6'
        },
        {
          titulo: 'Paréntesis vs llaves en la función flecha',
          corto: 'Retorno implícito',
          texto: '<p>Con <strong>paréntesis</strong> la flecha retorna automáticamente. Con <strong>llaves</strong> necesitas escribir <code>return</code>; si lo olvidas, cada elemento es <code>undefined</code> y la lista sale vacía.</p>',
          archivo: 'ListaAprendices.jsx',
          codigo: `// ✅ retorno implícito con paréntesis
aprendices.map((a) => (
  <li key={a.id}>{a.nombre}</li>
))

// ✅ llaves + return explícito (útil si necesitas calcular algo)
aprendices.map((a) => {
  const inicial = a.nombre[0];
  return <li key={a.id}>{inicial}. {a.nombre}</li>;
})

// ❌ llaves sin return → lista vacía
aprendices.map((a) => { <li key={a.id}>{a.nombre}</li> })`
        },
        {
          titulo: 'Mapear a componentes',
          corto: 'Componentes',
          texto: '<p>Lo más común es convertir cada dato en un <strong>componente</strong> y pasarle sus props. La <code>key</code> va en el componente que retorna el map, no dentro de él.</p>',
          archivo: 'Catalogo.jsx',
          codigo: `{cursos.map((curso) => (
  <TarjetaCurso key={curso.id} nombre={curso.nombre} horas={curso.horas} />
))}`
        }
      ],
      widgets: [{
        tipo: 'playground',
        titulo: 'Renderiza una lista desde un arreglo',
        descripcion: 'Agrega aprendices al arreglo y mira cómo aparecen. Prueba cambiar map por forEach para ver qué pasa.',
        codigo: `const aprendices = [
  { id: 101, nombre: 'Ana Gómez', rol: 'Frontend' },
  { id: 102, nombre: 'Luis Rojas', rol: 'Backend' },
  { id: 103, nombre: 'Sara Muñoz', rol: 'QA' },
];

function TarjetaAprendiz({ nombre, rol }) {
  return (
    <li className="tarjeta flex justify-between list-none">
      <strong>{nombre}</strong>
      <span className="badge">{rol}</span>
    </li>
  );
}

function App() {
  return (
    <div className="p-3">
      <h2>Equipo ADSO ({aprendices.length})</h2>
      <ul className="p-0">
        {aprendices.map((a) => (
          <TarjetaAprendiz key={a.id} nombre={a.nombre} rol={a.rol} />
        ))}
      </ul>
    </div>
  );
}`,
        reto: 'Muestra además el número de cada aprendiz en la lista usando el segundo parámetro de map: <code>.map((a, indice) =&gt; ...)</code> (pero la key sigue siendo el id).'
      }]
    },
    // ------------------------------------------------------------------
    {
      id: 'm6s3',
      titulo: 'La prop key: la identidad de cada elemento',
      subtitulo: 'La <code>key</code> le permite a React saber <strong>cuál elemento es cuál</strong> entre un render y otro, aunque la lista cambie de orden, crezca o se reduzca.',
      conceptos: {
        items: [
          '<strong>Única entre hermanos y estable:</strong> el mismo dato siempre debe tener la misma key. Lo ideal: el <code>id</code> de la base de datos.',
          '<strong>Evita el índice como key</strong> si la lista se reordena, filtra o se insertan elementos: provoca bugs visuales.',
          '<strong>Nunca uses <code>Math.random()</code></strong>: cambia en cada render y React recrea todos los elementos.',
          '<strong>La key no es una prop accesible:</strong> el hijo no puede leer <code>props.key</code>; si necesitas el id, pásalo en otra prop.'
        ]
      },
      pasos: [
        {
          titulo: '¿Por qué React necesita la key?',
          corto: 'Por qué',
          texto: '<p>Recuerda la reconciliación (Módulo 1): React compara la lista anterior con la nueva. Sin una identidad, solo puede comparar por <strong>posición</strong>: "el primero con el primero". Si insertas un elemento al inicio, React cree que <em>todos</em> cambiaron.</p>'
        },
        {
          titulo: 'Con key estable, React reutiliza correctamente',
          corto: 'Con id',
          texto: '<p>Con <code>key={tarea.id}</code>, al insertar una tarea al inicio React sabe que las demás son las mismas y solo crea la nueva. El estado interno de cada elemento (lo escrito en un input, un checkbox) se conserva en el elemento correcto.</p>'
        },
        {
          titulo: 'El bug del índice como key',
          corto: 'Bug del índice',
          texto: '<p>Con <code>key={indice}</code>, al insertar al inicio, el índice 0 ahora pertenece a otro dato, pero React reutiliza el elemento DOM del índice 0... <strong>con el texto que habías escrito en su input</strong>. Resultado: los datos aparecen mezclados.</p><p>Pruébalo en el playground: escribe algo en los inputs de ambas listas y presiona "Insertar al inicio".</p>',
          nota: 'El índice como key solo es aceptable en listas <strong>estáticas</strong> que nunca cambian de orden ni de tamaño.'
        }
      ],
      comparar: {
        mal: { titulo: 'Índice o valores aleatorios', archivo: 'Lista.jsx', codigo: `{tareas.map((t, i) => <Tarea key={i} {...t} />)}

{tareas.map((t) => <Tarea key={Math.random()} {...t} />)}`, explica: 'El índice cambia de dueño al reordenar; el aleatorio cambia en cada render y destruye el estado de todos los elementos.' },
        bien: { titulo: 'Identificador único y estable', archivo: 'Lista.jsx', codigo: `{tareas.map((t) => <Tarea key={t.id} {...t} />)}

// Si creas datos en el frontend, genera el id al crearlos:
const nueva = { id: crypto.randomUUID(), texto };`, explica: 'El id viaja con el dato: siempre identifica al mismo elemento.' }
      },
      widgets: [{
        tipo: 'playground',
        titulo: 'Demostración: key={indice} vs key={id}',
        descripcion: 'Escribe una nota en cada input de ambas listas. Luego presiona "Insertar al inicio" y compara qué lista mezcla los datos.',
        codigo: `import { useState } from 'react';

const INICIALES = [
  { id: 'a1', nombre: 'Ana' },
  { id: 'b2', nombre: 'Luis' },
];

function Fila({ nombre }) {
  return (
    <li className="flex items-center gap-2 list-none">
      <strong className="w-14">{nombre}</strong>
      <input placeholder={\`Nota de \${nombre}\`} />
    </li>
  );
}

function App() {
  const [personas, setPersonas] = useState(INICIALES);

  function insertarAlInicio() {
    const nueva = { id: crypto.randomUUID(), nombre: 'Sara' };
    setPersonas([nueva, ...personas]);
  }

  return (
    <div className="p-3">
      <button className="btn-primario" onClick={insertarAlInicio}>➕ Insertar al inicio</button>
      <div className="grid grid-cols-2 gap-3 mt-2">
        <section className="tarjeta">
          <h3>❌ key = índice</h3>
          <ul className="p-0">{personas.map((p, i) => <Fila key={i} nombre={p.nombre} />)}</ul>
        </section>
        <section className="tarjeta">
          <h3>✅ key = id</h3>
          <ul className="p-0">{personas.map((p) => <Fila key={p.id} nombre={p.nombre} />)}</ul>
        </section>
      </div>
    </div>
  );
}`,
        reto: 'Después de ver el bug, quita la key de la segunda lista y revisa la advertencia en la consola: <em>"Each child in a list should have a unique key prop"</em>.'
      }]
    },
    // ------------------------------------------------------------------
    {
      id: 'm6s4',
      titulo: 'Filtrar y ordenar antes de renderizar',
      subtitulo: 'Encadena <code>filter</code>, ordenamiento y <code>map</code> para mostrar exactamente lo que el usuario necesita, <strong>sin modificar los datos originales</strong>.',
      conceptos: {
        items: [
          '<strong><code>.filter()</code></strong> retorna un arreglo nuevo con los elementos que cumplen la condición.',
          '<strong>Para ordenar sin mutar:</strong> <code>[...arr].sort()</code> o <code>arr.toSorted()</code>. <code>arr.sort()</code> modifica el original (¡prohibido con props y estado!).',
          '<strong>Estado vacío:</strong> siempre muestra un mensaje cuando el filtro no devuelve resultados.'
        ]
      },
      pasos: [
        {
          titulo: 'Calcula la lista visible antes del return',
          corto: 'Calcular',
          texto: '<p>Deja el JSX limpio: calcula primero en una constante qué elementos se van a mostrar.</p>',
          archivo: 'CatalogoCursos.jsx',
          codigo: `function CatalogoCursos({ cursos, soloActivos }) {
  const visibles = soloActivos
    ? cursos.filter((curso) => curso.activo)
    : cursos;

  return (
    <ul>
      {visibles.map((c) => <li key={c.id}>{c.nombre}</li>)}
    </ul>
  );
}`,
          resaltar: '2-4'
        },
        {
          titulo: 'Ordena una copia, nunca el original',
          corto: 'Ordenar',
          texto: '<p><code>sort()</code> ordena <strong>en el mismo arreglo</strong> (lo muta). Si ese arreglo son props o estado, rompes la regla de inmutabilidad y React puede no detectar cambios. Copia primero con spread.</p>',
          archivo: 'CatalogoCursos.jsx',
          codigo: `const porNombre = [...cursos].sort((a, b) => a.nombre.localeCompare(b.nombre));
// o en navegadores modernos:
const porHoras = cursos.toSorted((a, b) => a.horas - b.horas);`
        },
        {
          titulo: 'Muestra un estado vacío',
          corto: 'Vacío',
          texto: '<p>Una lista vacía sin mensaje confunde al usuario ("¿está cargando?, ¿se dañó?"). Usa un condicional:</p>',
          archivo: 'CatalogoCursos.jsx',
          codigo: `if (visibles.length === 0) {
  return <p className="vacio">No hay cursos para mostrar</p>;
}`
        }
      ],
      widgets: [{
        tipo: 'playground',
        titulo: 'Filtra, ordena y muestra el estado vacío',
        descripcion: 'Cambia las constantes de configuración y observa el resultado. El arreglo original nunca se modifica (mira la consola).',
        codigo: `const CURSOS = [
  { id: 1, nombre: 'React', horas: 40, activo: true },
  { id: 2, nombre: 'Angular', horas: 60, activo: false },
  { id: 3, nombre: 'Node.js', horas: 30, activo: true },
  { id: 4, nombre: 'Docker', horas: 20, activo: true },
];

// ⚙️ Configuración: cambia estos valores
const soloActivos = true;
const ordenarPor = 'horas'; // 'nombre' | 'horas'
const busqueda = '';

function App() {
  const visibles = CURSOS
    .filter((c) => (soloActivos ? c.activo : true))
    .filter((c) => c.nombre.toLowerCase().includes(busqueda.toLowerCase()))
    .toSorted((a, b) => (ordenarPor === 'horas' ? a.horas - b.horas : a.nombre.localeCompare(b.nombre)));

  console.log('Original intacto:', CURSOS.map((c) => c.nombre).join(', '));

  if (visibles.length === 0) {
    return <p className="vacio p-3">No hay cursos para mostrar</p>;
  }

  return (
    <ul className="p-3">
      {visibles.map((c) => (
        <li key={c.id}>{c.nombre} · {c.horas} h</li>
      ))}
    </ul>
  );
}`,
        reto: 'Escribe <code>busqueda = \'xyz\'</code> para ver el estado vacío. En el Módulo 7 conectarás esta búsqueda a un input real con <code>useState</code>.'
      }]
    }
  ],
  lab: {
    id: 'lab-m6',
    titulo: 'Laboratorio 6: condicionales y listas',
    descripcion: 'El validador renderiza tus componentes con diferentes datos (incluido el caso del 0 y las listas vacías) y revisa las keys.',
    ejercicios: [
      {
        id: 'm6e1',
        corto: 'Ternario',
        titulo: 'Estado de cupos con ternario',
        componente: 'EstadoCupo',
        archivo: 'EstadoCupo.jsx',
        enunciado: '<p>Crea <code>EstadoCupo</code> que reciba <code>cupos</code> (número):</p><ul><li>Si <code>cupos &gt; 0</code>: <code>&lt;span className="badge ok"&gt;Disponibles: {cupos}&lt;/span&gt;</code></li><li>Si no: <code>&lt;span className="badge agotado"&gt;Agotado&lt;/span&gt;</code></li></ul>',
        uso: `<EstadoCupo cupos={5} />
<EstadoCupo cupos={0} />`,
        esperado: '[Disponibles: 5]  [Agotado]',
        react: 'Badges de estado, botones habilitados/deshabilitados y mensajes de validación se resuelven con ternarios todo el tiempo.',
        pista: '<code>return cupos &gt; 0 ? (&lt;span ...&gt;...) : (&lt;span ...&gt;...);</code> o un ternario dentro de un Fragment.',
        plantilla: `function EstadoCupo({ cupos }) {
  // Retorna un badge "ok" con los cupos o un badge "agotado"
  return null;
}

export default EstadoCupo;`,
        depurar: `function EstadoCupo({ cupos }) {
  return (
    <>
      {cupos > 0 && <span className="badge ok">Disponibles: {cupos}</span>}
      {cupos < 0 && <span className="badge agotado">Agotado</span>}
    </>
  );
}

export default EstadoCupo;`,
        solucion: `function EstadoCupo({ cupos }) {
  return cupos > 0 ? (
    <span className="badge ok">Disponibles: {cupos}</span>
  ) : (
    <span className="badge agotado">Agotado</span>
  );
}

export default EstadoCupo;`,
        explicacion: {
          facil: '<p>El ternario es un "si… si no…" en una línea: <em>¿hay cupos? → muestra cuántos; si no → muestra Agotado</em>. Siempre se muestra exactamente uno de los dos.</p>',
          tecnica: '<p><code>condición ? a : b</code> es una expresión que evalúa a un elemento de React u otro, por eso puede ir directamente en el <code>return</code> o dentro de llaves. Al cubrir ambas ramas en una sola expresión, es imposible que se muestren los dos o ninguno.</p>',
          error: '<p>Con dos <code>&amp;&amp;</code> separados las condiciones no cubren todos los casos: <code>cupos &lt; 0</code> nunca es verdadero con 0 cupos, así que con <code>cupos={0}</code> no se muestra nada. Cuando hay exactamente dos alternativas, usa un ternario.</p>'
        },
        pruebas: [
          { desc: 'Con 5 cupos muestra "Disponibles: 5" con clase badge ok', fn: async (t) => {
            await t.render('EstadoCupo', { cupos: 5 });
            const s = t.$('span.badge.ok');
            t.expect(s && t.text(s) === 'Disponibles: 5', 'Con cupos={5} se esperaba <span className="badge ok">Disponibles: 5</span>.');
          } },
          { desc: 'Con 0 cupos muestra "Agotado" con clase badge agotado', fn: async (t) => {
            await t.render('EstadoCupo', { cupos: 0 });
            const s = t.$('span.badge.agotado');
            t.expect(s && t.text(s) === 'Agotado', 'Con cupos={0} se esperaba <span className="badge agotado">Agotado</span>. Se obtuvo: "' + t.text() + '".');
          } },
          { desc: 'Nunca muestra los dos badges a la vez', fn: async (t) => {
            await t.render('EstadoCupo', { cupos: 1 });
            t.expect(t.$$('span.badge').length === 1, 'Debe haber exactamente un badge.');
            await t.rerender({ cupos: 0 });
            t.expect(t.$$('span.badge').length === 1 && !t.$('span.ok'), 'Al pasar a 0 cupos debe quedar solo el badge "agotado".');
          } }
        ]
      },
      {
        id: 'm6e2',
        corto: 'Trampa del 0',
        titulo: 'Contador de notificaciones sin la trampa del 0',
        componente: 'Notificaciones',
        archivo: 'Notificaciones.jsx',
        enunciado: '<p>Crea <code>Notificaciones</code> que reciba <code>cantidad</code> y renderice un <code>&lt;div className="notificaciones"&gt;</code> con el ícono <strong>🔔</strong>. Solo si hay notificaciones (<code>cantidad</code> mayor a 0), agrega dentro un <code>&lt;span className="contador"&gt;</code> con el número.</p><p>Con <code>cantidad={0}</code> debe verse <strong>solo la campana</strong>, sin ningún "0".</p>',
        uso: `<Notificaciones cantidad={3} />
<Notificaciones cantidad={0} />`,
        esperado: '🔔 (3)\n🔔',
        react: 'Contadores de carrito, mensajes sin leer, badges de pendientes: el bug del "0" suelto es uno de los más vistos en producción.',
        pista: 'La condición debe ser booleana: <code>{cantidad &gt; 0 &amp;&amp; &lt;span className="contador"&gt;{cantidad}&lt;/span&gt;}</code>.',
        plantilla: `function Notificaciones({ cantidad }) {
  return (
    <div className="notificaciones">
      🔔
      {/* Muestra el contador solo si cantidad es mayor que 0 */}
    </div>
  );
}

export default Notificaciones;`,
        depurar: `function Notificaciones({ cantidad }) {
  return (
    <div className="notificaciones">
      🔔
      {cantidad && <span className="contador">{cantidad}</span>}
    </div>
  );
}

export default Notificaciones;`,
        solucion: `function Notificaciones({ cantidad }) {
  return (
    <div className="notificaciones">
      🔔
      {cantidad > 0 && <span className="contador">{cantidad}</span>}
    </div>
  );
}

export default Notificaciones;`,
        explicacion: {
          facil: '<p>Preguntamos "¿la cantidad es mayor que cero?" (sí/no) en lugar de usar el número directamente. Así, cuando no hay notificaciones, la respuesta es <em>false</em> y React no dibuja nada.</p>',
          tecnica: '<p><code>&amp;&amp;</code> retorna el primer valor <em>falsy</em> o el último valor. <code>0 &amp;&amp; x</code> → <code>0</code>; React renderiza los números (incluido 0) como texto, pero ignora <code>false</code>, <code>null</code> y <code>undefined</code>. <code>cantidad &gt; 0</code> produce un booleano, eliminando el problema.</p>',
          error: '<p><code>{cantidad &amp;&amp; ...}</code> con <code>cantidad = 0</code> evalúa a <code>0</code> y React lo muestra junto a la campana: <strong>🔔0</strong>.</p>'
        },
        pruebas: [
          { desc: 'Con 3 notificaciones muestra el contador "3"', fn: async (t) => {
            await t.render('Notificaciones', { cantidad: 3 });
            t.expect(t.$('div.notificaciones'), 'Falta <div className="notificaciones">.');
            const c = t.$('div.notificaciones span.contador');
            t.expect(c && t.text(c) === '3', 'Con cantidad={3} debe aparecer <span className="contador">3</span>.');
          } },
          { desc: 'Con 0 notificaciones NO aparece ningún "0"', fn: async (t) => {
            await t.render('Notificaciones', { cantidad: 0 });
            const texto = t.text();
            t.expect(!/0/.test(texto), 'Con cantidad={0} se ve "' + texto + '". Hay un 0 suelto: usa cantidad > 0 && ...');
            t.expect(!t.$('span.contador'), 'Con 0 notificaciones no debe existir el span.contador.');
          } },
          { desc: 'La campana siempre se muestra', fn: async (t) => {
            await t.render('Notificaciones', { cantidad: 0 });
            t.expect(/🔔/.test(t.text()), 'El ícono 🔔 debe verse siempre.');
          } }
        ]
      },
      {
        id: 'm6e3',
        corto: 'map y key',
        titulo: 'Lista de aprendices con map() y key',
        componente: 'ListaAprendices',
        archivo: 'ListaAprendices.jsx',
        enunciado: '<p>Crea <code>ListaAprendices</code> que reciba la prop <code>aprendices</code> (arreglo de objetos <code>{ id, nombre }</code>) y renderice un <code>&lt;ul&gt;</code> con un <code>&lt;li&gt;</code> por aprendiz mostrando su nombre.</p><p>Usa <code>.map()</code> y una <code>key</code> basada en el <strong>id</strong> (no en el índice).</p>',
        uso: `<ListaAprendices
  aprendices={[
    { id: 101, nombre: 'Ana' },
    { id: 102, nombre: 'Luis' },
    { id: 103, nombre: 'Sara' },
  ]}
/>`,
        esperado: '• Ana\n• Luis\n• Sara',
        react: 'Prácticamente toda app muestra listas que vienen de una API: productos, usuarios, mensajes. <code>map</code> + <code>key</code> es el patrón que más escribirás.',
        pista: '<code>{aprendices.map((a) =&gt; &lt;li key={a.id}&gt;{a.nombre}&lt;/li&gt;)}</code> dentro del <code>&lt;ul&gt;</code>.',
        plantilla: `function ListaAprendices({ aprendices }) {
  return (
    <ul>
      {/* Recorre aprendices con .map() y retorna un <li key={...}> por cada uno */}
    </ul>
  );
}

export default ListaAprendices;`,
        depurar: `function ListaAprendices({ aprendices }) {
  return (
    <ul>
      {aprendices.forEach((a, i) => {
        <li key={i}>{a.nombre}</li>;
      })}
    </ul>
  );
}

export default ListaAprendices;`,
        solucion: `function ListaAprendices({ aprendices }) {
  return (
    <ul>
      {aprendices.map((aprendiz) => (
        <li key={aprendiz.id}>{aprendiz.nombre}</li>
      ))}
    </ul>
  );
}

export default ListaAprendices;`,
        explicacion: {
          facil: '<p><code>map</code> recorre la lista y por cada aprendiz "fabrica" un <code>&lt;li&gt;</code>. La <code>key</code> es como la cédula de cada elemento: React la usa para no confundirlos.</p>',
          tecnica: '<p><code>Array.prototype.map</code> retorna un arreglo nuevo de elementos de React, que JSX acepta como hijos. <code>forEach</code> siempre retorna <code>undefined</code>, por eso no se renderiza nada. La key debe ser estable entre renders: el <code>id</code> del dato cumple; el índice cambia de dueño al reordenar o insertar.</p>',
          error: '<ol><li><code>forEach</code> no retorna nada → la lista sale vacía.</li><li>Las llaves <code>{ }</code> sin <code>return</code> en la flecha también producen <code>undefined</code>.</li><li><code>key={i}</code> usa el índice: frágil si la lista cambia.</li></ol>'
        },
        pruebas: [
          { desc: 'Renderiza un <li> por cada aprendiz, en orden', fn: async (t) => {
            await t.render('ListaAprendices', { aprendices: [{ id: 101, nombre: 'Ana' }, { id: 102, nombre: 'Luis' }, { id: 103, nombre: 'Sara' }] });
            const lis = t.$$('ul > li').map((li) => t.text(li));
            t.expect(lis.length === 3, 'Se esperaban 3 <li> dentro del <ul> y hay ' + lis.length + '. ¿Usaste .map() con retorno?');
            t.expect(lis.join(',') === 'Ana,Luis,Sara', 'Los nombres deben aparecer en orden: Ana, Luis, Sara. Se obtuvo: ' + lis.join(', '));
          } },
          { desc: 'Funciona con otra lista (no está escrito a mano)', fn: async (t) => {
            await t.render('ListaAprendices', { aprendices: [{ id: 7, nombre: 'Camilo' }] });
            t.expect(t.$$('li').length === 1 && t.text(t.$('li')) === 'Camilo', 'Con un solo aprendiz "Camilo" debe aparecer un único <li>Camilo</li>.');
          } },
          { desc: 'Una lista vacía no rompe el componente', fn: async (t) => {
            await t.render('ListaAprendices', { aprendices: [] });
            t.expect(t.$('ul') && t.$$('li').length === 0, 'Con un arreglo vacío debe renderizar un <ul> sin elementos.');
          } },
          { desc: 'Usa .map() y key basada en el id (no el índice)', fn: async (t) => {
            t.expect(/\.map\s*\(/.test(t.source), 'Usa .map() para transformar el arreglo.');
            t.expect(/key=\{\s*[\w$]+\.id\s*\}/.test(t.source), 'Asigna la key con el id del aprendiz: key={aprendiz.id}.');
          } }
        ]
      },
      {
        id: 'm6e4',
        corto: 'filter + vacío',
        titulo: 'Catálogo con filtro y estado vacío',
        componente: 'CatalogoCursos',
        archivo: 'CatalogoCursos.jsx',
        enunciado: '<p>Crea <code>CatalogoCursos</code> con las props <code>cursos</code> (arreglo de <code>{ id, nombre, activo }</code>) y <code>soloActivos</code> (booleano):</p><ul><li>Si <code>soloActivos</code> es <code>true</code>, muestra solo los cursos con <code>activo: true</code>.</li><li>Renderiza un <code>&lt;ul&gt;</code> con un <code>&lt;li&gt;</code> (con key) por curso visible.</li><li>Si no hay cursos para mostrar, en lugar de la lista renderiza <code>&lt;p className="vacio"&gt;No hay cursos para mostrar&lt;/p&gt;</code>.</li></ul><p>⚠️ No modifiques el arreglo recibido.</p>',
        uso: `<CatalogoCursos
  soloActivos={true}
  cursos={[
    { id: 1, nombre: 'React', activo: true },
    { id: 2, nombre: 'Angular', activo: false },
    { id: 3, nombre: 'Node.js', activo: true },
  ]}
/>`,
        esperado: '• React\n• Node.js',
        react: 'Filtros de búsqueda, pestañas "Activos / Todos" y mensajes de "sin resultados" son parte de cualquier dashboard o catálogo.',
        pista: '<code>const visibles = soloActivos ? cursos.filter((c) =&gt; c.activo) : cursos;</code> y luego <code>if (visibles.length === 0) return ...</code>.',
        plantilla: `function CatalogoCursos({ cursos, soloActivos }) {
  // 1. Calcula "visibles" con filter cuando soloActivos sea true
  // 2. Si no hay visibles, retorna <p className="vacio">No hay cursos para mostrar</p>
  // 3. Si hay, retorna la lista con map y key
  return null;
}

export default CatalogoCursos;`,
        depurar: `function CatalogoCursos({ cursos, soloActivos }) {
  if (soloActivos) {
    cursos.filter((c) => c.activo);
  }

  return (
    <ul>
      {cursos.map((c) => (
        <li key={c.id}>{c.nombre}</li>
      ))}
    </ul>
  );
}

export default CatalogoCursos;`,
        solucion: `function CatalogoCursos({ cursos, soloActivos }) {
  const visibles = soloActivos
    ? cursos.filter((curso) => curso.activo)
    : cursos;

  if (visibles.length === 0) {
    return <p className="vacio">No hay cursos para mostrar</p>;
  }

  return (
    <ul>
      {visibles.map((curso) => (
        <li key={curso.id}>{curso.nombre}</li>
      ))}
    </ul>
  );
}

export default CatalogoCursos;`,
        explicacion: {
          facil: '<p>Primero decidimos <strong>qué cursos se ven</strong> y lo guardamos en <code>visibles</code>. Si no quedó ninguno, mostramos un mensaje amable. Si hay, los listamos.</p>',
          tecnica: '<p><code>filter</code> no modifica el arreglo original: retorna uno nuevo, que hay que <strong>guardar</strong> en una constante. Calcular valores derivados durante el render (en lugar de guardarlos en estado) mantiene una única fuente de verdad: si cambian las props, el resultado se recalcula solo.</p>',
          error: '<ol><li><code>cursos.filter(...)</code> sin asignar el resultado: el filtro se calcula y se descarta, la lista sigue completa.</li><li>No hay estado vacío: con 0 resultados se muestra un <code>&lt;ul&gt;</code> vacío sin explicación.</li></ol>'
        },
        pruebas: [
          { desc: 'Con soloActivos=false muestra todos los cursos', fn: async (t) => {
            const cursos = Object.freeze([{ id: 1, nombre: 'React', activo: true }, { id: 2, nombre: 'Angular', activo: false }, { id: 3, nombre: 'Node.js', activo: true }]);
            await t.render('CatalogoCursos', { cursos, soloActivos: false });
            t.expect(t.$$('li').length === 3, 'Sin filtro deben verse los 3 cursos (hay ' + t.$$('li').length + ').');
          } },
          { desc: 'Con soloActivos=true muestra solo los activos', fn: async (t) => {
            const cursos = Object.freeze([{ id: 1, nombre: 'React', activo: true }, { id: 2, nombre: 'Angular', activo: false }, { id: 3, nombre: 'Node.js', activo: true }]);
            await t.render('CatalogoCursos', { cursos, soloActivos: true });
            const nombres = t.$$('li').map((li) => t.text(li));
            t.expect(nombres.join(',') === 'React,Node.js', 'Con soloActivos deben verse React y Node.js; se obtuvo: ' + (nombres.join(', ') || 'nada') + '. ¿Guardaste el resultado de filter?');
          } },
          { desc: 'Muestra el estado vacío cuando no hay resultados', fn: async (t) => {
            await t.render('CatalogoCursos', { cursos: [{ id: 2, nombre: 'Angular', activo: false }], soloActivos: true });
            const p = t.$('p.vacio');
            t.expect(p && /No hay cursos para mostrar/.test(p.textContent), 'Sin resultados debe aparecer <p className="vacio">No hay cursos para mostrar</p>.');
            t.expect(!t.$('ul'), 'Cuando no hay cursos no debe renderizarse el <ul>.');
          } },
          { desc: 'Un arreglo vacío también muestra el estado vacío', fn: async (t) => {
            await t.render('CatalogoCursos', { cursos: [], soloActivos: false });
            t.expect(t.$('p.vacio'), 'Con cursos=[] debe mostrarse el mensaje de estado vacío.');
          } }
        ]
      }
    ]
  }
});
