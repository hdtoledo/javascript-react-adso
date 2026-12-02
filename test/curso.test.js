// Validación de integridad del contenido del laboratorio React + Vite.
// Se ejecuta en CI antes de publicar en GitHub Pages: `npm test`.
// No requiere dependencias: carga los módulos del curso en un contexto aislado (vm).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const html = fs.readFileSync(path.join(raiz, 'index.html'), 'utf8');
const scriptsCurso = [...html.matchAll(/<script src="(assets\/js\/curso\/[^"]+)"><\/script>/g)].map((m) => m[1]);

function cargarCurso() {
  const contexto = { window: {} };
  vm.createContext(contexto);
  for (const archivo of ['assets/js/sesiones.js', ...scriptsCurso]) {
    vm.runInContext(fs.readFileSync(path.join(raiz, archivo), 'utf8'), contexto, { filename: archivo });
  }
  return contexto.window;
}

const ventana = cargarCurso();
const modulos = ventana.CURSO_MODULOS;
const sesiones = ventana.CURSO_SESIONES;
const ejercicios = modulos.flatMap((m) => (m.lab && m.lab.ejercicios) || []);
const widgets = modulos.flatMap((m) => [...m.slides.flatMap((s) => s.widgets || []), ...((m.lab && m.lab.widgets) || [])]);

test('index.html carga todos los módulos del curso y existen en disco', () => {
  assert.ok(scriptsCurso.length >= 9, 'Se esperaban al menos 9 módulos');
  for (const archivo of scriptsCurso) assert.ok(fs.existsSync(path.join(raiz, archivo)), `Falta ${archivo}`);
  for (const archivo of ['assets/js/app.js', 'assets/css/app.css', 'runtime/sandbox.html', 'runtime/runtime.js']) {
    assert.ok(fs.existsSync(path.join(raiz, archivo)), `Falta ${archivo}`);
  }
});

test('los módulos tienen numeración consecutiva y campos obligatorios', () => {
  const nums = modulos.map((m) => m.num).sort((a, b) => a - b);
  nums.forEach((n, i) => assert.equal(n, i + 1, 'La numeración de módulos debe ser consecutiva'));
  for (const m of modulos) {
    for (const campo of ['id', 'titulo', 'corto', 'icono', 'color', 'descripcion']) assert.ok(m[campo], `Módulo ${m.num}: falta ${campo}`);
    assert.ok(m.slides.length >= 3, `Módulo ${m.num}: debe tener al menos 3 slides de teoría`);
    assert.ok(m.lab, `Módulo ${m.num}: debe tener laboratorio o reto`);
  }
});

test('las sesiones están completas y cada módulo pertenece a una sesión existente', () => {
  assert.ok(sesiones.length >= 2, 'Se esperaban al menos 2 sesiones');
  const ids = sesiones.map((s) => s.id);
  assert.equal(new Set(ids).size, ids.length, 'IDs de sesión repetidos');
  for (const se of sesiones) {
    for (const campo of ['id', 'orden', 'titulo', 'corto', 'marca', 'unidad', 'nivel', 'icono', 'lema', 'comoUsar']) assert.ok(se[campo], `Sesión ${se.id}: falta ${campo}`);
    assert.ok(se.cierre && se.cierre.titulo && se.cierre.evidencia.length && se.cierre.siguiente.length, `Sesión ${se.id}: cierre incompleto`);
    assert.ok(modulos.some((m) => (m.sesion || 'react') === se.id), `Sesión ${se.id}: no tiene módulos`);
  }
  for (const m of modulos) assert.ok(ids.includes(m.sesion || 'react'), `Módulo ${m.num}: sesión desconocida "${m.sesion}"`);
});

test('las lecciones publicadas coinciden con el plan de su sesión', () => {
  for (const se of sesiones.filter((x) => x.plan)) {
    const planIds = se.plan.map((p) => p.id);
    assert.equal(new Set(planIds).size, planIds.length, `${se.id}: ids de plan repetidos`);
    for (const p of se.plan) for (const campo of ['titulo', 'resumen', 'temas', 'entregable']) assert.ok(p[campo], `${p.id}: falta ${campo}`);
    const mods = modulos.filter((m) => m.sesion === se.id);
    for (const m of mods) assert.ok(planIds.includes(m.leccion), `Módulo ${m.num}: leccion "${m.leccion}" no está en el plan`);
    // El orden de publicación debe respetar el orden del plan
    const orden = mods.sort((a, b) => a.num - b.num).map((m) => planIds.indexOf(m.leccion));
    assert.equal(orden.join(','), [...orden].sort((a, b) => a - b).join(','), `${se.id}: las lecciones publicadas están desordenadas`);
  }
});

