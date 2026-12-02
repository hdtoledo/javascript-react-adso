/* Sesión 2 · Lección 2 · Backend base con Express, MongoDB y Mongoose */
(window.CURSO_MODULOS = window.CURSO_MODULOS || []).push({
  id: 'mern2',
  num: 11,
  sesion: 'mern',
  leccion: 'mern-02',
  titulo: 'Backend base: Express, MongoDB y Mongoose',
  corto: 'Backend base',
  icono: 'server',
  color: '#B45309',
  descripcion: 'Levantamos una API segura desde el primer endpoint: variables validadas, conexión a MongoDB, modelo de productos y errores controlados.',
  slides: [
    // ------------------------------------------------------------------
    {
      id: 'mern2s1',
      titulo: 'Servidor Express con configuración validada',
      subtitulo: 'Antes del primer endpoint, el servidor debe negarse a arrancar si le falta una variable o si esta es insegura.',
      conceptos: {
        titulo: '📌 Lo esencial en 4 ideas',
        items: [
          '<strong>Separar <code>app.js</code> de <code>server.js</code>:</strong> <code>app.js</code> arma la aplicación (se puede probar sin abrir un puerto) y <code>server.js</code> solo conecta y escucha.',
          '<strong>Fallar rápido:</strong> validar <code>.env</code> con Zod al iniciar evita descubrir en producción que falta <code>JWT_SECRET</code>.',
          '<strong>Seguridad por defecto:</strong> <code>helmet</code> agrega cabeceras seguras, <code>cors</code> solo acepta tu frontend y <code>express.json</code> limita el tamaño del cuerpo.',
          '<strong>Express 5:</strong> si una función <code>async</code> lanza un error, Express lo envía al manejador de errores sin librerías extra.'
        ]
      },
      pasos: [
        {
          titulo: 'Crear el proyecto del servidor',
          corto: 'Crear proyecto',
          texto: '<p>Dentro de la carpeta <code>cafe-origen-huila</code> que creaste en la lección 1, inicializamos el proyecto Node. Usamos <strong>módulos ES</strong> (<code>import/export</code>) para escribir igual que en React.</p><p>Las variables de entorno se cargan con <code>--env-file</code>, que ya trae Node 20+: no necesitas la librería <code>dotenv</code>.</p>',
          archivo: 'PowerShell · carpeta cafe-origen-huila',
          lenguaje: 'bash',
          codigo: `cd server
npm init -y
npm install express mongoose zod helmet cors
# Salida esperada: "added NN packages" sin errores`
        },
        {
          titulo: 'Configurar package.json',
          corto: 'package.json',
          texto: '<p>Dos cambios: <code>"type": "module"</code> para usar <code>import</code>, y los scripts. <code>node --watch</code> reinicia el servidor al guardar (como el HMR de Vite) y <code>--env-file=.env</code> carga tus variables.</p>',
          archivo: 'server/package.json',
          lenguaje: 'json',
          resaltar: '3,6-8',
          codigo: `{
  "name": "cafe-origen-huila-api",
  "type": "module",
  "private": true,
  "scripts": {
    "dev": "node --watch --env-file=.env src/server.js",
    "start": "node src/server.js",
    "seed": "node --env-file=.env src/seed.js"
  },
  "engines": { "node": ">=20.19" }
}`
        },
        {
          titulo: 'Variables de entorno: plantilla y archivo real',
          corto: 'Variables de entorno',
          texto: '<p><code>.env.example</code> <strong>sí se sube a Git</strong> y solo documenta los nombres. <code>.env</code> contiene tus valores reales y <strong>nunca se sube</strong> (ya está en tu <code>.gitignore</code>).</p><p>Genera un secreto aleatorio para <code>JWT_SECRET</code> con: <code>node -e "console.log(require(\'crypto\').randomBytes(48).toString(\'hex\'))"</code></p>',
          archivo: 'server/.env.example',
          lenguaje: 'bash',
          codigo: `PORT=4000
NODE_ENV=development
MONGODB_URI=mongodb://127.0.0.1:27017/cafe-origen-huila
CLIENT_ORIGIN=http://localhost:5173
# Mínimo 32 caracteres aleatorios. Genera uno propio, no copies este texto.
JWT_SECRET=`
        },
        {
          titulo: 'Validar las variables con Zod',
          corto: 'Validar con Zod',
          texto: '<p>Un solo archivo lee <code>process.env</code> y entrega un objeto tipado y confiable. Si algo falla, mostramos <strong>qué campos están mal pero no sus valores</strong> (un secreto no debe terminar en un log) y detenemos el proceso.</p>',
          archivo: 'server/src/config/env.js',
          lenguaje: 'js',
          resaltar: '4-8,13-17',
          codigo: `import { z } from 'zod';

const esquema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().min(1).max(65535).default(4000),
  MONGODB_URI: z.string().startsWith('mongodb'),
  CLIENT_ORIGIN: z.string().url(),
  JWT_SECRET: z.string().min(32, 'Debe tener al menos 32 caracteres')
});

const resultado = esquema.safeParse(process.env);

if (!resultado.success) {
  const campos = z.flattenError(resultado.error).fieldErrors;
  console.error('Configuración inválida. Revisa estas variables:', campos);
  process.exit(1);
}

export const env = resultado.data;`
        },
        {
          titulo: 'Armar la aplicación Express',
          corto: 'app.js',
          texto: '<p>El <strong>orden</strong> de los middlewares importa: primero seguridad y lectura del cuerpo, luego las rutas, al final el 404 y el manejador de errores (los escribimos en la slide 3).</p><ul><li><code>helmet()</code>: cabeceras HTTP seguras.</li><li><code>cors</code> con <em>un solo origen</em>: tu frontend. Nunca <code>origin: "*"</code> con cookies.</li><li><code>express.json({ limit: "10kb" })</code>: rechaza cuerpos enormes.</li></ul>',
          archivo: 'server/src/app.js',
          lenguaje: 'js',
          resaltar: '12-14,19-20',
          codigo: `import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import { env } from './config/env.js';
import { healthRouter } from './modules/health/health.routes.js';
import { productsRouter } from './modules/products/products.routes.js';
import { notFound, errorHandler } from './middlewares/error.js';

export function createApp() {
  const app = express();

  app.use(helmet());
  app.use(cors({ origin: env.CLIENT_ORIGIN, credentials: true }));
  app.use(express.json({ limit: '10kb' }));

  app.use('/api/health', healthRouter);
  app.use('/api/products', productsRouter);

  app.use(notFound);
  app.use(errorHandler);
  return app;
}`
        },
        {
          titulo: 'Primer endpoint y arranque del servidor',
          corto: 'Health y server.js',
          texto: '<p><code>/api/health</code> responde si la API está viva: lo usarán el despliegue y tus pruebas. <code>server.js</code> conecta a la base de datos <strong>antes</strong> de abrir el puerto (en la slide 2 creamos <code>connectDb</code>).</p>',
          archivo: 'server/src/modules/health/health.routes.js  ·  server/src/server.js',
          lenguaje: 'js',
          codigo: `// ---- modules/health/health.routes.js ----
import { Router } from 'express';

export const healthRouter = Router();

healthRouter.get('/', (_req, res) => {
  res.json({ success: true, data: { status: 'ok', uptime: process.uptime() } });
});

// ---- server.js ----
import { createApp } from './app.js';
import { connectDb, disconnectDb } from './config/db.js';
import { env } from './config/env.js';

await connectDb();
const server = createApp().listen(env.PORT, () => {
  console.log('API lista en http://localhost:' + env.PORT);
});

// Cierre ordenado: termina peticiones en curso y cierra Mongo
for (const senal of ['SIGINT', 'SIGTERM']) {
  process.on(senal, () => server.close(async () => { await disconnectDb(); process.exit(0); }));
}`
        }
      ],
      comparar: {
        mal: { titulo: 'Configuración sin validar', archivo: 'server.js', codigo: `const secreto = process.env.JWT_SECRET || 'secreto123';
app.use(cors());              // acepta cualquier origen
app.use(express.json());      // sin límite de tamaño`, explica: 'Si falta la variable, el servidor arranca con un secreto público que cualquiera puede adivinar. CORS abierto y cuerpos ilimitados facilitan abusos.' },
        bien: { titulo: 'Fallar rápido y limitar', archivo: 'env.js + app.js', codigo: `// env.js: si JWT_SECRET falta o es corto → process.exit(1)
app.use(cors({ origin: env.CLIENT_ORIGIN, credentials: true }));
app.use(express.json({ limit: '10kb' }));`, explica: 'El servidor solo arranca con configuración segura, acepta un único origen y rechaza cuerpos desproporcionados.' }
      },
      nota: { tipo: 'seguridad', titulo: 'Nunca subas tu .env', texto: 'Antes de cada <code>git add</code> revisa con <code>git status</code> que <code>.env</code> no aparezca. Si lo subes por accidente, cambia los secretos: borrarlo del historial no basta.' }
    },
    // ------------------------------------------------------------------
    {
      id: 'mern2s2',
      titulo: 'MongoDB y Mongoose: conexión y modelo de producto',
      subtitulo: 'Mongoose describe la forma de tus documentos, valida lo que entra y crea los índices que evitan consultas lentas.',
      conceptos: {
        titulo: '📌 Lo esencial en 4 ideas',
        items: [
          '<strong>Atlas o local:</strong> la cadena <code>MONGODB_URI</code> cambia, el código no. En clase usamos MongoDB local o un clúster gratuito de Atlas.',
          '<strong>Esquema estricto:</strong> los campos no declarados se descartan y los declarados se validan (tipo, mínimo, valores permitidos).',
          '<strong>Índices declarados:</strong> sin índice, cada consulta recorre toda la colección (COLLSCAN). Los declaramos en el esquema.',
          '<strong>Precios en enteros:</strong> guardamos pesos colombianos como número entero; los decimales de coma flotante generan errores de redondeo.'
        ]
      },
      pasos: [
        {
          titulo: 'Conectar a MongoDB',
          corto: 'Conexión',
          texto: '<p><code>serverSelectionTimeoutMS</code> hace que, si la base no responde, el error aparezca en 5 segundos y no después de media hora. Exportamos también <code>disconnectDb</code> para el cierre ordenado.</p>',
          archivo: 'server/src/config/db.js',
          lenguaje: 'js',
          resaltar: '6-9',
          codigo: `import mongoose from 'mongoose';
import { env } from './env.js';

export async function connectDb() {
  try {
    await mongoose.connect(env.MONGODB_URI, {
      serverSelectionTimeoutMS: 5000,
      maxPoolSize: 10
    });
    console.log('MongoDB conectado');
  } catch (error) {
    // Solo el tipo de error: la URI puede contener usuario y contraseña
    console.error('No se pudo conectar a MongoDB:', error.name);
    process.exit(1);
  }
}

export const disconnectDb = () => mongoose.disconnect();`
        },
        {
          titulo: 'Diseñar el modelo Product',
          corto: 'Modelo Product',
          texto: '<p>Cada campo declara su tipo y sus reglas. <code>enum</code> limita el tueste a tres valores y <code>min: 0</code> impide precios negativos. <code>timestamps: true</code> agrega <code>createdAt</code> y <code>updatedAt</code> automáticamente.</p>',
          archivo: 'server/src/modules/products/product.model.js',
          lenguaje: 'js',
          resaltar: '5-13',
          codigo: `import mongoose from 'mongoose';

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    description: { type: String, required: true, trim: true, maxlength: 600 },
    price: { type: Number, required: true, min: 0, validate: Number.isInteger },
    origin: { type: String, required: true, trim: true, maxlength: 60 },
    roast: { type: String, enum: ['claro', 'medio', 'oscuro'], required: true },
    stock: { type: Number, required: true, min: 0, default: 0, validate: Number.isInteger },
    imageUrl: { type: String, trim: true, default: '' },
    active: { type: Boolean, default: true }
  },
  { timestamps: true, strict: true }
);`
        },
        {
          titulo: 'Declarar índices y limpiar la salida',
          corto: 'Índices',
          texto: '<p>El catálogo público siempre filtra por <code>active</code> y ordena por <code>_id</code> descendente: ese es el índice que necesitamos. Además <code>toJSON</code> quita <code>__v</code> para no filtrar campos internos.</p>',
          archivo: 'server/src/modules/products/product.model.js (continuación)',
          lenguaje: 'js',
          codigo: `// Listado público: filtra active y recorre por _id descendente
productSchema.index({ active: 1, _id: -1 });

productSchema.set('toJSON', {
  transform: (_doc, ret) => {
    delete ret.__v;
    return ret;
  }
});

export const Product = mongoose.model('Product', productSchema);`
        },
        {
          titulo: 'Sembrar datos de prueba',
          corto: 'Seed',
          texto: '<p>Un <em>seed</em> llena la base con datos reales del dominio para que la landing no se vea vacía. Nota la protección: <strong>se niega a ejecutarse en producción</strong>, porque borra la colección.</p>',
          archivo: 'server/src/seed.js',
          lenguaje: 'js',
          resaltar: '5-8',
          codigo: `import { connectDb, disconnectDb } from './config/db.js';
import { env } from './config/env.js';
import { Product } from './modules/products/product.model.js';

if (env.NODE_ENV === 'production') {
  console.error('El seed borra datos y no se ejecuta en producción.');
  process.exit(1);
}

const productos = [
  { name: 'Pitalito Honey 340 g', slug: 'pitalito-honey-340g', description: 'Proceso honey, notas a panela y mandarina.', price: 38000, origin: 'Pitalito', roast: 'medio', stock: 40 },
  { name: 'Garzón Lavado 340 g', slug: 'garzon-lavado-340g', description: 'Taza limpia, cuerpo cremoso y final a chocolate.', price: 34000, origin: 'Garzón', roast: 'medio', stock: 55 },
  { name: 'La Plata Natural 250 g', slug: 'la-plata-natural-250g', description: 'Natural frutal con notas a mora y vino.', price: 32000, origin: 'La Plata', roast: 'claro', stock: 25 },
  { name: 'Acevedo Oscuro 500 g', slug: 'acevedo-oscuro-500g', description: 'Tueste oscuro, intenso, ideal para espresso.', price: 45000, origin: 'Acevedo', roast: 'oscuro', stock: 30 },
  { name: 'Suaza Caturra 340 g', slug: 'suaza-caturra-340g', description: 'Variedad caturra con acidez cítrica suave.', price: 36000, origin: 'Suaza', roast: 'claro', stock: 18 },
  { name: 'Tarqui Lavado 250 g', slug: 'tarqui-lavado-250g', description: 'Dulzor de caña y cuerpo medio.', price: 29000, origin: 'Tarqui', roast: 'medio', stock: 60 },
  { name: 'Palestina Honey 500 g', slug: 'palestina-honey-500g', description: 'Honey amarillo, notas a durazno.', price: 52000, origin: 'Palestina', roast: 'medio', stock: 12 },
  { name: 'Gigante Oscuro 340 g', slug: 'gigante-oscuro-340g', description: 'Cacao amargo y nuez tostada.', price: 35000, origin: 'Gigante', roast: 'oscuro', stock: 0 }
];

await connectDb();
await Product.deleteMany({});
await Product.insertMany(productos);
console.log('Sembrados ' + productos.length + ' productos');
await disconnectDb();`
        },
        {
          titulo: 'Verificar en MongoDB Compass',
          corto: 'Verificar',
          texto: '<p>Ejecuta el seed y abre <strong>MongoDB Compass</strong> con tu <code>MONGODB_URI</code>. Deberías ver la base <code>cafe-origen-huila</code>, la colección <code>products</code> con 8 documentos y, en la pestaña <em>Indexes</em>, tus dos índices (<code>slug_1</code> y <code>active_1__id_-1</code>).</p>',
          archivo: 'PowerShell · carpeta server',
          lenguaje: 'bash',
          codigo: `npm run seed
# Salida esperada:
# MongoDB conectado
# Sembrados 8 productos`
        }
      ],
      nota: { tipo: 'seguridad', titulo: 'Atlas: no abras la base al mundo', texto: 'En Atlas crea un usuario con permisos solo sobre tu base y limita la lista de IP. Evita <code>0.0.0.0/0</code> fuera de las pruebas de clase y nunca pegues la URI en el chat ni en el repositorio.' }
    },
    // ------------------------------------------------------------------
    {
      id: 'mern2s3',
      titulo: 'Rutas, validación y manejo global de errores',
      subtitulo: 'Un endpoint seguro valida la entrada, ejecuta y responde siempre con el mismo formato, incluso cuando falla.',
      conceptos: {
        titulo: '📌 Lo esencial en 4 ideas',
        items: [
          '<strong>Capas:</strong> <em>routes</em> (URL) → <em>controller</em> (HTTP) → <em>service</em> (lógica y base de datos). Cada capa hace una sola cosa.',
          '<strong>Validar toda entrada</strong> (query, params, body) con Zod antes de tocar la base de datos.',
          '<strong>Un solo formato de error</strong> con código HTTP correcto: 400 validación, 404 no existe, 409 duplicado, 500 inesperado.',
          '<strong>El cliente nunca ve el stack ni <code>error.message</code>:</strong> el detalle se registra en el servidor.'
        ]
      },
      pasos: [
        {
          titulo: 'Errores de la aplicación y manejador global',
          corto: 'Manejador global',
          texto: '<p><code>AppError</code> representa errores esperados (404, 409…). El <code>errorHandler</code> traduce cualquier excepción al formato estándar: ZodError → 400, clave duplicada de Mongo → 409, lo demás → 500 con un mensaje genérico.</p><p>Por seguridad <code>path</code> no incluye la query string, que podría llevar datos personales.</p>',
          archivo: 'server/src/middlewares/error.js',
          lenguaje: 'js',
          resaltar: '19-25',
          codigo: `import { z, ZodError } from 'zod';

export class AppError extends Error {
  constructor(statusCode, code, message, fieldErrors) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.fieldErrors = fieldErrors;
  }
}

const NOMBRES = { 400: 'Bad Request', 401: 'Unauthorized', 403: 'Forbidden', 404: 'Not Found', 409: 'Conflict', 429: 'Too Many Requests', 500: 'Internal Server Error' };

export const notFound = (req, _res, next) =>
  next(new AppError(404, 'RESOURCE_NOT_FOUND', 'El recurso solicitado no existe.'));

export function errorHandler(err, req, res, _next) {
  let error = err;
  if (err instanceof ZodError) {
    error = new AppError(400, 'VALIDATION_ERROR', 'Revisa los datos enviados.', z.flattenError(err).fieldErrors);
  } else if (err?.code === 11000) {
    error = new AppError(409, 'DUPLICATE_RESOURCE', 'Ya existe un registro con esos datos.');
  } else if (!(err instanceof AppError)) {
    console.error('Error no controlado:', err); // el detalle solo va al log del servidor
    error = new AppError(500, 'INTERNAL_ERROR', 'Ocurrió un error inesperado. Intenta de nuevo.');
  }

  res.status(error.statusCode).json({
    success: false,
    statusCode: error.statusCode,
    error: NOMBRES[error.statusCode] || 'Error',
    message: error.message,
    code: error.code,
    ...(error.fieldErrors && { fieldErrors: error.fieldErrors }),
    timestamp: new Date().toISOString(),
    path: req.path
  });
}`
        },
        {
          titulo: 'Validar la consulta con Zod',
          corto: 'Esquema Zod',
          texto: '<p>Todo lo que llega en la URL es texto y no es confiable. Con <code>z.coerce.number()</code> convertimos <code>limit</code> y le ponemos <strong>tope</strong> (nadie debe pedir 1 000 000 filas). El <code>cursor</code> debe tener forma de ObjectId, así rechazamos basura antes de consultar.</p>',
          archivo: 'server/src/modules/products/products.schema.js',
          lenguaje: 'js',
          codigo: `import { z } from 'zod';

export const listQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(48).default(12),
  cursor: z.string().regex(/^[a-f\\d]{24}$/i, 'Cursor inválido').optional(),
  q: z.string().trim().max(60).optional()
});`
        },
        {
          titulo: 'Servicio: paginación por cursor y búsqueda segura',
          corto: 'Servicio',
          texto: '<p>Paginamos <strong>por cursor</strong>: «dame los siguientes N productos con <code>_id</code> menor al último que viste». Es estable aunque agreguen productos y usa el índice (el <code>skip</code> grande se vuelve lento).</p><p>Pedimos <code>limit + 1</code> para saber si hay más páginas sin una segunda consulta. El texto de búsqueda se <strong>escapa</strong> antes de usarlo en una expresión regular: así un usuario no puede inyectar patrones maliciosos.</p>',
          archivo: 'server/src/modules/products/products.service.js',
          lenguaje: 'js',
          resaltar: '3,7,9-10,13',
          codigo: `import { Product } from './product.model.js';

const escaparRegex = (texto) => texto.replace(/[.*+?^\${}()|[\\]\\\\]/g, '\\\\$&');

export async function listPublicProducts({ limit, cursor, q }) {
  const filtro = { active: true };
  if (cursor) filtro._id = { $lt: cursor };
  if (q) {
    const patron = new RegExp(escaparRegex(q), 'i');
    filtro.$or = [{ name: patron }, { origin: patron }];
  }

  const filas = await Product.find(filtro).sort({ _id: -1 }).limit(limit + 1).lean();
  const hayMas = filas.length > limit;
  const data = hayMas ? filas.slice(0, limit) : filas;

  return { data, nextCursor: hayMas ? String(data[data.length - 1]._id) : null };
}`
        },
        {
          titulo: 'Controlador y rutas',
          corto: 'Rutas',
          texto: '<p>El controlador solo traduce HTTP: valida la query, llama al servicio y responde. No hay <code>try/catch</code> porque <strong>Express 5 envía a <code>errorHandler</code> cualquier error de una función async</strong>.</p><p>Guardamos el resultado de <code>parse</code> en una variable en vez de reescribir <code>req.query</code>: en Express 5 esa propiedad es de solo lectura.</p>',
          archivo: 'server/src/modules/products/products.routes.js',
          lenguaje: 'js',
          codigo: `import { Router } from 'express';
import { listQuerySchema } from './products.schema.js';
import { listPublicProducts } from './products.service.js';

export const productsRouter = Router();

productsRouter.get('/', async (req, res) => {
  const consulta = listQuerySchema.parse(req.query); // lanza ZodError → 400
  const resultado = await listPublicProducts(consulta);
  res.json(resultado);
});`
        },
        {
          titulo: 'Probar el endpoint y los errores',
          corto: 'Probar',
          texto: '<p>Con la API en marcha (<code>npm run dev</code>) abre otra terminal PowerShell. Probamos el caso feliz <strong>y</strong> los casos de error: una API que solo funciona cuando todo va bien no está terminada. Usa <code>curl.exe</code> (con la extensión) para ver el código HTTP.</p>',
          archivo: 'PowerShell',
          lenguaje: 'bash',
          codigo: `Invoke-RestMethod http://localhost:4000/api/health
# success data -> status: ok

Invoke-RestMethod "http://localhost:4000/api/products?limit=3"
# data: 3 productos, nextCursor: "66f..."

curl.exe -i "http://localhost:4000/api/products?limit=abc"
# HTTP/1.1 400 ... "code":"VALIDATION_ERROR","fieldErrors":{"limit":[...]}

curl.exe -i http://localhost:4000/api/nada
# HTTP/1.1 404 ... "code":"RESOURCE_NOT_FOUND"`
        }
      ],
      comparar: {
        mal: { titulo: 'Error que filtra detalles', archivo: 'error.js', codigo: `app.use((err, req, res, next) => {
  res.status(500).json({ error: err.message, stack: err.stack });
});`, explica: 'Un error de Mongo puede revelar nombres de colecciones, rutas de archivos o la URI. Eso es información para un atacante.' },
        bien: { titulo: 'Mensaje genérico y log en el servidor', archivo: 'error.js', codigo: `console.error('Error no controlado:', err);
res.status(500).json({
  success: false, statusCode: 500, code: 'INTERNAL_ERROR',
  message: 'Ocurrió un error inesperado. Intenta de nuevo.'
});`, explica: 'El usuario recibe un mensaje útil y estable; el detalle técnico queda solo en los logs del servidor.' }
      },
      nota: { tipo: 'seguridad', titulo: 'Tres reglas de este endpoint', texto: 'Entrada validada con tope (<code>max(48)</code>), búsqueda escapada y respuesta que solo incluye productos <code>active: true</code>. Las tres reglas se repetirán en cada endpoint que escribas.' }
    }
  ],
  lab: {
    id: 'lab-mern2',
    titulo: 'Reto de la lección 2: tu API de pie',
    descripcion: 'Comprueba lo aprendido y verifica tu servidor antes de pasar al frontend.',
    widgets: [
      {
        tipo: 'quiz',
        id: 'q-mern2',
        titulo: 'Quiz: backend base',
        descripcion: 'Seis preguntas sobre configuración, Mongoose y errores.',
        preguntas: [
          { p: '¿Por qué validamos <code>process.env</code> con Zod al iniciar?', opciones: ['Para que el servidor arranque más rápido', 'Para fallar de inmediato si falta una variable o es insegura', 'Porque Express lo exige'], correcta: 1, explica: 'Es mejor que el servidor no arranque a que funcione con un secreto vacío o una URI incorrecta.' },
          { p: '¿Qué archivo debe subirse a Git?', opciones: ['<code>.env</code>', '<code>.env.example</code> sin valores reales', 'Ambos'], correcta: 1, explica: 'La plantilla documenta los nombres de variables; el <code>.env</code> contiene secretos y se ignora.' },
          { p: 'Un cliente envía <code>?limit=1000000</code>. ¿Cómo lo evita tu API?', opciones: ['No lo evita', 'El esquema Zod define <code>max(48)</code> y responde 400', 'MongoDB lo rechaza solo'], correcta: 1, explica: 'Poner tope a <code>limit</code> protege la base de datos de consultas abusivas.' },
          { p: '¿Qué ventaja tiene la paginación por cursor sobre <code>skip</code>?', opciones: ['Es más fácil de escribir', 'Usa el índice y no se vuelve lenta ni inconsistente al crecer la colección', 'Permite saltar a la página 50 directamente'], correcta: 1, explica: 'Con <code>_id &lt; cursor</code> MongoDB va directo al punto de partida usando el índice.' },
          { p: '¿Qué código HTTP devuelve tu API ante un <code>slug</code> duplicado?', opciones: ['400', '404', '409', '500'], correcta: 2, explica: '409 Conflict indica que la operación choca con un recurso existente (índice único).' },
          { p: '¿Qué ve el cliente cuando ocurre un error inesperado en el servidor?', opciones: ['El stack trace para depurar', 'El <code>error.message</code> de Mongoose', 'Un mensaje genérico; el detalle queda en el log'], correcta: 2, explica: 'Los mensajes internos revelan la estructura del sistema. Se registran en el servidor, no se envían.' }
        ]
      },
      {
        tipo: 'checklist',
        id: 'ck-mern2',
        titulo: 'Checklist: ¿tu API está lista para el frontend?',
        descripcion: 'Marca cada ítem cuando lo verifiques en tu computador.',
        items: [
          { t: 'Dependencias instaladas', d: 'express, mongoose, zod, helmet y cors en <code>package.json</code>.', cmd: 'npm ls --depth=0' },
          { t: '.env creado y fuera de Git', d: '<code>git status</code> no debe mostrar <code>.env</code>.', cmd: 'git status' },
          { t: 'El servidor se niega a arrancar sin JWT_SECRET', d: 'Borra la variable un momento y comprueba que muestra la configuración inválida.' },
          { t: 'Conexión a MongoDB', d: 'La consola muestra <code>MongoDB conectado</code>.', cmd: 'npm run dev' },
          { t: 'Seed ejecutado', d: '8 productos visibles en Compass.', cmd: 'npm run seed' },
          { t: 'GET /api/health responde ok', cmd: 'Invoke-RestMethod http://localhost:4000/api/health' },
          { t: 'GET /api/products devuelve datos y nextCursor', cmd: 'Invoke-RestMethod "http://localhost:4000/api/products?limit=3"' },
          { t: 'Errores con el formato estándar', d: '<code>?limit=abc</code> da 400 y una ruta inexistente da 404.' },
          { t: 'Commit de la lección', d: 'Mensaje semántico.', cmd: 'git commit -m "feat(api): servidor express con productos y errores globales"' }
        ]
      }
    ]
  }
});
