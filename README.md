# FAV Tech Store

Tienda online React/Vite para vender licencias digitales de Windows, Office y antivirus.

## Como abrir el proyecto

No abras `index.html` con doble clic. Esta app necesita el servidor de desarrollo para compilar React/TypeScript y responder las rutas de API.

```bash
npm install
npm run dev
```

Luego abre:

```text
http://localhost:3000
```

Si el puerto aparece ocupado:

```bash
PORT=3001 HMR_PORT=24680 npm run dev
```

Luego abre `http://localhost:3001`.

## Verificacion

```bash
npm run lint
npm run build
```

## Nota sobre datos

El catalogo nuevo usa Firebase Firestore si configuras las variables `VITE_FIREBASE_*`. Si Firebase no esta configurado, intenta usar la API legacy Prisma.

## Firebase

1. Crea un proyecto en Firebase.
2. Activa Authentication con Email/Password.
3. Crea Firestore.
4. Copia `.env.example` a `.env` y completa:

```bash
VITE_FIREBASE_API_KEY="..."
VITE_FIREBASE_AUTH_DOMAIN="..."
VITE_FIREBASE_PROJECT_ID="..."
VITE_FIREBASE_STORAGE_BUCKET="..."
VITE_FIREBASE_MESSAGING_SENDER_ID="..."
VITE_FIREBASE_APP_ID="..."
```

5. Publica o copia las reglas desde `firebase.rules`.

## Crear administrador random

Descarga una service account desde Firebase Console > Project settings > Service accounts. Guardala como `serviceAccountKey.json` en la raiz del proyecto. Ese archivo esta ignorado por git.

```bash
npm run seed:admin
```

Tambien puedes definir credenciales:

```bash
ADMIN_EMAIL="admin@favtech.pe" ADMIN_PASSWORD="una-clave-segura" npm run seed:admin
```

El script crea el usuario en Firebase Auth, guarda `role: "admin"` en Firestore y asigna custom claim `admin: true`. La contrasena se imprime solo en consola y no se guarda en Firestore.

## Agregar productos

1. Entra a `/admin`.
2. Inicia sesion con un usuario admin.
3. Ve a Productos.
4. Completa nombre, categoria, precios, stock, descripciones, etiquetas, bubbles, rating y relacionados.
5. Imagen:
   - Puedes seleccionar una imagen existente de `src/images`.
   - O pegar una URL de imgbb en `imageUrl`, por ejemplo `https://i.ibb.co/xxxxx/imagen.png`.

Recomendado para imagenes: PNG o WebP, fondo transparente o blanco, minimo 800x800 px, ideal 1000x1000 px.
