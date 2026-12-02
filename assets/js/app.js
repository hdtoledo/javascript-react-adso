/*
 * Laboratorio Interactivo React + Vite · SENA ADSO 3314621
 * =============================================================
 * Motor de la presentación. El contenido (módulos, slides, retos y
 * laboratorios) vive en assets/js/curso/*.js y se registra en
 * window.CURSO_MODULOS. Este archivo solo sabe "dibujar" ese contenido.
 *
 * Contrato de un módulo:
 *   { id, num, titulo, corto, icono, color, descripcion, objetivos[], slides[], lab }
 * Contrato de una slide de teoría:
 *   { id, titulo, subtitulo, conceptos:{titulo, items[]}, pasos[], comparar, widgets[], nota }
 * Contrato de un laboratorio:
 *   { id, titulo, descripcion, ejercicios[] }  → retos de código con pruebas
 *   { id, titulo, descripcion, widgets[] }     → retos de quiz / terminal
 */
(function () {
  'use strict';

  const STORAGE_KEY = 'adso_3314621_react_vite_lab_v1';
  const FICHA = '3314621';
  const TODOS_MODULOS = (window.CURSO_MODULOS || []).slice().sort((a, b) => a.num - b.num);
  const SESIONES = (window.CURSO_SESIONES || []).slice().sort((a, b) => a.orden - b.orden);
  const modulosDe = (sesionId) => TODOS_MODULOS.filter((m) => (m.sesion || 'react') === sesionId);
  // Estado de la sesión activa (se reconstruye en cargarSesion)
  let SESION = null;
  let MODULOS = [];

  // ================================================================
  // Utilidades
  // ================================================================
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const limpiar = (s) => String(s || '').replace(/^\n+/, '').replace(/\s+$/, '');
  let uidSeq = 0;
  const uid = (p = 'w') => `${p}-${++uidSeq}`;
  const debounce = (fn, ms) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };
  const lista = (x) => (Array.isArray(x) ? x : x ? [x] : []);
  const textoPlano = (html) => { const d = document.createElement('div'); d.innerHTML = String(html); return d.textContent; };

  // ================================================================
  // Estado persistente (localStorage con tolerancia a fallos)
  // ================================================================
  const Store = {
    data: { completados: {}, codigo: {}, pasos: {}, checklist: {}, labSel: {}, aprendiz: '', ultima: 1, ultimas: {}, sesionActiva: '' },
    load() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) this.data = Object.assign(this.data, JSON.parse(raw));
        if (!this.data.ultimas || typeof this.data.ultimas !== 'object') this.data.ultimas = {};
        if (this.data.ultima > 1 && !this.data.ultimas.react) this.data.ultimas.react = this.data.ultima;
      } catch (e) { console.warn('No se pudo leer el progreso guardado:', e); }
    },
    save: debounce(function () {
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(Store.data)); } catch (e) { /* modo privado */ }
    }, 250),
    complete(id, info = {}) {
      const ya = !!this.data.completados[id];
      this.data.completados[id] = Object.assign({ fecha: new Date().toISOString() }, this.data.completados[id], info);
      this.save();
      actualizarMarcadores();
      return !ya;
    },
    done(id) { return !!this.data.completados[id]; }
  };

  // ================================================================
  // Construcción de la secuencia de slides y del registro de progreso
  // ================================================================
  let SLIDES = [];
  let ITEMS = [];          // elementos evaluables (quiz, terminal, ejercicios)
  let EJERCICIOS = [];     // ejercicios de código (para el centro de soluciones)
  let TOTAL = 0;

  function registrarWidgets(widgets, modulo, slideTitulo, destino) {
    lista(widgets).forEach((w) => {
      if ((w.tipo === 'quiz' || w.tipo === 'terminal') && w.id) {
        destino.push({ id: w.id, tipo: w.tipo, titulo: w.titulo || slideTitulo, modulo });
      }
    });
  }

  function construirSesion(sesionId) {
    const slides = []; const items = []; const ejercicios = [];
    const mods = modulosDe(sesionId);
    mods.forEach((m, i) => { m.orden = i + 1; });
    slides.push({ tipo: 'portada', id: 'portada', titulo: 'Portada y ruta de aprendizaje' });
    mods.forEach((m) => {
      m.slides.forEach((s) => {
        slides.push(Object.assign({ tipo: 'teoria', modulo: m }, s));
        registrarWidgets(s.widgets, m, s.titulo, items);
      });
      if (m.lab) {
        slides.push(Object.assign({ tipo: 'lab', modulo: m }, m.lab));
        registrarWidgets(m.lab.widgets, m, m.lab.titulo, items);
        lista(m.lab.ejercicios).forEach((ex, i) => {
          const item = { id: ex.id, tipo: 'codigo', titulo: ex.titulo, modulo: m, lab: m.lab, indice: i, ex };
          items.push(item);
          ejercicios.push(item);
        });
      }
    });
    slides.push({ tipo: 'cierre', id: 'cierre', titulo: 'Cierre, evidencia y siguientes pasos' });
    slides.forEach((s, i) => { s.n = i + 1; });
    return { mods, slides, items, ejercicios };
  }

  // Estadísticas de cada sesión para el hub (sin activarla)
  SESIONES.forEach((se) => {
    const c = construirSesion(se.id);
    se.stats = {
      lecciones: c.mods.length,
      slides: c.slides.filter((x) => x.tipo === 'teoria').length,
      retos: c.items.length,
      ejercicios: c.ejercicios.length,
      ids: c.items.map((it) => it.id),
      items: c.items,
      ejercicios: c.ejercicios,
      modulos: c.mods
    };
  });

  function cargarSesion(sesionId) {
    SESION = SESIONES.find((x) => x.id === sesionId) || null;
    if (!SESION) { SLIDES = []; ITEMS = []; EJERCICIOS = []; MODULOS = []; TOTAL = 0; return false; }
    const c = construirSesion(SESION.id);
    MODULOS = c.mods; SLIDES = c.slides; ITEMS = c.items; EJERCICIOS = c.ejercicios; TOTAL = SLIDES.length;
    return true;
  }

  // Los módulos nuevos usan el nombre de un icono Lucide; los antiguos, un emoji.
  const etiquetaUnidad = () => (SESION && SESION.unidad) || 'Módulo';
  const iconoMod = (m, cls = 'w-3.5 h-3.5') => (/^[a-z][a-z0-9-]*$/.test(m.icono || '') ? `<i data-lucide="${m.icono}" class="${cls} inline-block align-[-2px]"></i>` : esc(m.icono || ''));
  const slideDeLab = (labId) => SLIDES.find((s) => s.tipo === 'lab' && s.id === labId);
  const primeraDeModulo = (m) => SLIDES.find((s) => s.modulo === m);

  // ================================================================
  // Resaltado de sintaxis liviano (JS / JSX / HTML / CSS / bash)
  // ================================================================
  const KW = new Set('import from export default function return const let var if else for of in new class extends async await try catch finally throw true false null undefined typeof while switch case break continue this'.split(' '));
  const TOKEN_RE = /(\/\/[^\n]*|\/\*[\s\S]*?\*\/|<!--[\s\S]*?-->)|(`(?:[^`\\]|\\[\s\S])*`|"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*')|(=>|===|!==|&&|\|\||\?\?|\?\.)|(<\/?[A-Za-z][\w.:-]*|\/?>)|([A-Za-z_$][\w$]*)|(\b\d+(?:\.\d+)?\b)/g;

  function tokens(code, lang) {
    const out = [];
    if (lang === 'bash' || lang === 'text' || lang === 'env') {
      code.split('\n').forEach((line, i) => {
        if (i) out.push({ t: '\n' });
        if (/^\s*#/.test(line)) out.push({ t: line, c: 'tk-c' });
        else if (lang === 'env' && line.includes('=')) {
          const k = line.indexOf('=');
          out.push({ t: line.slice(0, k), c: 'tk-h' }, { t: '=', c: 'tk-o' }, { t: line.slice(k + 1), c: 'tk-s' });
        } else if (lang === 'bash') {
          const m = line.match(/^(\s*)(\S+)(.*)$/);
          if (m) out.push({ t: m[1] }, { t: m[2], c: 'tk-t' }, { t: m[3] });
          else out.push({ t: line });
        } else out.push({ t: line });
      });
      return out;
    }
    let last = 0; let m;
    TOKEN_RE.lastIndex = 0;
    while ((m = TOKEN_RE.exec(code))) {
      if (m.index > last) out.push({ t: code.slice(last, m.index) });
      const [txt, com, str, op, tag, ident, num] = m;
      if (com) out.push({ t: txt, c: 'tk-c' });
      else if (str) out.push({ t: txt, c: 'tk-s' });
      else if (op) out.push({ t: txt, c: 'tk-o' });
      else if (tag) out.push({ t: txt, c: /^<\/?[A-Z]/.test(txt) ? 'tk-p' : 'tk-t' });
      else if (ident) {
        let c = null;
        if (KW.has(ident)) c = 'tk-k';
        else if (/^use[A-Z]/.test(ident)) c = 'tk-h';
        else if (/^[A-Z]/.test(ident)) c = 'tk-p';
        out.push({ t: txt, c });
      } else if (num) out.push({ t: txt, c: 'tk-n' });
      else out.push({ t: txt });
      last = TOKEN_RE.lastIndex;
    }
    if (last < code.length) out.push({ t: code.slice(last) });
    return out;
  }

  function parseResaltar(r) {
    const set = new Set();
    lista(r).forEach((x) => {
      if (typeof x === 'number') set.add(x);
      else String(x).split(',').forEach((part) => {
        const [a, b] = part.split('-').map(Number);
        if (b) for (let i = a; i <= b; i++) set.add(i); else if (a) set.add(a);
      });
    });
    return set;
  }

  function resaltarHTML(code, lang, resaltar) {
    const hl = parseResaltar(resaltar);
    const lines = [[]];
    tokens(code, lang).forEach((tk) => {
      tk.t.split('\n').forEach((parte, i) => {
        if (i) lines.push([]);
        if (parte) lines[lines.length - 1].push(tk.c ? `<span class="${tk.c}">${esc(parte)}</span>` : esc(parte));
      });
    });
    return lines.map((l, i) => `<span class="code-line${hl.has(i + 1) ? ' hl' : ''}"><span class="ln">${i + 1}</span>${l.join('')}</span>`).join('');
  }

  const CODIGOS = new Map();
  function lenguajeDe(archivo, lenguaje) {
    if (lenguaje) return lenguaje;
    if (!archivo) return 'jsx';
    if (/\.env/.test(archivo)) return 'env';
    if (/terminal|powershell|bash|consola/i.test(archivo)) return 'bash';
    return 'jsx';
  }

  function bloqueCodigo(code, { archivo, lenguaje, resaltar, compacto } = {}) {
    const limpio = limpiar(code);
    const id = uid('code');
    CODIGOS.set(id, limpio);
    const lang = lenguajeDe(archivo, lenguaje);
    return `
      <div class="rounded-xl overflow-hidden border border-slate-800 bg-slate-900 shadow-sm min-w-0">
        <div class="flex items-center justify-between gap-2 px-3 py-1.5 bg-slate-950 border-b border-slate-800">
          <span class="flex items-center gap-1.5 min-w-0">
            <span class="w-2 h-2 rounded-full bg-rose-500 shrink-0"></span>
            <span class="w-2 h-2 rounded-full bg-amber-400 shrink-0"></span>
            <span class="w-2 h-2 rounded-full bg-emerald-500 shrink-0"></span>
            <span class="ml-1 text-[11px] font-mono font-bold text-slate-300 truncate">${esc(archivo || (lang === 'bash' ? 'Terminal' : 'código'))}</span>
          </span>
          <button type="button" data-copiar="${id}" class="text-[10px] font-bold px-2 py-0.5 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors" aria-label="Copiar código">Copiar</button>
        </div>
        <pre class="code-pre ${compacto ? 'max-h-72' : 'max-h-[440px]'}"><code>${resaltarHTML(limpio, lang, resaltar)}</code></pre>
      </div>`;
  }

  // ================================================================
  // Sandbox: iframe aislado donde corre React + Babel
  // ================================================================
  const SANDBOXES = new Set();
  let ACTIVOS = [];   // sandboxes de la slide visible
  let reqSeq = 0;

  window.addEventListener('message', (ev) => {
    const msg = ev.data;
    if (!msg || !msg.__adso) return;
    for (const sb of SANDBOXES) {
      if (sb.iframe.contentWindow === ev.source) { sb.manejar(msg); break; }
    }
  });

  class Sandbox {
    constructor(host, { visible = true, onLog, alturaMin = 150, alturaMax = 560 } = {}) {
      this.host = host;
      this.onLog = onLog || (() => {});
      this.alturaMin = alturaMin;
      this.alturaMax = alturaMax;
      this.pendientes = new Map();
      this.iframe = document.createElement('iframe');
      // allow-forms: sin él, Chrome no dispara onSubmit. Sin allow-same-origin:
      // el código del aprendiz no puede acceder a la página principal.
      this.iframe.setAttribute('sandbox', 'allow-scripts allow-forms');
      this.iframe.title = 'Vista previa del componente React';
      this.iframe.className = 'w-full block bg-white border-0';
      this.iframe.style.height = alturaMin + 'px';
      if (!visible) this.iframe.style.display = 'none';
      this.prepararListo();
      this.iframe.src = 'runtime/sandbox.html';
      host.appendChild(this.iframe);
      SANDBOXES.add(this);
      ACTIVOS.push(this);
    }
    prepararListo() {
      this.listo = new Promise((res, rej) => { this._res = res; this._rej = rej; });
      this.listo.catch(() => {});
      clearTimeout(this._t);
      this._t = setTimeout(() => this._rej(new Error('El entorno de React no cargó a tiempo. Revisa tu conexión a Internet y recarga la página.')), 25000);
    }
    manejar(msg) {
      if (msg.type === 'ready') { clearTimeout(this._t); this._res(); }
      else if (msg.type === 'fatal') { clearTimeout(this._t); this._rej(new Error(msg.message)); }
      else if (msg.type === 'log') this.onLog(msg.level, msg.text);
      else if (msg.type === 'height') {
        const h = Math.max(this.alturaMin, Math.min(this.alturaMax, msg.height + 4));
        this.iframe.style.height = h + 'px';
      } else if (msg.type === 'result') {
        const cb = this.pendientes.get(msg.id);
        if (cb) { this.pendientes.delete(msg.id); cb(msg); }
      }
    }
    async pedir(type, payload, timeout = 8000) {
      await this.listo;
      const id = ++reqSeq;
      return new Promise((resolve, reject) => {
        const t = setTimeout(() => {
          this.pendientes.delete(id);
          reject(new Error('El código tardó demasiado en responder. ¿Hay un ciclo infinito o un setState dentro del render?'));
          this.recargar();
        }, timeout);
        this.pendientes.set(id, (msg) => { clearTimeout(t); resolve(msg); });
        this.iframe.contentWindow.postMessage(Object.assign({ __adso: true, type, id }, payload), '*');
      });
    }
    recargar() { this.prepararListo(); this.iframe.src = 'runtime/sandbox.html'; }
    destruir() { SANDBOXES.delete(this); clearTimeout(this._t); this.iframe.remove(); }
  }

  function destruirActivos() { ACTIVOS.forEach((s) => s.destruir()); ACTIVOS = []; }

  // ================================================================
  // Editor de código (textarea mejorado)
  // ================================================================
  function mejorarEditor(ta, { onRun, onChange } = {}) {
    ta.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); onRun && onRun(); return; }
      if (e.key === 'Tab' && !e.ctrlKey && !e.altKey) {
        e.preventDefault();
        const { selectionStart: s, selectionEnd: f, value } = ta;
        if (e.shiftKey) {
          const ini = value.lastIndexOf('\n', s - 1) + 1;
          if (value.slice(ini, ini + 2) === '  ') {
            ta.value = value.slice(0, ini) + value.slice(ini + 2);
            ta.selectionStart = ta.selectionEnd = Math.max(ini, s - 2);
          }
        } else {
          ta.value = value.slice(0, s) + '  ' + value.slice(f);
          ta.selectionStart = ta.selectionEnd = s + 2;
        }
        onChange && onChange(ta.value);
        return;
      }
      if (e.key === 'Enter' && !e.shiftKey) {
        const { selectionStart: s, selectionEnd: f, value } = ta;
        const ini = value.lastIndexOf('\n', s - 1) + 1;
        const sangria = (value.slice(ini, s).match(/^\s*/) || [''])[0];
        const extra = /[{([>]\s*$/.test(value.slice(ini, s)) ? '  ' : '';
        if (sangria || extra) {
          e.preventDefault();
          ta.value = value.slice(0, s) + '\n' + sangria + extra + value.slice(f);
          ta.selectionStart = ta.selectionEnd = s + 1 + sangria.length + extra.length;
          onChange && onChange(ta.value);
        }
      }
    });
    ta.addEventListener('input', () => onChange && onChange(ta.value));
  }

  // Panel de consola reutilizable
  function crearConsola(el) {
    const colores = { log: 'text-slate-200', info: 'text-sky-300', warn: 'text-amber-300', error: 'text-rose-300' };
    const iconos = { log: '›', info: 'ℹ', warn: '⚠', error: '✖' };
    let n = 0;
    return {
      limpiar() { n = 0; el.innerHTML = '<div class="text-slate-500 italic">La consola está vacía. Usa console.log() en tu código para ver mensajes aquí.</div>'; },
      agregar(level, text) {
        if (n === 0) el.innerHTML = '';
        if (n > 120) return;
        n++;
        const d = document.createElement('div');
        d.className = `flex gap-2 py-0.5 border-b border-slate-800/70 ${colores[level] || colores.log}`;
        d.innerHTML = `<span class="shrink-0 opacity-70">${iconos[level] || '›'}</span><pre class="whitespace-pre-wrap break-words m-0 font-mono">${esc(text)}</pre>`;
        el.appendChild(d);
        el.scrollTop = el.scrollHeight;
      }
    };
  }

  // Marco tipo navegador para las vistas previas
  function marcoNavegador(hostId, url = 'localhost:5173') {
    return `
      <div class="rounded-xl border border-slate-200 overflow-hidden bg-white shadow-sm min-w-0">
        <div class="flex items-center gap-2 px-3 py-1.5 bg-slate-100 border-b border-slate-200">
          <span class="flex gap-1 shrink-0"><span class="w-2 h-2 rounded-full bg-slate-300"></span><span class="w-2 h-2 rounded-full bg-slate-300"></span><span class="w-2 h-2 rounded-full bg-slate-300"></span></span>
          <span class="flex-1 min-w-0 truncate text-[11px] font-mono text-slate-500 bg-white border border-slate-200 rounded-md px-2 py-0.5">🔒 ${esc(url)}</span>
          <span id="${hostId}-estado" class="text-[10px] font-bold text-slate-400 shrink-0">cargando…</span>
        </div>
        <div id="${hostId}" class="relative min-h-[150px]">
          <div class="absolute inset-0 p-4 space-y-3 animate-pulse motion-reduce:animate-none pointer-events-none" data-skeleton>
            <div class="h-5 w-2/3 rounded-lg bg-slate-100"></div>
            <div class="h-3 w-1/2 rounded bg-slate-100"></div>
            <div class="h-8 w-28 rounded-xl bg-slate-100"></div>
          </div>
        </div>
      </div>`;
  }

  function quitarSkeleton(hostId) {
    const host = document.getElementById(hostId);
    const sk = host && host.querySelector('[data-skeleton]');
    if (sk) sk.remove();
  }

  function estadoPreview(hostId, ok, texto) {
    const el = document.getElementById(hostId + '-estado');
    if (!el) return;
    el.textContent = texto;
    el.className = `text-[10px] font-bold shrink-0 ${ok === true ? 'text-emerald-600' : ok === false ? 'text-rose-600' : 'text-slate-400'}`;
  }

  // ================================================================
  // Bloques de una slide de teoría
  // ================================================================
  function encabezadoTeoria(s) {
    const m = s.modulo;
    const conceptos = s.conceptos ? `
      <div class="mt-3.5 sm:mt-4 bg-slate-50 rounded-xl border border-slate-200 p-3.5 sm:p-4">
        <h3 class="text-xs font-extrabold uppercase tracking-wider text-[#0F3647] mb-2 leading-snug">${s.conceptos.titulo || '📌 Conceptos clave'}</h3>
        <ul class="space-y-2 text-xs sm:text-sm text-slate-700 leading-relaxed">
          ${s.conceptos.items.map((it) => `<li class="flex items-start gap-2 min-w-0"><span class="text-[#39A900] font-extrabold mt-0.5 shrink-0">•</span><span class="min-w-0 break-words inline-code">${it}</span></li>`).join('')}
        </ul>
      </div>` : '';
    return `
      <div class="bg-white rounded-2xl border border-slate-200 p-4 sm:p-6 shadow-sm mb-4 sm:mb-5">
        <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
          <span class="px-2.5 py-1 rounded-full bg-[#EAF6E5] text-[#2D8200] text-[11px] sm:text-xs font-extrabold tracking-wide leading-snug">
            ${iconoMod(m)} ${esc(etiquetaUnidad().toUpperCase())} ${m.orden} · ${esc(m.titulo.toUpperCase())}
          </span>
          <span class="text-[11px] font-bold text-slate-400">SLIDE ${s.n} DE ${TOTAL}</span>
        </div>
        <h2 class="text-xl sm:text-2xl lg:text-3xl font-extrabold text-slate-900 leading-snug break-words">${s.titulo}</h2>
        ${s.subtitulo ? `<p class="text-xs sm:text-base text-slate-600 mt-1 leading-relaxed">${s.subtitulo}</p>` : ''}
        ${conceptos}
      </div>`;
  }

  // ---------- Paso a paso ----------
  function bloquePasos(s, mounts) {
    const pasos = lista(s.pasos);
    if (!pasos.length) return '';
    const id = uid('pasos');
    mounts.push(() => montarPasos(id, s, pasos));
    return `
      <div id="${id}" class="bg-white rounded-2xl border border-slate-200 shadow-sm mb-4 sm:mb-5 overflow-hidden">
        <div class="px-4 sm:px-5 pt-4 pb-3 border-b border-slate-100">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <h3 class="text-xs sm:text-sm font-extrabold text-slate-900 flex items-center gap-2">
              <span class="w-6 h-6 rounded-lg bg-[#0F3647] text-white text-[11px] flex items-center justify-center shrink-0">🪜</span>
              Explicación paso a paso
            </h3>
            <span data-contador class="text-[11px] font-mono font-extrabold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md"></span>
          </div>
          <div data-pills class="flex gap-1.5 mt-3 overflow-x-auto no-scrollbar pb-0.5"></div>
        </div>
        <div data-cuerpo class="p-4 sm:p-5"></div>
        <div class="px-4 sm:px-5 py-3 bg-slate-50 border-t border-slate-100 flex items-center justify-between gap-2">
          <button type="button" data-prev class="px-3 sm:px-4 py-2 rounded-xl bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 text-xs font-bold transition-colors disabled:opacity-40 disabled:cursor-not-allowed">← Paso anterior</button>
          <div class="hidden sm:block flex-1 mx-3 h-1.5 rounded-full bg-slate-200 overflow-hidden"><div data-barra class="h-full bg-[#39A900] transition-[width] duration-200"></div></div>
          <button type="button" data-next class="px-3 sm:px-4 py-2 rounded-xl bg-[#39A900] hover:bg-[#2D8200] text-white text-xs font-extrabold shadow-sm transition-colors">Siguiente paso →</button>
        </div>
      </div>`;
  }

  function montarPasos(id, s, pasos) {
    const root = document.getElementById(id);
    if (!root) return;
    const pills = $('[data-pills]', root);
    const cuerpo = $('[data-cuerpo]', root);
    const prev = $('[data-prev]', root);
    const next = $('[data-next]', root);
    let i = Math.min(Store.data.pasos[s.id] || 0, pasos.length - 1);

    pills.innerHTML = pasos.map((p, k) => `
      <button type="button" data-ir="${k}" class="shrink-0 flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-[11px] font-bold transition-colors">
        <span data-num class="w-5 h-5 rounded-md flex items-center justify-center text-[10px] font-extrabold">${k + 1}</span>
        <span class="hidden md:inline max-w-[170px] truncate">${esc(p.corto || p.titulo.replace(/<[^>]+>/g, ''))}</span>
      </button>`).join('');

    function pintar() {
      const p = pasos[i];
      Store.data.pasos[s.id] = i; Store.save();
      $$('[data-ir]', pills).forEach((b, k) => {
        const activo = k === i; const visto = k < i;
        b.className = `shrink-0 flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-[11px] font-bold transition-colors ${activo ? 'bg-[#0F3647] border-[#0F3647] text-white' : visto ? 'bg-[#EAF6E5] border-[#39A900]/30 text-[#2D8200]' : 'bg-white border-slate-200 text-slate-500 hover:border-slate-400'}`;
        const num = $('[data-num]', b);
        num.className = `w-5 h-5 rounded-md flex items-center justify-center text-[10px] font-extrabold ${activo ? 'bg-white/15' : visto ? 'bg-[#39A900] text-white' : 'bg-slate-100'}`;
        num.textContent = visto ? '✓' : String(k + 1);
      });
      if (activo(pills)) activo(pills).scrollIntoView({ block: 'nearest', inline: 'nearest' });
      $('[data-contador]', root).textContent = `Paso ${i + 1} de ${pasos.length}`;
      const barra = $('[data-barra]', root);
      if (barra) barra.style.width = `${((i + 1) / pasos.length) * 100}%`;
      prev.disabled = i === 0;
      const ultimo = i === pasos.length - 1;
      next.textContent = ultimo ? (s.n < TOTAL ? `Siguiente slide (${s.n + 1}/${TOTAL}) →` : 'Fin ✓') : 'Siguiente paso →';

      const texto = `
        <div class="min-w-0">
          <div class="flex items-center gap-2 mb-2">
            <span class="w-7 h-7 rounded-xl bg-[#39A900] text-white font-extrabold text-xs flex items-center justify-center shrink-0">${i + 1}</span>
            <h4 class="text-sm sm:text-base font-extrabold text-slate-900 leading-snug">${p.titulo}</h4>
          </div>
          <div class="prose-lab text-xs sm:text-sm text-slate-700">${p.texto || ''}</div>
          ${p.nota ? `<div class="mt-3 rounded-xl bg-amber-50 border border-amber-200 px-3 py-2.5 text-xs text-amber-900 leading-relaxed prose-lab">💡 ${p.nota}</div>` : ''}
        </div>`;
      const codigo = p.codigo ? `<div class="min-w-0">${bloqueCodigo(p.codigo, { archivo: p.archivo, lenguaje: p.lenguaje, resaltar: p.resaltar })}</div>` : '';
      cuerpo.innerHTML = `<div class="step-anim grid grid-cols-1 ${codigo ? 'lg:grid-cols-2' : ''} gap-4 sm:gap-5 items-start">${texto}${codigo}</div>`;
    }
    const activo = (cont) => cont.children[i];

    pills.addEventListener('click', (e) => { const b = e.target.closest('[data-ir]'); if (b) { i = Number(b.dataset.ir); pintar(); } });
    prev.addEventListener('click', () => { if (i > 0) { i--; pintar(); } });
    next.addEventListener('click', () => {
      if (i < pasos.length - 1) { i++; pintar(); }
      else if (s.n < TOTAL) irASlide(s.n + 1);
    });
    pintar();
  }

  // ---------- Comparativa ❌ / ✅ ----------
  function bloqueComparar(c) {
    if (!c) return '';
    const lado = (d, mal) => `
      <div class="bg-white rounded-2xl border ${mal ? 'border-rose-200' : 'border-emerald-200'} overflow-hidden shadow-sm flex flex-col min-w-0">
        <div class="${mal ? 'bg-rose-50 border-rose-200' : 'bg-emerald-50 border-emerald-200'} px-3.5 sm:px-4 py-2.5 border-b flex items-center justify-between gap-2">
          <span class="text-xs font-extrabold ${mal ? 'text-rose-800' : 'text-emerald-800'} leading-snug min-w-0 break-words">${mal ? '❌' : '✅'} ${d.titulo}</span>
          <span class="text-[10px] sm:text-[11px] font-mono ${mal ? 'bg-rose-100 text-rose-700' : 'bg-emerald-100 text-emerald-700'} px-2 py-0.5 rounded shrink-0">${esc(d.etiqueta || (mal ? 'Evitar' : 'Recomendado'))}</span>
        </div>
        <div class="p-3 flex-1 flex flex-col gap-2.5">
          ${bloqueCodigo(d.codigo, { archivo: d.archivo, lenguaje: d.lenguaje, resaltar: d.resaltar, compacto: true })}
          ${d.explica ? `<p class="text-xs text-slate-600 leading-relaxed prose-lab">${d.explica}</p>` : ''}
        </div>
      </div>`;
    return `<div class="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-5 mb-4 sm:mb-5">${lado(c.mal, true)}${lado(c.bien, false)}</div>`;
  }

  // ---------- Nota destacada ----------
  function bloqueNota(n) {
    if (!n) return '';
    const tonos = {
      tip: ['bg-amber-50 border-amber-200 text-amber-950', '💡', 'text-amber-800'],
      info: ['bg-blue-50/80 border-blue-200 text-blue-950', '⚛️', 'text-blue-800'],
      alerta: ['bg-rose-50 border-rose-200 text-rose-950', '⚠️', 'text-rose-800'],
      seguridad: ['bg-slate-900 border-slate-800 text-slate-100', '🔐', 'text-emerald-300']
    };
    return lista(n).map((x) => {
      const [cls, ico, tit] = tonos[x.tipo] || tonos.info;
      return `
        <div class="rounded-2xl border ${cls} p-4 sm:p-5 mb-4 sm:mb-5 shadow-sm">
          <div class="text-[11px] font-extrabold uppercase tracking-wider ${tit} mb-1.5">${ico} ${x.titulo || 'Importante'}</div>
          <div class="prose-lab text-xs sm:text-sm leading-relaxed [&_strong]:text-inherit">${x.texto}</div>
        </div>`;
    }).join('');
  }

  // ---------- Cabecera común de los widgets ----------
  function cabeceraWidget(w, extra = '') {
    return `
      <div class="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 mb-3.5">
        <div class="min-w-0">
          <h3 class="text-xs sm:text-sm font-extrabold text-slate-900 flex items-center gap-2">
            <span class="w-2.5 h-2.5 rounded-full bg-[#39A900] shrink-0 animate-pulse motion-reduce:animate-none"></span>
            <span class="break-words">${w.titulo || 'Actividad interactiva'}</span>
          </h3>
          ${w.descripcion ? `<p class="text-[11px] sm:text-xs text-slate-500 mt-0.5 leading-relaxed">${w.descripcion}</p>` : ''}
        </div>
        ${extra}
      </div>`;
  }

  // ================================================================
  // WIDGET · Playground React en vivo
  // ================================================================
  function widgetPlayground(w, s, mounts, idx) {
    const id = uid('pg');
    const clave = `pg:${s.id}:${idx}`;
    const original = limpiar(w.codigo);
    const filas = Math.min(26, Math.max(12, original.split('\n').length + 1));
    mounts.push(() => montarPlayground(id, w, clave, original));
    return `
      <div id="${id}" class="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-sm mb-4 sm:mb-5">
        ${cabeceraWidget(w, `
          <div class="flex flex-wrap items-center gap-2 shrink-0">
            <label class="flex items-center gap-1.5 px-2.5 py-2 rounded-xl bg-slate-100 border border-slate-200 text-[11px] font-bold text-slate-700 cursor-pointer select-none" title="Recarga la vista previa mientras escribes, como el HMR de Vite">
              <input type="checkbox" data-auto checked class="accent-[#39A900]"> ⚡ Auto (HMR)
            </label>
            <button type="button" data-reset class="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold border border-slate-200 transition-colors">↺ Restaurar</button>
            <button type="button" data-run class="px-4 py-2 rounded-xl bg-[#39A900] hover:bg-[#2D8200] text-white text-xs font-extrabold shadow-sm transition-colors">▶ Ejecutar <span class="hidden sm:inline opacity-75 font-mono">Ctrl+Enter</span></button>
          </div>`)}
        <div class="grid grid-cols-1 xl:grid-cols-2 gap-3.5 sm:gap-4">
          <div class="min-w-0 bg-slate-900 rounded-xl border border-slate-800 overflow-hidden flex flex-col">
            <div class="flex items-center justify-between px-3 py-1.5 bg-slate-950 border-b border-slate-800">
              <span class="flex items-center gap-1.5"><span class="w-2 h-2 rounded-full bg-rose-500"></span><span class="w-2 h-2 rounded-full bg-amber-400"></span><span class="w-2 h-2 rounded-full bg-emerald-500"></span><span class="ml-1 text-[11px] font-mono font-bold text-slate-300">${esc(w.archivo || 'src/App.jsx')}</span></span>
              <span class="text-[10px] font-bold text-emerald-400">editable ✎</span>
            </div>
            <textarea data-editor rows="${filas}" spellcheck="false" autocapitalize="off" autocomplete="off" aria-label="Editor de código JSX" class="editor-area w-full flex-1 p-3 font-mono text-xs sm:text-[13px] leading-relaxed bg-slate-900 text-emerald-100 focus:outline-none resize-y"></textarea>
          </div>
          <div class="min-w-0 flex flex-col gap-3">
            ${marcoNavegador(id + '-host', w.url || 'localhost:5173')}
            <div class="rounded-xl bg-slate-950 border border-slate-800 overflow-hidden">
              <div class="flex items-center justify-between px-3 py-1.5 border-b border-slate-800">
                <span class="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">Consola (DevTools)</span>
                <button type="button" data-clear class="text-[10px] font-bold text-slate-400 hover:text-white transition-colors">Limpiar</button>
              </div>
              <div data-consola class="max-h-40 overflow-auto px-3 py-2 font-mono text-[11px] sm:text-xs"></div>
            </div>
          </div>
        </div>
        ${w.reto ? `<div class="mt-3.5 rounded-xl bg-blue-50/80 border border-blue-200 p-3.5 text-xs sm:text-sm text-blue-950 leading-relaxed prose-lab"><strong class="text-blue-900">🎯 Reto rápido:</strong> ${w.reto}</div>` : ''}
      </div>`;
  }

  function montarPlayground(id, w, clave, original) {
    const root = document.getElementById(id);
    if (!root) return;
    const ta = $('[data-editor]', root);
    const auto = $('[data-auto]', root);
    const consola = crearConsola($('[data-consola]', root));
    consola.limpiar();
    ta.value = Store.data.codigo[clave] != null ? Store.data.codigo[clave] : original;
    const hostId = id + '-host';
    const sb = new Sandbox(document.getElementById(hostId), { onLog: (l, t) => consola.agregar(l, t), alturaMin: w.alto || 170 });

    const ejecutar = async () => {
      consola.limpiar();
      estadoPreview(hostId, null, 'compilando…');
      try {
        const r = await sb.pedir('run', { code: ta.value, entry: w.entrada || 'App' });
        quitarSkeleton(hostId);
        estadoPreview(hostId, r.ok, r.ok ? '● en vivo' : '● error');
        if (!r.ok && r.error) consola.agregar('error', `${r.error.line ? 'Línea ' + r.error.line + ': ' : ''}${r.error.message}${r.error.pista ? '\n💡 ' + r.error.pista : ''}`);
      } catch (e) {
        quitarSkeleton(hostId);
        estadoPreview(hostId, false, '● sin conexión');
        consola.agregar('error', e.message);
      }
    };
    const enVivo = debounce(() => { if (auto.checked) ejecutar(); }, 650);
    mejorarEditor(ta, {
      onRun: ejecutar,
      onChange: (v) => { Store.data.codigo[clave] = v; Store.save(); enVivo(); }
    });
    $('[data-run]', root).addEventListener('click', ejecutar);
    $('[data-clear]', root).addEventListener('click', () => consola.limpiar());
    $('[data-reset]', root).addEventListener('click', () => {
      ta.value = original; delete Store.data.codigo[clave]; Store.save(); ejecutar();
      toast('Código original restaurado', 'info');
    });
    ejecutar();
  }

  // ================================================================
  // WIDGET · Transpilador JSX → JavaScript
  // ================================================================
  function widgetTranspilador(w, s, mounts) {
    const id = uid('tr');
    mounts.push(() => montarTranspilador(id, w));
    return `
      <div id="${id}" class="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-sm mb-4 sm:mb-5">
        ${cabeceraWidget(w, `
          <div class="flex items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200 shrink-0" role="group" aria-label="Tipo de transformación">
            <button type="button" data-modo="classic" class="px-3 py-1.5 rounded-lg text-[11px] font-bold transition-colors">React.createElement</button>
            <button type="button" data-modo="automatic" class="px-3 py-1.5 rounded-lg text-[11px] font-bold transition-colors">jsx() moderno</button>
          </div>`)}
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-3.5 sm:gap-4">
          <div class="min-w-0">
            <label class="block text-[10px] sm:text-[11px] font-bold uppercase text-slate-400 mb-1">✍️ Lo que tú escribes (JSX)</label>
            <textarea data-editor rows="13" spellcheck="false" aria-label="Código JSX" class="editor-area w-full font-mono text-xs sm:text-[13px] leading-relaxed p-3 rounded-xl bg-slate-900 text-emerald-100 border border-slate-700 focus:outline-none focus:border-[#39A900] resize-y"></textarea>
          </div>
          <div class="min-w-0">
            <label class="block text-[10px] sm:text-[11px] font-bold uppercase text-slate-400 mb-1">⚙️ Lo que el navegador ejecuta (JavaScript generado por Babel/esbuild)</label>
            <div data-salida class="rounded-xl bg-slate-950 border border-slate-800 min-h-[200px] overflow-hidden"></div>
          </div>
        </div>
        <div data-host class="hidden"></div>
      </div>`;
  }

  function montarTranspilador(id, w) {
    const root = document.getElementById(id);
    if (!root) return;
    const ta = $('[data-editor]', root);
    const salida = $('[data-salida]', root);
    ta.value = limpiar(w.codigo);
    let modo = 'classic';
    const sb = new Sandbox($('[data-host]', root), { visible: false });
    salida.innerHTML = '<div class="p-4 space-y-2 animate-pulse motion-reduce:animate-none"><div class="h-3 w-3/4 bg-slate-800 rounded"></div><div class="h-3 w-1/2 bg-slate-800 rounded"></div><div class="h-3 w-2/3 bg-slate-800 rounded"></div></div>';
    const pintarModo = () => $$('[data-modo]', root).forEach((b) => {
      b.className = `px-3 py-1.5 rounded-lg text-[11px] font-bold transition-colors ${b.dataset.modo === modo ? 'bg-white text-[#2D8200] shadow-sm' : 'text-slate-600 hover:text-slate-900'}`;
    });
    const compilar = async () => {
      try {
        const r = await sb.pedir('compile', { code: ta.value, runtime: modo });
        salida.innerHTML = r.ok
          ? `<pre class="code-pre"><code>${resaltarHTML(r.compiled, 'jsx')}</code></pre>`
          : `<div class="p-4 text-xs font-mono text-rose-300 whitespace-pre-wrap">⚠️ ${esc(r.error.message)}${r.error.pista ? '\n\n💡 ' + esc(r.error.pista) : ''}</div>`;
      } catch (e) {
        salida.innerHTML = `<div class="p-4 text-xs font-mono text-rose-300">${esc(e.message)}</div>`;
      }
    };
    $$('[data-modo]', root).forEach((b) => b.addEventListener('click', () => { modo = b.dataset.modo; pintarModo(); compilar(); }));
    mejorarEditor(ta, { onRun: compilar, onChange: debounce(compilar, 350) });
    pintarModo();
    compilar();
  }

  // ================================================================
  // WIDGET · Terminal simulada (PowerShell)
  // ================================================================
  function widgetTerminal(w, s, mounts) {
    const id = uid('term');
    mounts.push(() => montarTerminal(id, w));
    const hecho = Store.done(w.id);
    return `
      <div id="${id}" class="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-sm mb-4 sm:mb-5">
        ${cabeceraWidget(w, `
          <div class="flex items-center gap-2 shrink-0">
            <span data-estado class="px-2.5 py-1 rounded-full text-[11px] font-extrabold ${hecho ? 'bg-[#EAF6E5] text-[#2D8200]' : 'bg-slate-100 text-slate-600'}">${hecho ? '✅ Completado' : w.modo === 'reto' ? '🎯 Modo reto' : '🧭 Modo guiado'}</span>
            <button type="button" data-reset class="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold border border-slate-200 transition-colors">↺ Reiniciar</button>
          </div>`)}
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-3.5 sm:gap-4">
          <div class="lg:col-span-8 min-w-0 rounded-xl bg-[#0C1222] border border-slate-800 overflow-hidden shadow-lg flex flex-col">
            <div class="flex items-center justify-between px-3 py-1.5 bg-slate-950 border-b border-slate-800">
              <span class="flex items-center gap-1.5"><span class="w-2 h-2 rounded-full bg-rose-500"></span><span class="w-2 h-2 rounded-full bg-amber-400"></span><span class="w-2 h-2 rounded-full bg-emerald-500"></span><span class="ml-1 text-[11px] font-mono font-bold text-slate-300">Terminal · PowerShell (VS Code)</span></span>
              <span class="text-[10px] font-mono text-slate-500">simulada</span>
            </div>
            <div data-out class="term-out font-mono text-slate-200 px-3 sm:px-4 py-3 h-72 sm:h-80 overflow-y-auto" tabindex="0" aria-live="polite"></div>
            <form data-form class="flex items-center gap-2 px-3 sm:px-4 py-2.5 border-t border-slate-800 bg-[#0A0F1C]">
              <span data-prompt class="font-mono text-[11px] sm:text-xs text-sky-300 shrink-0 max-w-[45%] truncate"></span>
              <input data-in type="text" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Escribe un comando" class="flex-1 min-w-0 bg-transparent font-mono text-xs sm:text-sm text-emerald-200 placeholder:text-slate-600 focus:outline-none" placeholder="Escribe el comando y presiona Enter…">
              <button type="submit" class="px-3 py-1.5 rounded-lg bg-[#39A900] hover:bg-[#2D8200] text-white text-[11px] font-extrabold transition-colors shrink-0">⏎ Enter</button>
            </form>
          </div>
          <div class="lg:col-span-4 min-w-0 flex flex-col gap-3">
            <div class="rounded-xl bg-slate-50 border border-slate-200 p-3.5">
              <div class="text-[10px] font-extrabold uppercase tracking-wider text-[#0F3647] mb-2">🧭 Ruta de comandos</div>
              <ol data-guia class="space-y-1.5"></ol>
            </div>
            <div data-ayuda class="rounded-xl bg-amber-50 border border-amber-200 p-3.5 text-xs text-amber-950 leading-relaxed prose-lab"></div>
            <button type="button" data-pista class="w-full px-3 py-2 rounded-xl bg-amber-100 hover:bg-amber-200 border border-amber-300 text-amber-900 text-xs font-extrabold transition-colors">💡 Ver pista del paso actual</button>
          </div>
        </div>
        <div data-browser class="hidden mt-4"></div>
      </div>`;
  }

  function montarTerminal(id, w) {
    const root = document.getElementById(id);
    if (!root) return;
    const out = $('[data-out]', root);
    const input = $('[data-in]', root);
    const promptEl = $('[data-prompt]', root);
    const guia = $('[data-guia]', root);
    const ayuda = $('[data-ayuda]', root);
    const browser = $('[data-browser]', root);
    let st;

    const reiniciar = () => {
      st = { i: 0, vars: Object.assign({ proyecto: 'mi-app', saltar: [] }, w.vars || {}), cwd: w.cwd || 'C:\\Users\\aprendiz\\proyectos', fin: false, intentos: 0 };
      if (w.cwdProyecto) st.cwd = `${st.cwd}\\${st.vars.proyecto}`;
      out.innerHTML = '';
      browser.classList.add('hidden');
      browser.innerHTML = '';
      linea(`<span class="text-slate-500">PowerShell 7 · Terminal integrada de VS Code (simulación educativa)\nEscribe <span class="text-amber-300">ayuda</span> para ver una pista o <span class="text-amber-300">cls</span> para limpiar la pantalla.</span>`);
      avanzar(0);
    };

    const pasos = w.pasos;
    const visible = () => pasos.filter((p) => p.tipo === 'cmd' || !st.vars.saltar.includes(p.id));
    const linea = (html) => { const d = document.createElement('div'); d.innerHTML = `<pre>${html}</pre>`; out.appendChild(d); out.scrollTop = out.scrollHeight; return d; };
    const promptTxt = () => `PS ${st.cwd}>`;
    const sustituir = (txt) => String(typeof txt === 'function' ? txt(st.vars, st) : txt || '').replace(/\{proyecto\}/g, st.vars.proyecto).replace(/\{cwd\}/g, st.cwd);
    const escRe = (x) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

    function pintarGuia() {
      const vs = visible();
      const actual = pasos[st.i];
      guia.innerHTML = vs.map((p, k) => {
        const idx = pasos.indexOf(p);
        const hecho = idx < st.i || st.fin;
        const act = p === actual && !st.fin;
        const titulo = w.modo === 'reto' && !hecho && !act ? 'Paso oculto · descúbrelo' : sustituir(p.corto || p.instruccion || p.pregunta);
        return `<li class="flex items-start gap-2 text-[11px] leading-snug ${act ? 'text-slate-900 font-extrabold' : hecho ? 'text-[#2D8200] font-semibold' : 'text-slate-400'}">
          <span class="w-4 h-4 mt-px rounded flex items-center justify-center text-[9px] shrink-0 ${hecho ? 'bg-[#39A900] text-white' : act ? 'bg-[#0F3647] text-white' : 'bg-slate-200 text-slate-500'}">${hecho ? '✓' : k + 1}</span>
          <span class="min-w-0 break-words">${esc(titulo)}</span></li>`;
      }).join('');
      if (st.fin) {
        ayuda.innerHTML = `<strong>🎉 ¡Excelente!</strong> ${sustituir(w.final || 'Completaste todos los comandos de este escenario.')}`;
      } else if (actual) {
        const instr = w.modo === 'reto' ? (actual.reto || 'Escribe el comando que corresponde a este paso. Si te bloqueas, usa la pista.') : sustituir(actual.instruccion || actual.pregunta);
        ayuda.innerHTML = `<strong>Paso actual:</strong> ${esc(instr)}${actual.porQue && w.modo !== 'reto' ? `<div class="mt-1.5 text-amber-900/80">${actual.porQue}</div>` : ''}`;
      }
    }

    function avanzar(desde) {
      st.i = desde;
      while (st.i < pasos.length && pasos[st.i].tipo !== 'cmd' && st.vars.saltar.includes(pasos[st.i].id)) st.i++;
      st.intentos = 0;
      if (st.i >= pasos.length) { terminar(); return; }
      const p = pasos[st.i];
      if (p.tipo === 'input') {
        linea(`<span class="text-sky-300">◆</span>  <span class="font-bold">${esc(p.pregunta)}</span>  <span class="text-slate-500">(${esc(p.defecto || '')})</span>`);
        promptEl.textContent = '│ respuesta:';
        input.placeholder = `Escribe y presiona Enter (por defecto: ${p.defecto || ''})`;
      } else if (p.tipo === 'select') {
        const d = linea(`<span class="text-sky-300">◆</span>  <span class="font-bold">${esc(p.pregunta)}</span>`);
        const ops = document.createElement('div');
        ops.className = 'flex flex-col items-start gap-0.5 pl-4 my-1';
        p.opciones.forEach((op) => {
          const b = document.createElement('button');
          b.type = 'button';
          b.className = 'text-left font-mono text-xs px-2 py-0.5 rounded hover:bg-slate-800 text-slate-300 transition-colors';
          b.innerHTML = `<span class="text-slate-500">○</span> ${esc(op)}`;
          b.addEventListener('click', () => responderSelect(op, ops));
          ops.appendChild(b);
        });
        d.appendChild(ops);
        promptEl.textContent = '│ elige:';
        input.placeholder = 'Haz clic en una opción o escribe su nombre…';
      } else {
        promptEl.textContent = promptTxt();
        input.placeholder = 'Escribe el comando y presiona Enter…';
      }
      out.scrollTop = out.scrollHeight;
      pintarGuia();
    }

    function exito(p) {
      if (p.explica && w.modo !== 'reto') linea(`<span class="text-emerald-400">✔ ${esc(sustituir(p.explica))}</span>`);
      avanzar(st.i + 1);
    }

    function responderSelect(valor, ops) {
      const p = pasos[st.i];
      if (!p || p.tipo !== 'select') return;
      const elegido = p.opciones.find((o) => o.toLowerCase() === String(valor).trim().toLowerCase());
      if (!elegido) { linea(`<span class="text-rose-300">▲ "${esc(valor)}" no es una de las opciones.</span>`); return; }
      if (p.correcta && elegido !== p.correcta) {
        st.intentos++;
        linea(`<span class="text-amber-300">▲ ${esc(p.error || 'Esa no es la opción que usamos en este curso.')}</span>`);
        return;
      }
      if (ops) ops.remove();
      linea(`<span class="text-emerald-400">◇</span>  ${esc(p.pregunta)} <span class="text-emerald-300 font-bold">${esc(elegido)}</span>`);
      if (p.variable) st.vars[p.variable] = elegido;
      if (p.salida) linea(esc(sustituir(p.salida)));
      exito(p);
    }

    function ejecutar(raw) {
      const cmd = raw.trim();
      const p = pasos[st.i];
      if (st.fin) {
        linea(`<span class="text-sky-300">${esc(promptTxt())}</span> ${esc(cmd)}`);
        linea('<span class="text-slate-400">Escenario terminado. Usa ↺ Reiniciar para practicar de nuevo.</span>');
        return;
      }
      if (/^(cls|clear)$/i.test(cmd)) { out.innerHTML = ''; avanzar(st.i); return; }
      if (/^(ayuda|help|\?)$/i.test(cmd)) { linea(`<span class="text-amber-300">💡 Pista: ${esc(sustituir(p.pista || p.instruccion || ''))}</span>`); return; }

      if (p.tipo === 'input') {
        const valor = cmd || p.defecto;
        if (p.validar && !p.validar.test(valor)) { linea(`<span class="text-rose-300">▲ ${esc(p.error || 'Valor no válido')}</span>`); return; }
        linea(`<span class="text-emerald-400">◇</span>  ${esc(p.pregunta)} <span class="text-emerald-300 font-bold">${esc(valor)}</span>`);
        if (p.variable) st.vars[p.variable] = valor;
        exito(p);
        return;
      }
      if (p.tipo === 'select') { responderSelect(cmd); return; }

      linea(`<span class="text-sky-300">${esc(promptTxt())}</span> <span class="text-white">${esc(cmd)}</span>`);
      if (!cmd) return;
      const patron = p.esperado instanceof RegExp ? p.esperado : new RegExp(String(p.esperado).replace(/\{proyecto\}/g, escRe(st.vars.proyecto)), 'i');
      const m = cmd.match(patron);
      if (m) {
        if (p.alCoincidir) p.alCoincidir(m, st.vars, st);
        if (p.cwd) st.cwd = sustituir(p.cwd);
        if (p.salida) linea(`<span class="text-slate-300">${esc(sustituir(p.salida))}</span>`);
        if (p.navegador) mostrarNavegador();
        exito(p);
        return;
      }
      st.intentos++;
      const errorConocido = lista(p.errores).find((e) => e.patron.test(cmd));
      if (errorConocido) linea(`<span class="text-rose-300">✖ ${esc(sustituir(errorConocido.mensaje))}</span>`);
      else linea(`<span class="text-rose-300">✖ Ese no es el comando de este paso.</span>`);
      if (st.intentos >= 2 || w.modo !== 'reto') linea(`<span class="text-amber-300">💡 ${esc(sustituir(p.pista || p.instruccion || ''))}</span>`);
    }

    function terminar() {
      st.fin = true;
      promptEl.textContent = promptTxt();
      input.placeholder = 'Escenario completado ✓';
      pintarGuia();
      const nuevo = Store.complete(w.id, { titulo: w.titulo });
      const est = $('[data-estado]', root);
      est.className = 'px-2.5 py-1 rounded-full text-[11px] font-extrabold bg-[#EAF6E5] text-[#2D8200]';
      est.textContent = '✅ Completado';
      if (nuevo) toast(`🎉 Reto de terminal completado: ${w.titulo}`, 'ok');
    }

    function mostrarNavegador() {
      let cuenta = 0;
      browser.classList.remove('hidden');
      browser.innerHTML = `
        <div class="rounded-2xl border border-slate-200 overflow-hidden shadow-md max-w-3xl mx-auto">
          <div class="flex items-center gap-2 px-3 py-2 bg-slate-100 border-b border-slate-200">
            <span class="flex gap-1"><span class="w-2.5 h-2.5 rounded-full bg-rose-400"></span><span class="w-2.5 h-2.5 rounded-full bg-amber-400"></span><span class="w-2.5 h-2.5 rounded-full bg-emerald-400"></span></span>
            <span class="flex-1 text-[11px] font-mono text-slate-600 bg-white border border-slate-200 rounded-md px-2 py-0.5 truncate">http://localhost:5173/</span>
            <span class="text-[10px] font-bold text-emerald-600">● Vite dev server</span>
          </div>
          <div class="bg-[#242424] text-white/90 text-center px-4 py-8 sm:py-10">
            <div class="flex justify-center gap-6 text-5xl mb-3 select-none" aria-hidden="true"><span>⚡</span><span class="motion-safe:animate-[spin_12s_linear_infinite]">⚛️</span></div>
            <h4 class="text-2xl sm:text-4xl font-bold">Vite + React</h4>
            <div class="mt-5">
              <button type="button" data-count class="px-5 py-2.5 rounded-lg bg-[#1a1a1a] border border-transparent hover:border-[#646cff] font-semibold transition-colors">count is 0</button>
              <p class="mt-3 text-sm text-white/70">Edit <code class="font-mono bg-white/10 px-1 rounded">src/App.jsx</code> and save to test HMR</p>
            </div>
            <p class="mt-6 text-xs text-white/40">Click on the Vite and React logos to learn more</p>
          </div>
        </div>
        <p class="text-center text-[11px] text-slate-500 mt-2">↑ Así se ve tu proyecto recién creado en el navegador. Haz clic en el botón: ¡ese contador ya es un componente de React con estado!</p>`;
      $('[data-count]', browser).addEventListener('click', (e) => { cuenta++; e.currentTarget.textContent = `count is ${cuenta}`; });
    }

    $('[data-form]', root).addEventListener('submit', (e) => { e.preventDefault(); const v = input.value; input.value = ''; ejecutar(v); });
    $('[data-reset]', root).addEventListener('click', reiniciar);
    $('[data-pista]', root).addEventListener('click', () => {
      const p = pasos[st.i];
      if (!st.fin && p) linea(`<span class="text-amber-300">💡 Pista: ${esc(sustituir(p.pista || p.instruccion || ''))}</span>`);
      input.focus();
    });
    out.addEventListener('click', () => input.focus({ preventScroll: true }));
    reiniciar();
  }

  // ================================================================
  // WIDGET · Explorador de archivos del proyecto
  // ================================================================
  const ICONOS = [[/\.jsx$|\.tsx$/, '⚛️'], [/\.module\.css$/, '🎨'], [/\.css$/, '🎨'], [/\.(js|ts|mjs)$/, '🟨'], [/\.html$/, '📄'], [/\.json$/, '📦'], [/\.(svg|png|jpg|ico)$/, '🖼️'], [/^\.env/, '🔐'], [/^\.gitignore$/, '🙈'], [/\.md$/, '📘']];
  const iconoArchivo = (n) => (ICONOS.find(([re]) => re.test(n)) || [0, '📄'])[1];

  function widgetExplorador(w, s, mounts) {
    const id = uid('exp');
    mounts.push(() => montarExplorador(id, w));
    const variantes = w.variantes || [{ nombre: '', arbol: w.arbol }];
    return `
      <div id="${id}" class="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-sm mb-4 sm:mb-5">
        ${cabeceraWidget(w, variantes.length > 1 ? `
          <div class="flex flex-wrap items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200 shrink-0">
            ${variantes.map((v, k) => `<button type="button" data-var="${k}" class="px-3 py-1.5 rounded-lg text-[11px] font-bold transition-colors">${esc(v.nombre)}</button>`).join('')}
          </div>` : '')}
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-3.5 sm:gap-4">
          <div class="lg:col-span-4 min-w-0 rounded-xl border border-slate-200 bg-slate-50/60">
            <div class="px-3 py-2 border-b border-slate-200 text-[10px] font-extrabold uppercase tracking-wider text-slate-500 flex items-center justify-between">
              <span>📂 Explorador · VS Code</span><span data-nombre-var class="normal-case font-bold text-[#2D8200]"></span>
            </div>
            <div data-arbol class="p-2 max-h-[420px] overflow-auto"></div>
          </div>
          <div data-detalle class="lg:col-span-8 min-w-0"></div>
        </div>
      </div>`;
  }

  function montarExplorador(id, w) {
    const root = document.getElementById(id);
    if (!root) return;
    const variantes = w.variantes || [{ nombre: '', arbol: w.arbol }];
    const arbolEl = $('[data-arbol]', root);
    const detalle = $('[data-detalle]', root);
    let v = 0; let seleccion = null;
    const abiertos = new Set();

    function recorrer(nodos, ruta, fn) { nodos.forEach((n) => { const r = ruta ? `${ruta}/${n.n}` : n.n; fn(n, r); if (n.hijos) recorrer(n.hijos, r, fn); }); }
    function iniciarVariante() {
      abiertos.clear(); seleccion = null;
      recorrer(variantes[v].arbol, '', (n, r) => {
        if (n.hijos && n.abierto !== false && !n.cerrado) abiertos.add(r);
        if (!seleccion && n.inicial) seleccion = r;
      });
      if (!seleccion) recorrer(variantes[v].arbol, '', (n, r) => { if (!seleccion && !n.hijos) seleccion = r; });
      $$('[data-var]', root).forEach((b) => {
        b.className = `px-3 py-1.5 rounded-lg text-[11px] font-bold transition-colors ${Number(b.dataset.var) === v ? 'bg-white text-[#2D8200] shadow-sm' : 'text-slate-600 hover:text-slate-900'}`;
      });
      const nv = $('[data-nombre-var]', root); if (nv) nv.textContent = variantes[v].nombre || '';
      pintar();
    }
    function nodoPorRuta(ruta) { let res = null; recorrer(variantes[v].arbol, '', (n, r) => { if (r === ruta) res = n; }); return res; }
    function htmlArbol(nodos, ruta, nivel) {
      return nodos.map((n) => {
        const r = ruta ? `${ruta}/${n.n}` : n.n;
        const pad = `style="padding-left:${8 + nivel * 14}px"`;
        if (n.hijos) {
          const ab = abiertos.has(r);
          return `<button type="button" class="tree-btn ${seleccion === r ? 'active' : ''}" data-ruta="${esc(r)}" data-dir="1" ${pad} aria-expanded="${ab}">
              <span class="text-slate-400 w-3 shrink-0">${ab ? '▾' : '▸'}</span><span>${ab ? '📂' : '📁'}</span><span class="truncate">${esc(n.n)}</span>
              ${n.etiqueta ? `<span class="ml-auto text-[9px] px-1.5 rounded bg-slate-200 text-slate-600 font-sans font-bold shrink-0">${esc(n.etiqueta)}</span>` : ''}
            </button>${ab ? htmlArbol(n.hijos, r, nivel + 1) : ''}`;
        }
        return `<button type="button" class="tree-btn ${seleccion === r ? 'active' : ''}" data-ruta="${esc(r)}" ${pad}>
            <span class="w-3 shrink-0"></span><span>${iconoArchivo(n.n)}</span><span class="truncate">${esc(n.n)}</span>
            ${n.etiqueta ? `<span class="ml-auto text-[9px] px-1.5 rounded ${n.tono === 'no' ? 'bg-rose-100 text-rose-700' : n.tono === 'si' ? 'bg-[#EAF6E5] text-[#2D8200]' : 'bg-slate-200 text-slate-600'} font-sans font-bold shrink-0">${esc(n.etiqueta)}</span>` : ''}
          </button>`;
      }).join('');
    }
    function pintar() {
      arbolEl.innerHTML = htmlArbol(variantes[v].arbol, '', 0);
      const n = seleccion && nodoPorRuta(seleccion);
      if (!n) { detalle.innerHTML = ''; return; }
      const tono = n.tono === 'no' ? 'bg-rose-50 text-rose-700 border-rose-200' : n.tono === 'si' ? 'bg-[#EAF6E5] text-[#2D8200] border-[#39A900]/30' : 'bg-slate-100 text-slate-700 border-slate-200';
      detalle.innerHTML = `
        <div class="step-anim space-y-3">
          <div class="flex flex-wrap items-center gap-2">
            <code class="text-xs font-mono font-bold bg-slate-900 text-emerald-300 px-2.5 py-1 rounded-lg break-all">${esc(seleccion)}${n.hijos ? '/' : ''}</code>
            ${n.etiqueta ? `<span class="text-[11px] font-extrabold px-2 py-0.5 rounded-full border ${tono}">${esc(n.etiqueta)}</span>` : ''}
          </div>
          <div class="prose-lab text-xs sm:text-sm text-slate-700 bg-slate-50 border border-slate-200 rounded-xl p-3.5">${n.explica || ''}</div>
          ${n.codigo ? bloqueCodigo(n.codigo, { archivo: n.n, lenguaje: n.lenguaje, resaltar: n.resaltar }) : ''}
        </div>`;
    }
    arbolEl.addEventListener('click', (e) => {
      const b = e.target.closest('[data-ruta]');
      if (!b) return;
      const r = b.dataset.ruta;
      if (b.dataset.dir) { if (abiertos.has(r)) abiertos.delete(r); else abiertos.add(r); }
      seleccion = r;
      pintar();
    });
    $$('[data-var]', root).forEach((b) => b.addEventListener('click', () => { v = Number(b.dataset.var); iniciarVariante(); }));
    iniciarVariante();
  }

  // ================================================================
  // WIDGET · Quiz
  // ================================================================
  function widgetQuiz(w, s, mounts) {
    const id = uid('quiz');
    mounts.push(() => montarQuiz(id, w));
    return `
      <div id="${id}" class="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-sm mb-4 sm:mb-5">
        ${cabeceraWidget(w, `<span data-estado class="px-2.5 py-1 rounded-full text-[11px] font-extrabold shrink-0"></span>`)}
        <div data-cuerpo></div>
      </div>`;
  }

  function montarQuiz(id, w) {
    const root = document.getElementById(id);
    if (!root) return;
    const cuerpo = $('[data-cuerpo]', root);
    const estado = $('[data-estado]', root);
    const P = w.preguntas;
    let i = 0; let aciertos = 0; let respondida = false; let fallo = false;

    function pintarEstado() {
      const reg = Store.data.completados[w.id];
      if (reg) { estado.className = 'px-2.5 py-1 rounded-full text-[11px] font-extrabold shrink-0 bg-[#EAF6E5] text-[#2D8200]'; estado.textContent = `✅ Completado · ${reg.puntaje}/${reg.total}`; }
      else { estado.className = 'px-2.5 py-1 rounded-full text-[11px] font-extrabold shrink-0 bg-slate-100 text-slate-600'; estado.textContent = `${P.length} preguntas`; }
    }

    function pintar() {
      pintarEstado();
      if (i >= P.length) {
        const total = P.length;
        const nuevo = Store.complete(w.id, { puntaje: aciertos, total, titulo: w.titulo });
        pintarEstado();
        if (nuevo) toast(`🎉 Quiz completado: ${aciertos}/${total} al primer intento`, 'ok');
        const pct = Math.round((aciertos / total) * 100);
        cuerpo.innerHTML = `
          <div class="step-anim text-center py-6">
            <div class="text-4xl mb-2">${pct >= 80 ? '🏆' : pct >= 60 ? '👏' : '📚'}</div>
            <div class="text-lg sm:text-xl font-extrabold text-slate-900">${aciertos} de ${total} correctas al primer intento (${pct}%)</div>
            <p class="text-xs sm:text-sm text-slate-600 mt-1">${pct >= 80 ? '¡Dominas el tema! Continúa con la siguiente slide.' : 'Repasa la explicación paso a paso y vuelve a intentarlo para afianzar.'}</p>
            <button type="button" data-otra class="mt-4 px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-700 text-xs font-bold transition-colors">↺ Repetir quiz</button>
          </div>`;
        $('[data-otra]', cuerpo).addEventListener('click', () => { i = 0; aciertos = 0; respondida = false; fallo = false; pintar(); });
        return;
      }
      const q = P[i];
      cuerpo.innerHTML = `
        <div class="step-anim">
          <div class="flex items-center justify-between gap-2 mb-2">
            <span class="text-[11px] font-extrabold text-[#0F3647] uppercase tracking-wider">Pregunta ${i + 1} de ${P.length}</span>
            <span class="text-[11px] font-bold text-slate-400">Aciertos: ${aciertos}</span>
          </div>
          <div class="h-1.5 rounded-full bg-slate-100 overflow-hidden mb-3"><div class="h-full bg-[#39A900]" style="width:${(i / P.length) * 100}%"></div></div>
          <p class="text-sm sm:text-base font-bold text-slate-900 leading-snug mb-3 prose-lab">${q.p}</p>
          ${q.codigo ? `<div class="mb-3">${bloqueCodigo(q.codigo, { archivo: q.archivo || 'código', compacto: true })}</div>` : ''}
          <div class="grid grid-cols-1 ${q.opciones.length > 2 ? 'sm:grid-cols-2' : ''} gap-2" data-ops>
            ${q.opciones.map((o, k) => `<button type="button" data-op="${k}" class="text-left px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white hover:border-[#39A900] hover:bg-[#EAF6E5]/40 text-xs sm:text-sm text-slate-800 font-semibold transition-colors inline-code"><span class="font-mono text-slate-400 mr-1.5">${String.fromCharCode(65 + k)}.</span>${o}</button>`).join('')}
          </div>
          <div data-feedback class="mt-3"></div>
        </div>`;
      respondida = false; fallo = false;
      $('[data-ops]', cuerpo).addEventListener('click', (e) => {
        const b = e.target.closest('[data-op]');
        if (!b || respondida) return;
        const k = Number(b.dataset.op);
        const fb = $('[data-feedback]', cuerpo);
        if (k === q.correcta) {
          respondida = true;
          if (!fallo) aciertos++;
          b.className = 'text-left px-3.5 py-2.5 rounded-xl border-2 border-[#39A900] bg-[#EAF6E5] text-xs sm:text-sm text-[#1f5e00] font-extrabold inline-code';
          fb.innerHTML = `
            <div class="rounded-xl bg-[#EAF6E5] border border-[#39A900]/30 p-3.5 text-xs sm:text-sm text-slate-800 leading-relaxed prose-lab"><strong class="text-[#2D8200]">✅ ¡Correcto!</strong> ${q.explica || ''}</div>
            <div class="flex justify-end mt-3"><button type="button" data-sig class="px-4 py-2 rounded-xl bg-[#0F172A] hover:bg-slate-800 text-white text-xs font-extrabold transition-colors">${i === P.length - 1 ? 'Ver resultado 🏁' : 'Siguiente pregunta →'}</button></div>`;
          $('[data-sig]', fb).addEventListener('click', () => { i++; pintar(); });
        } else {
          fallo = true;
          b.disabled = true;
          b.className = 'text-left px-3.5 py-2.5 rounded-xl border border-rose-300 bg-rose-50 text-xs sm:text-sm text-rose-800 font-semibold line-through opacity-80 inline-code';
          fb.innerHTML = `<div class="rounded-xl bg-rose-50 border border-rose-200 p-3.5 text-xs sm:text-sm text-rose-900 leading-relaxed prose-lab"><strong>❌ Aún no.</strong> ${(q.pistas && q.pistas[k]) || q.pista || 'Relee la pregunta con calma e inténtalo de nuevo.'}</div>`;
        }
      });
    }
    pintar();
  }

  // ================================================================
  // WIDGET · Checklist persistente
  // ================================================================
  function widgetChecklist(w, s, mounts) {
    const id = uid('ck');
    mounts.push(() => montarChecklist(id, w));
    return `
      <div id="${id}" class="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-sm mb-4 sm:mb-5">
        ${cabeceraWidget(w, `<span data-estado class="px-2.5 py-1 rounded-full text-[11px] font-extrabold shrink-0 bg-slate-100 text-slate-600"></span>`)}
        <div data-items class="grid grid-cols-1 md:grid-cols-2 gap-2.5"></div>
      </div>`;
  }

  function montarChecklist(id, w) {
    const root = document.getElementById(id);
    if (!root) return;
    const cont = $('[data-items]', root);
    const marcados = Store.data.checklist[w.id] || (Store.data.checklist[w.id] = {});
    function pintar() {
      const n = w.items.filter((_, k) => marcados[k]).length;
      const est = $('[data-estado]', root);
      est.textContent = `${n} / ${w.items.length} listos`;
      est.className = `px-2.5 py-1 rounded-full text-[11px] font-extrabold shrink-0 ${n === w.items.length ? 'bg-[#EAF6E5] text-[#2D8200]' : 'bg-slate-100 text-slate-600'}`;
      cont.innerHTML = w.items.map((it, k) => `
        <label class="flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition-colors ${marcados[k] ? 'bg-[#EAF6E5]/60 border-[#39A900]/40' : 'bg-white border-slate-200 hover:border-slate-400'}">
          <input type="checkbox" data-k="${k}" ${marcados[k] ? 'checked' : ''} class="mt-0.5 w-4 h-4 accent-[#39A900] shrink-0">
          <span class="min-w-0">
            <span class="block text-xs sm:text-sm font-bold text-slate-900 ${marcados[k] ? 'line-through decoration-[#39A900]/60' : ''}">${it.t}</span>
            ${it.d ? `<span class="block text-[11px] sm:text-xs text-slate-600 mt-0.5 leading-relaxed inline-code">${it.d}</span>` : ''}
            ${it.cmd ? `<code class="inline-block mt-1.5 text-[11px] font-mono bg-slate-900 text-emerald-300 px-2 py-0.5 rounded-md break-all">${esc(it.cmd)}</code>` : ''}
          </span>
        </label>`).join('');
    }
    cont.addEventListener('change', (e) => {
      const k = e.target.dataset.k;
      if (k == null) return;
      marcados[k] = e.target.checked;
      Store.save();
      pintar();
      if (w.items.every((_, j) => marcados[j])) toast('✅ ¡Checklist completa!', 'ok');
    });
    pintar();
  }

  // ================================================================
  // WIDGET · Diagrama de flujo interactivo
  // ================================================================
  function widgetFlujo(w, s, mounts) {
    const id = uid('flujo');
    mounts.push(() => montarFlujo(id, w));
    return `
      <div id="${id}" class="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-sm mb-4 sm:mb-5">
        ${cabeceraWidget(w, `<button type="button" data-play class="px-4 py-2 rounded-xl bg-[#39A900] hover:bg-[#2D8200] text-white text-xs font-extrabold shadow-sm transition-colors shrink-0">▶ Animar recorrido</button>`)}
        <div data-nodos class="flex flex-col md:flex-row md:items-stretch gap-2"></div>
        <div data-desc class="mt-3.5"></div>
      </div>`;
  }

  function montarFlujo(id, w) {
    const root = document.getElementById(id);
    if (!root) return;
    const nodos = $('[data-nodos]', root);
    const desc = $('[data-desc]', root);
    let activo = 0; let timer = null;
    function pintar() {
      nodos.innerHTML = w.nodos.map((n, k) => `
        ${k ? '<div class="flex items-center justify-center text-slate-300 font-extrabold text-lg md:px-0.5 select-none" aria-hidden="true"><span class="md:hidden">↓</span><span class="hidden md:inline">→</span></div>' : ''}
        <button type="button" data-k="${k}" class="flex-1 min-w-0 text-left rounded-xl border p-3 transition-colors ${k === activo ? 'bg-[#0F3647] border-[#0F3647] text-white shadow-md' : k < activo ? 'bg-[#EAF6E5] border-[#39A900]/30 text-slate-800' : 'bg-white border-slate-200 text-slate-700 hover:border-slate-400'}">
          <div class="text-lg leading-none mb-1">${n.icono || '📄'}</div>
          <div class="text-xs font-extrabold leading-snug">${esc(n.titulo)}</div>
          ${n.archivo ? `<div class="text-[10px] font-mono mt-0.5 ${k === activo ? 'text-emerald-300' : 'text-slate-500'} break-all">${esc(n.archivo)}</div>` : ''}
        </button>`).join('');
      const n = w.nodos[activo];
      desc.innerHTML = `<div class="step-anim grid grid-cols-1 ${n.codigo ? 'lg:grid-cols-2' : ''} gap-4 items-start">
          <div class="prose-lab text-xs sm:text-sm text-slate-700 bg-slate-50 border border-slate-200 rounded-xl p-3.5"><strong class="text-[#0F3647]">${activo + 1}. ${esc(n.titulo)}:</strong> ${n.texto}</div>
          ${n.codigo ? bloqueCodigo(n.codigo, { archivo: n.archivo, resaltar: n.resaltar, compacto: true }) : ''}
        </div>`;
    }
    nodos.addEventListener('click', (e) => { const b = e.target.closest('[data-k]'); if (b) { clearInterval(timer); activo = Number(b.dataset.k); pintar(); } });
    $('[data-play]', root).addEventListener('click', () => {
      clearInterval(timer); activo = 0; pintar();
      timer = setInterval(() => { if (!document.body.contains(root) || activo >= w.nodos.length - 1) { clearInterval(timer); return; } activo++; pintar(); }, 2200);
    });
    pintar();
  }

  // ================================================================
  // WIDGET · Visualizador de Virtual DOM y reconciliación
  // ================================================================
  function widgetVDOM(w, s, mounts) {
    const id = uid('vdom');
    mounts.push(() => montarVDOM(id));
    return `
      <div id="${id}" class="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-sm mb-4 sm:mb-5">
        ${cabeceraWidget(w)}
        <div class="flex flex-wrap gap-2 mb-3.5">
          <button type="button" data-acc="agregar" class="px-3 py-2 rounded-xl bg-[#39A900] hover:bg-[#2D8200] text-white text-xs font-extrabold transition-colors">➕ Agregar producto</button>
          <button type="button" data-acc="precio" class="px-3 py-2 rounded-xl bg-amber-100 hover:bg-amber-200 border border-amber-300 text-amber-900 text-xs font-extrabold transition-colors">✏️ Cambiar precio del 1.º</button>
          <button type="button" data-acc="quitar" class="px-3 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-800 text-xs font-extrabold transition-colors">🗑️ Quitar el último</button>
          <button type="button" data-acc="igual" class="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-700 text-xs font-extrabold transition-colors">🔁 Re-render sin cambios</button>
          <button type="button" data-acc="reset" class="px-3 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-500 text-xs font-bold transition-colors">↺ Reiniciar</button>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-3.5">
          <div class="rounded-xl border border-slate-200 bg-slate-50/70 p-3 min-w-0"><div class="text-[10px] font-extrabold uppercase tracking-wider text-slate-500 mb-1.5">① Virtual DOM anterior</div><div data-antes></div></div>
          <div class="rounded-xl border border-slate-200 bg-slate-50/70 p-3 min-w-0"><div class="text-[10px] font-extrabold uppercase tracking-wider text-slate-500 mb-1.5">② Virtual DOM nuevo (comparado)</div><div data-despues></div></div>
          <div class="rounded-xl border border-slate-800 bg-slate-950 p-3 min-w-0"><div class="text-[10px] font-extrabold uppercase tracking-wider text-emerald-400 mb-1.5">③ Cambios aplicados al DOM real</div><div data-ops class="font-mono text-[11px] text-slate-200 space-y-1"></div></div>
        </div>
        <div class="flex flex-wrap gap-3 mt-3 text-[11px] font-bold text-slate-600">
          <span class="flex items-center gap-1"><span class="w-3 h-3 rounded bg-[#dcfce7] border border-[#22c55e]"></span> Nodo nuevo</span>
          <span class="flex items-center gap-1"><span class="w-3 h-3 rounded bg-[#fef3c7] border border-[#f59e0b]"></span> Nodo actualizado</span>
          <span class="flex items-center gap-1"><span class="w-3 h-3 rounded bg-[#fee2e2] border border-[#ef4444]"></span> Nodo eliminado</span>
          <span class="flex items-center gap-1"><span class="w-3 h-3 rounded bg-white border border-slate-300"></span> Sin cambios (React no lo toca)</span>
        </div>
      </div>`;
  }

  function montarVDOM(id) {
    const root = document.getElementById(id);
    if (!root) return;
    const CATALOGO = [['Café de Garzón', 18000], ['Panela orgánica', 6500], ['Queso del Huila', 14000], ['Achiras', 5000], ['Bizcocho de achira', 7500]];
    const fmt = (n) => '$' + n.toLocaleString('es-CO');
    let productos; let previo; let seq;
    const reset = () => { seq = 3; productos = [{ id: 1, n: 'Café de Garzón', p: 18000 }, { id: 2, n: 'Panela orgánica', p: 6500 }, { id: 3, n: 'Queso del Huila', p: 14000 }]; previo = null; };
    const arbol = () => ({
      tag: 'div', clase: 'tienda', hijos: [
        { tag: 'h2', texto: 'Mercado campesino' },
        { tag: 'span', texto: `${productos.length} productos` },
        { tag: 'ul', hijos: productos.map((x) => ({ tag: 'li', key: x.id, texto: `${x.n} · ${fmt(x.p)}` })) }
      ]
    });
    function diff(a, b, ops, ruta) {
      if (!a) { b.estado = 'nuevo'; ops.push(['➕', `crear <${b.tag}>${b.key != null ? ' key=' + b.key : ''} "${b.texto || ''}"`]); (b.hijos || []).forEach((h) => diff(null, h, ops, ruta)); return; }
      b.estado = a.texto !== b.texto ? 'cambio' : 'igual';
      if (b.estado === 'cambio') ops.push(['✏️', `<${b.tag}>.textContent = "${b.texto}"`]);
      const ah = a.hijos || []; const bh = b.hijos || [];
      const porKey = new Map(ah.filter((x) => x.key != null).map((x) => [x.key, x]));
      bh.forEach((h, k) => diff(h.key != null ? porKey.get(h.key) : ah[k], h, ops, ruta));
      const keysNuevas = new Set(bh.map((x) => x.key));
      b.eliminados = ah.filter((x) => x.key != null && !keysNuevas.has(x.key));
      b.eliminados.forEach((x) => ops.push(['🗑️', `eliminar <${x.tag}> key=${x.key}`]));
    }
    const html = (n, root = true) => `<div class="vnode ${root ? 'root' : ''} ${n.estado && n.estado !== 'igual' ? n.estado : ''}">&lt;${n.tag}${n.key != null ? ` <span class="text-violet-600">key=${n.key}</span>` : ''}&gt; ${n.texto ? `<span class="text-slate-700">${esc(n.texto)}</span>` : ''}${(n.hijos || []).map((h) => html(h, false)).join('')}${(n.eliminados || []).map((x) => `<div class="vnode eliminado">&lt;${x.tag} key=${x.key}&gt; ${esc(x.texto)}</div>`).join('')}</div>`;
    const limpio = (n) => ({ tag: n.tag, key: n.key, texto: n.texto, hijos: (n.hijos || []).map(limpio) });
    function render(accion) {
      const nuevo = arbol();
      const ops = [];
      if (previo) diff(previo, nuevo, ops); else { const marca = (n) => { n.estado = 'igual'; (n.hijos || []).forEach(marca); }; marca(nuevo); }
      $('[data-antes]', root).innerHTML = previo ? html(previo) : '<p class="text-[11px] text-slate-400 italic">Primer render: aún no hay árbol anterior.</p>';
      $('[data-despues]', root).innerHTML = html(nuevo);
      const contados = (n) => 1 + (n.hijos || []).reduce((a, h) => a + contados(h), 0);
      $('[data-ops]', root).innerHTML = (accion ? `<div class="text-sky-300 mb-1">// acción: ${esc(accion)}</div>` : '<div class="text-sky-300 mb-1">// montaje inicial: React crea todo el árbol</div>') +
        (previo ? (ops.length ? ops.map(([i, t]) => `<div>${i} ${esc(t)}</div>`).join('') : '<div class="text-amber-300">Sin diferencias → 0 operaciones en el DOM real 🎯</div>') : `<div>➕ crear ${contados(nuevo)} nodos</div>`) +
        `<div class="mt-2 pt-2 border-t border-slate-800 text-emerald-300">Nodos comparados: ${contados(nuevo)} · Operaciones DOM: ${previo ? ops.length : contados(nuevo)}</div>`;
      previo = limpio(nuevo);
    }
    $$('[data-acc]', root).forEach((b) => b.addEventListener('click', () => {
      const a = b.dataset.acc;
      if (a === 'agregar') { const c = CATALOGO[seq % CATALOGO.length]; seq++; productos = [...productos, { id: seq, n: c[0], p: c[1] }]; render('agregar producto (nuevo arreglo con spread)'); }
      else if (a === 'precio') { if (!productos.length) return; productos = productos.map((x, k) => (k === 0 ? { ...x, p: x.p + 1000 } : x)); render('cambiar precio del primer producto'); }
      else if (a === 'quitar') { if (!productos.length) return; productos = productos.slice(0, -1); render('quitar el último producto'); }
      else if (a === 'igual') render('re-render con el mismo estado');
      else { reset(); render(); }
    }));
    reset(); render();
  }

  // ================================================================
  // Despachador de widgets
  // ================================================================
  const WIDGETS = { playground: widgetPlayground, transpilador: widgetTranspilador, terminal: widgetTerminal, explorador: widgetExplorador, quiz: widgetQuiz, checklist: widgetChecklist, flujo: widgetFlujo, vdom: widgetVDOM };
  function bloqueWidgets(s, mounts) {
    return lista(s.widgets).map((w, k) => (WIDGETS[w.tipo] ? WIDGETS[w.tipo](w, s, mounts, k) : '')).join('');
  }

  function pieNavegacion(s) {
    return `
      <div class="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2 mt-2">
        <button type="button" onclick="App.prev()" class="px-4 py-2.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-xs font-bold transition-colors ${s.n === 1 ? 'invisible' : ''}">← Slide anterior</button>
        <button type="button" onclick="App.next()" class="px-5 py-2.5 rounded-xl bg-[#0F172A] hover:bg-slate-800 text-white text-xs sm:text-sm font-extrabold shadow-sm transition-colors ${s.n === TOTAL ? 'invisible' : ''}">Siguiente slide (${Math.min(s.n + 1, TOTAL)}/${TOTAL}) →</button>
      </div>`;
  }

  function renderTeoria(s, mounts) {
    return encabezadoTeoria(s) + bloquePasos(s, mounts) + bloqueComparar(s.comparar) + bloqueWidgets(s, mounts) + bloqueNota(s.nota) + pieNavegacion(s);
  }

  // ================================================================
  // LABORATORIO de código (validación automática)
  // ================================================================
  function bannerLab(s, contenidoExtra) {
    const m = s.modulo;
    const ids = lista(s.ejercicios).map((e) => e.id).concat(lista(s.widgets).filter((w) => w.id).map((w) => w.id));
    const hechos = ids.filter((x) => Store.done(x)).length;
    return `
      <div class="bg-gradient-to-r from-[#0F3647] to-[#1A4D63] text-white rounded-2xl p-4 sm:p-6 shadow-md mb-4 sm:mb-5">
        <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-3 sm:gap-4">
          <div class="min-w-0">
            <div class="flex flex-wrap items-center gap-2 mb-2">
              <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/10 text-emerald-300 text-[10px] sm:text-xs font-extrabold">${iconoMod(m)} ${esc(etiquetaUnidad().toUpperCase())} ${m.orden} · ${esc(m.titulo.toUpperCase())}</span>
              <span class="text-[10px] sm:text-[11px] font-bold text-slate-300">SLIDE ${s.n} DE ${TOTAL}</span>
            </div>
            <h2 class="text-lg sm:text-2xl font-extrabold leading-snug break-words">${s.titulo}</h2>
            <p class="text-xs sm:text-sm text-slate-200 mt-1 leading-relaxed">${s.descripcion || ''}</p>
          </div>
          <div class="flex items-center justify-between md:justify-start gap-3 bg-slate-900/50 border border-white/15 rounded-xl sm:rounded-2xl px-3.5 py-2.5 shrink-0">
            <div>
              <div class="text-[10px] uppercase tracking-wider text-slate-300 font-bold">Progreso del módulo</div>
              <div data-lab-progreso class="text-sm sm:text-lg font-extrabold text-emerald-400">${hechos} / ${ids.length} retos aprobados</div>
            </div>
          </div>
        </div>
        ${contenidoExtra || ''}
      </div>`;
  }

  function renderLab(s, mounts) {
    if (!lista(s.ejercicios).length) {
      return bannerLab(s) + bloqueWidgets(s, mounts) + bloqueNota(s.nota) + pieNavegacion(s);
    }
    const id = uid('lab');
    const tabs = `
      <div data-tabs class="flex sm:grid sm:grid-cols-${Math.min(s.ejercicios.length, 5)} gap-2 overflow-x-auto pb-1 sm:pb-0 mt-4 pt-3.5 border-t border-white/15">
        ${s.ejercicios.map((ex, k) => `
          <button type="button" data-tab="${k}" class="shrink-0 sm:shrink min-w-[160px] sm:min-w-0 px-3 py-2 rounded-xl text-left border transition-colors flex items-center justify-between gap-1.5">
            <span class="text-xs truncate">Ej. ${k + 1}: ${esc(ex.corto || ex.titulo)}</span>
            <span data-tab-estado="${ex.id}" class="text-xs shrink-0">${Store.done(ex.id) ? '✅' : '⚪'}</span>
          </button>`).join('')}
      </div>`;
    mounts.push(() => montarLab(id, s));
    return `<div id="${id}">${bannerLab(s, tabs)}
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5">
        <div class="lg:col-span-5 space-y-4 min-w-0">
          <div class="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-sm">
            <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
              <span data-badge class="px-2.5 py-1 rounded-md bg-[#EAF6E5] text-[#2D8200] text-xs font-extrabold"></span>
              <code data-archivo class="text-xs font-mono bg-slate-100 text-slate-800 px-2.5 py-1 rounded font-bold break-all"></code>
            </div>
            <h3 data-titulo class="text-base sm:text-lg font-extrabold text-slate-900 mb-2 leading-snug break-words"></h3>
            <div data-enunciado class="prose-lab text-xs sm:text-sm text-slate-700 mb-3 break-words"></div>
            <div data-uso></div>
            <div class="rounded-xl bg-blue-50/80 border border-blue-200 p-3.5 mb-3">
              <div class="text-[11px] font-extrabold uppercase tracking-wider text-blue-800 mb-1">⚛️ ¿Por qué esto importa en un proyecto React + Vite?</div>
              <p data-react class="text-xs text-blue-950 leading-relaxed break-words prose-lab"></p>
            </div>
            <div data-pista class="hidden rounded-xl bg-amber-50 border border-amber-200 p-3.5 text-xs text-amber-900 leading-relaxed break-words prose-lab"></div>
          </div>
          <div class="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-sm">
            <div class="flex items-center justify-between gap-2 mb-3">
              <h4 class="text-xs font-extrabold uppercase tracking-wider text-slate-600">🧪 Batería de validación en vivo</h4>
              <span data-veredicto class="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600 shrink-0">Pendiente</span>
            </div>
            <div data-resultados class="space-y-2 text-xs break-words"></div>
          </div>
        </div>
        <div class="lg:col-span-7 min-w-0 space-y-4">
          <div class="bg-slate-900 rounded-2xl border border-slate-800 overflow-hidden shadow-lg flex flex-col">
            <div class="bg-slate-950 px-3 sm:px-4 py-2.5 sm:py-3 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2">
              <div class="flex items-center gap-1.5 min-w-0">
                <span class="w-2.5 h-2.5 rounded-full bg-rose-500 shrink-0"></span><span class="w-2.5 h-2.5 rounded-full bg-amber-400 shrink-0"></span><span class="w-2.5 h-2.5 rounded-full bg-emerald-500 shrink-0"></span>
                <span data-archivo-editor class="ml-1.5 text-xs font-mono text-slate-300 font-bold truncate"></span>
              </div>
              <div class="flex flex-wrap items-center gap-1.5 w-full sm:w-auto justify-end">
                <button type="button" data-act="plantilla" class="flex-1 sm:flex-initial text-center px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] sm:text-xs font-semibold transition-colors">✍️ Plantilla</button>
                <button type="button" data-act="depurar" class="flex-1 sm:flex-initial text-center px-2.5 py-1.5 rounded-lg bg-rose-950/80 hover:bg-rose-900 text-rose-200 border border-rose-800/60 text-[11px] sm:text-xs font-semibold transition-colors">🐞 Depurar</button>
                <button type="button" data-act="pista" class="flex-1 sm:flex-initial text-center px-2.5 py-1.5 rounded-lg bg-amber-950/80 hover:bg-amber-900 text-amber-200 border border-amber-800/60 text-[11px] sm:text-xs font-semibold transition-colors">💡 Pista</button>
                <button type="button" data-act="solucion" class="flex-1 sm:flex-initial text-center px-2.5 py-1.5 rounded-lg bg-emerald-950/90 hover:bg-emerald-900 text-emerald-200 border border-emerald-700/60 text-[11px] sm:text-xs font-bold transition-colors">📘 Solución explicada</button>
              </div>
            </div>
            <div data-modo class="hidden px-4 py-2 text-[11px] font-bold border-b"></div>
            <div class="p-3 sm:p-4 flex-1 flex flex-col">
              <textarea data-editor rows="16" spellcheck="false" autocapitalize="off" aria-label="Editor del ejercicio" class="editor-area w-full flex-1 font-mono text-xs sm:text-[13px] leading-relaxed bg-slate-900 text-emerald-100 focus:outline-none resize-y"></textarea>
            </div>
            <div class="bg-slate-950 px-3.5 sm:px-4 py-3 border-t border-slate-800 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5">
              <span class="text-[11px] text-slate-400 text-center sm:text-left">⚡ La vista previa se actualiza mientras escribes · <kbd class="!bg-slate-800 !text-slate-200 !border-slate-700">Ctrl</kbd>+<kbd class="!bg-slate-800 !text-slate-200 !border-slate-700">Enter</kbd> valida</span>
              <button type="button" data-validar class="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-[#39A900] hover:bg-[#2D8200] text-white font-extrabold text-xs sm:text-sm shadow-md transition-colors flex items-center justify-center gap-2">▶ Validar código en vivo</button>
            </div>
          </div>
          <div class="bg-white rounded-2xl border border-slate-200 p-3.5 sm:p-4 shadow-sm">
            <div class="flex items-center justify-between gap-2 mb-2.5">
              <h4 class="text-xs font-extrabold uppercase tracking-wider text-slate-600">👀 Vista previa en el navegador</h4>
              <span class="text-[10px] font-bold text-slate-400">así lo vería el usuario</span>
            </div>
            ${marcoNavegador(id + '-host')}
            <div class="mt-2.5 rounded-xl bg-slate-950 border border-slate-800 overflow-hidden">
              <div class="px-3 py-1.5 border-b border-slate-800 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">Consola</div>
              <div data-consola class="max-h-32 overflow-auto px-3 py-2 font-mono text-[11px]"></div>
            </div>
          </div>
        </div>
      </div>
      ${pieNavegacion(s)}
    </div>`;
  }

  function montarLab(id, s) {
    const root = document.getElementById(id);
    if (!root) return;
    const ta = $('[data-editor]', root);
    const consola = crearConsola($('[data-consola]', root));
    consola.limpiar();
    const hostId = id + '-host';
    const sb = new Sandbox(document.getElementById(hostId), { onLog: (l, t) => consola.agregar(l, t), alturaMin: 150, alturaMax: 420 });
    let k = Math.min(Store.data.labSel[s.id] || 0, s.ejercicios.length - 1);
    let validando = false;
    const ex = () => s.ejercicios[k];

    function marcarModo(modo) {
      const el = $('[data-modo]', root);
      if (!modo) { el.classList.add('hidden'); return; }
      el.classList.remove('hidden');
      el.className = `px-4 py-2 text-[11px] font-bold border-b ${modo === 'depurar' ? 'bg-rose-950/60 text-rose-200 border-rose-900' : 'bg-emerald-950/60 text-emerald-200 border-emerald-900'}`;
      el.textContent = modo === 'depurar' ? '🐞 Modo depuración: este código tiene errores típicos de aprendiz. Encuéntralos, corrígelos y valida.' : '📘 Cargaste la solución de referencia. Léela, entiéndela y valida.';
    }

    function seleccionar(nuevo) {
      k = nuevo;
      Store.data.labSel[s.id] = k; Store.save();
      const e = ex();
      $$('[data-tab]', root).forEach((b, j) => {
        b.className = `shrink-0 sm:shrink min-w-[160px] sm:min-w-0 px-3 py-2 rounded-xl text-left border transition-colors flex items-center justify-between gap-1.5 ${j === k ? 'bg-white text-slate-900 border-white font-extrabold shadow-sm' : 'bg-white/10 text-white border-white/15 hover:bg-white/20 font-semibold'}`;
      });
      $('[data-badge]', root).textContent = `EJERCICIO ${k + 1} DE ${s.ejercicios.length}`;
      $('[data-archivo]', root).textContent = e.archivo || `${e.componente}.jsx`;
      $('[data-archivo-editor]', root).textContent = `src/components/${e.archivo || e.componente + '.jsx'}`;
      $('[data-titulo]', root).innerHTML = e.titulo;
      $('[data-enunciado]', root).innerHTML = e.enunciado;
      $('[data-uso]', root).innerHTML = e.uso ? `
        <div class="rounded-xl bg-slate-900 text-slate-200 p-3 font-mono text-[11px] mb-3 space-y-1 overflow-x-auto max-w-full">
          <div class="text-slate-400 font-bold">// Así lo usará el componente padre:</div>
          <div class="text-amber-300 whitespace-pre-wrap break-words">${esc(limpiar(e.uso))}</div>
          ${e.esperado ? `<div class="text-slate-400 font-bold pt-1">// Resultado esperado en pantalla:</div><div class="text-emerald-300 whitespace-pre-wrap break-words">${esc(limpiar(e.esperado))}</div>` : ''}
        </div>` : '';
      $('[data-react]', root).innerHTML = e.react || '';
      const pista = $('[data-pista]', root);
      pista.classList.add('hidden');
      pista.innerHTML = `<strong>💡 Pista:</strong> ${e.pista || ''}`;
      $('[data-veredicto]', root).className = 'text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600 shrink-0';
      $('[data-veredicto]', root).textContent = Store.done(e.id) ? '✅ Aprobado antes' : 'Pendiente';
      $('[data-resultados]', root).innerHTML = `<div class="p-3 rounded-xl bg-slate-50 text-slate-500 border border-slate-200">Escribe tu solución en el editor y presiona <strong>"▶ Validar código en vivo"</strong>. Se ejecutarán ${e.pruebas.length} pruebas automáticas.</div>`;
      ta.value = Store.data.codigo[e.id] != null ? Store.data.codigo[e.id] : limpiar(e.plantilla);
      marcarModo(null);
      vistaPrevia();
    }

    const codigoPreview = () => {
      const e = ex();
      if (!e.uso) return { code: ta.value, entry: e.componente };
      return { code: `${ta.value}\n\nfunction VistaPreviaLab() {\n  return (\n    <>\n${limpiar(e.uso)}\n    </>\n  );\n}\n`, entry: 'VistaPreviaLab' };
    };

    async function vistaPrevia() {
      consola.limpiar();
      estadoPreview(hostId, null, 'compilando…');
      try {
        const { code, entry } = codigoPreview();
        const r = await sb.pedir('run', { code, entry });
        quitarSkeleton(hostId);
        estadoPreview(hostId, r.ok, r.ok ? '● en vivo' : '● error');
        if (!r.ok && r.error) consola.agregar('error', `${r.error.line ? 'Línea ' + r.error.line + ': ' : ''}${r.error.message}${r.error.pista ? '\n💡 ' + r.error.pista : ''}`);
      } catch (err) {
        quitarSkeleton(hostId);
        estadoPreview(hostId, false, '● sin conexión');
        consola.agregar('error', err.message);
      }
    }
    const previaDiferida = debounce(vistaPrevia, 700);

    async function validar() {
      if (validando) return;
      validando = true;
      const e = ex();
      const btn = $('[data-validar]', root);
      btn.disabled = true;
      btn.innerHTML = '⏳ Ejecutando pruebas…';
      const res = $('[data-resultados]', root);
      res.innerHTML = e.pruebas.map(() => '<div class="h-10 rounded-xl bg-slate-100 animate-pulse motion-reduce:animate-none"></div>').join('');
      try {
        const r = await sb.pedir('test', { code: ta.value, entry: e.componente, tests: e.pruebas.map((p) => ({ desc: p.desc, src: p.fn.toString() })) }, 30000);
        pintarResultados(e, r);
      } catch (err) {
        res.innerHTML = `<div class="p-3 rounded-xl bg-rose-50 text-rose-800 border border-rose-200">⚠️ ${esc(err.message)}</div>`;
      } finally {
        validando = false;
        btn.disabled = false;
        btn.innerHTML = '▶ Validar código en vivo';
      }
    }

    function pintarResultados(e, r) {
      const res = $('[data-resultados]', root);
      const ver = $('[data-veredicto]', root);
      if (r.error && !(r.results || []).length) {
        res.innerHTML = `<div class="p-3 rounded-xl bg-rose-50 text-rose-800 border border-rose-200 leading-relaxed"><strong>⚠️ Tu código no compila${r.error.line ? ' (línea ' + r.error.line + ')' : ''}:</strong> ${esc(r.error.message)}${r.error.pista ? `<div class="mt-2 p-2.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-900">💡 ${esc(r.error.pista)}</div>` : ''}</div>`;
        ver.className = 'text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-rose-100 text-rose-700 shrink-0';
        ver.textContent = 'Error de sintaxis';
        return;
      }
      const ok = r.results.filter((x) => x.ok).length;
      res.innerHTML = r.results.map((x, j) => `
        <div class="p-3 rounded-xl border ${x.ok ? 'bg-[#EAF6E5]/60 border-[#39A900]/30' : 'bg-rose-50 border-rose-200'}">
          <div class="flex items-start gap-2"><span class="shrink-0">${x.ok ? '✅' : '❌'}</span><span class="font-bold ${x.ok ? 'text-slate-800' : 'text-rose-900'}">Prueba ${j + 1}: ${esc(x.desc)}</span></div>
          ${x.ok ? '' : `<div class="mt-1.5 pl-6 text-rose-800 leading-relaxed">${esc(x.error)}</div>${x.pista ? `<div class="mt-1.5 ml-6 p-2 rounded-lg bg-amber-50 border border-amber-200 text-amber-900">💡 ${esc(x.pista)}</div>` : ''}`}
        </div>`).join('');
      if (r.ok) {
        ver.className = 'text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#EAF6E5] text-[#2D8200] shrink-0';
        ver.textContent = `✅ ${ok}/${r.results.length} aprobado`;
        const nuevo = Store.complete(e.id, { titulo: e.titulo });
        const tab = $(`[data-tab-estado="${e.id}"]`, root); if (tab) tab.textContent = '✅';
        toast(nuevo ? `🎉 ¡Ejercicio aprobado! ${e.corto || e.titulo}` : '✅ Sigue aprobado. ¡Buen trabajo!', 'ok');
      } else {
        ver.className = 'text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-rose-100 text-rose-700 shrink-0';
        ver.textContent = `${ok}/${r.results.length} pruebas`;
        if (!Store.done(e.id)) { const tab = $(`[data-tab-estado="${e.id}"]`, root); if (tab) tab.textContent = '❌'; }
      }
      const progreso = $('[data-lab-progreso]', root);
      if (progreso) progreso.textContent = `${s.ejercicios.filter((x) => Store.done(x.id)).length} / ${s.ejercicios.length} retos aprobados`;
    }

    mejorarEditor(ta, {
      onRun: validar,
      onChange: (v) => { Store.data.codigo[ex().id] = v; Store.save(); previaDiferida(); }
    });
    $('[data-tabs]', root).addEventListener('click', (e) => { const b = e.target.closest('[data-tab]'); if (b) seleccionar(Number(b.dataset.tab)); });
    $('[data-validar]', root).addEventListener('click', validar);
    $$('[data-act]', root).forEach((b) => b.addEventListener('click', () => {
      const e = ex(); const act = b.dataset.act;
      if (act === 'plantilla') { ta.value = limpiar(e.plantilla); marcarModo(null); }
      else if (act === 'depurar') { ta.value = limpiar(e.depurar); marcarModo('depurar'); }
      else if (act === 'pista') { $('[data-pista]', root).classList.toggle('hidden'); return; }
      else if (act === 'solucion') { App.soluciones(e.id); return; }
      Store.data.codigo[e.id] = ta.value; Store.save();
      vistaPrevia();
    }));
    seleccionar(k);
  }

  // ================================================================
  // Portada y cierre
  // ================================================================
  const todosItems = () => SESIONES.flatMap((se) => se.stats.items);
  function progresoModulo(m) {
    const ids = todosItems().filter((it) => it.modulo === m).map((it) => it.id);
    return { hechos: ids.filter((x) => Store.done(x)).length, total: ids.length };
  }

  // Portada de una sesión: encabezado con la acción principal (continuar) y ruta de lecciones
  function entradasRuta() {
    if (SESION.plan) return SESION.plan.map((p) => ({ plan: p, modulo: MODULOS.find((m) => m.leccion === p.id) || null }));
    return MODULOS.map((m) => ({ plan: { id: m.id, titulo: m.titulo, resumen: m.descripcion, temas: [] }, modulo: m }));
  }

  function renderPortada(s) {
    const entradas = entradasRuta();
    const ultima = Store.data.ultimas[SESION.id] || 1;
    const plural = SESION.plural || 'módulos';
    const hechosTotal = ITEMS.filter((it) => Store.done(it.id)).length;
    const pctTotal = ITEMS.length ? Math.round((hechosTotal / ITEMS.length) * 100) : 0;
    const unidad = etiquetaUnidad();
    const disponibles = entradas.filter((e) => e.modulo).length;
    const cta = ultima > 1
      ? `Continuar en la slide ${ultima}`
      : `Empezar ${unidad.toLowerCase() === 'lección' ? 'la lección 1' : 'el módulo 1'}`;

    const ruta = entradas.map((e, i) => {
      const m = e.modulo;
      const p = m ? progresoModulo(m) : { hechos: 0, total: 0 };
      const completo = m && p.total > 0 && p.hechos === p.total;
      const color = m ? m.color : '#94A3B8';
      const punto = completo
        ? `<span class="w-8 h-8 rounded-full bg-[#2D8200] text-white flex items-center justify-center shrink-0"><i data-lucide="check" class="w-4 h-4" aria-hidden="true"></i><span class="sr-only">Completada</span></span>`
        : `<span class="w-8 h-8 rounded-full border-2 flex items-center justify-center text-xs font-extrabold shrink-0 ${m ? 'bg-white text-slate-900' : 'bg-slate-50 text-slate-400 border-dashed'}" style="${m ? `border-color:${color}` : ''}">${i + 1}</span>`;
      const temas = lista(e.plan.temas).slice(0, 4).map((t) => `<li class="flex items-start gap-1.5"><i data-lucide="chevron-right" class="w-3.5 h-3.5 mt-0.5 text-slate-400 shrink-0"></i><span>${esc(t)}</span></li>`).join('');
      const entregable = e.plan.entregable ? `<p class="mt-2 text-[11px] text-slate-500 flex items-start gap-1.5"><i data-lucide="package-check" class="w-3.5 h-3.5 mt-0.5 shrink-0"></i><span><strong class="text-slate-700">Entregable:</strong> ${esc(e.plan.entregable)}</span></p>` : '';
      const acciones = m ? `
        <div class="flex flex-wrap gap-2 mt-3">
          <button type="button" onclick="App.ir(${primeraDeModulo(m).n})" class="px-3.5 py-2 rounded-lg bg-[#0F172A] hover:bg-slate-800 text-white text-xs font-bold transition-colors flex items-center gap-1.5"><i data-lucide="book-open" class="w-3.5 h-3.5"></i>Ver lección</button>
          ${SLIDES.find((x) => x.tipo === 'lab' && x.modulo === m) ? `<button type="button" onclick="App.ir(${SLIDES.find((x) => x.tipo === 'lab' && x.modulo === m).n})" class="px-3.5 py-2 rounded-lg bg-white hover:bg-slate-50 border border-slate-300 text-slate-800 text-xs font-bold transition-colors flex items-center gap-1.5"><i data-lucide="flask-conical" class="w-3.5 h-3.5"></i>Reto${p.total ? ` · ${p.hechos}/${p.total}` : ''}</button>` : ''}
        </div>` : `<p class="mt-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-100 text-slate-600 text-[11px] font-bold"><i data-lucide="clock" class="w-3.5 h-3.5"></i>Se publica en la sesión de clase correspondiente</p>`;
      return `
        <li class="relative flex gap-3 sm:gap-4 ${i < entradas.length - 1 ? 'pb-5' : ''}">
          ${i < entradas.length - 1 ? '<span class="absolute left-4 top-8 bottom-0 w-px bg-slate-200" aria-hidden="true"></span>' : ''}
          <div class="relative z-10">${punto}</div>
          <article class="flex-1 min-w-0 rounded-xl border bg-white p-4 ${m ? 'border-slate-200 shadow-sm' : 'border-dashed border-slate-300 bg-slate-50/60'}">
            <div class="flex flex-wrap items-center gap-2 mb-1">
              <span class="text-[11px] font-extrabold uppercase tracking-wider" style="color:${color}">${esc(unidad)} ${i + 1}</span>
              ${e.plan.duracion ? `<span class="text-[11px] text-slate-400 font-semibold">· ${esc(e.plan.duracion)}</span>` : ''}
            </div>
            <h3 class="text-sm sm:text-base font-extrabold text-slate-900 leading-snug">${esc(e.plan.titulo)}</h3>
            <p class="text-xs sm:text-[13px] text-slate-600 leading-relaxed mt-1">${e.plan.resumen || ''}</p>
            ${temas ? `<ul class="mt-2.5 grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1 text-xs text-slate-600">${temas}</ul>` : ''}
            ${entregable}
            ${m && p.total ? `<div class="h-1 rounded-full bg-slate-100 overflow-hidden mt-3"><div class="h-full rounded-full" style="width:${Math.round((p.hechos / p.total) * 100)}%;background:${color}"></div></div>` : ''}
            ${acciones}
          </article>
        </li>`;
    }).join('');

    const bloques = lista(SESION.bloques).map((b) => `
      <div class="min-w-0">
        <div class="flex items-center gap-2 text-xs font-extrabold text-slate-900"><i data-lucide="${b.icono}" class="w-4 h-4 text-[#39A900]"></i>${esc(b.titulo)}</div>
        <p class="text-xs text-slate-600 leading-relaxed mt-1">${b.texto}</p>
      </div>`).join('');

    const pasosUso = lista(SESION.comoUsar).map((t, i) => `
      <li class="flex gap-3"><span class="w-6 h-6 rounded-full bg-emerald-400/20 text-emerald-300 text-xs font-extrabold flex items-center justify-center shrink-0">${i + 1}</span><span>${t}</span></li>`).join('');

    return `
      <nav aria-label="Ruta de navegación" class="mb-4 text-xs text-slate-500 flex items-center gap-1.5">
        <a href="#/" class="hover:text-slate-900 font-semibold flex items-center gap-1"><i data-lucide="layout-grid" class="w-3.5 h-3.5"></i>Sesiones</a>
        <i data-lucide="chevron-right" class="w-3.5 h-3.5"></i><span class="font-bold text-slate-800 truncate">${esc(SESION.titulo)}</span>
      </nav>

      <section class="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 mb-8">
        <div class="lg:col-span-8 min-w-0">
          <p class="text-[11px] sm:text-xs font-extrabold uppercase tracking-widest text-[#2D8200]">Sesión ${SESION.orden} · SENA CADPH Garzón · ADSO ${FICHA}</p>
          <h1 class="mt-2 text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-[#0B192C] leading-[1.1]">${esc(SESION.titulo)}</h1>
          <p class="mt-3 text-sm sm:text-lg text-slate-600 leading-relaxed max-w-2xl">${SESION.lema}</p>
          <div class="mt-5 flex flex-wrap items-center gap-3">
            <button type="button" onclick="App.ir(${ultima > 1 ? ultima : 2})" class="px-5 py-3 min-h-[44px] rounded-xl bg-[#2D8200] hover:bg-[#256B00] text-white font-extrabold text-sm shadow-sm flex items-center gap-2 transition-colors"><i data-lucide="play" class="w-4 h-4" aria-hidden="true"></i>${cta}</button>
            ${EJERCICIOS.length ? `<button type="button" onclick="App.soluciones()" class="px-4 py-3 rounded-xl bg-white hover:bg-slate-50 border border-slate-300 text-slate-800 font-bold text-sm flex items-center gap-2 transition-colors"><i data-lucide="lightbulb" class="w-4 h-4"></i>Soluciones explicadas</button>` : ''}
          </div>
        </div>
        <aside class="lg:col-span-4 rounded-2xl bg-[#0B192C] text-white p-5 min-w-0" aria-label="Resumen de la sesión">
          <div class="flex items-end justify-between gap-3">
            <div><div class="text-4xl font-extrabold leading-none">${pctTotal}<span class="text-xl text-slate-400">%</span></div><div class="text-[11px] text-slate-400 mt-1 font-semibold">de tus retos completados</div></div>
            <div class="text-right text-xs text-slate-300 leading-relaxed">${SESION.stats.slides} slides · ${SESION.stats.retos} retos<br>${disponibles} de ${entradas.length} ${esc(plural)} publicad${unidad === 'Lección' ? 'as' : 'os'}</div>
          </div>
          <div class="h-1.5 rounded-full bg-white/15 overflow-hidden mt-4"><div class="h-full rounded-full bg-[#39A900]" style="width:${pctTotal}%"></div></div>
          <div class="mt-4 flex flex-wrap gap-1.5">${lista(SESION.tecnologias).map((t) => `<span class="px-2 py-0.5 rounded-md bg-white/10 text-[11px] font-bold text-slate-200">${esc(t)}</span>`).join('')}</div>
        </aside>
      </section>

      ${bloques ? `<section class="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8 pb-8 border-b border-slate-200" aria-label="Qué encontrarás">${bloques}</section>` : ''}

      <section class="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
        <div class="lg:col-span-8 min-w-0">
          <h2 class="text-lg sm:text-xl font-extrabold text-slate-900 mb-4">Ruta de ${esc(plural)}</h2>
          <ol class="list-none m-0 p-0">${ruta}</ol>
        </div>
        <aside class="lg:col-span-4 min-w-0">
          <div class="lg:sticky lg:top-24 rounded-2xl bg-[#0F3647] text-white p-5">
            <h2 class="text-sm font-extrabold mb-3 flex items-center gap-2"><i data-lucide="compass" class="w-4 h-4 text-emerald-300"></i>Cómo trabajar esta sesión</h2>
            <ol class="list-none m-0 p-0 space-y-3 text-xs text-slate-200 leading-relaxed">${pasosUso}</ol>
            <p class="text-[11px] text-slate-400 mt-4 pt-3 border-t border-white/10">Atajos: <kbd>←</kbd> <kbd>→</kbd> navegar · <kbd>Ctrl</kbd>+<kbd>Enter</kbd> validar · <kbd>Esc</kbd> cerrar índice.</p>
          </div>
        </aside>
      </section>`;
  }

  // Hub: punto de entrada con todas las sesiones del curso
  function renderHub() {
    if (!SESIONES.length) {
      return '<div role="alert" class="max-w-xl mx-auto mt-10 p-5 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-sm text-center">No se pudo cargar el contenido del curso. Recarga la página; si persiste, avisa al instructor.</div>';
    }
    const global = SESIONES.reduce((a, se) => { a.t += se.stats.retos; a.h += se.stats.ids.filter((id) => Store.done(id)).length; return a; }, { t: 0, h: 0 });
    const activa = SESIONES.find((x) => x.id === Store.data.sesionActiva) || null;
    const continuar = activa && (Store.data.ultimas[activa.id] || 1) > 1
      ? `<button type="button" onclick="App.sesion('${activa.id}', ${Store.data.ultimas[activa.id]})" class="px-5 py-3 min-h-[44px] rounded-xl bg-[#2D8200] hover:bg-[#256B00] text-white font-extrabold text-sm shadow-sm flex items-center gap-2 transition-colors"><i data-lucide="play" class="w-4 h-4" aria-hidden="true"></i>Continuar: ${esc(activa.titulo)}</button>`
      : `<button type="button" onclick="App.sesion('${SESIONES[0].id}')" class="px-5 py-3 min-h-[44px] rounded-xl bg-[#2D8200] hover:bg-[#256B00] text-white font-extrabold text-sm shadow-sm flex items-center gap-2 transition-colors"><i data-lucide="play" class="w-4 h-4" aria-hidden="true"></i>Empezar por la sesión 1</button>`;

    const tarjeta = (se, grande) => {
      const hechos = se.stats.ids.filter((id) => Store.done(id)).length;
      const pct = se.stats.retos ? Math.round((hechos / se.stats.retos) * 100) : 0;
      const plan = lista(se.plan);
      const publicadas = plan.length ? plan.filter((p) => TODOS_MODULOS.some((m) => m.leccion === p.id)).length : se.stats.lecciones;
      const estaciones = plan.length ? `
        <ol class="list-none m-0 p-0 flex flex-wrap items-center gap-1.5 mt-4" aria-label="Lecciones de la sesión">
          ${plan.map((p, i) => { const ok = TODOS_MODULOS.some((m) => m.leccion === p.id); return `<li class="flex items-center gap-1.5"><span title="${esc(p.titulo)}" class="w-7 h-7 rounded-full text-xs font-extrabold flex items-center justify-center ${ok ? 'bg-[#2D8200] text-white' : 'border border-dashed border-slate-400 text-slate-600'}" aria-hidden="true">${i + 1}</span><span class="sr-only">${esc(p.titulo)}: ${ok ? 'publicada' : 'próximamente'}</span>${i < plan.length - 1 ? '<span class="w-2 h-px bg-slate-300" aria-hidden="true"></span>' : ''}</li>`; }).join('')}
        </ol>` : '';
      return `
        <article class="rounded-2xl border ${grande ? 'border-[#0B192C] bg-[#0B192C] text-white' : 'border-slate-200 bg-white text-slate-900'} p-5 sm:p-7 flex flex-col min-w-0">
          <div class="flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-widest ${grande ? 'text-emerald-300' : 'text-[#2D8200]'}"><i data-lucide="${se.icono}" class="w-4 h-4"></i>Sesión ${se.orden}<span class="${grande ? 'text-slate-500' : 'text-slate-300'}">·</span><span class="${grande ? 'text-slate-300' : 'text-slate-500'}">${esc(se.nivel)}</span></div>
          <h2 class="mt-2 ${grande ? 'text-2xl sm:text-3xl' : 'text-xl sm:text-2xl'} font-extrabold leading-tight">${esc(se.titulo)}</h2>
          <p class="mt-2 text-sm leading-relaxed ${grande ? 'text-slate-300' : 'text-slate-600'} flex-1">${se.lema}</p>
          ${estaciones}
          <div class="mt-4 flex flex-wrap gap-1.5">${lista(se.tecnologias).map((t) => `<span class="px-2 py-0.5 rounded-md text-[11px] font-bold ${grande ? 'bg-white/10 text-slate-200' : 'bg-slate-100 text-slate-700'}">${esc(t)}</span>`).join('')}</div>
          <div class="mt-5 flex flex-wrap items-center justify-between gap-3">
            <div class="text-xs ${grande ? 'text-slate-400' : 'text-slate-500'} font-semibold">${publicadas}/${plan.length || se.stats.lecciones} ${esc(se.plural)} ·${se.stats.slides} slides · ${pct}% completado</div>
            <button type="button" onclick="App.sesion('${se.id}')" class="px-4 py-2.5 rounded-xl ${grande ? 'bg-[#2D8200] hover:bg-[#256B00] text-white' : 'bg-[#0B192C] hover:bg-slate-800 text-white'} text-sm font-extrabold flex items-center gap-2 transition-colors">Abrir sesión<i data-lucide="arrow-right" class="w-4 h-4"></i></button>
          </div>
        </article>`;
    };

    return `
      <section class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end mb-8 sm:mb-10">
        <div class="lg:col-span-8 min-w-0">
          <p class="text-[11px] sm:text-xs font-extrabold uppercase tracking-widest text-[#2D8200]">SENA Regional Huila · CADPH Garzón · ADSO ${FICHA}</p>
          <h1 class="mt-2 text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-[#0B192C] leading-[1.05]">Aprende React construyendo software real</h1>
          <p class="mt-4 text-sm sm:text-lg text-slate-600 leading-relaxed max-w-2xl">Dos sesiones encadenadas: primero entiendes React con laboratorios que se validan solos; después levantas una aplicación MERN completa, del primer commit a producción.</p>
          <div class="mt-6 flex flex-wrap items-center gap-3">${continuar}
            <button type="button" onclick="App.exportar()" class="px-4 py-3 rounded-xl bg-white hover:bg-slate-50 border border-slate-300 text-slate-800 font-bold text-sm flex items-center gap-2 transition-colors"><i data-lucide="download" class="w-4 h-4"></i>Evidencia JSON</button>
          </div>
        </div>
        <div class="lg:col-span-4 rounded-2xl border border-slate-200 bg-white p-5 min-w-0">
          <div class="text-[11px] font-extrabold uppercase tracking-wider text-slate-500">Tu avance en el curso</div>
          <div class="mt-1 text-3xl font-extrabold text-[#0B192C]">${global.h}<span class="text-lg text-slate-400"> / ${global.t} retos</span></div>
          <div class="h-1.5 rounded-full bg-slate-100 overflow-hidden mt-3"><div class="h-full rounded-full bg-[#39A900]" style="width:${global.t ? Math.round((global.h / global.t) * 100) : 0}%"></div></div>
          <p class="text-[11px] text-slate-500 mt-2">Se guarda en este navegador. Descarga la evidencia al terminar cada sesión.</p>
        </div>
      </section>

      <section class="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 mb-10" aria-label="Sesiones del curso">
        <div class="lg:col-span-5 flex">${tarjeta(SESIONES[0], false)}</div>
        <div class="lg:col-span-7 flex">${SESIONES[1] ? tarjeta(SESIONES[1], true) : ''}</div>
      </section>

      <section class="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7" aria-labelledby="ruta-curso">
        <h2 id="ruta-curso" class="text-base sm:text-lg font-extrabold text-slate-900">Cómo se conectan las dos sesiones</h2>
        <div class="mt-4 grid grid-cols-1 md:grid-cols-3 gap-5 text-sm text-slate-600 leading-relaxed">
          <div><div class="flex items-center gap-2 font-extrabold text-slate-900"><i data-lucide="book-open" class="w-4 h-4 text-[#39A900]"></i>1 · Entiende</div><p class="mt-1 text-xs sm:text-sm">Slides paso a paso con comparativas de error común vs. buena práctica.</p></div>
          <div><div class="flex items-center gap-2 font-extrabold text-slate-900"><i data-lucide="flask-conical" class="w-4 h-4 text-[#39A900]"></i>2 · Practica</div><p class="mt-1 text-xs sm:text-sm">Retos con validación automática y simuladores de terminal.</p></div>
          <div><div class="flex items-center gap-2 font-extrabold text-slate-900"><i data-lucide="rocket" class="w-4 h-4 text-[#39A900]"></i>3 · Construye</div><p class="mt-1 text-xs sm:text-sm">Un proyecto MERN real con seguridad, estado y diseño responsivo.</p></div>
        </div>
      </section>`;
  }

  function renderCierre(s) {
    const hechos = ITEMS.filter((it) => Store.done(it.id)).length;
    const pct = ITEMS.length ? Math.round((hechos / ITEMS.length) * 100) : 0;
    const c = SESION.cierre || {};
    const evidencia = lista(c.evidencia);
    const siguiente = lista(c.siguiente);
    return `
      <div class="bg-gradient-to-r from-[#0F3647] via-[#134156] to-[#1A4D63] text-white rounded-2xl sm:rounded-3xl p-5 sm:p-7 shadow-md mb-5">
        <div class="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div class="space-y-2 max-w-3xl">
            <span class="inline-flex px-3 py-1 rounded-full bg-emerald-400/15 border border-emerald-300/30 text-emerald-300 text-xs font-extrabold">🏁 SLIDE ${s.n} DE ${TOTAL} · CIERRE DE LA SESIÓN</span>
            <h2 class="text-xl sm:text-3xl font-extrabold leading-tight">${c.titulo || '¡Sesión completada!'}</h2>
            <p class="text-xs sm:text-sm text-slate-200 leading-relaxed">Completaste <strong>${hechos} de ${ITEMS.length}</strong> retos evaluables (${pct}%). Descarga tu evidencia y llévala a tu proyecto real.</p>
          </div>
          <button type="button" onclick="App.exportar()" class="w-full sm:w-auto px-5 py-3 rounded-xl bg-[#39A900] hover:bg-[#2D8200] text-white font-extrabold text-xs sm:text-sm shadow-sm transition-colors">⬇ Descargar evidencia (JSON)</button>
        </div>
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 mb-5">
        ${MODULOS.map((m) => { const p = progresoModulo(m); return `
          <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
            <div class="flex items-center justify-between gap-2"><span class="text-xs font-extrabold text-slate-900">${iconoMod(m)} ${esc(etiquetaUnidad().charAt(0))}${m.orden} · ${esc(m.corto)}</span><span class="text-[11px] font-mono font-bold ${p.hechos === p.total ? 'text-[#2D8200]' : 'text-slate-500'}">${p.hechos}/${p.total}</span></div>
            <div class="h-1.5 rounded-full bg-slate-100 overflow-hidden mt-2"><div class="h-full rounded-full" style="width:${p.total ? (p.hechos / p.total) * 100 : 0}%;background:${m.color}"></div></div>
          </div>`; }).join('')}
      </div>
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-5 mb-5">
        <div class="bg-white rounded-2xl border border-slate-200 p-4 sm:p-6 shadow-sm">
          <h3 class="text-sm sm:text-base font-extrabold text-slate-900 mb-3">📌 ${esc(c.tituloEvidencia || 'Proyecto de evidencia en tu computador')}</h3>
          <ol class="prose-lab text-xs sm:text-sm text-slate-700">${evidencia.map((x) => `<li>${x}</li>`).join('')}</ol>
        </div>
        <div class="bg-white rounded-2xl border border-slate-200 p-4 sm:p-6 shadow-sm">
          <h3 class="text-sm sm:text-base font-extrabold text-slate-900 mb-3">🚀 ¿Qué sigue?</h3>
          <ul class="prose-lab text-xs sm:text-sm text-slate-700">${siguiente.map((x) => `<li>${x}</li>`).join('')}</ul>
        </div>
      </div>
      ${pieNavegacion(s)}`;
  }

  // ================================================================
  // Centro de soluciones explicadas
  // ================================================================
  let solucionActual = null;
  let filtroSol = 'todos';

  function renderSoluciones(exId) {
    const item = EJERCICIOS.find((x) => x.id === exId) || EJERCICIOS[0];
    solucionActual = item;
    if (!item) return '<p class="text-center text-slate-500 py-10">Aún no hay ejercicios.</p>';
    const ex = item.ex;
    const visibles = EJERCICIOS.filter((x) => filtroSol === 'todos' || x.modulo.id === filtroSol);
    const modulosConEj = MODULOS.filter((m) => EJERCICIOS.some((x) => x.modulo === m));
    const explicacion = ex.explicacion || {};
    return `
      <div class="space-y-5">
        <div class="bg-gradient-to-r from-[#0F3647] via-[#134156] to-[#1A4D63] text-white rounded-2xl sm:rounded-3xl p-5 sm:p-7 shadow-md">
          <div class="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div class="space-y-2 max-w-3xl">
              <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-400/20 border border-amber-300/30 text-amber-300 text-xs font-extrabold">📘 CENTRO DE SOLUCIONES · ${EJERCICIOS.length} EJERCICIOS</div>
              <h2 class="text-xl sm:text-3xl font-extrabold leading-tight">Soluciones explicadas paso a paso</h2>
              <p class="text-xs sm:text-sm text-slate-200 leading-relaxed">Primero intenta resolver el reto. Si te bloqueas, estudia aquí la explicación sencilla, la técnica y el error común; luego cárgala en el laboratorio y valídala.</p>
            </div>
            <div class="flex flex-col sm:flex-row gap-2 shrink-0">
              <button type="button" onclick="App.cargarSolucion()" class="px-4 py-2.5 rounded-xl bg-[#39A900] hover:bg-[#2D8200] text-white font-extrabold text-xs sm:text-sm shadow-sm transition-colors">⚡ Cargar y probar en el laboratorio</button>
              <button type="button" onclick="App.cerrarSoluciones()" class="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white font-bold text-xs sm:text-sm transition-colors">← Volver a las slides</button>
            </div>
          </div>
          <div class="flex flex-wrap items-center gap-1.5 sm:gap-2 mt-5 pt-4 border-t border-white/15">
            <button type="button" onclick="App.filtrarSoluciones('todos')" class="px-3 py-1.5 rounded-xl text-xs font-extrabold transition-colors ${filtroSol === 'todos' ? 'bg-white text-slate-900' : 'bg-white/10 text-white hover:bg-white/20'}">Todos (${EJERCICIOS.length})</button>
            ${modulosConEj.map((m) => `<button type="button" onclick="App.filtrarSoluciones('${m.id}')" class="px-3 py-1.5 rounded-xl text-xs font-extrabold transition-colors ${filtroSol === m.id ? 'bg-white text-slate-900' : 'bg-white/10 text-white hover:bg-white/20'}">M${m.num} · ${esc(m.corto)}</button>`).join('')}
          </div>
        </div>
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5">
          <aside class="lg:col-span-4 min-w-0">
            <div class="bg-white rounded-2xl border border-slate-200 shadow-sm p-2.5 max-h-[70vh] overflow-y-auto space-y-1.5">
              ${visibles.map((x) => `
                <button type="button" onclick="App.soluciones('${x.id}')" class="w-full text-left p-2.5 rounded-xl border transition-colors flex items-center justify-between gap-2 ${x.id === item.id ? 'bg-[#0F3647] border-[#0F3647] text-white' : 'bg-white border-slate-200 hover:border-slate-400 text-slate-800'}">
                  <span class="min-w-0"><span class="block text-[10px] font-extrabold uppercase tracking-wider ${x.id === item.id ? 'text-emerald-300' : 'text-slate-400'}">M${x.modulo.num} · Ej. ${x.indice + 1}</span><span class="block text-xs font-bold truncate">${esc(x.ex.corto || x.ex.titulo)}</span></span>
                  <span class="text-xs shrink-0">${Store.done(x.id) ? '✅' : '⚪'}</span>
                </button>`).join('')}
            </div>
          </aside>
          <article class="lg:col-span-8 min-w-0 bg-white rounded-2xl border border-slate-200 shadow-sm p-4 sm:p-6">
            <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
              <span class="px-2.5 py-1 rounded-md bg-[#EAF6E5] text-[#2D8200] text-xs font-extrabold">MÓDULO ${item.modulo.num} · EJERCICIO ${item.indice + 1}</span>
              <code class="text-xs font-mono bg-slate-100 text-slate-800 px-2.5 py-1 rounded font-bold">${esc(ex.archivo || ex.componente + '.jsx')}</code>
            </div>
            <h3 class="text-lg sm:text-xl font-extrabold text-slate-900 mb-2">${ex.titulo}</h3>
            <div class="prose-lab text-xs sm:text-sm text-slate-600 mb-4">${ex.enunciado}</div>
            <div class="rounded-2xl bg-[#EAF6E5]/60 border border-[#39A900]/25 p-4 sm:p-5 mb-4">
              <div class="flex items-center gap-2 mb-2"><span class="w-6 h-6 rounded-lg bg-[#39A900] text-white font-extrabold text-xs flex items-center justify-center shrink-0">1</span><h4 class="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-[#2D8200]">Explicación sencilla</h4></div>
              <div class="prose-lab text-xs sm:text-sm text-slate-800">${explicacion.facil || ''}</div>
            </div>
            <div class="grid grid-cols-1 xl:grid-cols-2 gap-4 mb-4">
              <div class="min-w-0"><div class="text-xs font-extrabold text-emerald-700 mb-1.5">✅ Solución de referencia</div>${bloqueCodigo(ex.solucion, { archivo: ex.archivo || ex.componente + '.jsx' })}</div>
              <div class="min-w-0"><div class="text-xs font-extrabold text-rose-700 mb-1.5">🐞 Error común (modo depuración)</div>${bloqueCodigo(ex.depurar, { archivo: (ex.archivo || ex.componente + '.jsx') + ' · con errores' })}</div>
            </div>
            <div class="rounded-2xl bg-slate-50 border border-slate-200 p-4 sm:p-5 mb-4">
              <div class="flex items-center gap-2 mb-2"><span class="w-6 h-6 rounded-lg bg-[#0F3647] text-white font-extrabold text-xs flex items-center justify-center shrink-0">2</span><h4 class="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-[#0F3647]">Explicación técnica: ¿qué hace React?</h4></div>
              <div class="prose-lab text-xs sm:text-sm text-slate-700">${explicacion.tecnica || ''}</div>
            </div>
            <div class="rounded-2xl bg-blue-50/80 border border-blue-200 p-4 sm:p-5">
              <div class="flex items-center gap-2 mb-2"><span class="w-6 h-6 rounded-lg bg-blue-700 text-white font-extrabold text-xs flex items-center justify-center shrink-0">3</span><h4 class="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-blue-900">¿Qué estaba mal en el código con errores?</h4></div>
              <div class="prose-lab text-xs sm:text-sm text-blue-950">${explicacion.error || ''}</div>
            </div>
          </article>
        </div>
      </div>`;
  }

  // ================================================================
  // Navegación, marcadores y vistas
  // ================================================================
  let actual = 1;
  let vista = 'slides';

  function actualizarMarcadores() {
    const hechos = ITEMS.filter((it) => Store.done(it.id)).length;
    const badge = $('#global-score-badge');
    if (badge) badge.textContent = `${hechos} / ${ITEMS.length}`;
  }

  function actualizarCabecera() {
    $$('.slide-counter-display').forEach((el) => { el.textContent = `${actual} / ${TOTAL}`; });
    const bar = $('#slide-progress-bar');
    if (bar) bar.style.width = TOTAL ? `${(actual / TOTAL) * 100}%` : '0%';
    actualizarMarcadores();
  }

  function render() {
    destruirActivos();
    CODIGOS.clear();
    const main = $('#app-main');
    const mounts = [];
    let html;
    document.body.dataset.vista = vista;
    document.body.dataset.ejercicios = String(EJERCICIOS.length);
    const marca = $('#brand-title');
    const sub = $('#brand-sub');
    if (marca) marca.textContent = SESION ? SESION.marca : 'CURSO DE REACT · ADSO';
    if (sub) sub.textContent = SESION ? SESION.titulo : 'Dos sesiones: introducción a React y proyecto fullstack MERN';
    if (vista === 'hub') {
      html = renderHub();
      document.title = 'Curso de React y MERN · ADSO 3314621';
    } else if (vista === 'soluciones') {
      html = renderSoluciones(solucionActual && solucionActual.id);
      document.title = `Soluciones explicadas · ${SESION.titulo} · ADSO 3314621`;
    } else {
      const s = SLIDES[actual - 1];
      if (s.tipo === 'portada') html = renderPortada(s);
      else if (s.tipo === 'cierre') html = renderCierre(s);
      else if (s.tipo === 'lab') html = renderLab(s, mounts);
      else html = renderTeoria(s, mounts);
      document.title = `${actual}/${TOTAL} · ${textoPlano(s.titulo)} · ${SESION.corto} ADSO`;
    }
    main.innerHTML = `<div class="slide-view max-w-7xl mx-auto px-3 sm:px-6 py-4 sm:py-6">${html}</div>`;
    mounts.forEach((fn) => { try { fn(); } catch (e) { console.error('Error montando widget:', e); } });
    actualizarCabecera();
    pintarIndice();
    if (window.lucide) window.lucide.createIcons();
    // Accesibilidad: al cambiar de vista el foco pasa al contenido para teclado y lectores de pantalla
    main.setAttribute('tabindex', '-1');
    main.focus({ preventScroll: true });
  }

  const hashSlide = (n) => `#/s/${SESION.id}/${n}`;

  function irASlide(n, { scroll = true } = {}) {
    if (!SESION) { irAHub(); return; }
    n = Math.max(1, Math.min(TOTAL, Number(n) || 1));
    const destino = hashSlide(n);
    if (location.hash !== destino) { history.pushState(null, '', destino); }
    vista = 'slides';
    actual = n;
    Store.data.ultimas[SESION.id] = n; Store.data.sesionActiva = SESION.id; Store.save();
    render();
    if (scroll) window.scrollTo({ top: 0 });
  }

  function irAHub() {
    if (location.hash !== '#/') history.pushState(null, '', '#/');
    vista = 'hub';
    render();
    window.scrollTo({ top: 0 });
  }

  function rutaDesdeHash() {
    const h = location.hash;
    // Compatibilidad con enlaces antiguos: #/slide/N y #/soluciones/id pertenecen a la sesión 1
    let m = h.match(/^#\/slide\/(\d+)/);
    if (m) {
      cargarSesion('react'); vista = 'slides'; actual = Math.max(1, Math.min(TOTAL, Number(m[1])));
      Store.data.ultimas.react = actual; Store.data.sesionActiva = 'react'; Store.save();
      history.replaceState(null, '', hashSlide(actual));
      render(); return;
    }
    m = h.match(/^#\/soluciones(?:\/([\w-]+))?/);
    if (m) { cargarSesion('react'); vista = 'soluciones'; solucionActual = EJERCICIOS.find((x) => x.id === m[1]) || EJERCICIOS[0]; render(); return; }
    m = h.match(/^#\/s\/([\w-]+)\/soluciones(?:\/([\w-]+))?/);
    if (m && cargarSesion(m[1]) && EJERCICIOS.length) { vista = 'soluciones'; solucionActual = EJERCICIOS.find((x) => x.id === m[2]) || EJERCICIOS[0]; render(); return; }
    m = h.match(/^#\/s\/([\w-]+)\/(\d+)/);
    if (m && cargarSesion(m[1])) { vista = 'slides'; actual = Math.max(1, Math.min(TOTAL, Number(m[2]))); Store.data.sesionActiva = SESION.id; render(); return; }
    m = h.match(/^#\/s\/([\w-]+)\/?$/);
    if (m && cargarSesion(m[1])) { vista = 'slides'; actual = 1; render(); return; }
    cargarSesion('');
    vista = 'hub';
    render();
  }

  // ---------- Índice (modal) ----------
  function pintarIndice() {
    const cont = $('#index-list');
    if (!cont) return;
    let html = '';
    let grupo = null;
    SLIDES.forEach((s) => {
      const g = s.modulo ? s.modulo : null;
      if (g !== grupo) {
        grupo = g;
        html += `<div class="sm:col-span-2 mt-2 first:mt-0 text-[11px] font-extrabold uppercase tracking-wider text-[#0F3647] flex items-center gap-2">${g ? `${iconoMod(g)} ${esc(etiquetaUnidad())} ${g.orden} · ${esc(g.titulo)}` : '🏠 General'}<span class="flex-1 h-px bg-slate-200"></span></div>`;
      }
      const esActual = s.n === actual && vista === 'slides';
      const tipo = s.tipo === 'lab' ? '🧪 Laboratorio' : s.tipo === 'portada' ? 'Inicio' : s.tipo === 'cierre' ? 'Cierre' : 'Teoría';
      html += `
        <button type="button" onclick="App.ir(${s.n}); App.indice(false);" class="text-left p-2.5 sm:p-3 rounded-xl border transition-colors flex items-center justify-between gap-2 ${esActual ? 'bg-[#0F3647] border-[#0F3647] text-white' : s.tipo === 'lab' ? 'bg-[#EAF6E5]/50 border-[#39A900]/30 hover:border-[#39A900]' : 'bg-white border-slate-200 hover:border-slate-400'}">
          <span class="min-w-0"><span class="block text-[10px] font-extrabold uppercase tracking-wider ${esActual ? 'text-emerald-300' : 'text-slate-400'}">Slide ${s.n} · ${tipo}</span><span class="block text-xs font-bold ${esActual ? 'text-white' : 'text-slate-900'} truncate">${String(s.titulo).replace(/<[^>]+>/g, '')}</span></span>
          <span class="px-2 py-0.5 rounded text-[11px] font-mono font-bold shrink-0 ${esActual ? 'bg-white/15 text-white' : 'bg-slate-100 text-slate-600'}">${s.n}/${TOTAL}</span>
        </button>`;
    });
    cont.innerHTML = html;
  }

  function toggleIndice(forzar) {
    const modal = $('#index-modal');
    const abrir = forzar != null ? forzar : modal.classList.contains('hidden');
    modal.classList.toggle('hidden', !abrir);
    document.body.style.overflow = abrir ? 'hidden' : '';
    if (abrir) { const act = modal.querySelector('.bg-\\[\\#0F3647\\]'); if (act) act.scrollIntoView({ block: 'center' }); }
  }

  // ---------- Toasts ----------
  function toast(msg, tipo = 'ok') {
    const cont = $('#toast-region');
    if (!cont) return;
    const t = document.createElement('div');
    const tonos = { ok: 'border-[#39A900]/40 bg-white text-slate-900', error: 'border-rose-300 bg-white text-rose-900', info: 'border-slate-200 bg-white text-slate-800' };
    t.className = `toast pointer-events-auto max-w-sm w-full rounded-xl border shadow-lg px-4 py-3 text-xs sm:text-sm font-bold ${tonos[tipo] || tonos.info}`;
    t.setAttribute('role', 'status');
    t.textContent = msg;
    cont.appendChild(t);
    setTimeout(() => { t.style.transition = 'opacity .25s ease'; t.style.opacity = '0'; setTimeout(() => t.remove(), 260); }, 3200);
  }

  // ---------- Cronómetro ----------
  let segundos = 0; let crono = null;
  function toggleTimer() {
    const btn = $('#timer-btn');
    if (crono) { clearInterval(crono); crono = null; btn.textContent = 'Iniciar'; return; }
    crono = setInterval(() => { segundos++; $('#timer-display').textContent = `${String(Math.floor(segundos / 60)).padStart(2, '0')}:${String(segundos % 60).padStart(2, '0')}`; }, 1000);
    btn.textContent = 'Pausar';
  }
  function resetTimer() { clearInterval(crono); crono = null; segundos = 0; $('#timer-display').textContent = '00:00'; $('#timer-btn').textContent = 'Iniciar'; }

  // ---------- Evidencia ----------
  function exportar() {
    let nombre = Store.data.aprendiz;
    if (!nombre) {
      nombre = (window.prompt('Escribe tu nombre completo para la evidencia:') || '').trim().slice(0, 80);
      if (!nombre) { toast('Necesitamos tu nombre para generar la evidencia.', 'error'); return; }
      Store.data.aprendiz = nombre; Store.save();
    }
    const todos = todosItems();
    const todosEj = SESIONES.flatMap((se) => se.stats.ejercicios);
    const hechos = todos.filter((it) => Store.done(it.id));
    const reporte = {
      programa: 'Tecnólogo en Análisis y Desarrollo de Software (ADSO)',
      ficha: FICHA,
      centro: 'CADPH Garzón · SENA Regional Huila',
      laboratorio: 'Curso de React y proyecto fullstack MERN',
      aprendiz: nombre,
      generado: new Date().toISOString(),
      resumen: { completados: hechos.length, total: todos.length, porcentaje: todos.length ? Math.round((hechos.length / todos.length) * 100) : 0 },
      sesiones: SESIONES.map((se) => ({
        sesion: se.orden,
        titulo: se.titulo,
        completados: se.stats.items.filter((it) => Store.done(it.id)).length,
        total: se.stats.items.length,
        modulos: se.stats.modulos.map((m) => Object.assign({ modulo: m.num, titulo: m.titulo }, progresoModulo(m)))
      })),
      retos: todos.map((it) => ({ id: it.id, tipo: it.tipo, modulo: it.modulo.num, titulo: textoPlano(it.titulo), completado: Store.done(it.id), detalle: Store.data.completados[it.id] || null })),
      codigo: todosEj.reduce((acc, it) => { if (Store.data.codigo[it.id] != null) acc[it.id] = Store.data.codigo[it.id]; return acc; }, {})
    };
    const blob = new Blob([JSON.stringify(reporte, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `evidencia-react-vite-${FICHA}-${nombre.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-')}.json`;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    toast('⬇ Evidencia descargada', 'ok');
  }

  // ================================================================
  // API pública (usada por los onclick del HTML)
  // ================================================================
  const App = {
    ir: irASlide,
    hub: irAHub,
    sesion(id, n) { if (cargarSesion(id)) irASlide(n || 1); },
    next: () => irASlide(actual + 1),
    prev: () => irASlide(actual - 1),
    indice: toggleIndice,
    toggleTimer, resetTimer, exportar,
    soluciones(exId) {
      vista = 'soluciones';
      solucionActual = EJERCICIOS.find((x) => x.id === exId) || solucionActual || EJERCICIOS[0];
      const destino = `#/s/${SESION.id}/soluciones/${solucionActual ? solucionActual.id : ''}`;
      if (location.hash !== destino) history.pushState(null, '', destino);
      render();
      window.scrollTo({ top: 0 });
    },
    filtrarSoluciones(f) {
      filtroSol = f;
      const primero = EJERCICIOS.find((x) => f === 'todos' || x.modulo.id === f);
      App.soluciones(primero && (f === 'todos' ? (solucionActual || primero).id : primero.id));
    },
    cerrarSoluciones() { irASlide(Store.data.ultimas[SESION.id] || 1); },
    cargarSolucion() {
      const it = solucionActual;
      if (!it) return;
      Store.data.codigo[it.id] = limpiar(it.ex.solucion);
      Store.data.labSel[it.lab.id] = it.indice;
      Store.save();
      irASlide(slideDeLab(it.lab.id).n);
      toast('📘 Solución cargada en el editor. ¡Valídala y analízala!', 'info');
    },
    // Expuesto para pruebas automatizadas del contenido
    _debug: { SLIDES, ITEMS, EJERCICIOS, MODULOS }
  };
  window.App = App;

  // ================================================================
  // Inicio
  // ================================================================
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-copiar]');
    if (!b) return;
    const txt = CODIGOS.get(b.dataset.copiar) || '';
    const ok = () => { b.textContent = '¡Copiado!'; setTimeout(() => { b.textContent = 'Copiar'; }, 1400); };
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(txt).then(ok, () => toast('No se pudo copiar', 'error'));
    else { const t = document.createElement('textarea'); t.value = txt; document.body.appendChild(t); t.select(); try { document.execCommand('copy'); ok(); } catch (err) { toast('No se pudo copiar', 'error'); } t.remove(); }
  });

  document.addEventListener('keydown', (e) => {
    const tag = (e.target.tagName || '').toLowerCase();
    if (e.key === 'Escape' && !$('#index-modal').classList.contains('hidden')) { toggleIndice(false); return; }
    if (tag === 'input' || tag === 'textarea' || tag === 'select' || e.target.isContentEditable) return;
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    if (vista !== 'slides') return;
    if (e.key === 'ArrowRight') { e.preventDefault(); App.next(); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); App.prev(); }
  });

  $('#index-modal').addEventListener('click', (e) => { if (e.target.id === 'index-modal') toggleIndice(false); });
  window.addEventListener('popstate', rutaDesdeHash);

  Store.load();
  if (!location.hash) history.replaceState(null, '', '#/');
  rutaDesdeHash();
})();