test('los identificadores son únicos (slides, labs, ejercicios y widgets evaluables)', () => {
  const ids = [
    ...modulos.map((m) => m.id),
    ...modulos.flatMap((m) => m.slides.map((s) => s.id)),
    ...modulos.map((m) => m.lab.id),
    ...ejercicios.map((e) => e.id),
    ...widgets.filter((w) => w.id).map((w) => w.id)
  ];
  const repetidos = ids.filter((id, i) => ids.indexOf(id) !== i);
  assert.deepEqual(repetidos, [], `IDs repetidos: ${repetidos.join(', ')}`);
});

test('cada slide de teoría explica el tema paso a paso', () => {
  for (const m of modulos) {
    for (const s of m.slides) {
      assert.ok(s.titulo && s.subtitulo, `${s.id}: falta título o subtítulo`);
      assert.ok(Array.isArray(s.pasos) && s.pasos.length >= 3, `${s.id}: debe tener al menos 3 pasos`);
      s.pasos.forEach((p, i) => assert.ok(p.titulo && (p.texto || p.codigo), `${s.id} paso ${i + 1}: falta título o contenido`));
      if (s.comparar) assert.ok(s.comparar.mal.codigo && s.comparar.bien.codigo, `${s.id}: comparativa incompleta`);
    }
  }
});

test('los widgets interactivos están bien configurados', () => {
  for (const w of widgets) {
    if (w.tipo === 'quiz') {
      assert.ok(w.id && w.preguntas.length >= 3, `Quiz ${w.id}: mínimo 3 preguntas`);
      w.preguntas.forEach((q, i) => {
        assert.ok(q.p && q.opciones.length >= 2, `Quiz ${w.id} pregunta ${i + 1}: incompleta`);
        assert.ok(Number.isInteger(q.correcta) && q.correcta >= 0 && q.correcta < q.opciones.length, `Quiz ${w.id} pregunta ${i + 1}: índice correcto fuera de rango`);
        assert.ok(q.explica, `Quiz ${w.id} pregunta ${i + 1}: falta la explicación`);
      });
    }
    if (w.tipo === 'terminal') {
      assert.ok(w.id && w.pasos.length >= 3, `Terminal ${w.id}: mínimo 3 pasos`);
      for (const p of w.pasos) {
        if (p.tipo === 'cmd') assert.ok(p.esperado && p.pista, `Terminal ${w.id}: paso "${p.corto}" sin patrón o pista`);
        if (p.tipo === 'select') assert.ok(p.opciones.includes(p.correcta), `Terminal ${w.id}: la opción correcta "${p.correcta}" no está en la lista`);
      }
    }
    if (w.tipo === 'playground' || w.tipo === 'transpilador') assert.ok(w.codigo && w.codigo.trim(), `Widget ${w.tipo} sin código`);
    if (w.tipo === 'explorador') assert.ok(w.arbol || (w.variantes && w.variantes.length), 'Explorador sin árbol');
  }
});

test('cada ejercicio de laboratorio está completo y su solución declara el componente', () => {
  assert.ok(ejercicios.length >= 20, 'Se esperaban al menos 20 ejercicios de código');
  for (const e of ejercicios) {
    for (const campo of ['titulo', 'componente', 'enunciado', 'react', 'pista', 'plantilla', 'depurar', 'solucion']) {
      assert.ok(e[campo], `${e.id}: falta ${campo}`);
    }
    for (const campo of ['facil', 'tecnica', 'error']) assert.ok(e.explicacion && e.explicacion[campo], `${e.id}: falta explicacion.${campo}`);
    assert.ok(new RegExp(`function\\s+${e.componente}\\b`).test(e.solucion), `${e.id}: la solución no declara function ${e.componente}`);
    assert.notEqual(e.solucion.trim(), e.depurar.trim(), `${e.id}: el código de depuración es igual a la solución`);
    assert.ok(e.pruebas.length >= 3, `${e.id}: mínimo 3 pruebas automáticas`);
    e.pruebas.forEach((p, i) => {
      assert.ok(p.desc, `${e.id} prueba ${i + 1}: sin descripción`);
      // Las pruebas se serializan con toString() y se ejecutan en el sandbox:
      // deben ser funciones flecha autocontenidas.
      assert.match(p.fn.toString(), /^async\s*\(t\)\s*=>/, `${e.id} prueba ${i + 1}: debe ser "async (t) => { ... }"`);
      assert.doesNotThrow(() => new vm.Script(`(${p.fn.toString()})`), `${e.id} prueba ${i + 1}: no se puede serializar`);
    });
  }
});
