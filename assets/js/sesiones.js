/*
 * Sesiones del curso. Cada sesión agrupa módulos/lecciones (assets/js/curso/*.js).
 *  - Los módulos sin campo `sesion` pertenecen a la sesión 'react'.
 *  - Los módulos de una sesión con `plan` se enlazan por `leccion: '<id del plan>'`.
 *  - Una lección del plan sin módulo se muestra como "se publica en clase" (plan visible para el aprendiz).
 */
window.CURSO_SESIONES = [
  {
    id: 'react',
    orden: 1,
    titulo: 'Introducción a React y conceptos',
    corto: 'React + Vite',
    marca: 'SESIÓN 1 · INTRODUCCIÓN A REACT',
    unidad: 'Módulo',
    plural: 'módulos',
    nivel: 'Fundamentos',
    icono: 'atom',
    lema: 'Instala el entorno con Vite y domina componentes, props, estado y efectos con laboratorios que se validan solos.',
    tecnologias: ['React 19', 'Vite', 'JSX', 'Hooks', 'Tailwind v4'],
    bloques: [
      { icono: 'book-open', titulo: 'Teoría paso a paso', texto: 'Cada tema se explica en <strong>pasos numerados</strong>, con comparativas de <em>error común vs. buena práctica</em> y código resaltado.' },
      { icono: 'terminal', titulo: 'Playground y simuladores', texto: 'Edita componentes <strong>React reales</strong> y míralos renderizar al instante; practica comandos en una terminal simulada.' },
      { icono: 'flask-conical', titulo: 'Retos con validación', texto: 'El validador <strong>renderiza tu componente</strong>, hace clics, escribe en inputs y revisa el resultado.' }
    ],
    comoUsar: [
      '<strong>Lee el paso a paso.</strong> Avanza con «Siguiente paso»: cada paso explica una sola idea.',
      '<strong>Experimenta.</strong> Cambia el código del playground; la vista previa se actualiza sola.',
      '<strong>Resuelve el laboratorio.</strong> Valida tu código; si falla, lee el mensaje y la pista.',
      '<strong>Repite en VS Code.</strong> Lo que practiques aquí, créalo en tu proyecto Vite real.'
    ],
    cierre: {
      titulo: '¡Ya tienes las bases de React con Vite!',
      tituloEvidencia: 'Proyecto de evidencia en tu computador',
      evidencia: [
        'Crea tu proyecto: <code>npm create vite@latest adso-react-[tu-nombre] -- --template react</code>',
        'Limpia la plantilla y organiza <code>src/components</code>, <code>src/pages</code>, <code>src/hooks</code>.',
        'Construye un <strong>catálogo de cursos</strong> con componentes con props, lista con <code>map</code> y <code>key</code>, buscador controlado con <code>useState</code> y carga de datos con <code>useEffect</code> (loading / error).',
        'Ejecuta <code>npm run lint</code> y <code>npm run build</code> sin errores.',
        'Sube a GitHub con commits semánticos: <code>feat(catalogo): listar cursos con map y key</code>.'
      ],
      siguiente: [
        '<strong>Sesión 2 · Proyecto fullstack MERN:</strong> llevas estos conceptos a una aplicación real con backend.',
        '<strong>React Router:</strong> navegación entre páginas en una SPA.',
        '<strong>Estado compartido:</strong> Context y Zustand sin «prop drilling».',
        '<strong>Custom Hooks:</strong> reutilizar lógica (<code>useFetch</code>, <code>useLocalStorage</code>).'
      ]
    }
  },
  {
    id: 'mern',
    orden: 2,
    titulo: 'Proyecto fullstack MERN',
    corto: 'MERN',
    marca: 'SESIÓN 2 · PROYECTO FULLSTACK MERN',
    unidad: 'Lección',
    plural: 'lecciones',
    nivel: 'Proyecto real',
    icono: 'layers',
    lema: 'Construimos <strong>Café Origen Huila</strong>, una tienda de café de productores del Huila: landing pública, registro, login, recuperación de contraseña y un panel administrativo con CRUD. Cada lección integra un pedazo del frontend con su backend.',
    tecnologias: ['MongoDB', 'Express', 'React', 'Node.js', 'Tailwind', 'Lucide', 'Zustand', 'Zod'],
    bloques: [
      { icono: 'git-merge', titulo: 'Integración por lecciones', texto: 'Cada lección entrega una funcionalidad <strong>completa de punta a punta</strong>: endpoint, pantalla y prueba manual.' },
      { icono: 'shield-check', titulo: 'Seguridad desde el día 1', texto: 'Contraseñas con hash, cookies <code>httpOnly</code>, validación con Zod, rate limiting y autorización por rol. No es un extra.' },
      { icono: 'smartphone', titulo: 'Responsivo y accesible', texto: 'Mobile-first con Tailwind, iconos Lucide, estados de carga, vacío y error en cada pantalla.' }
    ],
    comoUsar: [
      '<strong>Lee la lección</strong> completa antes de teclear: entiende qué construyes y por qué.',
      '<strong>Escribe el código tú mismo</strong> en VS Code; copiar sin entender no cuenta como evidencia.',
      '<strong>Verifica cada paso</strong> con la salida esperada (PowerShell, navegador o Compass).',
      '<strong>Haz commit al terminar</strong> cada lección: <code>feat(auth): registro de usuarios</code>.'
    ],
    cierre: {
      titulo: '¡Tu aplicación MERN está lista!',
      tituloEvidencia: 'Evidencia del proyecto final',
      evidencia: [
        'Repositorio en GitHub con <code>server/</code> y <code>client/</code>, commits semánticos por lección y un <code>README.md</code> con instrucciones.',
        'Aplicación corriendo en local: landing, registro, login, recuperación de contraseña y panel con CRUD.',
        'Archivos <code>.env.example</code> sin secretos reales; <code>.env</code> fuera de Git.',
        'Captura de pantalla de cada vista en móvil y en escritorio.',
        '<strong>Sustentación:</strong> el instructor pedirá agregar un campo al producto y mostrar el cambio de punta a punta.'
      ],
      siguiente: [
        '<strong>TypeScript</strong> en cliente y servidor con tipos compartidos.',
        '<strong>Pruebas</strong> con Vitest y Supertest.',
        '<strong>Next.js</strong> para renderizado en servidor y SEO.',
        '<strong>Docker</strong> para reproducir el entorno completo.'
      ]
    },
    plan: [
      {
        id: 'mern-01',
        titulo: 'Idea de negocio y arquitectura MERN',
        duracion: '1 sesión',
        resumen: 'Definimos qué software construimos, para quién y cómo se comunican las cuatro piezas del stack.',
        temas: ['Requisitos y alcance del MVP', 'Qué hace cada letra de MERN', 'Flujo de una petición completa', 'Estructura de monorepo y contrato de API'],
        entregable: 'Repositorio con carpetas, README del proyecto y contrato de API acordado'
      },
      {
        id: 'mern-02',
        titulo: 'Backend base: Express, MongoDB y Mongoose',
        duracion: '1 sesión',
        resumen: 'Levantamos un servidor seguro desde el primer endpoint: variables validadas, conexión a la base de datos y errores controlados.',
        temas: ['Express + estructura por capas', 'Variables de entorno validadas con Zod', 'Conexión a MongoDB con Mongoose', 'helmet, CORS y manejador global de errores'],
        entregable: 'API que responde en /api/health y conecta a MongoDB'
      },
      {
        id: 'mern-03',
        titulo: 'Frontend base y landing page responsiva',
        duracion: '1-2 sesiones',
        resumen: 'Creamos el cliente con Vite, Tailwind y Lucide, y construimos la landing pública conectada a un endpoint de productos.',
        temas: ['Vite + React Router + Tailwind', 'Componentes UI reutilizables', 'Landing mobile-first con skeletons', 'Consumo de la API con un hook'],
        entregable: 'Landing responsiva que lista productos desde el backend'
      },
      {
        id: 'mern-04',
        titulo: 'Registro de usuarios (front + back)',
        duracion: '1 sesión',
        resumen: 'Modelo de usuario, hash de contraseñas y validación con el mismo esquema en cliente y servidor.',
        temas: ['Modelo User y índices únicos', 'Hash con bcrypt', 'Validación con Zod', 'Formulario de registro y estado con Zustand'],
        entregable: 'Pantalla /registro que crea usuarios sin exponer datos sensibles'
      },
      {
        id: 'mern-05',
        titulo: 'Login y sesión segura',
        duracion: '1-2 sesiones',
        resumen: 'Sesión con JWT en cookie httpOnly, rate limiting, ruta /me y rutas protegidas en React.',
        temas: ['JWT y cookies httpOnly', 'Rate limiting contra fuerza bruta', 'Store de autenticación y ProtectedRoute', 'Logout e interceptor 401'],
        entregable: 'Login funcional con rutas privadas y cierre de sesión'
      },
      {
        id: 'mern-06',
        titulo: 'Recuperar contraseña',
        duracion: '1 sesión',
        resumen: 'Flujo olvidé mi contraseña con token de un solo uso, expiración y respuestas que no revelan si el correo existe.',
        temas: ['Token aleatorio guardado con hash', 'Envío de correo (consola / Mailtrap)', 'Pantallas forgot y reset', 'Invalidar sesiones al cambiar clave'],
        entregable: 'Flujo completo forgot → correo → reset → login'
      },
      {
        id: 'mern-07',
        titulo: 'API de productos (CRUD) con autorización',
        duracion: '1 sesión',
        resumen: 'Endpoints de productos con validación, paginación y acceso restringido al rol administrador.',
        temas: ['Modelo Product e índices', 'CRUD REST con Zod', 'Middleware de roles', 'Paginación y búsqueda'],
        entregable: 'Colección de pruebas del CRUD con respuestas 401, 403 y 404 correctas'
      },
      {
        id: 'mern-08',
        titulo: 'Panel administrativo',
        duracion: '2 sesiones',
        resumen: 'Dashboard responsivo con listado, creación, edición y eliminación de productos desde la interfaz.',
        temas: ['Layout con sidebar off-canvas', 'Tabla y vista de tarjetas en móvil', 'Modales de formulario y confirmación', 'Toasts, estados vacío y error'],
        entregable: 'Panel /admin con CRUD completo conectado a la API'
      },
      {
        id: 'mern-09',
        titulo: 'Seguridad, calidad y pruebas finales',
        duracion: '1 sesión',
        resumen: 'Auditamos lo construido: checklist de seguridad, accesibilidad, responsividad y pruebas de humo.',
        temas: ['Checklist OWASP básico', 'Revisión de cookies, CORS y cabeceras', 'Pruebas de humo con Supertest', 'Revisión de accesibilidad y móvil'],
        entregable: 'Informe de auditoría con hallazgos corregidos'
      },
      {
        id: 'mern-10',
        titulo: 'Despliegue y entrega final',
        duracion: '1 sesión',
        resumen: 'Publicamos base de datos, API y cliente, y preparamos la sustentación del proyecto.',
        temas: ['MongoDB Atlas', 'Despliegue de API y cliente', 'Variables y CORS en producción', 'README y sustentación'],
        entregable: 'URL pública funcionando y repositorio documentado'
      }
    ]
  }
];
