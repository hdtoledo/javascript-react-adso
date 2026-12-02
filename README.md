# ⚛️ React desde cero con Vite · Laboratorio Interactivo
## SENA · Regional Huila · Centro Agroempresarial y Desarrollo Pecuario del Huila (CADPH Garzón)
**Programa:** Tecnólogo en Análisis y Desarrollo de Software (ADSO)
**Ficha:** 3314621
**Modalidad:** Presencial en aula · Presentación interactiva + laboratorios con validación automática

---

## 🎯 Objetivo pedagógico
Que el aprendiz construya interfaces con **React** usando **Vite** entendiendo cada paso: desde instalar el entorno hasta aplicar buenas prácticas profesionales. Cada tema se explica en **slides paso a paso**, se experimenta en un **playground de React en vivo** y se evalúa con **retos validados automáticamente**.

## 🧭 Sesiones del curso

El sitio abre en un **hub** con dos sesiones encadenadas (`assets/js/sesiones.js`):

| Sesión | Contenido | Estado |
|---|---|---|
| 1 · Introducción a React y conceptos | Los 9 módulos descritos abajo (retos con validación automática) | Completa |
| 2 · Proyecto fullstack MERN | Proyecto «Café Origen Huila»: landing, registro, login, recuperar contraseña y panel admin con CRUD | Lecciones 1-3 publicadas; 4-10 en el plan |

**Plan de la sesión 2** (cada lección entrega una pieza integrada front + back): 1 Idea y arquitectura · 2 Backend base (Express, Mongoose, Zod, errores) · 3 Frontend y landing (Vite, Tailwind, Lucide) · 4 Registro · 5 Login y sesión (JWT en cookie httpOnly, Zustand, rutas protegidas) · 6 Recuperar contraseña · 7 API de productos con roles · 8 Panel administrativo · 9 Seguridad y calidad · 10 Despliegue.

**Publicar una lección nueva:** crea `assets/js/curso/mern-NN-*.js` con `sesion: 'mern'`, `leccion: 'mern-NN'` (id del plan) y `num` consecutivo, agrega el `<script>` en `index.html` y ejecuta `npm test`. Mientras no exista el módulo, el aprendiz ve la lección como «se publica en la sesión de clase». Los enlaces antiguos `#/slide/N` siguen apuntando a la sesión 1; las nuevas rutas son `#/s/<sesion>/<n>`.

## 🗺️ Ruta de aprendizaje de la sesión 1 (56 slides)

| # | Módulo | Contenido | Evaluación |
|---|--------|-----------|------------|
| 1 | ⚛️ Fundamentos de React | Qué es React, SPA, Virtual DOM (simulador), componentes, entorno de desarrollo | Quiz |
| 2 | ⚡ Instalación con Vite | Por qué Vite y no CRA, `npm create vite`, `npm install`, `npm run dev`, HMR, scripts, errores comunes | Terminal simulada (modo reto) + quiz |
| 3 | 📂 Estructura de directorios | Explorador de la plantilla, arranque `index.html → main.jsx → App`, `public` vs `src/assets`, limpieza, estructura por tipo y por feature | Quiz de arquitectura |
| 4 | 🧩 JSX y estilos | Transpilador JSX → JS en vivo, 6 reglas de JSX, expresiones `{}`, CSS, CSS Modules y Tailwind v4 | 4 ejercicios de código |
| 5 | 🧱 Componentes y props | Archivos y exports, props, valores por defecto, `children`, funciones como props | 4 ejercicios de código |
| 6 | 📋 Condicionales y listas | `if`/ternario/`&&` (trampa del 0), `map`, `key` (demo del bug del índice), filtrar sin mutar | 4 ejercicios de código |
| 7 | 🔁 Estado y eventos | Eventos, `useState`, snapshot y actualización funcional, inmutabilidad, formularios controlados, levantar el estado | 5 ejercicios de código |
| 8 | 🌐 Efectos y datos | `useEffect`, dependencias y limpieza, `fetch` con cargando/error/skeleton, cuándo NO usar efectos | 3 ejercicios de código |
| 9 | 🏆 Buenas prácticas | Nomenclatura, componentes puros, custom hooks, estado mínimo, ESLint/Prettier/DevTools, `.env` y seguridad (XSS), Git y despliegue | 2 ejercicios (incluye integrador) |

