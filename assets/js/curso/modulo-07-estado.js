/* Módulo 7 · Estado y eventos */
(window.CURSO_MODULOS = window.CURSO_MODULOS || []).push({
  id: 'm7',
  num: 7,
  titulo: 'Estado y eventos',
  corto: 'Estado',
  icono: '🔁',
  color: '#2563EB',
  descripcion: 'Responde a las acciones del usuario: eventos, useState, actualizaciones funcionales, inmutabilidad, formularios controlados y estado compartido.',
  slides: [
    // ------------------------------------------------------------------
    {
      id: 'm7s1',
      titulo: 'Eventos en React: onClick, onChange, onSubmit',
      subtitulo: 'Los eventos conectan las acciones del usuario (clic, escribir, enviar) con funciones de tu componente.',
      conceptos: {
        items: [
          '<strong>camelCase:</strong> <code>onClick</code>, <code>onChange</code>, <code>onSubmit</code>, <code>onKeyDown</code>.',
          '<strong>Se pasa una función, no un texto:</strong> <code>onClick={manejarClic}</code> (no <code>onclick="..."</code>).',
          '<strong>El objeto evento</strong> llega como primer parámetro: <code>e.target.value</code>, <code>e.preventDefault()</code>.'
        ]
      },
      pasos: [
        {
          titulo: 'Define un manejador dentro del componente',
          corto: 'Manejador',
          texto: '<p>Por convención, las funciones que manejan eventos se nombran <code>manejarX</code> o <code>handleX</code>. Se declaran dentro del componente para tener acceso a sus props y estado.</p>',
          archivo: 'BotonSaludo.jsx',
          codigo: `function BotonSaludo() {
  function manejarClic() {
    alert('¡Hola, aprendiz!');
  }

  return <button onClick={manejarClic}>Saludar</button>;
}`,
          resaltar: '2-4,6'
        },
        {
          titulo: 'Referencia vs. llamada',
          corto: 'Referencia',
          texto: '<p>React necesita <strong>la función</strong> para ejecutarla después. Si escribes paréntesis, la ejecutas <strong>ya</strong>, durante el render.</p>',
          archivo: 'BotonSaludo.jsx',
          codigo: `<button onClick={manejarClic}>     ✅ se ejecuta al hacer clic
<button onClick={manejarClic()}>   ❌ se ejecuta al renderizar
<button onClick={() => borrar(id)}> ✅ flecha para pasar argumentos`
        },
        {
          titulo: 'El objeto evento: e.target',
          corto: 'Evento',
          texto: '<p>En <code>onChange</code>, <code>e.target</code> es el input que cambió y <code>e.target.value</code> su texto actual.</p>',
          archivo: 'Buscador.jsx',
          codigo: `function Buscador() {
  function manejarCambio(e) {
    console.log('Escribiste:', e.target.value);
  }
  return <input onChange={manejarCambio} placeholder="Buscar curso" />;
}`
        },
        {
          titulo: 'Formularios: e.preventDefault()',
          corto: 'preventDefault',
          texto: '<p>Por defecto, enviar un <code>&lt;form&gt;</code> <strong>recarga la página</strong> (comportamiento del HTML clásico) y la SPA pierde su estado. En React siempre se cancela con <code>e.preventDefault()</code>.</p>',
          archivo: 'FormularioLogin.jsx',
          codigo: `function FormularioLogin() {
  function manejarEnvio(e) {
    e.preventDefault();          // ← evita la recarga
    console.log('Enviando...');
  }
  return (
    <form onSubmit={manejarEnvio}>
      <input name="correo" />
      <button type="submit">Ingresar</button>
    </form>
  );
}`,
          resaltar: '3,7'
        }
      ],
      widgets: [{
        tipo: 'playground',
        titulo: 'Explora los eventos en la consola',
        descripcion: 'Interactúa con cada elemento y revisa la consola. Luego borra el e.preventDefault() y envía el formulario.',
        codigo: `function App() {
  function manejarClic(curso) {
    console.log('Clic en:', curso);
  }

  function manejarCambio(e) {
    console.log('Valor del input:', e.target.value);
  }

  function manejarTecla(e) {
    if (e.key === 'Enter') console.log('Presionaste Enter');
  }

  function manejarEnvio(e) {
    e.preventDefault();
    console.log('Formulario enviado sin recargar ✅');
  }

  return (
    <div className="p-3 space-y-2">
      <button onClick={() => manejarClic('React')}>Curso React</button>
      <button onClick={() => manejarClic('Vite')}>Curso Vite</button>
      <div>
        <input onChange={manejarCambio} onKeyDown={manejarTecla} placeholder="Escribe algo…" />
      </div>
      <form onSubmit={manejarEnvio}>
        <input placeholder="Correo" />
        <button type="submit" className="btn-primario">Enviar</button>
      </form>
    </div>
  );
}`,
        reto: 'Agrega un evento <code>onMouseEnter</code> a un <code>&lt;div&gt;</code> que escriba en consola "El mouse entró".'
      }]
    },
    // ------------------------------------------------------------------
    {
      id: 'm7s2',
      titulo: 'useState: la memoria del componente',
      subtitulo: 'Una variable normal no sirve para datos que cambian en pantalla. <code>useState</code> le da al componente una memoria que sobrevive entre renders y avisa a React cuando cambia.',
      conceptos: {
        items: [
          '<strong>Sintaxis:</strong> <code>const [valor, setValor] = useState(valorInicial)</code> (desestructuración de arreglo).',
          '<strong>Llamar al setter</strong> guarda el nuevo valor y <strong>programa un nuevo render</strong>.',
          '<strong>Cada instancia tiene su propio estado:</strong> dos <code>&lt;Contador /&gt;</code> cuentan por separado.',
          '<strong>Reglas de los Hooks:</strong> se llaman en el nivel superior del componente, nunca dentro de <code>if</code>, ciclos o funciones anidadas.'
        ]
      },
      pasos: [
        {
          titulo: '¿Por qué no funciona una variable normal?',
          corto: 'Variable normal',
          texto: '<p>Dos problemas: (1) cambiar una variable local <strong>no avisa a React</strong>, así que no re-renderiza; (2) aunque re-renderizara, la función se ejecuta de nuevo y <code>let cuenta = 0</code> <strong>se reinicia</strong>.</p>',
          archivo: 'Contador.jsx',
          codigo: `function Contador() {
  let cuenta = 0;               // se reinicia en cada render

  function sumar() {
    cuenta = cuenta + 1;        // cambia, pero React no se entera
    console.log(cuenta);        // 1, 2, 3… en consola
  }

  return <button onClick={sumar}>Clics: {cuenta}</button>; // siempre 0
}`,
          resaltar: '2,5'
        },
        {
          titulo: 'Importa y declara el estado',
          corto: 'Declarar',
          texto: '<p><code>useState</code> retorna un arreglo de dos elementos: el <strong>valor actual</strong> y la <strong>función para cambiarlo</strong>. Nómbralos <code>[algo, setAlgo]</code>.</p>',
          archivo: 'Contador.jsx',
          codigo: `import { useState } from 'react';

function Contador() {
  const [cuenta, setCuenta] = useState(0);
  //     valor   setter            valor inicial
}`,
          resaltar: '1,4'
        },
        {
          titulo: 'Actualiza con el setter y React re-renderiza',
          corto: 'Actualizar',
          texto: '<p>Al llamar <code>setCuenta(cuenta + 1)</code>, React guarda el nuevo valor y vuelve a ejecutar <code>Contador</code>. En ese nuevo render, <code>useState</code> devuelve el valor actualizado.</p>',
          archivo: 'Contador.jsx',
          codigo: `function Contador() {
  const [cuenta, setCuenta] = useState(0);

  return (
    <button onClick={() => setCuenta(cuenta + 1)}>
      Clics: {cuenta}
    </button>
  );
}`,
          resaltar: '5'
        },
        {
          titulo: 'El estado puede ser de cualquier tipo',
          corto: 'Tipos',
          texto: '<p>Números, textos, booleanos, arreglos, objetos o <code>null</code>. Usa un <code>useState</code> por cada dato independiente.</p>',
          archivo: 'Perfil.jsx',
          codigo: `const [nombre, setNombre] = useState('');
const [visible, setVisible] = useState(false);
const [tareas, setTareas] = useState([]);
const [usuario, setUsuario] = useState(null);`
        }
      ],
      comparar: {
        mal: { titulo: 'Variable local', archivo: 'Contador.jsx', codigo: `let cuenta = 0;
<button onClick={() => cuenta++}>
  {cuenta}
</button>`, explica: 'La pantalla nunca cambia: React no sabe que la variable cambió.' },
        bien: { titulo: 'Estado con useState', archivo: 'Contador.jsx', codigo: `const [cuenta, setCuenta] = useState(0);
<button onClick={() => setCuenta(cuenta + 1)}>
  {cuenta}
</button>`, explica: 'El setter guarda el valor y dispara un nuevo render.' }
      },
      widgets: [{
        tipo: 'playground',
        titulo: 'Variable normal vs estado, lado a lado',
        descripcion: 'Haz clic en ambos botones y compara: la consola muestra que la variable sí cambia, pero la pantalla no.',
        codigo: `import { useState } from 'react';

function ConVariable() {
  let cuenta = 0;
  return (
    <button onClick={() => { cuenta++; console.log('variable =', cuenta); }}>
      ❌ Variable: {cuenta}
    </button>
  );
}

function ConEstado() {
  const [cuenta, setCuenta] = useState(0);
  return (
    <button className="btn-primario" onClick={() => setCuenta(cuenta + 1)}>
      ✅ Estado: {cuenta}
    </button>
  );
}

function App() {
  return (
    <div className="p-3 space-y-2">
      <ConVariable />
      <div>
        <ConEstado />
        <ConEstado />
      </div>
      <p className="text-sm text-slate-500">Los dos contadores con estado son independientes.</p>
    </div>
  );
}`,
        reto: 'Agrega un botón "Reiniciar" a <code>ConEstado</code> que ponga la cuenta en 0, y otro que reste 1 sin bajar de 0.'
      }]
    },
    // ------------------------------------------------------------------
    {
      id: 'm7s3',
      titulo: 'El estado es una "foto" y las actualizaciones funcionales',
      subtitulo: 'Dentro de un render, el estado no cambia: es una instantánea (snapshot). Para actualizar varias veces seguidas a partir del valor anterior, usa la forma funcional del setter.',
      conceptos: {
        items: [
          '<strong>Snapshot:</strong> durante un render, <code>cuenta</code> es una constante. El setter no la modifica, programa el próximo render.',
          '<strong>Actualización funcional:</strong> <code>setCuenta(c =&gt; c + 1)</code> recibe el valor <em>más reciente</em> en la cola de actualizaciones.',
          '<strong>Regla práctica:</strong> si el nuevo valor depende del anterior, usa la forma funcional.'
        ]
      },
      pasos: [
        {
          titulo: 'El experimento: sumar 3 veces en un clic',
          corto: 'Experimento',
          texto: '<p>¿Cuánto vale <code>cuenta</code> después de un clic? Intuitivamente 3... pero el resultado es <strong>1</strong>.</p>',
          archivo: 'ContadorTriple.jsx',
          codigo: `const [cuenta, setCuenta] = useState(0);

function sumarTres() {
  setCuenta(cuenta + 1); // setCuenta(0 + 1)
  setCuenta(cuenta + 1); // setCuenta(0 + 1)
  setCuenta(cuenta + 1); // setCuenta(0 + 1)
}`,
          resaltar: '4-6'
        },
        {
          titulo: '¿Por qué? cuenta es una foto del render actual',
          corto: 'Snapshot',
          texto: '<p>En este render <code>cuenta</code> vale 0 en las tres líneas. Las tres llamadas piden "pon 1". React agrupa (<em>batching</em>) las actualizaciones y hace un solo render con el último valor: 1.</p>'
        },
        {
          titulo: 'Solución: el setter con una función',
          corto: 'Funcional',
          texto: '<p>Si le pasas una función, React la ejecuta con el valor <strong>pendiente más reciente</strong>: 0→1, 1→2, 2→3.</p>',
          archivo: 'ContadorTriple.jsx',
          codigo: `function sumarTres() {
  setCuenta((c) => c + 1); // 0 → 1
  setCuenta((c) => c + 1); // 1 → 2
  setCuenta((c) => c + 1); // 2 → 3
}`,
          resaltar: '2-4'
        },
        {
          titulo: 'El console.log "atrasado"',
          corto: 'Log atrasado',
          texto: '<p>Otro efecto del snapshot: si haces <code>console.log(cuenta)</code> justo después del setter, ves el valor <strong>anterior</strong>. El nuevo valor solo existe en el siguiente render.</p>',
          archivo: 'Contador.jsx',
          codigo: `function sumar() {
  setCuenta(cuenta + 1);
  console.log(cuenta); // muestra el valor ANTERIOR
}`
        }
      ],
      widgets: [{
        tipo: 'playground',
        titulo: 'Compara las dos formas de actualizar',
        descripcion: 'Presiona ambos botones "+3" y observa la diferencia. Mira también la consola: el log siempre va un paso atrás.',
        codigo: `import { useState } from 'react';

function App() {
  const [a, setA] = useState(0);
  const [b, setB] = useState(0);

  function sumarTresMal() {
    setA(a + 1);
    setA(a + 1);
    setA(a + 1);
    console.log('a dentro del manejador:', a);
  }

  function sumarTresBien() {
    setB((valor) => valor + 1);
    setB((valor) => valor + 1);
    setB((valor) => valor + 1);
  }

  return (
    <div className="p-3 grid grid-cols-2 gap-3">
      <section className="tarjeta text-center">
        <h3>❌ setA(a + 1)</h3>
        <p className="text-3xl font-bold">{a}</p>
        <button onClick={sumarTresMal}>+3</button>
      </section>
      <section className="tarjeta text-center">
        <h3>✅ setB(v =&gt; v + 1)</h3>
        <p className="text-3xl font-bold">{b}</p>
        <button className="btn-primario" onClick={sumarTresBien}>+3</button>
      </section>
    </div>
  );
}`
      }]
    },
    // ------------------------------------------------------------------
    {
      id: 'm7s4',
      titulo: 'Estado con objetos y arreglos: inmutabilidad',
      subtitulo: 'React detecta cambios comparando <strong>referencias</strong>. Si modificas el mismo objeto o arreglo, React no ve diferencia y no actualiza. Siempre crea uno nuevo.',
      conceptos: {
        items: [
          '<strong>Prohibido mutar el estado:</strong> nada de <code>push</code>, <code>splice</code>, <code>sort</code> directo ni <code>obj.prop = valor</code>.',
          '<strong>Agregar:</strong> <code>[...lista, nuevo]</code>. <strong>Eliminar:</strong> <code>lista.filter(...)</code>. <strong>Editar:</strong> <code>lista.map(...)</code>.',
          '<strong>Objetos:</strong> <code>{ ...usuario, nombre: \'Nuevo\' }</code> copia y sobrescribe una propiedad.'
        ]
      },
      pasos: [
        {
          titulo: 'Por qué mutar no funciona',
          corto: 'Mutación',
          texto: '<p><code>push</code> agrega al <strong>mismo arreglo</strong>. Al llamar <code>setTareas(tareas)</code>, React compara con <code>Object.is(anterior, nuevo)</code>: es la misma referencia, así que concluye que nada cambió y no re-renderiza.</p>',
          archivo: 'ListaTareas.jsx',
          codigo: `// ❌ mutación
tareas.push(nueva);
setTareas(tareas);   // misma referencia → React no actualiza`
        },
        {
          titulo: 'Agregar con spread',
          corto: 'Agregar',
          texto: '<p>El spread <code>...</code> copia los elementos existentes en un arreglo <strong>nuevo</strong> y agrega el elemento al final (o al inicio).</p>',
          archivo: 'ListaTareas.jsx',
          codigo: `setTareas([...tareas, nueva]);        // al final
setTareas([nueva, ...tareas]);        // al inicio`
        },
        {
          titulo: 'Eliminar con filter y editar con map',
          corto: 'Eliminar / editar',
          texto: '<p><code>filter</code> y <code>map</code> siempre retornan arreglos nuevos: perfectos para el estado.</p>',
          archivo: 'ListaTareas.jsx',
          codigo: `// Eliminar por id
setTareas(tareas.filter((t) => t.id !== id));

// Marcar como completada (editar un elemento)
setTareas(tareas.map((t) =>
  t.id === id ? { ...t, hecha: !t.hecha } : t
));`,
          resaltar: '2,5-7'
        },
        {
          titulo: 'Actualizar una propiedad de un objeto',
          corto: 'Objetos',
          texto: '<p>Copia el objeto con spread y sobrescribe solo lo que cambia. Las propiedades que van después del spread reemplazan a las copiadas.</p>',
          archivo: 'Perfil.jsx',
          codigo: `const [perfil, setPerfil] = useState({ nombre: 'Ana', ficha: 3314621 });

// ❌ perfil.nombre = 'Ana María';
setPerfil({ ...perfil, nombre: 'Ana María' }); // ✅`
        }
      ],
      widgets: [{
        tipo: 'playground',
        titulo: 'Lista de tareas inmutable',
        descripcion: 'Agrega, completa y elimina tareas. Después cambia el spread por un push y observa que la pantalla deja de actualizarse.',
        codigo: `import { useState } from 'react';

function App() {
  const [tareas, setTareas] = useState([
    { id: 1, texto: 'Instalar Vite', hecha: true },
    { id: 2, texto: 'Crear componentes', hecha: false },
  ]);

  function agregar() {
    const nueva = { id: Date.now(), texto: \`Tarea \${tareas.length + 1}\`, hecha: false };
    setTareas([...tareas, nueva]);
  }

  function alternar(id) {
    setTareas(tareas.map((t) => (t.id === id ? { ...t, hecha: !t.hecha } : t)));
  }

  function eliminar(id) {
    setTareas(tareas.filter((t) => t.id !== id));
  }

  return (
    <div className="p-3">
      <button className="btn-primario" onClick={agregar}>➕ Agregar tarea</button>
      <ul className="p-0">
        {tareas.map((t) => (
          <li key={t.id} className="flex items-center gap-2 list-none">
            <input type="checkbox" checked={t.hecha} onChange={() => alternar(t.id)} />
            <span className={t.hecha ? 'line-through text-slate-400' : ''}>{t.texto}</span>
            <button onClick={() => eliminar(t.id)}>🗑️</button>
          </li>
        ))}
      </ul>
      <p className="text-sm text-slate-500">
        {tareas.filter((t) => t.hecha).length} de {tareas.length} completadas
      </p>
    </div>
  );
}`,
        reto: 'Agrega un botón "Limpiar completadas" que elimine todas las tareas con <code>hecha: true</code> usando <code>filter</code>.'
      }]
    },
    // ------------------------------------------------------------------
    {
      id: 'm7s5',
      titulo: 'Formularios controlados',
      subtitulo: 'En un input <strong>controlado</strong>, React es la única fuente de verdad: el valor vive en el estado y el input solo lo refleja.',
      conceptos: {
        items: [
          '<strong>Dos piezas siempre juntas:</strong> <code>value={estado}</code> + <code>onChange={e =&gt; setEstado(e.target.value)}</code>.',
          '<strong>Ventajas:</strong> validar mientras se escribe, limpiar el formulario, deshabilitar botones, mostrar vista previa.',
          '<strong>Varios campos:</strong> un objeto en el estado y la propiedad <code>name</code> de cada input.'
        ]
      },
      pasos: [
        {
          titulo: 'Un input controlado',
          corto: 'Un campo',
          texto: '<p>El flujo es circular: el usuario escribe → <code>onChange</code> actualiza el estado → React re-renderiza → el input muestra el nuevo <code>value</code>.</p>',
          archivo: 'CampoNombre.jsx',
          codigo: `function CampoNombre() {
  const [nombre, setNombre] = useState('');

  return (
    <>
      <input value={nombre} onChange={(e) => setNombre(e.target.value)} />
      <p>Hola, {nombre || 'desconocido'}</p>
    </>
  );
}`,
          resaltar: '6'
        },
        {
          titulo: 'Sin onChange el input queda bloqueado',
          corto: 'Error común',
          texto: '<p>Si pones <code>value</code> sin <code>onChange</code>, el input siempre muestra el estado (que nunca cambia): no se puede escribir. React advierte en consola: <em>"You provided a `value` prop to a form field without an `onChange` handler"</em>.</p>'
        },
        {
          titulo: 'Varios campos con un solo manejador',
          corto: 'Varios campos',
          texto: '<p>Usa el atributo <code>name</code> igual a la propiedad del objeto y una <strong>propiedad computada</strong> <code>[e.target.name]</code>.</p>',
          archivo: 'FormularioRegistro.jsx',
          codigo: `const [form, setForm] = useState({ nombre: '', correo: '' });

function manejarCambio(e) {
  const { name, value } = e.target;
  setForm({ ...form, [name]: value });
}

<input name="nombre" value={form.nombre} onChange={manejarCambio} />
<input name="correo" value={form.correo} onChange={manejarCambio} />`,
          resaltar: '5'
        },
        {
          titulo: 'Enviar, validar y limpiar',
          corto: 'Enviar',
          texto: '<p>En <code>onSubmit</code>: cancela la recarga, valida, procesa y limpia el estado. El botón puede deshabilitarse mientras el formulario sea inválido.</p>',
          archivo: 'FormularioRegistro.jsx',
          codigo: `function manejarEnvio(e) {
  e.preventDefault();
  if (!form.correo.includes('@')) return setError('Correo inválido');
  console.log('Registrando', form);
  setForm({ nombre: '', correo: '' });
}

<button disabled={form.nombre.trim() === ''}>Registrar</button>`
        }
      ],
      widgets: [{
        tipo: 'playground',
        titulo: 'Formulario de registro controlado',
        descripcion: 'Escribe en los campos: la vista previa y la validación se actualizan en vivo. Envía el formulario y mira la consola.',
        codigo: `import { useState } from 'react';

const INICIAL = { nombre: '', correo: '', programa: 'ADSO' };

function App() {
  const [form, setForm] = useState(INICIAL);
  const [enviados, setEnviados] = useState([]);

  function manejarCambio(e) {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
  }

  const correoValido = form.correo.endsWith('@soy.sena.edu.co');
  const puedeEnviar = form.nombre.trim() !== '' && correoValido;

  function manejarEnvio(e) {
    e.preventDefault();
    console.log('Registro:', form);
    setEnviados([...enviados, { ...form, id: Date.now() }]);
    setForm(INICIAL);
  }

  return (
    <form onSubmit={manejarEnvio} className="p-3 space-y-1">
      <div><input name="nombre" value={form.nombre} onChange={manejarCambio} placeholder="Nombre completo" /></div>
      <div><input name="correo" value={form.correo} onChange={manejarCambio} placeholder="correo@soy.sena.edu.co" /></div>
      {form.correo && !correoValido && <p className="text-red-600 text-sm">Usa tu correo institucional</p>}
      <select name="programa" value={form.programa} onChange={manejarCambio}>
        <option>ADSO</option>
        <option>Multimedia</option>
        <option>Redes</option>
      </select>
      <button type="submit" className="btn-primario" disabled={!puedeEnviar}>Registrar</button>
      <p className="text-sm text-slate-500">Vista previa: {form.nombre || '—'} · {form.programa}</p>
      <ul>{enviados.map((r) => <li key={r.id}>{r.nombre} ({r.programa})</li>)}</ul>
    </form>
  );
}`,
        reto: 'Agrega un campo <code>ficha</code> (solo números) y muestra un error si no tiene 7 dígitos.'
      }]
    },
    // ------------------------------------------------------------------
    {
      id: 'm7s6',
      titulo: 'Levantar el estado: compartir datos entre hermanos',
      subtitulo: 'Cuando dos componentes necesitan el mismo dato, el estado se mueve ("se levanta") a su <strong>ancestro común</strong> más cercano.',
      conceptos: {
        items: [
          '<strong>Una sola fuente de verdad:</strong> el dato vive en un solo lugar (el padre).',
          '<strong>Los datos bajan por props</strong> y <strong>los eventos suben por funciones</strong>.',
          '<strong>Si un estado lo usan muchos componentes lejanos</strong>, más adelante usarás Context o un gestor como Zustand.'
        ]
      },
      pasos: [
        {
          titulo: 'El problema: hermanos que no se comunican',
          corto: 'Problema',
          texto: '<p>Un <code>Buscador</code> y una <code>ListaCursos</code> son hermanos. Si el texto de búsqueda vive dentro del Buscador, la Lista no tiene forma de leerlo.</p>'
        },
        {
          titulo: 'Sube el estado al padre común',
          corto: 'Subir',
          texto: '<p>El padre (<code>Catalogo</code>) guarda la búsqueda. Al Buscador le pasa el valor y el setter; a la Lista le pasa los datos ya filtrados.</p>',
          archivo: 'Catalogo.jsx',
          codigo: `function Catalogo() {
  const [busqueda, setBusqueda] = useState('');
  const visibles = CURSOS.filter((c) =>
    c.nombre.toLowerCase().includes(busqueda.toLowerCase())
  );

  return (
    <>
      <Buscador valor={busqueda} onCambiar={setBusqueda} />
      <ListaCursos cursos={visibles} />
    </>
  );
}`,
          resaltar: '2,9-10'
        },
        {
          titulo: 'Los hijos se vuelven "controlados"',
          corto: 'Hijos',
          texto: '<p>Los hijos ya no tienen estado propio: reciben todo por props. Son más simples, más fáciles de reutilizar y de probar.</p>',
          archivo: 'Buscador.jsx',
          codigo: `function Buscador({ valor, onCambiar }) {
  return (
    <input
      value={valor}
      onChange={(e) => onCambiar(e.target.value)}
      placeholder="Buscar curso…"
    />
  );
}`
        }
      ],
      widgets: [{
        tipo: 'playground',
        titulo: 'Buscador y lista conectados por el padre',
        descripcion: 'Escribe en el buscador: la lista (un componente hermano) se filtra porque el estado vive en Catalogo.',
        codigo: `import { useState } from 'react';

const CURSOS = [
  { id: 1, nombre: 'React desde cero' },
  { id: 2, nombre: 'Vite profesional' },
  { id: 3, nombre: 'Hooks de React' },
  { id: 4, nombre: 'Node.js y Express' },
];

function Buscador({ valor, onCambiar }) {
  return <input value={valor} onChange={(e) => onCambiar(e.target.value)} placeholder="🔎 Buscar curso…" />;
}

function ListaCursos({ cursos }) {
  if (cursos.length === 0) return <p className="vacio">Sin resultados</p>;
  return <ul>{cursos.map((c) => <li key={c.id}>{c.nombre}</li>)}</ul>;
}

function Contador({ total }) {
  return <span className="badge">{total} resultados</span>;
}

function App() {
  const [busqueda, setBusqueda] = useState('');
  const visibles = CURSOS.filter((c) => c.nombre.toLowerCase().includes(busqueda.toLowerCase()));

  return (
    <div className="p-3">
      <Buscador valor={busqueda} onCambiar={setBusqueda} />
      <Contador total={visibles.length} />
      <ListaCursos cursos={visibles} />
    </div>
  );
}`,
        reto: 'Agrega un botón "Limpiar" dentro de <code>Buscador</code> que reciba una función <code>onLimpiar</code> del padre.'
      }]
    }
  ],
  lab: {
    id: 'lab-m7',
    titulo: 'Laboratorio 7: estado y eventos',
    descripcion: 'El validador hace clics, escribe en inputs y envía formularios sobre tus componentes para comprobar que el estado se actualiza correctamente.',
    ejercicios: [
      {
        id: 'm7e1',
        corto: 'Contador',
        titulo: 'Contador con sumar y reiniciar',
        componente: 'Contador',
        archivo: 'Contador.jsx',
        enunciado: '<p>Crea <code>Contador</code> con un estado numérico que inicia en <strong>0</strong>:</p><ul><li><code>&lt;p className="valor"&gt;</code> muestra la cuenta.</li><li>Un botón con el texto <strong>+1</strong> suma uno.</li><li>Un botón con el texto <strong>Reiniciar</strong> vuelve a 0.</li></ul>',
        uso: '<Contador />',
        esperado: '0   [+1] [Reiniciar]',
        react: 'Contadores de carrito, likes, cantidades de producto: es el ejemplo mínimo de estado + evento + re-render.',
        pista: '<code>const [cuenta, setCuenta] = useState(0);</code> y en los botones <code>onClick={() =&gt; setCuenta(cuenta + 1)}</code> / <code>setCuenta(0)</code>. No olvides importar <code>useState</code>.',
        plantilla: `import { useState } from 'react';

function Contador() {
  // Declara el estado "cuenta" iniciando en 0

  return (
    <div>
      <p className="valor">0</p>
      <button>+1</button>
      <button>Reiniciar</button>
    </div>
  );
}

export default Contador;`,
        depurar: `import { useState } from 'react';

function Contador() {
  let cuenta = 0;

  return (
    <div>
      <p className="valor">{cuenta}</p>
      <button onClick={() => cuenta++}>+1</button>
      <button onClick={() => (cuenta = 0)}>Reiniciar</button>
    </div>
  );
}

export default Contador;`,
        solucion: `import { useState } from 'react';

function Contador() {
  const [cuenta, setCuenta] = useState(0);

  return (
    <div>
      <p className="valor">{cuenta}</p>
      <button onClick={() => setCuenta(cuenta + 1)}>+1</button>
      <button onClick={() => setCuenta(0)}>Reiniciar</button>
    </div>
  );
}

export default Contador;`,
        explicacion: {
          facil: '<p><code>useState</code> le da memoria al componente. Cada clic llama a <code>setCuenta</code> con el nuevo número, React vuelve a dibujar el componente y el párrafo muestra el valor actualizado.</p>',
          tecnica: '<p>El setter encola una actualización y programa un re-render. En el nuevo render, <code>useState(0)</code> ignora el valor inicial y devuelve el valor guardado por React para esa posición del Hook en ese componente.</p>',
          error: '<p><code>let cuenta = 0</code> es una variable local: <code>cuenta++</code> la cambia, pero React no se entera (no hay re-render) y, aunque re-renderizara, la variable se reiniciaría a 0.</p>'
        },
        pruebas: [
          { desc: 'Inicia mostrando 0', fn: async (t) => {
            await t.render();
            t.expect(t.$('p.valor') && t.text(t.$('p.valor')) === '0', 'Al iniciar, <p className="valor"> debe mostrar 0.');
          } },
          { desc: 'Cada clic en "+1" suma uno', fn: async (t) => {
            await t.render();
            const mas = t.byText('button', '+1');
            t.expect(mas, 'No encontré el botón "+1".');
            await t.click(mas); await t.click(mas);
            t.expect(t.text(t.$('p.valor')) === '2', 'Después de 2 clics se esperaba 2 y se ve ' + t.text(t.$('p.valor')) + '. ¿Usas el setter de useState?');
          } },
          { desc: '"Reiniciar" vuelve a 0', fn: async (t) => {
            await t.render();
            await t.click(t.byText('button', '+1'));
            const reiniciar = t.byText('button', 'Reiniciar');
            t.expect(reiniciar, 'No encontré el botón "Reiniciar".');
            await t.click(reiniciar);
            t.expect(t.text(t.$('p.valor')) === '0', 'Después de reiniciar se esperaba 0.');
          } }
        ]
      },
      {
        id: 'm7e2',
        corto: 'Mostrar clave',
        titulo: 'Mostrar / ocultar contraseña (estado booleano)',
        componente: 'MostrarClave',
        archivo: 'MostrarClave.jsx',
        enunciado: '<p>Crea <code>MostrarClave</code> con un estado booleano <code>visible</code> (inicia en <code>false</code>):</p><ul><li>Un <code>&lt;input&gt;</code> cuyo <code>type</code> sea <code>"password"</code> si no es visible y <code>"text"</code> si es visible.</li><li>Un <code>&lt;button&gt;</code> que diga <strong>Mostrar</strong> u <strong>Ocultar</strong> según el estado y lo alterne al hacer clic.</li></ul>',
        uso: '<MostrarClave />',
        esperado: '[••••••] [Mostrar]  → clic →  [secreto] [Ocultar]',
        react: 'Los estados booleanos controlan modales abiertos/cerrados, menús, acordeones y temas claro/oscuro.',
        pista: '<code>onClick={() =&gt; setVisible(!visible)}</code> y <code>type={visible ? \'text\' : \'password\'}</code>.',
        plantilla: `import { useState } from 'react';

function MostrarClave() {
  // estado booleano "visible"

  return (
    <div>
      <input type="password" placeholder="Contraseña" />
      <button>Mostrar</button>
    </div>
  );
}

export default MostrarClave;`,
        depurar: `import { useState } from 'react';

function MostrarClave() {
  const [visible, setVisible] = useState(false);

  return (
    <div>
      <input type={visible ? 'text' : 'password'} placeholder="Contraseña" />
      <button onClick={setVisible(!visible)}>
        {visible ? 'Ocultar' : 'Mostrar'}
      </button>
    </div>
  );
}

export default MostrarClave;`,
        solucion: `import { useState } from 'react';

function MostrarClave() {
  const [visible, setVisible] = useState(false);

  return (
    <div>
      <input type={visible ? 'text' : 'password'} placeholder="Contraseña" />
      <button type="button" onClick={() => setVisible(!visible)}>
        {visible ? 'Ocultar' : 'Mostrar'}
      </button>
    </div>
  );
}

export default MostrarClave;`,
        explicacion: {
          facil: '<p>Un interruptor: <code>!visible</code> invierte el valor (false → true → false). El tipo del input y el texto del botón se calculan a partir de ese valor.</p>',
          tecnica: '<p>Un solo booleano en el estado determina dos valores derivados (<code>type</code> y el texto del botón) mediante ternarios. No se guardan en estado aparte: se calculan en cada render, evitando inconsistencias.</p>',
          error: '<p><code>onClick={setVisible(!visible)}</code> llama al setter <strong>durante el render</strong>: eso provoca otro render, que lo vuelve a llamar... React lo detiene con <em>"Too many re-renders"</em>. Debe ser <code>onClick={() =&gt; setVisible(!visible)}</code>.</p>'
        },
        pruebas: [
          { desc: 'Inicia oculta: input password y botón "Mostrar"', fn: async (t) => {
            await t.render();
            t.expect(t.$('input') && t.$('input').type === 'password', 'Al iniciar, el input debe ser type="password".');
            t.expect(t.$('button') && t.text(t.$('button')) === 'Mostrar', 'Al iniciar, el botón debe decir "Mostrar".');
          } },
          { desc: 'Al hacer clic muestra la clave y el botón dice "Ocultar"', fn: async (t) => {
            await t.render();
            await t.click('button');
            t.expect(t.$('input').type === 'text', 'Después del clic el input debe ser type="text".');
            t.expect(t.text(t.$('button')) === 'Ocultar', 'Después del clic el botón debe decir "Ocultar".');
          } },
          { desc: 'Un segundo clic vuelve a ocultarla', fn: async (t) => {
            await t.render();
            await t.click('button'); await t.click('button');
            t.expect(t.$('input').type === 'password' && t.text(t.$('button')) === 'Mostrar', 'Tras dos clics debe volver a password / "Mostrar".');
          } }
        ]
      },
      {
        id: 'm7e3',
        corto: 'Input controlado',
        titulo: 'Formulario controlado con vista previa',
        componente: 'FormularioNombre',
        archivo: 'FormularioNombre.jsx',
        enunciado: '<p>Crea <code>FormularioNombre</code> con un estado <code>nombre</code> (texto vacío al inicio):</p><ul><li>Un <code>&lt;input&gt;</code> <strong>controlado</strong> (<code>value</code> + <code>onChange</code>).</li><li><code>&lt;p className="vista"&gt;</code> con <strong>Vista previa: {nombre}</strong>, o <strong>Vista previa: sin nombre</strong> si está vacío.</li><li>Un botón <strong>Limpiar</strong> que borre el nombre y esté <code>disabled</code> cuando el nombre esté vacío.</li></ul>',
        uso: '<FormularioNombre />',
        esperado: '[Ana______] Vista previa: Ana  [Limpiar]',
        react: 'Búsquedas en vivo, validación mientras se escribe y botones deshabilitados son posibles porque el valor del input vive en el estado.',
        pista: '<code>&lt;input value={nombre} onChange={(e) =&gt; setNombre(e.target.value)} /&gt;</code> · <code>disabled={nombre === \'\'}</code> · <code>{nombre || \'sin nombre\'}</code>.',
        plantilla: `import { useState } from 'react';

function FormularioNombre() {
  // estado "nombre"

  return (
    <div>
      <input placeholder="Tu nombre" />
      <p className="vista">Vista previa: sin nombre</p>
      <button>Limpiar</button>
    </div>
  );
}

export default FormularioNombre;`,
        depurar: `import { useState } from 'react';

function FormularioNombre() {
  const [nombre, setNombre] = useState('');

  return (
    <div>
      <input value={nombre} placeholder="Tu nombre" />
      <p className="vista">Vista previa: {nombre || 'sin nombre'}</p>
      <button onClick={() => setNombre('')}>Limpiar</button>
    </div>
  );
}

export default FormularioNombre;`,
        solucion: `import { useState } from 'react';

function FormularioNombre() {
  const [nombre, setNombre] = useState('');

  return (
    <div>
      <input
        value={nombre}
        onChange={(e) => setNombre(e.target.value)}
        placeholder="Tu nombre"
      />
      <p className="vista">Vista previa: {nombre || 'sin nombre'}</p>
      <button type="button" onClick={() => setNombre('')} disabled={nombre === ''}>
        Limpiar
      </button>
    </div>
  );
}

export default FormularioNombre;`,
        explicacion: {
          facil: '<p>Lo que escribes va al estado y el estado vuelve al input. Como React "sabe" el texto en todo momento, puede mostrar la vista previa y decidir si el botón Limpiar se puede usar.</p>',
          tecnica: '<p>Con <code>value</code>, React fuerza el valor del DOM en cada render. <code>onChange</code> recibe el evento sintético con <code>e.target.value</code> (el texto propuesto) y lo guarda; el re-render lo refleja. <code>disabled</code> y la vista previa son valores derivados del mismo estado.</p>',
          error: '<ol><li>Falta <code>onChange</code>: el input queda <strong>bloqueado</strong> porque siempre muestra <code>nombre</code>, que nunca cambia. React advierte en consola.</li><li>El botón no se deshabilita cuando el campo está vacío.</li></ol>'
        },
        pruebas: [
          { desc: 'Inicia con "Vista previa: sin nombre" y Limpiar deshabilitado', fn: async (t) => {
            await t.render();
            t.expect(t.$('p.vista') && t.text(t.$('p.vista')) === 'Vista previa: sin nombre', 'Al iniciar debe mostrar "Vista previa: sin nombre".');
            const b = t.byText('button', 'Limpiar');
            t.expect(b && b.disabled, 'Con el nombre vacío el botón "Limpiar" debe estar disabled.');
          } },
          { desc: 'Al escribir se actualiza el input y la vista previa', fn: async (t) => {
            await t.render();
            await t.type('input', 'Ana');
            t.expect(t.$('input').value === 'Ana', 'El input no conserva lo escrito. ¿Tiene value y onChange?');
            t.expect(t.text(t.$('p.vista')) === 'Vista previa: Ana', 'La vista previa debe decir "Vista previa: Ana".');
            t.expect(!t.byText('button', 'Limpiar').disabled, 'Con texto escrito, "Limpiar" debe habilitarse.');
          } },
          { desc: '"Limpiar" borra el input y la vista previa', fn: async (t) => {
            await t.render();
            await t.type('input', 'Luis');
            await t.click(t.byText('button', 'Limpiar'));
            t.expect(t.$('input').value === '' && t.text(t.$('p.vista')) === 'Vista previa: sin nombre', 'Después de limpiar, el input debe quedar vacío y la vista previa en "sin nombre".');
          } }
        ]
      },
      {
        id: 'm7e4',
        corto: 'Actualización funcional',
        titulo: 'Sumar 3 con actualizaciones funcionales',
        componente: 'ContadorTriple',
        archivo: 'ContadorTriple.jsx',
        enunciado: '<p>El botón <strong>+3</strong> llama tres veces al setter, pero el contador solo sube de 1 en 1. Corrige <code>ContadorTriple</code> para que cada clic sume <strong>3</strong> manteniendo las <strong>tres llamadas</strong> al setter, usando la <strong>forma funcional</strong>.</p><p>La cuenta se muestra en <code>&lt;p className="valor"&gt;</code>.</p>',
        uso: '<ContadorTriple />',
        esperado: '0 → clic → 3 → clic → 6',
        react: 'Cuando varias actualizaciones dependen del valor anterior (temporizadores, clics rápidos, eventos en lote) la forma funcional evita valores "atrasados".',
        pista: 'Cambia <code>setCuenta(cuenta + 1)</code> por <code>setCuenta((c) =&gt; c + 1)</code> en las tres líneas.',
        plantilla: `import { useState } from 'react';

function ContadorTriple() {
  const [cuenta, setCuenta] = useState(0);

  function sumarTres() {
    setCuenta(cuenta + 1);
    setCuenta(cuenta + 1);
    setCuenta(cuenta + 1);
  }

  return (
    <div>
      <p className="valor">{cuenta}</p>
      <button onClick={sumarTres}>+3</button>
    </div>
  );
}

export default ContadorTriple;`,
        depurar: `import { useState } from 'react';

function ContadorTriple() {
  const [cuenta, setCuenta] = useState(0);

  function sumarTres() {
    setCuenta(cuenta + 1);
    setCuenta(cuenta + 1);
    setCuenta(cuenta + 1);
  }

  return (
    <div>
      <p className="valor">{cuenta}</p>
      <button onClick={sumarTres}>+3</button>
    </div>
  );
}

export default ContadorTriple;`,
        solucion: `import { useState } from 'react';

function ContadorTriple() {
  const [cuenta, setCuenta] = useState(0);

  function sumarTres() {
    setCuenta((c) => c + 1);
    setCuenta((c) => c + 1);
    setCuenta((c) => c + 1);
  }

  return (
    <div>
      <p className="valor">{cuenta}</p>
      <button onClick={sumarTres}>+3</button>
    </div>
  );
}

export default ContadorTriple;`,
        explicacion: {
          facil: '<p>En lugar de decir "pon 1", le decimos a React "súmale uno a lo que tengas". Así cada una de las tres órdenes parte del resultado de la anterior: 0→1→2→3.</p>',
          tecnica: '<p>React encola las actualizaciones y las procesa en orden durante el siguiente render. Si el valor es una función, la ejecuta con el estado pendiente acumulado; si es un valor, simplemente lo reemplaza. Con <code>cuenta + 1</code> las tres colas contienen el valor 1 (calculado con el snapshot 0).</p>',
          error: '<p>Las tres líneas usan <code>cuenta</code> del snapshot actual (0), así que las tres piden el mismo valor: 1.</p>'
        },
        pruebas: [
          { desc: 'Un clic suma 3', fn: async (t) => {
            await t.render();
            await t.click(t.byText('button', '+3'));
            t.expect(t.text(t.$('p.valor')) === '3', 'Tras un clic se esperaba 3 y se ve ' + t.text(t.$('p.valor')) + '. Usa setCuenta((c) => c + 1).');
          } },
          { desc: 'Dos clics suman 6', fn: async (t) => {
            await t.render();
            const b = t.byText('button', '+3');
            await t.click(b); await t.click(b);
            t.expect(t.text(t.$('p.valor')) === '6', 'Tras dos clics se esperaba 6.');
          } },
          { desc: 'Mantiene tres llamadas con la forma funcional', fn: async (t) => {
            const llamadas = (t.source.match(/setCuenta\(\s*\(?\s*[\w$]+\s*\)?\s*=>/g) || []).length;
            t.expect(llamadas >= 3, 'El reto pide mantener las 3 llamadas usando la forma funcional setCuenta((c) => c + 1). Se encontraron ' + llamadas + '.');
          } }
        ]
      },
      {
        id: 'm7e5',
        corto: 'Lista inmutable',
        titulo: 'Lista de tareas: agregar y eliminar sin mutar',
        componente: 'ListaTareas',
        archivo: 'ListaTareas.jsx',
        enunciado: '<p>Crea <code>ListaTareas</code>:</p><ul><li>Un <code>&lt;form&gt;</code> con un <code>&lt;input&gt;</code> controlado y un botón <strong>Agregar</strong> (type submit).</li><li>Al enviar: evita la recarga, ignora textos vacíos, agrega <code>{ id, texto }</code> al estado <strong>sin mutar</strong> (spread) y limpia el input.</li><li>Un <code>&lt;ul&gt;</code> con un <code>&lt;li&gt;</code> por tarea que muestre el texto en un <code>&lt;span&gt;</code> y un botón <strong>Eliminar</strong> que la quite con <code>filter</code>.</li></ul>',
        uso: '<ListaTareas />',
        esperado: '[Estudiar JSX____] [Agregar]\n• Estudiar JSX [Eliminar]',
        react: 'Este es el CRUD mínimo de cualquier app: carrito de compras, lista de aprendices, inventario. Inmutabilidad + keys + formularios controlados juntos.',
        pista: 'Agregar: <code>setTareas([...tareas, { id: crypto.randomUUID(), texto: texto.trim() }])</code>. Eliminar: <code>setTareas(tareas.filter((t) =&gt; t.id !== id))</code>. Inicia el manejador con <code>e.preventDefault()</code>.',
        plantilla: `import { useState } from 'react';

function ListaTareas() {
  const [tareas, setTareas] = useState([]);
  const [texto, setTexto] = useState('');

  function agregar(e) {
    // 1. evita la recarga  2. ignora vacíos  3. agrega con spread  4. limpia
  }

  function eliminar(id) {
    // filtra la tarea con ese id
  }

  return (
    <div>
      <form onSubmit={agregar}>
        <input placeholder="Nueva tarea" />
        <button type="submit">Agregar</button>
      </form>
      <ul>
        {/* map de tareas con key, <span> y botón Eliminar */}
      </ul>
    </div>
  );
}

export default ListaTareas;`,
        depurar: `import { useState } from 'react';

function ListaTareas() {
  const [tareas, setTareas] = useState([]);
  const [texto, setTexto] = useState('');

  function agregar(e) {
    tareas.push({ id: tareas.length, texto });
    setTareas(tareas);
  }

  function eliminar(id) {
    setTareas(tareas.filter((t) => t.id !== id));
  }

  return (
    <div>
      <form onSubmit={agregar}>
        <input value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="Nueva tarea" />
        <button type="submit">Agregar</button>
      </form>
      <ul>
        {tareas.map((t) => (
          <li key={t.id}>
            <span>{t.texto}</span>
            <button onClick={() => eliminar(t.id)}>Eliminar</button>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default ListaTareas;`,
        solucion: `import { useState } from 'react';

function ListaTareas() {
  const [tareas, setTareas] = useState([]);
  const [texto, setTexto] = useState('');

  function agregar(e) {
    e.preventDefault();
    const limpio = texto.trim();
    if (limpio === '') return;

    setTareas([...tareas, { id: crypto.randomUUID(), texto: limpio }]);
    setTexto('');
  }

  function eliminar(id) {
    setTareas(tareas.filter((tarea) => tarea.id !== id));
  }

  return (
    <div>
      <form onSubmit={agregar}>
        <input
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          placeholder="Nueva tarea"
        />
        <button type="submit">Agregar</button>
      </form>
      <ul>
        {tareas.map((tarea) => (
          <li key={tarea.id}>
            <span>{tarea.texto}</span>
            <button type="button" onClick={() => eliminar(tarea.id)}>
              Eliminar
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default ListaTareas;`,
        explicacion: {
          facil: '<p>Para agregar hacemos una <strong>lista nueva</strong> con las tareas anteriores más la nueva; para eliminar, una lista nueva <strong>sin</strong> la tarea. Nunca tocamos la lista original: así React nota el cambio.</p>',
          tecnica: '<p><code>[...tareas, nueva]</code> y <code>filter</code> retornan nuevas referencias, por lo que <code>Object.is(anterior, nuevo)</code> es <code>false</code> y React re-renderiza. <code>crypto.randomUUID()</code> genera una key estable y única. <code>e.preventDefault()</code> cancela el envío nativo del formulario, que recargaría la SPA.</p>',
          error: '<ol><li><code>tareas.push(...)</code> + <code>setTareas(tareas)</code>: misma referencia → React no re-renderiza.</li><li>Falta <code>e.preventDefault()</code>: en tu app real la página se recarga.</li><li><code>id: tareas.length</code> puede repetirse tras eliminar → keys duplicadas.</li><li>No se limpia el input ni se ignoran los textos vacíos.</li></ol>'
        },
        pruebas: [
          { desc: 'Agrega tareas en orden y limpia el input', fn: async (t) => {
            await t.render();
            await t.type('input', 'Estudiar JSX');
            await t.click(t.byText('button', 'Agregar'));
            await t.type('input', 'Practicar props');
            await t.click(t.byText('button', 'Agregar'));
            const textos = t.$$('li span').map((s) => t.text(s));
            t.expect(textos.join('|') === 'Estudiar JSX|Practicar props', 'Se esperaban las tareas "Estudiar JSX" y "Practicar props" (en <span>). Se obtuvo: ' + (textos.join(', ') || 'ninguna') + '. ¿Creas un arreglo nuevo con spread?');
            t.expect(t.$('input').value === '', 'Después de agregar, el input debe quedar vacío.');
          } },
          { desc: 'Evita la recarga con e.preventDefault()', fn: async (t) => {
            await t.render();
            await t.type('input', 'Tarea');
            await t.click(t.byText('button', 'Agregar'));
            t.expect(t.enviosSinPrevenir() === 0, 'El formulario se envió sin e.preventDefault(): en tu app real la página se recargaría.');
          } },
          { desc: 'Ignora textos vacíos o solo espacios', fn: async (t) => {
            await t.render();
            await t.type('input', '   ');
            await t.click(t.byText('button', 'Agregar'));
            t.expect(t.$$('li').length === 0, 'No se deben agregar tareas vacías.');
          } },
          { desc: '"Eliminar" quita solo la tarea correspondiente', fn: async (t) => {
            await t.render();
            await t.type('input', 'Uno'); await t.click(t.byText('button', 'Agregar'));
            await t.type('input', 'Dos'); await t.click(t.byText('button', 'Agregar'));
            await t.click(t.$$('li button')[0]);
            const textos = t.$$('li span').map((s) => t.text(s));
            t.expect(textos.join('|') === 'Dos', 'Al eliminar "Uno" debería quedar solo "Dos". Quedó: ' + (textos.join(', ') || 'nada') + '.');
          } },
          { desc: 'No usa push (inmutabilidad)', fn: async (t) => {
            t.expect(!/\.push\s*\(/.test(t.source), 'No uses .push() sobre el estado: crea un arreglo nuevo con [...tareas, nueva].');
          } }
        ]
      }
    ]
  }
});
