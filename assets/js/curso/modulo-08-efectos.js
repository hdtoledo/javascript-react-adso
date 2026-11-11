/* Módulo 8 · Efectos y datos */
(window.CURSO_MODULOS = window.CURSO_MODULOS || []).push({
  id: 'm8',
  num: 8,
  titulo: 'Efectos y carga de datos',
  corto: 'Efectos',
  icono: '🌐',
  color: '#0D9488',
  descripcion: 'Sincroniza tu componente con el exterior usando useEffect: dependencias, limpieza, fetch con estados de carga y error, y cuándo NO usar efectos.',
  slides: [
    // ------------------------------------------------------------------
    {
      id: 'm8s1',
      titulo: 'useEffect: sincronizar con el mundo exterior',
      subtitulo: 'El render debe ser puro (solo calcular JSX). Lo que "toca" algo externo —peticiones a una API, temporizadores, el título del documento— va en un <strong>efecto</strong>.',
      conceptos: {
        items: [
          '<strong>Cuándo se ejecuta:</strong> <em>después</em> de que React pinta la pantalla.',
          '<strong>Arreglo de dependencias:</strong> controla cuándo se vuelve a ejecutar el efecto.',
          '<strong>Función de limpieza:</strong> lo que retornes se ejecuta antes del siguiente efecto y al desmontar el componente.',
          '<strong>StrictMode en desarrollo</strong> monta, desmonta y vuelve a montar: verás los efectos dos veces a propósito, para detectar limpiezas faltantes.'
        ]
      },
      pasos: [
        {
          titulo: 'Anatomía de un efecto',
          corto: 'Anatomía',
          texto: '<p><code>useEffect</code> recibe una función (el efecto) y un arreglo de dependencias.</p>',
          archivo: 'Ejemplo.jsx',
          codigo: `import { useEffect } from 'react';

useEffect(() => {
  // 1. Código del efecto: se ejecuta después del render

  return () => {
    // 2. Limpieza (opcional): antes del próximo efecto y al desmontar
  };
}, [dependencias]); // 3. ¿Cuándo volver a ejecutarlo?`
        },
        {
          titulo: 'Los 3 casos del arreglo de dependencias',
          corto: 'Dependencias',
          texto: '<table><thead><tr><th>Forma</th><th>Se ejecuta…</th><th>Uso típico</th></tr></thead><tbody><tr><td><code>useEffect(fn, [])</code></td><td>Una vez, al montar</td><td>Cargar datos iniciales, suscripciones</td></tr><tr><td><code>useEffect(fn, [id])</code></td><td>Al montar y cada vez que <code>id</code> cambie</td><td>Cargar el detalle del curso seleccionado</td></tr><tr><td><code>useEffect(fn)</code></td><td>Después de <strong>cada</strong> render</td><td>Casi nunca: suele causar bucles</td></tr></tbody></table>'
        },
        {
          titulo: 'Ejemplo: sincronizar el título del documento',
          corto: 'document.title',
          texto: '<p>El título de la pestaña está fuera de React: modificarlo es un efecto. Depende de <code>clics</code>, así que se re-ejecuta solo cuando ese valor cambia.</p>',
          archivo: 'TituloContador.jsx',
          codigo: `function TituloContador() {
  const [clics, setClics] = useState(0);

  useEffect(() => {
    document.title = \`Clics: \${clics}\`;
  }, [clics]);

  return <button onClick={() => setClics(clics + 1)}>Clic</button>;
}`,
          resaltar: '4-6'
        },
        {
          titulo: 'La limpieza evita fugas de memoria',
          corto: 'Limpieza',
          texto: '<p>Si el efecto crea un intervalo, una suscripción o un listener, debe <strong>destruirlo</strong> en la limpieza. Sin ella, al salir de la pantalla el intervalo sigue corriendo y en StrictMode verás dos intervalos en paralelo.</p>',
          archivo: 'Reloj.jsx',
          codigo: `useEffect(() => {
  const id = setInterval(() => setHora(new Date()), 1000);
  return () => clearInterval(id);   // ← limpieza
}, []);`,
          resaltar: '3'
        }
      ],
      widgets: [{
        tipo: 'playground',
        titulo: 'Observa el ciclo de vida de un efecto',
        descripcion: 'Abre la consola. Muestra/oculta el reloj y cambia el contador: verás cuándo se ejecuta cada efecto y su limpieza (en StrictMode, el montaje inicial aparece doble).',
        codigo: `import { useEffect, useState } from 'react';

function Reloj() {
  const [hora, setHora] = useState(new Date());

  useEffect(() => {
    console.log('▶ Reloj montado: inicio el intervalo');
    const id = setInterval(() => setHora(new Date()), 1000);
    return () => {
      console.log('⏹ Limpieza: detengo el intervalo');
      clearInterval(id);
    };
  }, []);

  return <p className="text-2xl font-mono">{hora.toLocaleTimeString('es-CO')}</p>;
}

function App() {
  const [visible, setVisible] = useState(true);
  const [clics, setClics] = useState(0);

  useEffect(() => {
    console.log('📌 clics cambió a', clics);
  }, [clics]);

  return (
    <div className="p-3">
      <button onClick={() => setVisible(!visible)}>{visible ? 'Ocultar' : 'Mostrar'} reloj</button>
      <button onClick={() => setClics(clics + 1)}>Clics: {clics}</button>
      {visible && <Reloj />}
    </div>
  );
}`,
        reto: 'Comenta la línea <code>clearInterval(id)</code>, oculta y muestra el reloj varias veces y observa en la consola cómo se acumulan intervalos.'
      }]
    },
    // ------------------------------------------------------------------
    {
      id: 'm8s2',
      titulo: 'Cargar datos con fetch: cargando, error y datos',
      subtitulo: 'El patrón profesional para consumir una API: tres estados, manejo de errores HTTP y protección contra respuestas que llegan tarde.',
      conceptos: {
        items: [
          '<strong>Tres estados:</strong> <code>cargando</code> (skeleton), <code>error</code> (mensaje claro) y <code>datos</code>.',
          '<strong><code>fetch</code> no falla con 404 o 500:</strong> hay que revisar <code>respuesta.ok</code> y lanzar el error manualmente.',
          '<strong>Bandera <code>ignorar</code> en la limpieza:</strong> evita guardar una respuesta vieja si el componente se desmontó o cambió la dependencia.',
          '<strong>URL de la API en variables de entorno:</strong> <code>import.meta.env.VITE_API_URL</code> (Módulo 9).'
        ]
      },
      pasos: [
        {
          titulo: 'Declara los tres estados',
          corto: 'Estados',
          texto: '<p>Inicia <code>cargando</code> en <code>true</code>: al montar, todavía no hay datos.</p>',
          archivo: 'ListaCursos.jsx',
          codigo: `const [cursos, setCursos] = useState([]);
const [cargando, setCargando] = useState(true);
const [error, setError] = useState(null);`
        },
        {
          titulo: 'Haz la petición en un efecto con []',
          corto: 'Petición',
          texto: '<p>La petición se hace una vez al montar. Revisa <code>respuesta.ok</code>: fetch solo rechaza la promesa si no hay red, no por códigos HTTP de error.</p>',
          archivo: 'ListaCursos.jsx',
          codigo: `useEffect(() => {
  let ignorar = false;

  fetch('/api/cursos')
    .then((respuesta) => {
      if (!respuesta.ok) throw new Error(\`HTTP \${respuesta.status}\`);
      return respuesta.json();
    })
    .then((datos) => { if (!ignorar) setCursos(datos); })
    .catch((err) => { if (!ignorar) setError(err.message); })
    .finally(() => { if (!ignorar) setCargando(false); });

  return () => { ignorar = true; };
}, []);`,
          resaltar: '2,6,13'
        },
        {
          titulo: 'Renderiza según el estado',
          corto: 'Render',
          texto: '<p>Usa <em>early returns</em>. Mientras carga, muestra un <strong>skeleton</strong> que imite la forma del contenido final (mejor experiencia que un spinner y evita saltos de diseño).</p>',
          archivo: 'ListaCursos.jsx',
          codigo: `if (cargando) return <SkeletonLista />;
if (error) return <p className="error">No pudimos cargar los cursos: {error}</p>;
if (cursos.length === 0) return <p className="vacio">Aún no hay cursos.</p>;

return <ul>{cursos.map((c) => <li key={c.id}>{c.nombre}</li>)}</ul>;`
        },
        {
          titulo: 'Versión con async/await',
          corto: 'async/await',
          texto: '<p>La función del efecto no puede ser <code>async</code> (debe retornar la limpieza, no una promesa). Declara una función async adentro y llámala.</p>',
          archivo: 'ListaCursos.jsx',
          codigo: `useEffect(() => {
  let ignorar = false;

  async function cargar() {
    try {
      const respuesta = await fetch('/api/cursos');
      if (!respuesta.ok) throw new Error(\`HTTP \${respuesta.status}\`);
      const datos = await respuesta.json();
      if (!ignorar) setCursos(datos);
    } catch (err) {
      if (!ignorar) setError(err.message);
    } finally {
      if (!ignorar) setCargando(false);
    }
  }

  cargar();
  return () => { ignorar = true; };
}, []);`
        }
      ],
      widgets: [{
        tipo: 'playground',
        titulo: 'Consume una API simulada con skeleton loading',
        descripcion: 'En este laboratorio, <code>fetch(\'/api/cursos\')</code> responde datos simulados tras 300 ms. Cambia la URL a <code>/api/otra</code> para provocar un 404, o activa <code>api.fallar = true</code> para un error 500.',
        codigo: `import { useEffect, useState } from 'react';

// api.fallar = true;   // ← descomenta para simular un error 500
// api.demora = 1500;   // ← más lento para ver mejor el skeleton

function SkeletonLista() {
  return (
    <ul className="space-y-2 p-0">
      {[1, 2, 3].map((n) => (
        <li key={n} className="list-none h-10 rounded-xl bg-slate-200 animate-pulse" />
      ))}
    </ul>
  );
}

function App() {
  const [cursos, setCursos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let ignorar = false;

    fetch('/api/cursos')
      .then((respuesta) => {
        if (!respuesta.ok) throw new Error(\`HTTP \${respuesta.status}\`);
        return respuesta.json();
      })
      .then((datos) => { if (!ignorar) setCursos(datos); })
      .catch((err) => { if (!ignorar) setError(err.message); })
      .finally(() => { if (!ignorar) setCargando(false); });

    return () => { ignorar = true; };
  }, []);

  if (cargando) return <div className="p-3"><SkeletonLista /></div>;
  if (error) return <p className="error p-3">No pudimos cargar los cursos ({error}).</p>;

  return (
    <ul className="p-3">
      {cursos.map((c) => <li key={c.id}>{c.nombre} · {c.horas} h</li>)}
    </ul>
  );
}`,
        reto: 'Agrega un botón "Reintentar" en el mensaje de error que vuelva a pedir los datos (pista: un estado <code>intento</code> como dependencia del efecto).'
      }],
      nota: {
        tipo: 'info',
        titulo: 'En proyectos reales',
        texto: 'Para apps grandes se usan librerías como <strong>TanStack Query</strong> que manejan caché, reintentos y estados de carga por ti. Aprender el patrón manual primero te permite entender qué resuelven.'
      }
    },
    // ------------------------------------------------------------------
    {
      id: 'm8s3',
      titulo: 'Cuándo NO usar useEffect',
      subtitulo: 'El error más común con efectos es usarlos para cosas que no son efectos. Si no sincronizas con algo externo, probablemente no lo necesitas.',
      conceptos: {
        items: [
          '<strong>Datos derivados:</strong> si se pueden calcular a partir de props o estado, calcúlalos durante el render.',
          '<strong>Respuestas a eventos del usuario:</strong> van en el manejador del evento (<code>onClick</code>, <code>onSubmit</code>), no en un efecto.',
          '<strong>Cadenas de efectos</strong> que actualizan estado que dispara otro efecto: renders extra y bugs difíciles de rastrear.'
        ]
      },
      pasos: [
        {
          titulo: 'Valores derivados: calcula, no sincronices',
          corto: 'Derivados',
          texto: '<p>Guardar en estado algo que se puede calcular crea <strong>dos fuentes de verdad</strong> y un render extra (primero con el valor viejo, luego con el nuevo).</p>',
          archivo: 'Carrito.jsx',
          codigo: `// ❌ estado duplicado + efecto
const [total, setTotal] = useState(0);
useEffect(() => {
  setTotal(items.reduce((s, i) => s + i.precio, 0));
}, [items]);

// ✅ valor derivado
const total = items.reduce((s, i) => s + i.precio, 0);`,
          resaltar: '8'
        },
        {
          titulo: 'Eventos del usuario: en el manejador',
          corto: 'Eventos',
          texto: '<p>"Enviar el formulario cuando el usuario hace clic" es una consecuencia del <strong>clic</strong>, no del render. Ponlo en <code>onSubmit</code>.</p>',
          archivo: 'Registro.jsx',
          codigo: `// ❌ efecto que reacciona a un estado "enviado"
useEffect(() => { if (enviado) fetch('/api/registro', ...); }, [enviado]);

// ✅ directamente en el evento
async function manejarEnvio(e) {
  e.preventDefault();
  await fetch('/api/registro', { method: 'POST', body: JSON.stringify(form) });
}`
        },
        {
          titulo: 'Checklist: ¿necesito un efecto?',
          corto: 'Checklist',
          texto: '<ul><li>¿Me conecto a algo fuera de React (API, temporizador, WebSocket, API del navegador)? → <strong>Sí, efecto.</strong></li><li>¿Puedo calcularlo con props/estado? → <strong>No, calcúlalo en el render.</strong></li><li>¿Ocurre porque el usuario hizo algo? → <strong>No, va en el manejador del evento.</strong></li></ul>'
        }
      ],
      comparar: {
        mal: { titulo: 'Filtro guardado en estado con efecto', archivo: 'Buscador.jsx', codigo: `const [busqueda, setBusqueda] = useState('');
const [filtrados, setFiltrados] = useState(cursos);

useEffect(() => {
  setFiltrados(cursos.filter((c) => c.nombre.includes(busqueda)));
}, [busqueda, cursos]);`, explica: 'Dos estados que deben mantenerse sincronizados a mano y un render extra en cada tecla.' },
        bien: { titulo: 'Filtro calculado en el render', archivo: 'Buscador.jsx', codigo: `const [busqueda, setBusqueda] = useState('');

const filtrados = cursos.filter((c) =>
  c.nombre.includes(busqueda)
);`, explica: 'Una sola fuente de verdad: <code>busqueda</code>. El filtro siempre es correcto.' }
      },
      widgets: [{
        tipo: 'quiz',
        id: 'q-m8-efectos',
        titulo: '¿Efecto o no efecto?',
        preguntas: [
          { p: 'Mostrar el <strong>nombre completo</strong> a partir de los estados <code>nombre</code> y <code>apellido</code>.', opciones: ['useEffect que actualiza un estado nombreCompleto', 'Calcularlo en el render: <code>const nombreCompleto = nombre + \' \' + apellido</code>'], correcta: 1, explica: 'Es un valor derivado: se calcula directamente, sin estado ni efecto.' },
          { p: 'Cargar la lista de cursos desde la API cuando se abre la página.', opciones: ['useEffect con <code>[]</code>', 'Directamente en el cuerpo del componente, fuera de un efecto'], correcta: 0, explica: 'Una petición de red es un efecto. Fuera de un efecto se ejecutaría en cada render (bucle de peticiones).' },
          { p: 'Mostrar un toast de "Guardado" cuando el usuario hace clic en Guardar.', opciones: ['En el manejador <code>onClick</code> / <code>onSubmit</code>', 'useEffect que observa un estado <code>guardado</code>'], correcta: 0, explica: 'Es la consecuencia de un evento del usuario: va en el manejador.' },
          { p: 'Un efecto crea <code>setInterval</code>. ¿Qué debe retornar?', opciones: ['Nada', 'Una función que llame a <code>clearInterval</code>', 'El id del intervalo'], correcta: 1, explica: 'La limpieza detiene el intervalo al desmontar o antes de re-ejecutar el efecto.' },
          { p: 'Un efecto sin arreglo de dependencias hace <code>fetch</code> y luego <code>setCursos</code>. ¿Qué ocurre?', opciones: ['Carga una sola vez', 'Un bucle: render → efecto → setCursos → render → efecto…'], correcta: 1, explica: 'Sin dependencias el efecto corre después de cada render; como actualiza estado, provoca otro render.' }
        ]
      }]
    }
  ],
  lab: {
    id: 'lab-m8',
    titulo: 'Laboratorio 8: efectos y datos',
    descripcion: 'El validador espera el tiempo real que tardan tus efectos, revisa la API simulada, cuenta peticiones y comprueba que limpies los temporizadores.',
    ejercicios: [
      {
        id: 'm8e1',
        corto: 'document.title',
        titulo: 'Sincronizar el título de la pestaña',
        componente: 'TituloContador',
        archivo: 'TituloContador.jsx',
        enunciado: '<p>Crea <code>TituloContador</code> con un estado <code>clics</code> (inicia en 0) y un botón <strong>Clic</strong> que lo incremente.</p><p>Usa <code>useEffect</code> para que el título del documento sea siempre <code>Clics: N</code>, re-ejecutándose solo cuando <code>clics</code> cambie.</p>',
        uso: '<TituloContador />',
        esperado: 'Pestaña: "Clics: 0" → clic → "Clics: 1"',
        react: 'Sincronizar con APIs del navegador (título, scroll, localStorage, eventos de ventana) es el uso más básico de los efectos.',
        pista: '<code>useEffect(() =&gt; { document.title = `Clics: ${clics}`; }, [clics]);</code>',
        plantilla: `import { useEffect, useState } from 'react';

function TituloContador() {
  const [clics, setClics] = useState(0);

  // useEffect que actualice document.title

  return <button onClick={() => setClics(clics + 1)}>Clic</button>;
}

export default TituloContador;`,
        depurar: `import { useEffect, useState } from 'react';

function TituloContador() {
  const [clics, setClics] = useState(0);

  useEffect(() => {
    document.title = \`Clics: \${clics}\`;
  }, []);

  return <button onClick={() => setClics(clics + 1)}>Clic</button>;
}

export default TituloContador;`,
        solucion: `import { useEffect, useState } from 'react';

function TituloContador() {
  const [clics, setClics] = useState(0);

  useEffect(() => {
    document.title = \`Clics: \${clics}\`;
  }, [clics]);

  return <button onClick={() => setClics(clics + 1)}>Clic</button>;
}

export default TituloContador;`,
        explicacion: {
          facil: '<p>Cada vez que el número de clics cambia, el efecto vuelve a ejecutarse y actualiza el título de la pestaña. El arreglo <code>[clics]</code> le dice a React "vigila este valor".</p>',
          tecnica: '<p>Tras cada commit, React compara cada dependencia con <code>Object.is</code> contra las del render anterior. Si alguna cambió, ejecuta la limpieza previa (si existe) y luego el efecto con los valores del render actual.</p>',
          error: '<p>Con <code>[]</code> el efecto solo corre al montar: el título se queda en "Clics: 0" para siempre, aunque el estado cambie. ESLint (regla <code>react-hooks/exhaustive-deps</code>) te avisaría de la dependencia faltante.</p>'
        },
        pruebas: [
          { desc: 'Al montar el título es "Clics: 0"', fn: async (t) => {
            document.title = 'sin cambiar';
            await t.render();
            await t.wait(30);
            t.expect(document.title === 'Clics: 0', 'Al montar, document.title debe ser "Clics: 0" (es: "' + document.title + '").');
          } },
          { desc: 'Después de 2 clics el título es "Clics: 2"', fn: async (t) => {
            await t.render();
            await t.click(t.byText('button', 'Clic'));
            await t.click(t.byText('button', 'Clic'));
            await t.wait(30);
            t.expect(document.title === 'Clics: 2', 'Tras 2 clics el título debe ser "Clics: 2" (es: "' + document.title + '"). ¿Incluiste clics en las dependencias?');
          } },
          { desc: 'Usa useEffect (no modifica el título durante el render)', fn: async (t) => {
            t.expect(/useEffect\s*\(/.test(t.source), 'Actualiza document.title dentro de un useEffect.');
          } }
        ]
      },
      {
        id: 'm8e2',
        corto: 'fetch + estados',
        titulo: 'Cargar cursos desde la API con loading y error',
        componente: 'ListaCursosRemota',
        archivo: 'ListaCursosRemota.jsx',
        enunciado: '<p>Crea <code>ListaCursosRemota</code> que al montar haga <code>fetch(\'/api/cursos\')</code> (la API simulada responde tras 300 ms con <code>[{ id, nombre, horas }]</code>):</p><ul><li>Mientras carga: <code>&lt;p className="cargando"&gt;Cargando cursos…&lt;/p&gt;</code></li><li>Si la respuesta no es <code>ok</code> o falla: <code>&lt;p className="error"&gt;</code> con un mensaje de error.</li><li>Con datos: <code>&lt;ul&gt;</code> con un <code>&lt;li key&gt;</code> por curso mostrando su nombre.</li><li>La petición debe hacerse <strong>solo al montar</strong>.</li></ul>',
        uso: '<ListaCursosRemota />',
        esperado: 'Cargando cursos…\n→ • React desde cero • Vite y herramientas modernas • Hooks esenciales',
        react: 'Todo frontend consume APIs. Este patrón (cargando / error / datos) es la base de los dashboards, catálogos y perfiles que construirás.',
        pista: 'Tres <code>useState</code> + <code>useEffect(..., [])</code>. Dentro: <code>fetch</code> → si <code>!respuesta.ok</code> lanza un Error → <code>.json()</code> → <code>setCursos</code>; en <code>.catch</code> guarda el error; en <code>.finally</code> apaga <code>cargando</code>.',
        plantilla: `import { useEffect, useState } from 'react';

function ListaCursosRemota() {
  const [cursos, setCursos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    // fetch('/api/cursos') ... recuerda revisar respuesta.ok
  }, []);

  // early returns: cargando → error → lista
  return null;
}

export default ListaCursosRemota;`,
        depurar: `import { useEffect, useState } from 'react';

function ListaCursosRemota() {
  const [cursos, setCursos] = useState([]);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    fetch('/api/cursos')
      .then((respuesta) => respuesta.json())
      .then((datos) => {
        setCursos(datos);
        setCargando(false);
      });
  });

  if (cargando) return <p className="cargando">Cargando cursos…</p>;

  return (
    <ul>
      {cursos.map((c) => <li key={c.id}>{c.nombre}</li>)}
    </ul>
  );
}

export default ListaCursosRemota;`,
        solucion: `import { useEffect, useState } from 'react';

function ListaCursosRemota() {
  const [cursos, setCursos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let ignorar = false;

    fetch('/api/cursos')
      .then((respuesta) => {
        if (!respuesta.ok) throw new Error(\`Error HTTP \${respuesta.status}\`);
        return respuesta.json();
      })
      .then((datos) => {
        if (!ignorar) setCursos(datos);
      })
      .catch((err) => {
        if (!ignorar) setError(err.message);
      })
      .finally(() => {
        if (!ignorar) setCargando(false);
      });

    return () => {
      ignorar = true;
    };
  }, []);

  if (cargando) return <p className="cargando">Cargando cursos…</p>;
  if (error) return <p className="error">No pudimos cargar los cursos: {error}</p>;

  return (
    <ul>
      {cursos.map((curso) => (
        <li key={curso.id}>{curso.nombre}</li>
      ))}
    </ul>
  );
}

export default ListaCursosRemota;`,
        explicacion: {
          facil: '<p>Al abrir el componente se pide la información a la API. Mientras llega mostramos "Cargando…"; si algo sale mal, un mensaje de error; si todo sale bien, la lista. El <code>[]</code> hace que la petición ocurra una sola vez.</p>',
          tecnica: '<p><code>fetch</code> resuelve la promesa aunque el servidor responda 500: por eso se valida <code>respuesta.ok</code> y se lanza un <code>Error</code> que cae en <code>.catch</code>. La bandera <code>ignorar</code>, activada en la limpieza, descarta respuestas de efectos obsoletos (en StrictMode el primer montaje se limpia inmediatamente). <code>finally</code> garantiza que <code>cargando</code> se apague en ambos casos.</p>',
          error: '<ol><li>Sin arreglo de dependencias: después de cada render se vuelve a pedir → <strong>bucle infinito de peticiones</strong> al servidor.</li><li>No se revisa <code>respuesta.ok</code> ni existe <code>.catch</code>: ante un error 500 se intenta mapear el objeto de error y la app se rompe.</li><li>No existe estado de error para informar al usuario.</li></ol>'
        },
        pruebas: [
          { desc: 'Muestra "Cargando cursos…" mientras espera', fn: async (t) => {
            t.api.demora = 400;
            await t.render();
            const p = t.$('p.cargando');
            t.expect(p && /Cargando/.test(p.textContent), 'Mientras la petición está en curso debe verse <p className="cargando">Cargando cursos…</p>.');
          } },
          { desc: 'Muestra los 3 cursos cuando llegan los datos', fn: async (t) => {
            await t.render();
            await t.wait(600);
            const lis = t.$$('ul li').map((li) => t.text(li));
            t.expect(lis.length === 3, 'Después de la carga deben verse 3 <li> (hay ' + lis.length + ').');
            t.expect(lis[0] === 'React desde cero', 'El primer curso debe ser "React desde cero" (se obtuvo "' + (lis[0] || '') + '").');
            t.expect(!t.$('p.cargando'), 'Al terminar la carga ya no debe verse el mensaje de carga.');
          } },
          { desc: 'Si la API responde 500 muestra p.error', fn: async (t) => {
            t.api.fallar = true;
            await t.render();
            await t.wait(600);
            const p = t.$('p.error');
            t.expect(p && t.text(p).length > 0, 'Con un error 500 debe verse <p className="error"> con un mensaje. ¿Revisas respuesta.ok y usas .catch?');
            t.expect(!t.$('p.cargando'), 'Con error, el mensaje de carga debe desaparecer (usa finally o apaga cargando en el catch).');
          } },
          { desc: 'Hace la petición solo al montar (sin bucles)', fn: async (t) => {
            await t.render();
            await t.wait(1100);
            t.expect(t.api.llamadas <= 2, 'Se hicieron ' + t.api.llamadas + ' peticiones en 1 segundo. Agrega [] como dependencias del useEffect (2 es normal por StrictMode).');
          } }
        ]
      },
      {
        id: 'm8e3',
        corto: 'Limpieza',
        titulo: 'Temporizador con limpieza del intervalo',
        componente: 'Temporizador',
        archivo: 'Temporizador.jsx',
        enunciado: '<p>Crea <code>Temporizador</code> que muestre <code>&lt;p className="segundos"&gt;N s&lt;/p&gt;</code> empezando en <strong>0 s</strong> y sumando 1 cada segundo.</p><ul><li>Crea el intervalo en un <code>useEffect</code> con <code>[]</code>.</li><li>Usa la actualización funcional del setter.</li><li>Retorna una limpieza que llame a <code>clearInterval</code>.</li></ul>',
        uso: '<Temporizador />',
        esperado: '0 s → 1 s → 2 s …',
        react: 'Relojes, contadores regresivos, polling a la API, WebSockets y listeners de <code>window</code> siempre necesitan limpieza para no fugar memoria.',
        pista: '<code>const id = setInterval(() =&gt; setSegundos((s) =&gt; s + 1), 1000); return () =&gt; clearInterval(id);</code>',
        plantilla: `import { useEffect, useState } from 'react';

function Temporizador() {
  const [segundos, setSegundos] = useState(0);

  useEffect(() => {
    // 1. crea el intervalo (cada 1000 ms)
    // 2. retorna la limpieza
  }, []);

  return <p className="segundos">{segundos} s</p>;
}

export default Temporizador;`,
        depurar: `import { useEffect, useState } from 'react';

function Temporizador() {
  const [segundos, setSegundos] = useState(0);

  useEffect(() => {
    setInterval(() => {
      setSegundos(segundos + 1);
    }, 1000);
  }, []);

  return <p className="segundos">{segundos} s</p>;
}

export default Temporizador;`,
        solucion: `import { useEffect, useState } from 'react';

function Temporizador() {
  const [segundos, setSegundos] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setSegundos((s) => s + 1);
    }, 1000);

    return () => clearInterval(id);
  }, []);

  return <p className="segundos">{segundos} s</p>;
}

export default Temporizador;`,
        explicacion: {
          facil: '<p>Al aparecer, el componente enciende un "reloj" que suma un segundo. Al desaparecer, lo apaga con <code>clearInterval</code>. Usamos <code>s =&gt; s + 1</code> para sumar siempre sobre el último valor.</p>',
          tecnica: '<p>El callback del intervalo se crea una sola vez (dependencias <code>[]</code>), así que captura el <code>segundos</code> del primer render (0): un <em>closure obsoleto</em>. La forma funcional evita depender de esa variable. La limpieza es imprescindible: StrictMode monta → limpia → monta; sin <code>clearInterval</code> quedan dos intervalos activos.</p>',
          error: '<ol><li><code>setSegundos(segundos + 1)</code> con <code>[]</code>: el callback siempre ve <code>segundos = 0</code>, así que el contador se queda en 1.</li><li>Sin limpieza: el intervalo sigue vivo al desmontar (fuga de memoria) y en StrictMode se duplica.</li></ol>'
        },
        pruebas: [
          { desc: 'Inicia en "0 s"', fn: async (t) => {
            await t.render();
            t.expect(t.$('p.segundos') && t.text(t.$('p.segundos')) === '0 s', 'Al iniciar debe mostrar <p className="segundos">0 s</p>.');
          } },
          { desc: 'Después de ~2 segundos muestra "2 s" (sin duplicar ni congelarse)', fn: async (t) => {
            await t.render();
            await t.wait(2150);
            const v = t.text(t.$('p.segundos'));
            t.expect(v === '2 s', 'Tras ~2 s se esperaba "2 s" y se ve "' + v + '". Si ves "1 s": usa setSegundos((s) => s + 1). Si ves "4 s": falta la limpieza (hay intervalos duplicados).');
          } },
          { desc: 'Al desmontar limpia el intervalo con clearInterval', fn: async (t) => {
            const spy = t.spyOn(window, 'clearInterval');
            await t.render();
            const antes = spy.calls.length;
            t.unmount();
            t.expect(spy.calls.length > antes, 'Al desmontar no se llamó a clearInterval. Retorna () => clearInterval(id) desde el efecto.');
          } }
        ]
      }
    ]
  }
});
