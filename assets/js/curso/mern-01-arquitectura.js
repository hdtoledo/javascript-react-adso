/* Sesión MERN · Lección 1 · Idea de negocio y arquitectura */
(window.CURSO_MODULOS = window.CURSO_MODULOS || []).push({
  id: 'mern1',
  num: 10,
  sesion: 'mern',
  leccion: 'mern-01',
  titulo: 'Idea de negocio y arquitectura MERN',
  corto: 'Arquitectura',
  icono: 'blocks',
  color: '#B45309',
  descripcion: 'Defines el proyecto «Café Origen Huila», entiendes cómo se conectan MongoDB, Express, React y Node, y dejas listo el entorno y el contrato de la API.',
  slides: [
    // ------------------------------------------------------------------
    {
      id: 'mern1s1',
      titulo: '¿Qué vamos a construir?',
      subtitulo: 'Antes de escribir código, definimos <strong>para quién</strong> construimos, <strong>qué problema</strong> resolvemos y <strong>hasta dónde</strong> llega la primera versión.',
      conceptos: {
        titulo: 'Lo esencial en 4 ideas',
        items: [
          '<strong>Problema de negocio:</strong> los pequeños productores de café del Huila (Garzón, Pitalito, La Plata…) venden por WhatsApp y redes sociales, sin un catálogo ordenado ni una marca propia en línea.',
          '<strong>Solución:</strong> «Café Origen Huila», una tienda en línea donde se muestra el café con su origen, tostión y precio, y donde un administrador mantiene el catálogo.',
          '<strong>MVP (producto mínimo viable):</strong> la versión más pequeña que ya aporta valor. Lo que no está en el alcance se deja para después, aunque suene atractivo.',
          '<strong>Historias de usuario:</strong> frases «Como [rol] quiero [acción] para [beneficio]» que convierten una idea vaga en tareas concretas.'
        ]
      },
      pasos: [
        {
          titulo: 'El problema de negocio',
          corto: 'Problema',
          texto: '<p>Un productor de Pitalito tiene excelente café, pero sus clientes le escriben por WhatsApp para preguntar precios, y cada uno recibe una foto distinta. No hay un lugar único donde ver qué hay disponible.</p><p>Nuestro proyecto crea ese lugar: un <strong>catálogo público</strong>, cuentas para clientes y un <strong>panel</strong> para que el administrador actualice productos sin tocar código.</p>'
        },
        {
          titulo: 'Los tres tipos de usuario',
          corto: 'Usuarios',
          texto: '<p>Identificar los roles desde el inicio es clave porque de ellos depende <strong>quién puede hacer qué</strong> (autorización):</p><ul><li><strong>Visitante:</strong> no tiene cuenta. Ve la landing y el catálogo.</li><li><strong>Cliente:</strong> se registra, inicia sesión y puede recuperar su contraseña.</li><li><strong>Administrador:</strong> inicia sesión y gestiona los productos (crear, editar, eliminar) desde un panel.</li></ul>'
        },
        {
          titulo: 'Historias de usuario',
          corto: 'Historias',
          texto: '<p>Cada historia será una pequeña funcionalidad que podemos construir, probar y entregar. Fíjate en que cada una nombra un rol y un beneficio.</p>',
          archivo: 'historias-de-usuario.md',
          lenguaje: 'markdown',
          codigo: `HU-01  Como visitante quiero ver la landing para conocer la marca.
HU-02  Como visitante quiero explorar el catálogo y buscar por nombre
       para encontrar el café que me interesa.
HU-03  Como visitante quiero registrarme para tener una cuenta.
HU-04  Como cliente quiero iniciar y cerrar sesión para acceder de forma segura.
HU-05  Como cliente quiero recuperar mi contraseña si la olvido.
HU-06  Como administrador quiero crear, editar y eliminar productos
       para mantener el catálogo al día.
HU-07  Como administrador quiero que solo yo pueda usar el panel
       para que nadie más modifique los precios.`
        },
        {
          titulo: 'Alcance del MVP: qué SÍ y qué NO',
          corto: 'Alcance',
          texto: '<p>Decir «no» a tiempo evita proyectos que nunca terminan. Para esta versión:</p><ul><li><strong>SÍ:</strong> landing, catálogo público con búsqueda y paginación, registro, login, logout, recuperar contraseña, CRUD de productos para el administrador.</li><li><strong>NO:</strong> pasarela de pago, carrito de compras, pedidos, envíos, reseñas.</li></ul><p>Esas funciones llegarán en una versión 2, cuando el MVP esté funcionando y desplegado.</p>',
          archivo: 'alcance-mvp.md',
          lenguaje: 'markdown',
          codigo: `## Dentro del MVP
- [x] Landing y catálogo público
- [x] Registro / login / logout / recuperar contraseña
- [x] Panel admin: CRUD de productos

## Fuera del MVP (versión 2)
- [ ] Pasarela de pago
- [ ] Carrito de compras
- [ ] Pedidos y seguimiento de envíos`
        },
        {
          titulo: 'Roadmap: las 10 lecciones',
          corto: 'Roadmap',
          texto: '<p>Construiremos el proyecto por capas, cada lección sobre la anterior. Al terminar tendrás una aplicación MERN completa, segura y desplegada.</p>',
          archivo: 'roadmap.md',
          lenguaje: 'markdown',
          codigo: `1  Idea y arquitectura        <- estás aquí
2  Backend base
3  Frontend y landing
4  Registro
5  Login y sesión
6  Recuperar contraseña
7  API de productos
8  Panel administrativo
9  Seguridad y calidad
10 Despliegue`
        }
      ],
      nota: {
        tipo: 'tip',
        titulo: 'Truco de ingeniería',
        texto: 'Si dudas si algo entra al MVP, pregúntate: <strong>«¿el visitante puede comprar café sin esto?»</strong>. Si la respuesta es sí, probablemente puede esperar.'
      }
    },
    // ------------------------------------------------------------------
    {
      id: 'mern1s2',
      titulo: 'Arquitectura MERN y flujo de una petición',
      subtitulo: 'Cuatro tecnologías, cuatro responsabilidades. Entender <strong>quién hace qué</strong> te ahorrará horas de errores confusos.',
      conceptos: {
        titulo: 'MERN en 4 letras',
        items: [
          '<strong>M · MongoDB + Mongoose:</strong> la base de datos de documentos y la librería que define esquemas y valida los datos antes de guardarlos.',
          '<strong>E · Express:</strong> el framework web de Node que recibe peticiones HTTP, ejecuta middlewares y responde en JSON.',
          '<strong>R · React + Vite:</strong> la interfaz que ve el usuario en el navegador; Vite es la herramienta que la compila y la sirve en desarrollo.',
          '<strong>N · Node.js:</strong> el entorno que ejecuta JavaScript fuera del navegador, es decir, donde corre nuestro servidor.'
        ]
      },
      pasos: [
        {
          titulo: 'Diagrama de la arquitectura',
          corto: 'Diagrama',
          texto: '<p>El navegador nunca habla con la base de datos. Todo pasa por la <strong>API</strong>, que es la única pieza autorizada para leer y escribir datos. La respuesta hace el camino inverso.</p>',
          archivo: 'arquitectura.txt',
          lenguaje: 'text',
          codigo: `   NAVEGADOR (puerto 5173)                 SERVIDOR (puerto 4000)
 +--------------------------+           +---------------------------+
 |  React (interfaz)        |  HTTP     |  Express (rutas)          |
 |  - páginas, formularios  | --------> |  - valida la entrada      |
 |  - fetch('/api/...')     |  JSON     |  - autentica y autoriza   |
 |                          | <-------- |  - aplica reglas          |
 +--------------------------+           |        |                  |
                                        |        v                  |
                                        |  Mongoose (modelos)       |
                                        +-----------|---------------+
                                                    |
                                                    v
                                        +---------------------------+
                                        |  MongoDB (datos)          |
                                        +---------------------------+`
        },
        {
          titulo: 'Recorrido: el visitante abre el catálogo',
          corto: 'Abrir catálogo',
          texto: '<p>Sigue los pasos de una petición real, de ida y vuelta:</p><ol><li>El visitante entra a la página <code>/catalogo</code>; React la dibuja.</li><li>React ejecuta <code>fetch</code> a <code>GET /api/products?limit=12</code>.</li><li>Express recibe la petición y valida los parámetros (<code>limit</code>, <code>cursor</code>, <code>q</code>).</li><li>El controlador pide a Mongoose los productos con <code>active: true</code>.</li><li>MongoDB devuelve los documentos y Mongoose los convierte en objetos.</li><li>Express responde <code>200</code> con <code>{ data: [...], nextCursor }</code>.</li><li>React guarda la lista en su estado y dibuja las tarjetas.</li></ol>',
          archivo: 'GET /api/products',
          lenguaje: 'http',
          codigo: `GET /api/products?limit=2 HTTP/1.1
Host: localhost:4000

HTTP/1.1 200 OK
Content-Type: application/json

{
  "data": [
    { "name": "Huila Garzón", "slug": "huila-garzon", "price": 38000, "roast": "medio" },
    { "name": "Pitalito Reserva", "slug": "pitalito-reserva", "price": 45000, "roast": "claro" }
  ],
  "nextCursor": "665f1c2e9b1d8a0012ab34cd"
}`
        },
        {
          titulo: 'Recorrido: el cliente inicia sesión',
          corto: 'Iniciar sesión',
          texto: '<p>Aquí el servidor toma decisiones de seguridad:</p><ol><li>El cliente escribe correo y contraseña; React los envía con <code>POST /api/auth/login</code>.</li><li>Express valida con un esquema que ambos campos tengan el formato correcto.</li><li>El servidor busca al usuario y compara la contraseña con su <strong>hash</strong> (la contraseña nunca se guarda en texto plano).</li><li>Si coincide, crea la sesión y la entrega al navegador en una <strong>cookie</strong>.</li><li>Si no coincide, responde <code>401</code> con un mensaje genérico, sin revelar si falló el correo o la contraseña.</li></ol>',
          archivo: 'POST /api/auth/login',
          lenguaje: 'http',
          codigo: `POST /api/auth/login HTTP/1.1
Content-Type: application/json

{ "email": "cliente@ejemplo.com", "password": "********" }

HTTP/1.1 401 Unauthorized
Content-Type: application/json

{
  "success": false,
  "statusCode": 401,
  "error": "Unauthorized",
  "message": "Correo o contraseña incorrectos.",
  "code": "INVALID_CREDENTIALS",
  "timestamp": "2026-06-01T15:04:05.000Z",
  "path": "/api/auth/login"
}`
        },
        {
          titulo: 'Por qué el frontend no habla con la base de datos',
          corto: 'Frontend y BD',
          texto: '<p>Todo lo que llega al navegador puede ser leído y modificado por cualquiera: con F12 se ve el código, las peticiones y las variables. Si el frontend se conectara directo a MongoDB tendría que llevar la <strong>cadena de conexión con usuario y contraseña</strong>, y cualquier persona podría borrar la base.</p><p>Por eso las <strong>reglas de seguridad viven en el servidor</strong>: validar datos, comprobar quién eres y qué rol tienes. Las validaciones del frontend solo mejoran la experiencia; nunca protegen nada.</p>'
        },
        {
          titulo: 'CORS y cookies en una frase',
          corto: 'CORS y cookies',
          texto: '<p><strong>CORS</strong> es la regla del navegador que decide si una página en <code>localhost:5173</code> puede llamar a una API en <code>localhost:4000</code>; el servidor debe permitir explícitamente ese origen.</p><p>Las <strong>cookies</strong> son el mecanismo para que el navegador envíe la sesión en cada petición sin que el JavaScript la toque (si son <code>HttpOnly</code>). Ambos temas se detallan en las lecciones 2 y 5.</p>'
        }
      ],
      comparar: {
        mal: {
          titulo: 'El frontend consulta la base directo',
          etiqueta: 'Inseguro',
          archivo: 'client/src/lib/db.js',
          lenguaje: 'javascript',
          codigo: `// ¡Nunca hagas esto!
import { MongoClient } from 'mongodb';

// La cadena de conexión (con usuario y clave) escrita en el cliente
const CADENA = 'cadena-de-conexion-con-usuario-y-clave-incluidos';
const client = new MongoClient(CADENA);

export const productos = () =>
  client.db('cafe').collection('products').find().toArray();`,
          explica: 'La cadena de conexión queda <strong>publicada en el navegador</strong>. Cualquiera la copia y accede a toda la base, sin reglas ni validación.'
        },
        bien: {
          titulo: 'El frontend llama a la API',
          etiqueta: 'Correcto',
          archivo: 'client/src/lib/api.js',
          lenguaje: 'javascript',
          codigo: `const API_URL = import.meta.env.VITE_API_URL; // solo una URL pública

export async function listarProductos(limit = 12) {
  const res = await fetch(\`\${API_URL}/api/products?limit=\${limit}\`);
  if (!res.ok) throw new Error('No se pudo cargar el catálogo');
  return res.json();
}`,
          explica: 'El navegador solo conoce la <strong>URL pública</strong> de la API. Los secretos y las reglas se quedan en el servidor.'
        }
      },
      nota: {
        tipo: 'seguridad',
        titulo: 'Variables del frontend son públicas',
        texto: 'Todo lo que empiece con <code>VITE_</code> termina dentro del código que descarga el navegador. <strong>Nunca</strong> pongas ahí claves, tokens ni cadenas de conexión.'
      }
    },
    // ------------------------------------------------------------------
    {
      id: 'mern1s3',
      titulo: 'Entorno, monorepo y contrato de API',
      subtitulo: 'Dejamos listo el computador, creamos el repositorio y acordamos <strong>cómo se hablarán</strong> el cliente y el servidor antes de programar.',
      conceptos: {
        titulo: 'Lo esencial en 4 ideas',
        items: [
          '<strong>Requisitos:</strong> Node LTS (20.19 o superior), Git, VS Code, una base MongoDB (Atlas gratis o Community) y un cliente de API (Postman, Thunder Client) o Compass.',
          '<strong>Monorepo:</strong> un solo repositorio con dos carpetas, <code>server</code> y <code>client</code>. Es más simple de versionar y de entregar en el curso.',
          '<strong>Contrato de API:</strong> la lista acordada de endpoints, entradas y salidas. Si ambos lados lo respetan, pueden trabajar por separado.',
          '<strong>Errores estándar:</strong> todas las fallas tienen la misma forma y jamás exponen detalles internos del servidor.'
        ]
      },
      pasos: [
        {
          titulo: 'Verifica tu entorno',
          corto: 'Entorno',
          texto: '<p>Abre PowerShell y comprueba las versiones. Si <code>node -v</code> muestra una versión menor a 20.19, instala la LTS desde nodejs.org y reinicia la terminal.</p><p>Para la base de datos elige <strong>MongoDB Atlas</strong> (nube, plan gratuito) o <strong>MongoDB Community</strong> instalado en tu equipo; ambas sirven para el curso.</p>',
          archivo: 'Terminal (PowerShell)',
          lenguaje: 'bash',
          codigo: `node -v
npm -v
git --version

# Salida esperada (las versiones pueden variar):
# v22.12.0
# 10.9.0
# git version 2.47.0.windows.1`
        },
        {
          titulo: 'Crea el repositorio del proyecto',
          corto: 'Repositorio',
          texto: '<p>Crea la carpeta raíz en una ruta corta y sin espacios ni tildes, inicializa Git y crea las dos carpetas del monorepo.</p>',
          archivo: 'Terminal (PowerShell)',
          lenguaje: 'bash',
          codigo: `mkdir cafe-origen-huila
cd cafe-origen-huila
git init
mkdir server, client
ls

# Salida esperada:
# Initialized empty Git repository in C:/proyectos/cafe-origen-huila/.git/
# Mode   Name
# d----  client
# d----  server`
        },
        {
          titulo: 'Crea el .gitignore antes del primer commit',
          corto: '.gitignore',
          texto: '<p>Este archivo le dice a Git qué <strong>no</strong> debe subir. Lo más importante es <code>.env</code>, donde vivirán tus secretos: si se sube a GitHub, hay que considerarlos comprometidos.</p>',
          archivo: '.gitignore',
          lenguaje: 'bash',
          codigo: `node_modules
.env
dist`
        },
        {
          titulo: 'Árbol de carpetas del monorepo',
          corto: 'Carpetas',
          texto: '<p>Esta es la estructura final. No la crees toda hoy: se irá llenando lección a lección. Lo importante es que cada carpeta tiene <strong>una sola responsabilidad</strong>.</p>',
          archivo: 'Estructura final',
          lenguaje: 'text',
          codigo: `cafe-origen-huila/
├── .gitignore
├── server/
│   ├── .env              (local, NO se sube a Git)
│   ├── .env.example      (plantilla sin valores reales)
│   ├── package.json
│   └── src/
│       ├── config/       (variables de entorno, conexión a MongoDB)
│       ├── modules/      (auth, products: rutas, controlador, modelo)
│       ├── middlewares/  (autenticación, roles, errores)
│       └── utils/        (utilidades compartidas)
└── client/
    ├── package.json
    └── src/
        ├── components/   (piezas de interfaz reutilizables)
        ├── features/     (auth, catálogo, panel admin)
        ├── pages/        (una por ruta)
        ├── lib/          (cliente HTTP de la API)
        ├── hooks/        (hooks personalizados)
        └── store/        (estado global)`
        },
        {
          titulo: 'Contrato de API',
          corto: 'Contrato',
          texto: '<p>Estos son los endpoints que construiremos. Los de <code>/api/products</code> con <code>POST</code>, <code>PATCH</code> y <code>DELETE</code> son <strong>solo para el rol administrador</strong>. El listado es público y usa <strong>paginación por cursor</strong>: <code>nextCursor</code> indica desde dónde pedir la siguiente página.</p><p>Las respuestas exitosas de auth y del CRUD tienen la forma <code>{ success: true, data, ... }</code>; el listado público mantiene <code>{ data, nextCursor }</code>.</p>',
          archivo: 'contrato-api.md',
          lenguaje: 'text',
          codigo: `Método  Ruta                        Acceso     Descripción
GET     /api/health                 público    Estado del servidor
GET     /api/products               público    ?limit&cursor&q
                                               -> { data: [...], nextCursor }
POST    /api/auth/register          público    Crear cuenta de cliente
POST    /api/auth/login             público    Iniciar sesión
POST    /api/auth/logout            sesión     Cerrar sesión
GET     /api/auth/me                sesión     Usuario actual
POST    /api/auth/forgot-password   público    Solicitar recuperación
POST    /api/auth/reset-password    público    Fijar nueva contraseña
POST    /api/products               admin      Crear producto
PATCH   /api/products/:id           admin      Editar producto
DELETE  /api/products/:id           admin      Eliminar producto

Puertos: API 4000 · cliente 5173`
        },
        {
          titulo: 'Formato estándar de error',
          corto: 'Errores',
          texto: '<p>Todas las respuestas de error usan la misma forma, así el frontend las maneja con un solo código. <code>message</code> es un texto amigable para el usuario, <code>code</code> es un identificador estable para tu lógica y <code>fieldErrors</code> es opcional: lista los mensajes por campo en fallas de validación. El <code>path</code> va sin query string.</p><p><strong>Regla:</strong> nunca devolver el <em>stack</em> ni <code>error.message</code> crudo. Esos textos revelan rutas, librerías y consultas. Los detalles se registran en el log del servidor.</p>',
          archivo: 'Respuesta 400',
          lenguaje: 'json',
          codigo: `{
  "success": false,
  "statusCode": 400,
  "error": "Bad Request",
  "message": "Revisa los campos marcados.",
  "code": "VALIDATION_ERROR",
  "timestamp": "2026-06-01T15:04:05.000Z",
  "path": "/api/products",
  "fieldErrors": {
    "price": ["Debe ser un entero mayor que 0"]
  }
}`
        },
        {
          titulo: 'Modelo Product y variables del servidor',
          corto: 'Modelo y .env',
          texto: '<p>El <strong>precio</strong> es un entero en pesos colombianos (COP), no un decimal: así evitas errores de redondeo. Las variables de entorno van en <code>server/.env</code>; en el repositorio solo se sube <code>.env.example</code> con <strong>valores de ejemplo, nunca reales</strong>.</p>',
          archivo: 'Product y server/.env.example',
          lenguaje: 'text',
          codigo: `Product
  name         string
  slug         string  (único)
  description  string
  price        number  (entero, COP)
  origin       string  (ej. "Garzón")
  roast        'claro' | 'medio' | 'oscuro'
  stock        number  (entero >= 0)
  imageUrl     string
  active       boolean

# server/.env.example
PORT=4000
MONGODB_URI=mongodb://localhost:27017/cafe-origen-huila
CLIENT_ORIGIN=http://localhost:5173
JWT_SECRET=`
        }
      ],
      comparar: {
        mal: {
          titulo: 'Secretos reales en .env.example',
          etiqueta: 'Inseguro',
          archivo: 'server/.env.example',
          lenguaje: 'bash',
          codigo: `PORT=4000
# Usuario y clave reales de Atlas pegados en la plantilla
MONGODB_URI=<cadena de Atlas real, con tu usuario y tu clave>
JWT_SECRET=<el secreto real que usas en tu equipo>`,
          explica: 'Este archivo <strong>sí se sube a Git</strong>. Si ahí van los valores reales, cualquiera accede a tu base y puede falsificar sesiones.'
        },
        bien: {
          titulo: 'Solo nombres y valores de ejemplo',
          etiqueta: 'Correcto',
          archivo: 'server/.env.example',
          lenguaje: 'bash',
          codigo: `PORT=4000
MONGODB_URI=mongodb://localhost:27017/cafe-origen-huila
CLIENT_ORIGIN=http://localhost:5173
# Genera uno propio de 32+ caracteres aleatorios; el ejemplo va vacío a propósito
JWT_SECRET=`,
          explica: 'La plantilla documenta qué variables existen. Los valores reales viven solo en tu <code>.env</code> local, ignorado por Git.'
        }
      },
      nota: {
        tipo: 'seguridad',
        titulo: 'Si subiste un secreto a Git',
        texto: 'Borrar el archivo en un commit nuevo <strong>no basta</strong>: queda en el historial. Cambia de inmediato la contraseña o el secreto y genera uno nuevo. Revisa <code>git status</code> antes de cada commit.'
      }
    }
  ],
  lab: {
    id: 'lab-mern1',
    titulo: 'Reto de la lección 1: arquitectura y entorno',
    descripcion: 'Comprueba que entiendes qué hace cada capa y deja tu entorno listo para la lección 2.',
    widgets: [
      {
        tipo: 'quiz',
        id: 'q-mern1',
        titulo: 'Quiz: arquitectura MERN',
        descripcion: '7 preguntas sobre las capas, la seguridad y el contrato de API.',
        preguntas: [
          { p: '¿Cuál es la responsabilidad de Express en la arquitectura MERN?', opciones: ['Dibujar la interfaz en el navegador', 'Recibir peticiones HTTP, aplicar reglas y responder en JSON', 'Almacenar los documentos en disco', 'Compilar el código del frontend'], correcta: 1, explica: 'Express es el servidor web: recibe la petición, ejecuta middlewares y controladores, y devuelve la respuesta.' },
          { p: '¿Qué hace Mongoose?', opciones: ['Reemplaza a Node.js', 'Define esquemas y modelos para validar y consultar datos en MongoDB', 'Sirve la página de React', 'Cifra las cookies del navegador'], correcta: 1, explica: 'Mongoose es la capa entre tu código y MongoDB: describe la forma de los documentos y facilita las consultas.' },
          { p: '¿Por qué el frontend no debe conectarse directamente a la base de datos?', opciones: ['Porque React no sabe usar JSON', 'Porque exigiría poner las credenciales en el navegador, donde cualquiera puede verlas', 'Porque MongoDB solo funciona con Express', 'Porque es más lento por un problema de puertos'], correcta: 1, explica: 'Todo lo que llega al navegador es público. Las credenciales y las reglas deben quedarse en el servidor.' },
          { p: 'Un formulario de React valida que el precio sea mayor que 0. ¿Basta con eso?', opciones: ['Sí, el navegador ya lo comprobó', 'No: hay que validar de nuevo en el servidor, porque alguien puede llamar la API sin pasar por el formulario', 'Sí, si el formulario usa TypeScript'], correcta: 1, explica: 'La validación del cliente es comodidad para el usuario; la del servidor es la que protege los datos.', pistas: { 0: 'Piensa en quien envía una petición con Postman, sin abrir tu página.' } },
          { p: '¿Cuál de estas líneas NO debe aparecer en <code>.env.example</code>?', opciones: ['<code>PORT=4000</code>', '<code>CLIENT_ORIGIN=http://localhost:5173</code>', 'La cadena de conexión real de Atlas, con tu usuario y tu clave', '<code>JWT_SECRET=</code> (vacío, con un comentario que indica cómo generarlo)'], correcta: 2, explica: 'Esa línea contiene credenciales reales. El <code>.env.example</code> se sube a Git y solo debe tener valores de ejemplo.' },
          { p: 'Según el contrato de API, ¿quién puede llamar a <code>DELETE /api/products/:id</code>?', opciones: ['Cualquier visitante', 'Cualquier cliente con sesión', 'Solo un usuario con rol administrador', 'Nadie, el producto se desactiva en el frontend'], correcta: 2, explica: 'Crear, editar y eliminar productos son operaciones de administrador, y el servidor debe comprobar el rol en cada petición.' },
          { p: '¿Qué debe devolver el servidor ante un error inesperado?', opciones: ['El stack completo para facilitar la depuración', 'El <code>error.message</code> tal como llegó', 'Un error estándar con <code>message</code> amigable y <code>code</code> estable, registrando el detalle solo en el log', 'Un código 200 con el texto del error'], correcta: 2, explica: 'El stack y los mensajes internos revelan rutas, librerías y consultas. Al cliente solo le llega la respuesta estándar con un mensaje genérico.' }
        ]
      },
      {
        tipo: 'checklist',
        id: 'ck-mern1',
        titulo: 'Checklist: entorno del proyecto listo',
        descripcion: 'Marca cada ítem cuando lo verifiques en tu equipo. Se guarda en este navegador.',
        items: [
          { t: 'Entorno listo: Node LTS, npm, Git y VS Code', d: 'Node debe ser 20.19 o superior.', cmd: 'node -v' },
          { t: 'Repositorio cafe-origen-huila creado', d: 'Con las carpetas <code>server</code> y <code>client</code> dentro.', cmd: 'git status' },
          { t: '.gitignore con node_modules, .env y dist', d: 'Créalo antes del primer commit para no subir secretos.', cmd: 'Get-Content .gitignore' },
          { t: 'Cuenta de MongoDB Atlas o MongoDB Community local', d: 'Ten a mano la cadena de conexión, pero <strong>no</strong> la pegues en ningún archivo que subas a Git.' },
          { t: 'Cliente de API instalado', d: 'Postman, Thunder Client (extensión de VS Code) o similar; Compass para ver la base.' },
          { t: 'Contrato de API leído', d: 'Entiendes los 11 endpoints, el formato de error y qué rutas son solo para administrador.' }
        ]
      }
    ]
  }
});
