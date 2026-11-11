/*
 * Runtime del laboratorio React · ADSO 3314621
 * ------------------------------------------------------------
 * Corre dentro de un iframe aislado. Recibe código JSX desde la página
 * principal (postMessage), lo compila con Babel, lo ejecuta con React 18
 * y devuelve: vista previa, consola, errores traducidos y resultados de
 * las pruebas automáticas de los laboratorios.
 */
(function () {
  'use strict';

  var send = function (msg) {
    msg.__adso = true;
    window.parent.postMessage(msg, '*');
  };

  if (typeof React === 'undefined' || typeof ReactDOM === 'undefined' || typeof Babel === 'undefined') {
    send({ type: 'fatal', message: 'No se pudieron cargar React o Babel desde la CDN. Revisa tu conexión a Internet y recarga la página.' });
    return;
  }

  var h = React.createElement;

  // ------------------------------------------------------------------
  // 1. Consola: reenvía console.* a la página principal
  // ------------------------------------------------------------------
  var silent = false;      // durante las pruebas no se reenvía la consola
  var capture = null;      // arreglo donde se capturan mensajes en pruebas

  function serialize(v) {
    if (typeof v === 'string') return v;
    if (v === undefined) return 'undefined';
    if (typeof v === 'function') return 'ƒ ' + (v.name || 'anónima') + '()';
    if (v instanceof Error) return v.name + ': ' + v.message;
    if (v && v.$$typeof) return '<' + (typeof v.type === 'string' ? v.type : (v.type && v.type.name) || 'Componente') + ' /> (elemento de React)';
    try {
      var seen = [];
      return JSON.stringify(v, function (k, val) {
        if (typeof val === 'object' && val !== null) {
          if (seen.indexOf(val) !== -1) return '[Circular]';
          seen.push(val);
        }
        if (typeof val === 'function') return 'ƒ ' + (val.name || '') + '()';
        if (val === undefined) return 'undefined';
        return val;
      }, 2);
    } catch (e) { return String(v); }
  }

  function format(args) {
    args = Array.prototype.slice.call(args);
    if (typeof args[0] === 'string' && /%[sdoifc]/.test(args[0])) {
      var first = args.shift();
      first = first.replace(/%[sdoifc]/g, function (tok) {
        if (!args.length) return tok;
        var a = args.shift();
        return tok === '%c' ? '' : serialize(a);
      });
      args.unshift(first);
    }
    return args.map(serialize).join(' ');
  }

  var IGNORAR = [/^The above error occurred/, /^Consider adding an error boundary/, /Download the React DevTools/, /cdn\.tailwindcss\.com should not be used in production/];

  ['log', 'info', 'warn', 'error'].forEach(function (level) {
    var original = console[level].bind(console);
    console[level] = function () {
      original.apply(null, arguments);
      var text = format(arguments);
      if (IGNORAR.some(function (re) { return re.test(text); })) return;
      // Las advertencias de React traen la pila de componentes: se recorta.
      var corto = text.split('\n    at ')[0].slice(0, 600);
      if (capture) capture.push({ level: level, text: corto });
      if (!silent) send({ type: 'log', level: level, text: corto });
    };
  });

  // Un <form> enviado sin e.preventDefault() recargaría el iframe. Se evita,
  // pero se avisa al aprendiz: en su app real la página SÍ se recargaría.
  var enviosSinPrevenir = 0;
  window.addEventListener('submit', function (ev) {
    if (!ev.defaultPrevented) {
      ev.preventDefault();
      enviosSinPrevenir++;
      console.warn('⚠️ El formulario se envió sin e.preventDefault(). En tu app real la página se recargaría y perderías el estado. Agrega e.preventDefault() al inicio del manejador onSubmit.');
    }
  });

  window.alert = function (m) { console.info('🔔 alert(): ' + serialize(m)); };
  window.confirm = function (m) { console.info('🔔 confirm(): ' + serialize(m) + ' → se responde true en el laboratorio'); return true; };
  window.prompt = function (m) { console.info('🔔 prompt(): ' + serialize(m) + ' → se responde "" en el laboratorio'); return ''; };

  var lastBoundaryError = null;
  window.addEventListener('error', function (ev) {
    var err = ev.error;
    var text = (err && err.message) || ev.message || 'Error desconocido';
    var destino = capture;
    var callado = silent;
    // React (modo desarrollo) emite el evento antes de que el Error Boundary
    // lo capture: se espera un turno para no duplicar el mensaje.
    setTimeout(function () {
      if (err && err === lastBoundaryError) return;
      if (destino) destino.push({ level: 'error', text: text });
      if (!callado) send({ type: 'log', level: 'error', text: '💥 ' + text + traducir(text).sufijo });
    }, 0);
  });
  window.addEventListener('unhandledrejection', function (ev) {
    var text = (ev.reason && ev.reason.message) || String(ev.reason);
    if (!silent) send({ type: 'log', level: 'error', text: '💥 Promesa rechazada sin catch: ' + text });
  });

  // ------------------------------------------------------------------
  // 2. API simulada para los laboratorios de datos (fetch a /api/...)
  // ------------------------------------------------------------------
  var CURSOS = [
    { id: 1, nombre: 'React desde cero', horas: 40 },
    { id: 2, nombre: 'Vite y herramientas modernas', horas: 20 },
    { id: 3, nombre: 'Hooks esenciales', horas: 30 }
  ];
  var api = { fallar: false, demora: 300, llamadas: 0 };
  window.api = api;
  var fetchReal = window.fetch ? window.fetch.bind(window) : null;
  window.fetch = function (url, opciones) {
    var ruta = String(url && url.url ? url.url : url);
    if (/^\/?api\//.test(ruta) || /^https:\/\/api\.adso\.dev\//.test(ruta)) {
      api.llamadas++;
      var falla = api.fallar;
      return new Promise(function (resolve) {
        setTimeout(function () {
          var cuerpo, estado;
          if (falla) { estado = 500; cuerpo = { success: false, statusCode: 500, message: 'Servidor no disponible' }; }
          else if (/cursos/.test(ruta)) { estado = 200; cuerpo = CURSOS; }
          else { estado = 404; cuerpo = { success: false, statusCode: 404, message: 'Recurso no encontrado' }; }
          resolve(new Response(JSON.stringify(cuerpo), { status: estado, headers: { 'Content-Type': 'application/json' } }));
        }, api.demora);
      });
    }
    if (!fetchReal) return Promise.reject(new Error('fetch no disponible'));
    return fetchReal(url, opciones);
  };

  // ------------------------------------------------------------------
  // 3. Traducción pedagógica de errores frecuentes
  // ------------------------------------------------------------------
  var PISTAS = [
    [/Adjacent JSX elements must be wrapped/i, 'JSX exige UN solo elemento padre. Envuelve todo en un <div> o en un Fragment <>...</>.'],
    [/Expected corresponding JSX closing tag for <(\w+)>/i, 'Hay una etiqueta abierta sin su cierre correcto. Revisa que cada <etiqueta> tenga su </etiqueta> en el orden correcto.'],
    [/Unterminated JSX contents/i, 'Una etiqueta quedó sin cerrar. En JSX las etiquetas vacías se autocierran: <img />, <input />, <br />.'],
    [/Invalid DOM property `class`/i, 'En JSX se escribe className en lugar de class (class es palabra reservada de JavaScript).'],
    [/Invalid DOM property `for`/i, 'En JSX se escribe htmlFor en lugar de for en las etiquetas <label>.'],
    [/Invalid DOM property `(\w+)`. Did you mean `(\w+)`/i, 'Los atributos en JSX van en camelCase. Usa el nombre que sugiere React.'],
    [/The `style` prop expects a mapping/i, 'style recibe un OBJETO de JavaScript, no un texto: style={{ color: \'red\', fontWeight: \'bold\' }}.'],
    [/Invalid event handler property `on(\w+)`/i, 'Los eventos en JSX van en camelCase: onClick, onChange, onSubmit.'],
    [/Each child in a list should have a unique "key"/i, 'Cada elemento generado con .map() necesita una prop key única y estable, por ejemplo key={item.id}.'],
    [/Encountered two children with the same key/i, 'Dos elementos tienen la misma key. Usa un identificador único (id) en lugar de valores repetidos.'],
    [/Objects are not valid as a React child/i, 'Intentaste mostrar un objeto completo en JSX. Muestra una propiedad (curso.nombre) o conviértelo con JSON.stringify().'],
    [/Too many re-renders/i, 'Se está actualizando el estado durante el render. Probablemente escribiste onClick={fn()} en lugar de onClick={fn} o onClick={() => fn()}.'],
    [/Rendered (more|fewer) hooks than/i, 'Los Hooks deben llamarse siempre en el mismo orden: nunca dentro de if, for o funciones anidadas.'],
    [/Invalid hook call/i, 'Los Hooks solo se pueden llamar dentro del cuerpo de un componente (o de otro Hook), en el nivel superior.'],
    [/(\w+) is not defined/, 'Estás usando algo que no existe en este archivo. Revisa mayúsculas/minúsculas, que lo hayas declarado o importado (ej. import { useState } from \'react\').'],
    [/Cannot read properties of (undefined|null)/i, 'Intentas leer una propiedad de algo que es undefined/null. Revisa que la prop llegue o usa encadenamiento opcional (?.).'],
    [/is not a function/i, 'Estás llamando como función algo que no lo es. Revisa el nombre de la función, del setter (setX) o del método.'],
    [/Element type is invalid/i, 'React recibió algo que no es un componente. Revisa los export/import y que el componente retorne JSX.'],
    [/Nothing was returned from render|returned undefined/i, 'El componente no tiene return. Todo componente debe retornar JSX (o null).'],
    [/A component is changing an uncontrolled input to be controlled/i, 'El input pasó de no controlado a controlado. Inicializa el estado con "" en lugar de undefined.'],
    [/You provided a `value` prop to a form field without an `onChange`/i, 'Un input con value necesita onChange para poder escribir en él (input controlado).'],
    [/Unexpected token/i, 'Hay un error de sintaxis: revisa llaves { }, paréntesis ( ), comas y que el JSX esté bien formado.'],
    [/Missing semicolon|Unexpected keyword/i, 'Revisa la sintaxis de la línea indicada. Recuerda que dentro de {} solo van expresiones, no if ni for.'],
    [/Unexpected reserved word 'await'/i, 'await solo funciona dentro de funciones async.'],
    [/Assignment to constant variable/i, 'Intentas reasignar una constante. Para cambiar datos en pantalla usa el setter de useState.'],
    [/object is not extensible|read only|Cannot assign to read only property/i, 'Estás mutando un objeto congelado (props o estado). En React se crean copias nuevas con spread (...).']
  ];

  function traducir(mensaje) {
    for (var i = 0; i < PISTAS.length; i++) {
      if (PISTAS[i][0].test(mensaje)) return { pista: PISTAS[i][1], sufijo: '\n💡 ' + PISTAS[i][1] };
    }
    return { pista: null, sufijo: '' };
  }

  function amigable(err) {
    var msg = (err && err.message) ? String(err.message) : String(err);
    var linea = null;
    if (err && err.loc) linea = err.loc.line;
    // Babel incluye un "code frame" muy largo: se conserva solo la primera línea.
    var primera = msg.split('\n')[0].replace(/^\/?App\.jsx:\s*/, '');
    return { message: primera, line: linea, pista: traducir(msg).pista };
  }

  // ------------------------------------------------------------------
  // 4. Compilación y evaluación del código del aprendiz
  // ------------------------------------------------------------------
  // Plugin de Babel: inserta un vigilante en cada ciclo para cortar bucles
  // infinitos (más de 1,5 s) antes de que congelen la pestaña del navegador.
  function protectorDeCiclos(babel) {
    var t = babel.types;
    function proteger(path) {
      if (path.node.__vigilado) return;
      path.node.__vigilado = true;
      var inicio = path.scope.generateUidIdentifier('inicioCiclo');
      path.insertBefore(t.variableDeclaration('var', [
        t.variableDeclarator(inicio, t.callExpression(t.memberExpression(t.identifier('Date'), t.identifier('now')), []))
      ]));
      var vigia = t.expressionStatement(t.callExpression(t.identifier('__vigilarCiclo'), [inicio]));
      var cuerpo = path.get('body');
      if (cuerpo.isBlockStatement()) cuerpo.unshiftContainer('body', vigia);
      else cuerpo.replaceWith(t.blockStatement([vigia, cuerpo.node]));
    }
    return {
      visitor: {
        WhileStatement: proteger, DoWhileStatement: proteger, ForStatement: proteger,
        ForInStatement: proteger, ForOfStatement: proteger
      }
    };
  }

  function vigilarCiclo(inicio) {
    if (Date.now() - inicio > 1500) {
      throw new Error('Ciclo infinito detectado: un while/for lleva más de 1,5 s ejecutándose. Revisa la condición de salida del ciclo.');
    }
  }

  function compilarParaEjecutar(code) {
    return Babel.transform(code, {
      filename: 'App.jsx',
      sourceType: 'module',
      retainLines: true,
      presets: [['react', { runtime: 'classic' }]],
      plugins: [protectorDeCiclos, 'transform-modules-commonjs']
    }).code;
  }

  function compilarParaMostrar(code, runtime) {
    return Babel.transform(code, {
      filename: 'App.jsx',
      sourceType: 'module',
      presets: [['react', { runtime: runtime === 'automatic' ? 'automatic' : 'classic' }]]
    }).code;
  }

  var PIXEL = 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64"><rect width="64" height="64" rx="14" fill="#EAF6E5"/><text x="32" y="40" font-size="26" text-anchor="middle">🖼️</text></svg>');

  function requireShim(nombre) {
    if (nombre === 'react') return React;
    if (nombre === 'react-dom' || nombre === 'react-dom/client') return ReactDOM;
    if (/\.(css|scss|sass|less)$/.test(nombre)) {
      return { __esModule: true, default: {} };
    }
    if (/\.(svg|png|jpe?g|gif|webp|avif)$/.test(nombre)) {
      return { __esModule: true, default: PIXEL };
    }
    throw new Error('No se puede importar "' + nombre + '" en el laboratorio: aquí todo el código vive en un solo archivo. En tu proyecto Vite sí podrás importar otros archivos.');
  }

  function nombresDeclarados(src) {
    var re = /(?:^|[\s;(){}])(?:function\*?|const|let|var|class)\s+([A-Z][A-Za-z0-9_$]*)/g;
    var set = {}; var m;
    while ((m = re.exec(src))) set[m[1]] = true;
    return Object.keys(set);
  }

  function evaluar(code) {
    var compilado = compilarParaEjecutar(code);
    var nombres = nombresDeclarados(code);
    var exportsObj = {};
    var moduleObj = { exports: exportsObj };
    var retorno = '\n;return {' + nombres.map(function (n) {
      return JSON.stringify(n) + ': (typeof ' + n + ' !== "undefined" ? ' + n + ' : undefined)';
    }).join(',') + '};';
    /* eslint-disable no-new-func */
    var fn = new Function('React', 'ReactDOM', 'require', 'exports', 'module', 'api', '__vigilarCiclo', compilado + retorno);
    var scope = fn(React, ReactDOM, requireShim, exportsObj, moduleObj, api, vigilarCiclo) || {};
    return { scope: scope, exports: moduleObj.exports, nombres: nombres, source: code };
  }

  function elegirComponente(mod, entrada) {
    if (entrada && typeof mod.scope[entrada] === 'function') return mod.scope[entrada];
    if (typeof mod.scope.App === 'function') return mod.scope.App;
    if (typeof mod.exports.default === 'function') return mod.exports.default;
    var candidatos = mod.nombres.filter(function (n) { return typeof mod.scope[n] === 'function'; });
    return candidatos.length ? mod.scope[candidatos[candidatos.length - 1]] : null;
  }

  // ------------------------------------------------------------------
  // 5. Error boundary: atrapa errores de render y los muestra amigables
  // ------------------------------------------------------------------
  function Boundary(props) {
    React.Component.call(this, props);
    this.state = { error: null };
  }
  Boundary.prototype = Object.create(React.Component.prototype);
  Boundary.prototype.constructor = Boundary;
  Boundary.getDerivedStateFromError = function (error) { return { error: error }; };
  Boundary.prototype.componentDidCatch = function (error) {
    lastBoundaryError = error;
    if (this.props.onError) this.props.onError(error);
  };
  Boundary.prototype.render = function () {
    if (this.state.error) {
      var t = amigable(this.state.error);
      return h('div', { className: '__adso-error' }, '⚠️ Error al renderizar: ' + t.message + (t.pista ? '\n\n💡 ' + t.pista : ''));
    }
    return this.props.children;
  };

  // ------------------------------------------------------------------
  // 6. Vista previa (playground y laboratorios)
  // ------------------------------------------------------------------
  var previewRoot = null;

  function ejecutarVistaPrevia(id, code, entrada) {
    var el = document.getElementById('preview');
    try {
      api.fallar = false;
      var mod = evaluar(code);
      var Comp = elegirComponente(mod, entrada);
      if (!Comp) throw new Error('No encontré ningún componente para mostrar. Declara, por ejemplo: function App() { return (<h1>Hola</h1>); }');
      if (previewRoot) { previewRoot.unmount(); previewRoot = null; }
      el.innerHTML = '';
      previewRoot = ReactDOM.createRoot(el);
      var errorRender = null;
      ReactDOM.flushSync(function () {
        previewRoot.render(h(React.StrictMode, null, h(Boundary, { onError: function (e) { errorRender = e; } }, h(Comp))));
      });
      send({ type: 'result', id: id, ok: !errorRender, error: errorRender ? amigable(errorRender) : null });
    } catch (e) {
      if (previewRoot) { previewRoot.unmount(); previewRoot = null; }
      var t = amigable(e);
      el.innerHTML = '';
      var box = document.createElement('div');
      box.className = '__adso-error';
      box.textContent = '⚠️ ' + (t.line ? 'Línea ' + t.line + ': ' : '') + t.message + (t.pista ? '\n\n💡 ' + t.pista : '');
      el.appendChild(box);
      send({ type: 'result', id: id, ok: false, error: t });
    }
  }

  // ------------------------------------------------------------------
  // 7. Motor de pruebas automáticas de los laboratorios
  // ------------------------------------------------------------------
  function esperar(ms) { return new Promise(function (r) { setTimeout(r, ms || 0); }); }

  function conTiempoLimite(promesa, ms) {
    return new Promise(function (resolve, reject) {
      var t = setTimeout(function () { reject(new Error('La prueba tardó más de ' + (ms / 1000) + ' s. ¿Falta actualizar el estado o hay un ciclo infinito?')); }, ms);
      promesa.then(function (v) { clearTimeout(t); resolve(v); }, function (e) { clearTimeout(t); reject(e); });
    });
  }

  function crearHerramientas(mod, entradaPorDefecto) {
    var area = document.getElementById('test-area');
    var container = document.createElement('div');
    area.appendChild(container);
    var root = null;
    var ultimo = { nombre: entradaPorDefecto, hijos: [] };
    var restauradores = [];
    var warnings = [];
    enviosSinPrevenir = 0;
    api.fallar = false; api.demora = 300; api.llamadas = 0;

    function obtener(nombre) {
      var C = mod.scope[nombre] || (nombre === 'default' ? mod.exports.default : undefined);
      if (typeof C !== 'function') {
        throw new Error('No encontré el componente "' + nombre + '". Revisa que esté declarado con ese nombre exacto (PascalCase) en tu código.');
      }
      return C;
    }

    function resolver(objetivo) {
      if (typeof objetivo === 'string') {
        var el = container.querySelector(objetivo);
        if (!el) throw new Error('No encontré el elemento "' + objetivo + '" en lo que renderiza tu componente.');
        return el;
      }
      if (!objetivo) throw new Error('El elemento que se intentó usar no existe en el render.');
      return objetivo;
    }

    var t = {
      h: h,
      React: React,
      source: mod.source,
      warnings: warnings,
      container: container,
      api: api,
      render: function (nombre, props) {
        var hijos = Array.prototype.slice.call(arguments, 2);
        nombre = nombre || entradaPorDefecto;
        ultimo = { nombre: nombre, hijos: hijos };
        var C = obtener(nombre);
        if (!root) root = ReactDOM.createRoot(container);
        var errorRender = null;
        ReactDOM.flushSync(function () {
          root.render(h(React.StrictMode, null, h(Boundary, { onError: function (e) { errorRender = e; } }, h.apply(null, [C, props || {}].concat(hijos)))));
        });
        return esperar(0).then(function () {
          if (errorRender) {
            var a = amigable(errorRender);
            throw new Error('Tu componente falló al renderizar: ' + a.message + (a.pista ? ' — ' + a.pista : ''));
          }
          return container;
        });
      },
      rerender: function (props) {
        return t.render.apply(null, [ultimo.nombre, props || {}].concat(ultimo.hijos));
      },
      unmount: function () { if (root) { root.unmount(); root = null; } },
      $: function (s) { return container.querySelector(s); },
      $$: function (s) { return Array.prototype.slice.call(container.querySelectorAll(s)); },
      text: function (el) { return ((el || container).textContent || '').replace(/\s+/g, ' ').trim(); },
      byText: function (selector, texto) {
        var lista = Array.prototype.slice.call(container.querySelectorAll(selector));
        var buscado = String(texto).toLowerCase();
        return lista.find(function (el) { return (el.textContent || '').toLowerCase().indexOf(buscado) !== -1; }) || null;
      },
      click: function (objetivo) {
        var el = resolver(objetivo);
        el.click();
        return esperar(0);
      },
      type: function (objetivo, valor) {
        var el = resolver(objetivo);
        var proto = el.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype : (el.tagName === 'SELECT' ? HTMLSelectElement.prototype : HTMLInputElement.prototype);
        Object.getOwnPropertyDescriptor(proto, 'value').set.call(el, valor);
        el.dispatchEvent(new Event(el.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
        return esperar(0);
      },
      submit: function (objetivo) {
        var el = resolver(objetivo || 'form');
        el.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
        return esperar(0);
      },
      wait: esperar,
      expect: function (condicion, mensaje) { if (!condicion) throw new Error(mensaje); },
      enviosSinPrevenir: function () { return enviosSinPrevenir; },
      hasWarning: function (re) { return warnings.some(function (w) { return re.test(w.text); }); },
      fn: function () {
        var f = function () { f.calls.push(Array.prototype.slice.call(arguments)); };
        f.calls = [];
        return f;
      },
      spyOn: function (obj, metodo) {
        var original = obj[metodo];
        var spy = { calls: [] };
        obj[metodo] = function () {
          spy.calls.push(Array.prototype.slice.call(arguments));
          return original.apply(this, arguments);
        };
        restauradores.push(function () { obj[metodo] = original; });
        return spy;
      },
      limpiar: function () {
        t.unmount();
        container.remove();
        restauradores.forEach(function (r) { r(); });
        api.fallar = false; api.demora = 300; api.llamadas = 0;
      }
    };
    return t;
  }

  function ejecutarPruebas(id, code, pruebas, entrada) {
    silent = true;
    var mod;
    try {
      api.fallar = false;
      mod = evaluar(code);
    } catch (e) {
      silent = false;
      send({ type: 'result', id: id, ok: false, error: amigable(e), results: [] });
      return;
    }
    var resultados = [];
    var i = 0;
    function siguiente() {
      if (i >= pruebas.length) {
        silent = false;
        send({ type: 'result', id: id, ok: resultados.every(function (r) { return r.ok; }), results: resultados });
        return;
      }
      var prueba = pruebas[i++];
      var t = crearHerramientas(mod, entrada);
      capture = t.warnings;
      var p;
      try {
        var fn = (0, eval)('(' + prueba.src + ')');
        p = conTiempoLimite(Promise.resolve().then(function () { return fn(t); }), 5000);
      } catch (e) { p = Promise.reject(e); }
      p.then(function () {
        resultados.push({ desc: prueba.desc, ok: true });
      }, function (e) {
        var a = amigable(e);
        resultados.push({ desc: prueba.desc, ok: false, error: a.message, pista: a.pista });
      }).then(function () {
        capture = null;
        try { t.limpiar(); } catch (e) { /* noop */ }
        siguiente();
      });
    }
    siguiente();
  }

  // ------------------------------------------------------------------
  // 8. Altura automática del iframe
  // ------------------------------------------------------------------
  if (typeof ResizeObserver !== 'undefined') {
    var ultimaAltura = 0;
    new ResizeObserver(function () {
      var alto = Math.ceil(document.getElementById('preview').getBoundingClientRect().height);
      if (Math.abs(alto - ultimaAltura) > 2) {
        ultimaAltura = alto;
        send({ type: 'height', height: alto });
      }
    }).observe(document.getElementById('preview'));
  }

  // ------------------------------------------------------------------
  // 9. Canal de mensajes con la página principal
  // ------------------------------------------------------------------
  window.addEventListener('message', function (ev) {
    var msg = ev.data;
    if (!msg || !msg.__adso || ev.source !== window.parent) return;
    if (msg.type === 'run') {
      ejecutarVistaPrevia(msg.id, msg.code, msg.entry);
    } else if (msg.type === 'test') {
      ejecutarPruebas(msg.id, msg.code, msg.tests || [], msg.entry);
    } else if (msg.type === 'compile') {
      try {
        send({ type: 'result', id: msg.id, ok: true, compiled: compilarParaMostrar(msg.code, msg.runtime) });
      } catch (e) {
        send({ type: 'result', id: msg.id, ok: false, error: amigable(e) });
      }
    }
  });

  send({ type: 'ready' });
})();
