# Movimax — e-commerce

Tienda en línea de Movimax. **Catálogo activo: solo movilidad eléctrica**
(patines y bicicletas eléctricas). Celulares se sigue vendiendo únicamente en
tienda física por ahora, e Impermeabilizantes está pendiente de catálogo —
ambas categorías ya existen en la base de datos marcadas como "Próximamente"
para no requerir cambios de estructura cuando se activen.

Stack: **Next.js (App Router) + TypeScript + Tailwind CSS + Firebase
(Firestore)**.

## Cómo correrlo

Necesitas un proyecto de Firebase antes de arrancar — ver
["Configura Firebase"](#configura-firebase) más abajo si no tienes uno
todavía.

```bash
npm install
cp .env.example .env      # pon tus credenciales de Firebase y Stripe (ver abajo)
npm run db:seed           # carga las categorías y los productos en Firestore
npm run dev                # http://localhost:3000
```

Otros comandos útiles:

```bash
npm run lint     # revisa el código con ESLint
npm run build     # build de producción (valida tipos también)
```

## Configura Firebase

### 1. Crea el proyecto y la base de datos

1. Entra a [console.firebase.google.com](https://console.firebase.google.com)
   y crea un proyecto (o usa uno existente).
2. En el menú lateral, ve a **Compilación → Firestore Database** → **Crear
   base de datos**. Elige una ubicación (cualquiera de EE.UU./México está
   bien para empezar) y modo de producción.
3. En **Reglas** de Firestore, pega algo como esto — permite que cualquiera
   *lea* el catálogo, pero nadie escribe directo desde el navegador (los
   productos solo se crean/editan a través de las rutas `/api/admin/*`, que
   usan el SDK de administrador y no dependen de estas reglas):

   ```
   rules_version = '2';
   service cloud.firestore {
     match /databases/{database}/documents {
       match /products/{id}   { allow read: if true; allow write: if false; }
       match /categories/{id} { allow read: if true; allow write: if false; }
       match /orders/{id}     { allow read, write: if false; }
     }
   }
   ```

### 2. Credenciales del cliente (lectura pública del catálogo)

En **Configuración del proyecto → General → Tus apps**, agrega una app web
(ícono `</>`) si no tienes una. Copia los valores que te da a tu `.env`:

```
NEXT_PUBLIC_FIREBASE_API_KEY=...
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=...
NEXT_PUBLIC_FIREBASE_PROJECT_ID=...
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=...
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=...
NEXT_PUBLIC_FIREBASE_APP_ID=...
```

### 3. Credenciales de administrador (servidor)

En **Configuración del proyecto → Cuentas de servicio → Generar nueva clave
privada** — descarga un archivo `.json`. **No lo subas al repositorio**
(aunque `src/secrets/` esté en `.gitignore`, es más seguro no depender de
eso). En vez de copiar sus campos a mano — la llave privada es larga y
fácil de arruinar al pegarla — conviértelo completo a base64 con un solo
comando y pega **esa única línea** en tu `.env`:

**PowerShell (Windows):**
```powershell
[Convert]::ToBase64String([IO.File]::ReadAllBytes("src\secrets\TU-ARCHIVO.json"))
```

**macOS/Linux:**
```bash
base64 -i src/secrets/TU-ARCHIVO.json | tr -d '\n'
```

Copia lo que imprima (es una sola línea larga, sin saltos) a tu `.env`:

```
FIREBASE_SERVICE_ACCOUNT_BASE64="pega-aquí-el-resultado-completo"
```

Esto evita por completo los problemas de saltos de línea (`\n`) al pegar la
llave privada a mano — el base64 nunca tiene comillas, saltos de línea ni
caracteres especiales que un editor de texto pueda arruinar.

> Si prefieres los tres campos por separado (`FIREBASE_PROJECT_ID`,
> `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY`) en vez de base64, el
> código también los acepta como alternativa — pero el base64 es más
> confiable de copiar sin errores.

Esto es lo mismo que hace que el proyecto funcione tanto en tu computadora
como una vez publicado en Vercel — un archivo `.json` en disco no
sobreviviría ahí, pero variables de entorno sí.

## Cuentas de usuario y panel de administración

El sitio tiene tres roles (`src/lib/types.ts`, tipo `UserRole`):

- **cliente** — se registra solo desde `/cuenta/registro`. En `/cuenta`
  tiene: perfil editable (nombre/teléfono), direcciones guardadas (con una
  marcada como predeterminada), favoritos (ícono de corazón en cualquier
  tarjeta de producto del catálogo), productos recomendados (basado en la
  categoría que más ha comprado, con reserva de "cualquier producto activo"
  si todavía no tiene pedidos), y su historial de pedidos.
- **vendedor** — solo lo crea un admin (ver abajo). En `/admin/productos`
  **ve el catálogo completo** (el de admin y el de cualquier otro
  vendedor — es un catálogo compartido, no silos separados), pero solo
  puede crear/editar/borrar/subir foto de **los productos que él mismo dio
  de alta** (campo `ownerId` en el producto, forzado y verificado del lado
  del servidor — un vendedor puede ver pero nunca tocar productos de otro
  ni del catálogo general; la tabla marca de quién es cada uno). En
  `/admin/pedidos` ve, de solo lectura, cuáles de sus propios productos se
  vendieron y en qué estatus de envío van — nunca los artículos de otro
  vendedor ni los datos del cliente, y nunca puede editar el envío:
  Movimax empaca y envía todo de forma centralizada, así que actualizar
  estatus/guía es exclusivo de admin.
- **admin** — acceso completo a todo el catálogo (el suyo y el de
  cualquier vendedor) y a todos los pedidos (incluyendo actualizar estatus
  de envío/guía), un **resumen de ventas** en `/admin` (ventas de
  hoy/semana/mes/histórico, pedidos por estatus y por estatus de envío —
  `/api/admin/dashboard`), y gestiona cuentas en `/admin/usuarios` — crear
  cuentas de admin/vendedor, cambiar el rol de cualquiera, y suspenderlas
  (usa el flag `disabled` de Firebase Auth: invalida su sesión al instante).

El rol se guarda como *custom claim* de Firebase Auth (firmado por
Firebase — un cliente no puede falsificar su propio rol editando algo en
el navegador) y se verifica en el servidor en cada ruta `/api/admin/*`
(`src/lib/auth-server.ts`).

**Primera cuenta de admin**: como no existe ningún admin todavía para crear
el primero desde la UI, se hace con un script directo contra el Admin SDK:

```bash
npm run create:user -- tu-correo@ejemplo.com "unaContraseñaSegura" admin "Tu nombre"
```

(cambia `admin` por `vendedor` o `cliente` para los otros roles). Requiere
tener el método de inicio de sesión **Correo/contraseña** habilitado en
Firebase Console → Authentication → Sign-in method.

`/admin/productos` y `/admin/pedidos` piden iniciar sesión con una de estas
cuentas (te mandan a `/cuenta/iniciar-sesion` si no tienes el rol correcto)
— ya no hay una clave compartida.

**Fotos de producto**: en el formulario de `/admin/productos` hay un campo
para subir una imagen (JPG/PNG/WEBP, máx. 5 MB) — se sube a **Vercel Blob**
desde `/api/admin/upload` y la URL se guarda en el campo `imageUrl` del
producto.

> **Por qué Vercel Blob y no Firebase Storage.** Desde el 3 de febrero de
> 2026, Firebase Cloud Storage requiere el plan de pago **Blaze** — un
> proyecto en el plan gratuito **Spark** (como la mayoría al arrancar) ya no
> puede crear ni usar su bucket. Firestore y Auth (todo lo demás de
> Firebase que usa este proyecto) siguen funcionando normal en Spark; el
> límite es solo sobre Storage. En vez de depender de ese plan de pago
> para algo tan chico como mostrar fotos de producto, las imágenes se
> suben a Vercel Blob, que tiene una capa gratuita (1 GB de
> almacenamiento + 10 GB de transferencia al mes en el plan Hobby — de
> sobra para un catálogo chico/mediano) y ya es la misma cuenta donde
> corre el sitio.

Para activarlo:
1. En el dashboard de Vercel: **Storage** → **Create Database** → **Blob**
   → access **Public** (para que `next/image` pueda cargar las fotos sin
   autenticación).
2. Conéctalo al proyecto (pestaña **Projects** del store → **Connect to
   Project**), incluyendo el ambiente **Production**.

Al conectarlo así, Vercel usa **OIDC** — credenciales automáticas y de
corta duración que `@vercel/blob` resuelve solo, sin necesitar ninguna
variable de entorno (`BLOB_READ_WRITE_TOKEN` NO hace falta cuando se
despliega en Vercel). Esa variable solo es necesaria para correr algo
contra el store **fuera** de Vercel — por ejemplo, el script
`npm run upload:imagenes` desde tu propia computadora. Para eso: en el
store → **Settings** → genera un **read-write token** y ponlo en tu
`.env` local como `BLOB_READ_WRITE_TOKEN`.

Si tenías productos con fotos subidas antes de este cambio (en Firebase
Storage), esas URLs van a seguir rotas — hay que volver a subir la foto
de cada uno desde `/admin/productos` para que quede en Vercel Blob.

Si tenías productos con fotos subidas antes de este cambio (en Firebase
Storage), esas URLs van a seguir rotas — hay que volver a subir la foto
de cada uno desde `/admin/productos` para que quede en Vercel Blob.

### Bloqueo de cuenta por intentos fallidos

`/cuenta/iniciar-sesion` bloquea el correo que se esté intentando después
de **5 intentos fallidos** (correo o contraseña incorrectos), por **15
minutos** — `src/lib/login-throttle.ts`, colección `loginAttempts` en
Firestore. Un intento correcto, o que el bloqueo expire, lo reinicia. Si la
cuenta bloqueada es de **admin o vendedor**, además le llega un correo de
alerta (Resend) avisando el bloqueo, igual que la alerta de inicio de
sesión de arriba.

Nota: el bloqueo es por correo, no por dispositivo/IP — es la forma
estándar de proteger una cuenta contra adivinar su contraseña, pero tiene
la misma contraparte de cualquier esquema así: alguien que conozca el
correo puede bloquearlo a propósito fallándolo 5 veces. Firebase ya cubre
por su cuenta el otro caso (muchos intentos contra muchos correos distintos
desde el mismo origen).

### Verificación de correo al registrarse

Al crear una cuenta en `/cuenta/registro`, el servidor genera el enlace de
verificación con el Admin SDK (`generateEmailVerificationLink`) y lo manda
por **Resend** — el mismo sistema que ya manda la confirmación de pedido y
las alertas de bloqueo — en vez del envío automático de Firebase
(`sendEmailVerification()` del lado del cliente, que se quitó). El enlace en
sí sigue siendo 100% de Firebase (lo abre su propio flujo de verificación);
lo único que cambió es quién manda el correo.

La razón del cambio: el envío por defecto de Firebase sale desde un dominio
compartido (`noreply@<proyecto>.firebaseapp.com`) sin DKIM/SPF propios, y
proveedores como Outlook/Hotmail/Live.com lo descartan en silencio con
bastante frecuencia — Firebase reporta "enviado" igual, así que no hay forma
de notar la falla desde el código. Pasarlo por Resend (el dominio que ya
usamos para todo lo demás) es más confiable, y ahora si el envío falla de
verdad (p. ej. falta `RESEND_API_KEY`, o Resend lo rechaza) el botón
"Reenviar correo" en `/cuenta` sí lo muestra en vez de fallar en silencio.

Si no se ha verificado, `/cuenta` muestra un aviso con botón para
reenviarlo — se revisa solo al entrar a la página y cada vez que la pestaña
recupera el foco (por si lo verificaron en otra pestaña), así que el aviso
desaparece sin necesidad de cerrar e iniciar sesión de nuevo. No bloquea
nada — un cliente sin verificar sigue pudiendo comprar y usar su cuenta
normal, es solo un recordatorio.

Para personalizar el texto/diseño de ese correo: es la plantilla en
`sendVerificationEmailOrThrow` (`src/lib/email.ts`), igual que las demás
notificaciones de Resend — no la plantilla de Firebase Console (esa ya no
se usa para este correo).

## Pagos con Stripe (tarjeta + OXXO)

El carrito paga de verdad, con **Stripe Checkout**: tarjeta y pago en
efectivo en OXXO. Sin las credenciales configuradas, el botón "Pagar con
tarjeta o en OXXO" muestra un error claro en vez de fallar en silencio — así
sabes exactamente qué falta.

### 1. Crea tus llaves de prueba

1. Entra a [dashboard.stripe.com/register](https://dashboard.stripe.com/register)
   (o inicia sesión si ya tienes cuenta) — no necesitas activar cobros reales
   para probar en modo de prueba.
2. Con el interruptor **"Modo de prueba" / "Test mode"** activado (arriba a
   la derecha del dashboard), ve a **Desarrolladores → Claves de API**.
3. Copia la **Clave secreta** (empieza con `sk_test_...`) a
   `STRIPE_SECRET_KEY` en tu `.env`.

### 2. Configura el secreto del webhook

1. Instala el [Stripe CLI](https://docs.stripe.com/stripe-cli) y corre:
   ```bash
   stripe listen --forward-to localhost:3000/api/webhooks/stripe --all-snapshot
   ```
   (`--all-snapshot` es obligatorio en versiones recientes del CLI — sin
   esa bandera, el comando falla con "must specify events to forward" y
   no reenvía nada, aunque parezca que sí arrancó).
2. El comando imprime un secreto que empieza con `whsec_...` — cópialo a
   `STRIPE_WEBHOOK_SECRET` en tu `.env`. Deja `stripe listen` corriendo en
   otra terminal mientras pruebas pagos — reenvía los eventos del webhook a
   tu `localhost` él mismo, sin necesitar ngrok ni ninguna URL pública.
3. Alternativa sin Stripe CLI: expón tu servidor con
   [ngrok](https://ngrok.com/download) (`ngrok http 3000`) y en el
   dashboard de Stripe, **Desarrolladores → Webhooks → Add endpoint**, con
   URL `https://tu-url-de-ngrok/api/webhooks/stripe` y el evento
   `checkout.session.*` — copia el "Signing secret" que te muestra ahí en
   vez del de `stripe listen`.

### 3. Prueba un pago

Con `npm run dev` y `stripe listen` corriendo, agrega algo al carrito desde
`localhost:3000` y dale "Pagar con tarjeta o en OXXO". Stripe siempre usa
tarjetas/datos de prueba en modo de prueba, sin necesitar una cuenta de
comprador aparte:

- **Tarjeta de prueba**: `4242 4242 4242 4242`, cualquier fecha futura,
  cualquier CVC — se aprueba automáticamente. Stripe publica más números
  para simular rechazos u otros casos (busca "tarjetas de prueba Stripe" en
  su documentación).
- **OXXO de prueba**: se genera una ficha de prueba; márcala como pagada
  desde el dashboard de Stripe (Pagos → busca el pago → "Simular pago
  exitoso") o espera a que expire para simular el caso de no pago.

Verás el pedido reflejado en la colección `orders` de Firestore (consola de
Firebase → Firestore Database) — pasa de `pending` a `paid` cuando el
webhook confirma el pago.

### 4. Para producción

Repite los pasos con el interruptor de **"Modo de prueba" desactivado**
(llaves que empiezan con `sk_live_`), y configura el endpoint de webhook de
producción apuntando a `https://tudominio.com/api/webhooks/stripe`.

## Correos automáticos (Resend)

`src/lib/email.ts` manda tres correos, todos "best-effort" — si Resend
falla o no está configurado, el pago/envío/login sigue funcionando igual,
solo no sale ese correo (se registra el error, nada más):

1. **Confirmación de pedido** — al cliente, cuando el webhook de Stripe
   marca el pedido como `paid` (`markOrderPaid` en `src/lib/orders.ts`).
   El correo del cliente lo da el propio Stripe Checkout
   (`session.customer_details.email`), así que esto funciona igual con o
   sin cuenta en el sitio.
2. **Aviso de envío** — al cliente, cuando un admin/vendedor marca un
   pedido como "Enviado" en `/admin/pedidos` (solo en la transición, no
   cada vez que se edita el número de rastreo después).
3. **Alerta de inicio de sesión** — solo a cuentas **admin/vendedor**,
   cada vez que inician sesión en `/cuenta/iniciar-sesion` (no a clientes,
   y no en cada recarga de página — solo en el login real).

Para activarlo: cuenta en [resend.com](https://resend.com), copia tu API
key a `RESEND_API_KEY` en `.env`.

> **Importante — `RESEND_FROM_EMAIL` no es opcional en la práctica.** Sin
> esa variable, el remitente cae a `onboarding@resend.dev`, y Resend
> **solo deja mandar con ese remitente al correo con el que te registraste
> en Resend** — a cualquier otro destinatario (un cliente real) lo rechaza
> con un 403:
> *"You can only send testing emails to your own email address... To send
> emails to other recipients, please verify a domain at resend.com/domains,
> and change the `from` address to an email using this domain."*
> (confirmado en la documentación oficial de Resend). Es decir: sin
> dominio verificado, **ningún correo real le llega a un cliente** —
> confirmación de pedido, envío, alerta de login o verificación de
> cuenta —, aunque el código lo reporte como "mandado" (el fallo
> queda solo en el log del servidor, nunca lo ve el cliente).
>
> Para arreglarlo: verifica un dominio propio en Resend → Domains (agrega
> los registros DNS que te da, en tu proveedor de DNS — no hace falta que
> ese dominio tenga nada más, solo sirve para mandar correo), y pon
> `RESEND_FROM_EMAIL="Movimax <algo@tudominio.com>"` en `.env`. Mientras
> tanto, para seguir probando sin dominio, solo funciona mandar al correo
> con el que te registraste en Resend.

> **Nota:** el proyecto empezó usando Mercado Pago, pero su sandbox
> rechazaba todo pago de prueba con "una de las partes... es de prueba" sin
> importar la configuración de cuenta/navegador — confirmado que no era un
> problema de este código (se verificó directo contra su API). Se migró a
> Stripe, que sí funciona de punta a punta en pruebas.

## Publicar el sitio (Vercel)

1. Entra a [vercel.com](https://vercel.com) y crea una cuenta — usa
   **"Continue with GitHub"** para conectarla directo a tu cuenta de GitHub.
2. **"Add New" → "Project"**, selecciona el repositorio `movimax-e-commerce`.
3. Confirma que la rama a desplegar sea la correcta (`claude/proyecto-anterior-ay3mbf`,
   o la que estén usando).
4. Antes de darle "Deploy", en **"Environment Variables"** agrega **todas**
   las variables que tienes en tu `.env` — las de Firebase (cliente y
   admin) y Stripe.
5. Dale **"Deploy"**.

Con Vercel conectado a GitHub, cada `git push` a la rama conectada
actualiza el sitio publicado solo, en un par de minutos.

## Estructura del proyecto

```
scripts/
  seed-firestore.ts    # carga/limpia categorías y productos en Firestore

src/
  app/
    layout.tsx           # layout raíz: fuentes, CartProvider, CartDrawer
    globals.css           # tokens de marca (colores, tipografías) + Tailwind
    page.tsx               # landing / home
    catalogo/page.tsx      # catálogo con filtro por categoría (?categoria=slug)
    admin/productos/page.tsx # panel simple para administrar productos (login con rol)
    cuenta/
      page.tsx                 # perfil + historial de pedidos del cliente
      registro/page.tsx        # alta de cuenta cliente
      iniciar-sesion/page.tsx  # login (clientes y staff)
    pedido/
      exito/page.tsx        # a donde Stripe redirige tras un pago aprobado
      pendiente/page.tsx    # a donde redirige con una ficha OXXO sin pagar todavía
      cancelado/page.tsx    # a donde redirige si el pago se rechaza o cancela
    api/
      checkout/stripe/route.ts     # crea la sesión de Stripe Checkout
      webhooks/stripe/route.ts     # confirma pagos (tarjeta y OXXO)
      admin/products/route.ts          # listar/crear productos (protegido)
      admin/products/[id]/route.ts     # editar/borrar un producto (protegido)

  components/
    Header.tsx, Footer.tsx, Hero.tsx, TrustStrip.tsx
    CategoryGrid.tsx, ProductGrid.tsx, ProductCard.tsx, AddToCartButton.tsx
    icons.tsx            # íconos SVG reutilizables (incluye el rayo de marca)
    cart/
      CartContext.tsx    # estado del carrito (React Context + localStorage)
      CartDrawer.tsx      # panel lateral del carrito, botón de pago

  lib/
    firebase.ts        # cliente de Firebase (para el navegador)
    firebase-admin.ts   # cliente de Firebase Admin (lazy, solo en servidor)
    products.ts          # lecturas de Firestore vía SDK de cliente
    types.ts               # tipos compartidos (Category, Product, ...)
    auth-server.ts           # verifica el token de Firebase Auth y el rol (server-side)
    stripe.ts                  # config de Stripe (lazy)
    checkout.ts                  # resuelve/valida el carrito contra Firestore
    orders.ts                      # marca pedidos pagados/fallidos (idempotente)
    http.ts                          # resuelve la URL pública real detrás de un proxy
    format.ts                          # formato de precios en MXN
    constants.ts                         # nombre de tienda, WhatsApp, etc.
```

## Decisiones y por qué

- **Firestore, no una base de datos SQL.** El proyecto empezó con
  Postgres/Prisma, pero se migró a Firebase — decisión del negocio, no
  técnica: mantener todo en un solo ecosistema de Google/Firebase era más
  importante que la base de datos específica.
- **Las credenciales de Firebase Admin se leen de variables de entorno**,
  nunca de un archivo `.json` de cuenta de servicio importado directo en el
  código — un archivo así no sobrevive un despliegue en Vercel (no hay disco
  persistente entre despliegues) y además es un riesgo de seguridad si
  alguna vez se sube por accidente a git.
- **La conexión a Firebase Admin es "perezosa"** (`getAdminDb()`, no un
  valor ya calculado al cargar el archivo) — así, si faltan credenciales,
  falla con un mensaje claro solo cuando algo realmente intenta usarla, en
  vez de tumbar `next build` completo o cualquier página que ni siquiera
  toca la base de datos.
- **El pago es con Stripe Checkout** (página de pago alojada por Stripe, no
  un formulario de tarjeta hecho a mano) — así el proyecto nunca toca ni
  guarda datos de tarjetas, y Stripe se encarga de cumplir PCI-DSS.
  WhatsApp quedó solo como canal de dudas, no como forma de pago.
- **La confirmación del pago la hace el webhook, no la página de éxito.**
  Un cliente puede cerrar el navegador después de pagar y el pedido igual
  se marca como pagado, porque Stripe le avisa al servidor directamente
  (firmado y verificado con `STRIPE_WEBHOOK_SECRET`). Esto es obligatorio
  para OXXO: el cliente paga la ficha días después, en la tienda, sin
  volver a abrir el sitio — el webhook es la única forma de enterarnos de
  que sí pagó. El "marcar como pagado" (`src/lib/orders.ts`) usa una
  transacción de Firestore para que, si Stripe reintenta la notificación,
  el stock nunca se descuente dos veces.
- **El precio de cada producto se vuelve a consultar en el servidor** al
  crear la sesión de pago (`/api/checkout/stripe`), nunca se confía en el
  precio que mande el navegador — evita que alguien manipule el precio
  antes de pagar.
- **El rol vive en un custom claim de Firebase Auth, no en un documento de
  Firestore que el cliente pudiera leer/editar.** Un custom claim lo firma
  Firebase y solo se puede poner desde el servidor (Admin SDK) — así
  "soy admin" nunca es algo que el navegador pueda inventarse.
- **Los pedidos de invitado (sin cuenta) siguen funcionando.** Vincular un
  pedido a una cuenta (`userId` en el documento) es opcional: si el cliente
  no inició sesión al pagar, el pedido simplemente no aparece en ningún
  historial, pero sigue siendo rastreable por su ID (`/rastreo`).

## Lo que falta (próximos pasos)

1. **Logo/mascota real**: el rayo que se ve en el header/footer es un ícono
   simplificado hecho a mano — no el personaje real de la mascota. Para
   usar la imagen real: agregar el archivo (PNG o SVG, idealmente con fondo
   transparente) en `public/images/mascota.png` y decirme para reemplazar
   el ícono por la imagen real con `next/image`.
2. **Impermeabilizantes**: en cuanto pases la lista de productos, se agrega
   igual que se hizo con movilidad eléctrica (a `scripts/seed-firestore.ts`,
   o directo desde el panel `/admin/productos`) y se quita la bandera
   `comingSoon` de esa categoría.
3. ~~Experiencia de cliente en `/cuenta` sigue genérica~~ — ya tiene perfil
   editable, direcciones guardadas, favoritos y recomendados (ver sección
   de arriba).
4. **Rastreo con paquetería real (Estafeta)**: no existe una API pública
   documentada de Estafeta — solo agregadores de terceros (TrackingMore,
   AfterShip, EasyPost) o contactar directo a su equipo de IT/negocio.
   `trackingCarrier`/`trackingNumber` hoy se capturan a mano en
   `/admin/pedidos`.
5. **Integración con Mercado Libre**: requiere registrar una aplicación de
   desarrollador (App ID + Client Secret) en developers.mercadolibre.com.mx
   con la cuenta de vendedor ya existente — trámite de Noé, no de código.
   Una vez hecho, se puede construir la sincronización de catálogo/pedidos.
6. **Amazon**: bloqueado — no hay cuenta de Seller Central ni aprobación de
   Amazon para su API (SP-API). Abrir esa cuenta y conseguir la aprobación
   es un trámite de Amazon (puede tardar semanas, pide documentos fiscales),
   no algo que se resuelva con código.
7. **Walmart**: igual, bloqueado — su marketplace en México es por
   invitación/aprobación, no autoservicio.
8. **Cuenta real de Stripe**: activación en pausa (ver sección de Stripe) —
   necesaria para que los pagos con tarjeta/OXXO cobren dinero de verdad.