**Total:** 22 ejercicios de código + 15 quizzes/terminales = **37 retos evaluables**, con soluciones explicadas (sencilla, técnica y error común).

## 🧪 ¿Cómo funcionan los laboratorios?
- El código del aprendiz se compila con **Babel** y se ejecuta con **React 18** dentro de un `iframe` aislado (`sandbox="allow-scripts allow-forms"`, sin acceso a la página principal).
- El validador **renderiza el componente**, hace clics, escribe en inputs, envía formularios, espera efectos y revisa el DOM resultante.
- Los errores de React y Babel se **traducen al español** con una pista pedagógica.
- Modos por ejercicio: ✍️ plantilla · 🐞 depuración (código con errores típicos) · 💡 pista · 📘 solución explicada.
- El progreso se guarda en el navegador (`localStorage`) y se exporta como **evidencia JSON** desde el botón ⬇ Evidencia.

> El playground usa React 18 en el navegador; los proyectos creados con Vite usan React 19. Para todos los temas del curso la API es idéntica.

## 🚀 Uso en el aula

**Opción 1 · GitHub Pages:** cada `push` a `main` valida el contenido y publica la presentación automáticamente.

**Opción 2 · Local (VS Code):**
```powershell
npm start        # sirve el laboratorio en http://localhost:5500
npm test         # valida la integridad del contenido del curso
```
También funciona con la extensión *Live Server* de VS Code. Se necesita conexión a Internet (Tailwind, React y Babel se cargan desde CDN).

Atajos: `←` `→` navegar · `Ctrl + Enter` ejecutar/validar · `Esc` cerrar índice. Cada slide tiene URL propia (`#/slide/12`) para compartirla.

## 📂 Estructura del repositorio
```text
├── index.html                      # Shell de la presentación (barra SENA, header, índice, navegación)
├── assets/
│   ├── css/app.css                 # Estilos complementarios (código, terminal, animaciones)
│   └── js/
│       ├── app.js                  # Motor: slides, widgets, laboratorios, progreso y evidencia
│       └── curso/                  # Contenido: un archivo por módulo (slides, pasos, retos)
│           ├── modulo-01-fundamentos.js
│           ├── …
│           └── modulo-09-buenas-practicas.js
├── runtime/
│   ├── sandbox.html                # Entorno aislado (React + ReactDOM + Babel)
│   └── runtime.js                  # Compilación, vista previa, consola y motor de pruebas
├── test/curso.test.js              # Validación de integridad del contenido (CI)
└── .github/workflows/deploy.yml    # CI/CD a GitHub Pages
```

### ✍️ Agregar o editar contenido
Cada módulo se registra con `window.CURSO_MODULOS.push({...})`. Una slide se compone de `conceptos`, `pasos` (explicación paso a paso con código resaltado), `comparar` (❌ vs ✅), `widgets` (`playground`, `transpilador`, `terminal`, `explorador`, `quiz`, `checklist`, `flujo`, `vdom`) y `nota`. Un ejercicio define `plantilla`, `depurar`, `solucion`, `explicacion` y `pruebas` (funciones `async (t) => {}` autocontenidas). Ejecuta `npm test` después de cada cambio.

## 📌 Evidencia del aprendiz
1. Completar los retos del laboratorio y descargar la evidencia JSON (slide final).
2. Crear su proyecto real: `npm create vite@latest adso-react-[nombre] -- --template react`.
3. Construir un catálogo de cursos con componentes, props, listas con `key`, buscador controlado y carga de datos con `useEffect`.
4. `npm run lint` y `npm run build` sin errores; subir a GitHub con commits semánticos (`feat(catalogo): ...`).
5. **Sustentación en el aula:** el instructor pedirá modificar un componente en caliente y explicar el flujo de props y estado.
