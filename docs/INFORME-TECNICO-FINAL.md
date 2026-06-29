# EcoMarket — Informe Técnico Final

**Proyecto:** EcoMarket — E-commerce ecológico  
**Stack:** React (Vite) + Spring Boot 3.3 + Spring Data JPA + MySQL 8  
**Integrantes:** _(completar nombres y legajos antes de entregar)_

> Este documento incorpora el informe de la Semana 1 (backend) y agrega la documentación del frontend y el cierre del TP.

---

## Índice

1. [Arquitectura general](#1-arquitectura-general)
2. [Backend — Spring Boot](#2-backend--spring-boot)
3. [Frontend — React](#3-frontend--react)
4. [Flujo de datos en el frontend](#4-flujo-de-datos-en-el-frontend)
5. [Integración con la API](#5-integración-con-la-api)
6. [CORS](#6-cors)
7. [Dificultades encontradas y soluciones](#7-dificultades-encontradas-y-soluciones)
8. [Pruebas realizadas](#8-pruebas-realizadas)
9. [Conclusiones grupales](#9-conclusiones-grupales)
10. [Reflexión individual](#10-reflexión-individual)
11. [Declaración de uso de Inteligencia Artificial](#11-declaración-de-uso-de-inteligencia-artificial)

---

## 1. Arquitectura general

EcoMarket es una aplicación full-stack con separación clara entre cliente y servidor:

```mermaid
flowchart TB
    Client["Cliente — React / Postman"]

    Client -->|"HTTP / JSON<br/>(CORS habilitado)"| Controller

    subgraph SpringBoot["Spring Boot API (:8080)"]
        direction TB

        Controller["Capa Controller<br/>ProductController · OrderController<br/>Expone endpoints REST bajo /api/**"]
        Service["Capa Service<br/>ProductService · OrderService<br/>Lógica de negocio · cálculo del total en el servidor"]
        Repository["Capa Repository<br/>ProductRepository · OrderRepository<br/>Spring Data JPA"]

        Controller --> Service
        Service --> Repository
    end

    Repository -->|"JPA / Hibernate"| MySQL

    MySQL[("MySQL — ecomarket<br/>products · orders · order_items")]
```

- **Frontend React** corre en `http://localhost:5173` (Vite).
- **Backend Spring Boot** corre en `http://localhost:8080`.
- **MySQL** persiste productos y órdenes en la base `ecomarket`.
- La comunicación es **REST** con **JSON** sobre HTTP.

---

## 2. Backend — Spring Boot

### Arquitectura en capas

| Capa | Responsabilidad |
|---|---|
| `controller` | Contrato HTTP: rutas, verbos, códigos de estado, serialización JSON |
| `service` | Reglas de negocio: cálculo de totales, validación de stock, mapeo DTO ↔ entidad |
| `repository` | CRUD y consultas a la base de datos |
| `model` | Entidades JPA (modelo interno, no expuesto en la API) |
| `dto` | Objetos de transferencia para request/response |
| `exception` | Manejo centralizado de errores (`@RestControllerAdvice`) |
| `config` | CORS, carga de datos de prueba |

### Decisiones de diseño clave

| Decisión | Elección | Justificación |
|---|---|---|
| DTOs | API expone DTOs, no entidades | Evita filtrar el modelo interno y loops de serialización |
| Dinero | `BigDecimal` | Precisión exacta para montos |
| Carrito | Estado en frontend | Se persiste recién al confirmar (`POST /api/orders`) |
| Precio en orden | `unitPrice` como snapshot | Integridad histórica si cambia el precio del producto |
| Total | Calculado en el servidor | El cliente no es fuente de verdad |
| Stock | Validado y descontado al confirmar | Evita sobreventa |

### Modelo de datos

```
Product (1) ───< (N) OrderItem (N) >─── (1) Order
```

### Endpoints

| Método | Ruta | Acción |
|---|---|---|
| GET | `/api/products` | Listar catálogo |
| GET | `/api/products/{id}` | Detalle de producto |
| POST | `/api/products` | Crear producto |
| PUT | `/api/products/{id}` | Modificar producto |
| DELETE | `/api/products/{id}` | Eliminar producto |
| POST | `/api/orders` | Confirmar pedido |
| GET | `/api/orders` | Historial de órdenes |
| GET | `/api/orders/{id}` | Detalle de orden |

---

## 3. Frontend — React

### Stack

| Tecnología | Uso |
|---|---|
| **Vite** | Bundler y servidor de desarrollo |
| **React 19** | Interfaz de usuario |
| **react-router-dom** | Navegación entre páginas |

### ¿Por qué componentes funcionales y hooks?

El enunciado exige componentes funcionales con `useState` y `useEffect`. Esta elección es coherente con el estándar actual de React:

- **`useState`**: maneja estado local (catálogo, carrito, formularios, loading/error).
- **`useEffect`**: ejecuta efectos secundarios al montar componentes o cuando cambian dependencias (por ejemplo, cargar productos al entrar al catálogo o al cambiar el `id` en el detalle).
- Los componentes funcionales son más concisos que las clases y facilitan componer lógica reutilizable.

### Estructura de componentes

```
web/src/
├── api/
│   └── api.js                 # Capa de consumo de la API REST
├── components/
│   ├── Navbar.jsx             # Barra de navegación con contador del carrito
│   ├── ProductCard.jsx        # Tarjeta de producto en el catálogo
│   ├── CartItem.jsx           # Ítem del carrito con control de cantidad
│   └── OrderCard.jsx          # Tarjeta de orden en el historial
├── pages/
│   ├── CatalogPage.jsx        # Listado de productos (GET /products)
│   ├── ProductDetailPage.jsx  # Detalle (GET /products/{id})
│   ├── ProductFormPage.jsx    # Alta/edición (POST/PUT)
│   ├── CartPage.jsx           # Carrito y confirmación (POST /orders)
│   └── OrdersPage.jsx         # Historial (GET /orders)
├── App.jsx                    # Estado del carrito + rutas
├── main.jsx                   # Punto de entrada con BrowserRouter
└── index.css                  # Estilos globales (paleta eco)
```

### Responsabilidad de cada pieza

| Componente / página | Responsabilidad |
|---|---|
| `App.jsx` | Estado global del carrito; define rutas; pasa props y callbacks |
| `Navbar.jsx` | Navegación: Catálogo, Nuevo producto, Carrito (con contador), Órdenes |
| `CatalogPage.jsx` | Carga y muestra el catálogo; permite agregar al carrito y eliminar productos |
| `ProductDetailPage.jsx` | Muestra detalle de un producto y permite agregarlo al carrito |
| `ProductFormPage.jsx` | Formulario reutilizable para crear y editar productos |
| `CartPage.jsx` | Lista ítems, calcula total estimado, confirma pedido con mensaje opcional |
| `OrdersPage.jsx` | Muestra historial de órdenes confirmadas |
| `ProductCard.jsx` | Presentación de un producto en el grid del catálogo |
| `CartItem.jsx` | Presentación de un ítem con cantidad editable y subtotal |
| `OrderCard.jsx` | Presentación de una orden con fecha, total e ítems |
| `api.js` | Funciones `fetch` para todos los endpoints del backend |

### Rutas

| Ruta | Página |
|---|---|
| `/` | Catálogo |
| `/productos/nuevo` | Alta de producto |
| `/productos/:id` | Detalle de producto |
| `/productos/:id/editar` | Edición de producto |
| `/carrito` | Carrito de compras |
| `/ordenes` | Historial de órdenes |

---

## 4. Flujo de datos en el frontend

El frontend aplica el **patrón de flujo unidireccional** exigido por el enunciado:

- **Props hacia abajo:** el estado del carrito vive en `App.jsx` y se pasa a `CartPage` y al contador de `Navbar`.
- **Callbacks hacia arriba:** `addToCart`, `updateQty`, `removeFromCart` y `clearCart` se definen en `App` y se pasan a las páginas hijas.

```mermaid
flowchart TB
    App["App.jsx<br/>estado: cart[]"]
    Navbar["Navbar<br/>cartCount (prop)"]
    Catalog["CatalogPage<br/>onAddToCart (callback)"]
    Detail["ProductDetailPage<br/>onAddToCart (callback)"]
    Cart["CartPage<br/>cart, updateQty, removeFromCart, clearCart"]

    App -->|props| Navbar
    App -->|callback| Catalog
    App -->|callback| Detail
    App -->|props + callbacks| Cart

    Catalog -->|onAddToCart(product)| App
    Detail -->|onAddToCart(product)| App
    Cart -->|updateQty / removeFromCart / clearCart| App
```

### Carrito: estado de cliente

El carrito **no se persiste en el backend** hasta que el usuario confirma el pedido. Mientras navega, los ítems viven en memoria (`useState` en `App`). Al confirmar:

1. `CartPage` arma el payload `{ customerMessage, items: [{ productId, quantity }] }`.
2. Llama a `createOrder()` → `POST /api/orders`.
3. El servidor valida stock, calcula el total, guarda la orden y devuelve `OrderResponse`.
4. El frontend limpia el carrito y muestra el número de orden con el **total devuelto por el servidor**.

---

## 5. Integración con la API

Toda la comunicación HTTP está centralizada en `web/src/api/api.js`:

```javascript
const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8080/api";
```

### Funciones implementadas

| Función | Endpoint | Usada en |
|---|---|---|
| `getProducts()` | GET `/products` | `CatalogPage` |
| `getProduct(id)` | GET `/products/{id}` | `ProductDetailPage`, `ProductFormPage` |
| `createProduct(data)` | POST `/products` | `ProductFormPage` (crear) |
| `updateProduct(id, data)` | PUT `/products/{id}` | `ProductFormPage` (editar) |
| `deleteProduct(id)` | DELETE `/products/{id}` | `CatalogPage` |
| `getOrders()` | GET `/orders` | `OrdersPage` |
| `getOrder(id)` | GET `/orders/{id}` | _(disponible para uso futuro)_ |
| `createOrder(data)` | POST `/orders` | `CartPage` |

### Manejo de loading y error

Cada página que consume la API maneja tres estados con `useState`:

- **loading**: mensaje mientras se espera la respuesta.
- **error**: mensaje si `fetch` falla o el servidor devuelve un código de error.
- **datos**: el contenido a renderizar cuando la respuesta es exitosa.

La función `handleResponse` en `api.js` verifica `response.ok` y lanza un `Error` con mensaje legible. Para `DELETE` (204 No Content) no intenta parsear JSON.

---

## 6. CORS

El frontend (`:5173`) y el backend (`:8080`) son orígenes distintos. Sin CORS, el navegador bloquea las peticiones `fetch`.

**Solución en el backend:** `CorsConfig.java` habilita el origen `http://localhost:5173` sobre `/api/**` con métodos GET, POST, PUT, DELETE y OPTIONS.

**Verificación:** con ambos servicios corriendo, el catálogo carga productos desde la API sin errores de CORS en la consola del navegador.

---

## 7. Dificultades encontradas y soluciones

| Dificultad | Solución |
|---|---|
| **SSL en Maven** (`PKIX path building failed`) | Se creó un truststore local (`maven-truststore.jks`) y scripts `setup-truststore.cmd` / `run.cmd` que configuran `MAVEN_OPTS` con la ruta al truststore |
| **MySQL local** | Se usó Docker Compose (`docker-compose.yml`) con MySQL 8, usuario `root` y contraseña `root` |
| **SSL en npm** (`UNABLE_TO_VERIFY_LEAF_SIGNATURE`) | Se ejecutó npm con `NODE_OPTIONS=--use-system-ca` para usar los certificados del sistema operativo |
| **CORS entre :5173 y :8080** | Configuración explícita en `CorsConfig` del backend |
| **Total del pedido** | El frontend muestra un total estimado local, pero la confirmación muestra el total **devuelto por el servidor** tras `POST /api/orders` |

---

## 8. Pruebas realizadas

### Backend (Postman + curl)

| Endpoint | Resultado |
|---|---|
| CRUD `/api/products` | OK |
| POST/GET `/api/orders` | OK — total calculado en servidor |

Colección: `api/postman/EcoMarket-API.postman_collection.json`

### Frontend (flujo integrado)

| Flujo | Resultado |
|---|---|
| Catálogo carga productos desde API | OK |
| Detalle de producto | OK |
| Alta y edición de producto | OK |
| Eliminar producto con confirmación | OK |
| Agregar al carrito y modificar cantidades | OK |
| Confirmar pedido con mensaje personalizado | OK — carrito se limpia, muestra orden y total del servidor |
| Historial de órdenes | OK — orden recién creada visible con fecha, ítems y total |

### Build de producción

```bash
cd web && npm run build
```

Compilación exitosa sin errores.

---

## 9. Conclusiones grupales

_(Espacio para que el grupo redacte sus conclusiones: qué aprendieron, cómo se organizaron, qué funcionó bien y qué mejorarían.)_

**Borrador sugerido:**

Durante el desarrollo de EcoMarket aplicamos una arquitectura en capas en el backend y un flujo unidireccional de datos en el frontend. La separación entre cliente (React) y servidor (Spring Boot) permitió desarrollar y probar cada parte de forma independiente. El uso de DTOs, `BigDecimal` y el cálculo del total en el servidor refuerzan buenas prácticas de integridad de datos. El carrito en memoria del frontend demuestra la diferencia entre estado efímero de UI y persistencia real al confirmar una orden.

---

## 10. Reflexión individual

Cada integrante debe completar **una carilla** con su reflexión personal. No se terceriza.

### Integrante 1 — _(nombre)_

_(Escribir reflexión individual: rol en el proyecto, aprendizajes técnicos, dificultades personales, uso de IA, etc.)_

---

### Integrante 2 — _(nombre)_

_(Escribir reflexión individual.)_

---

### Integrante 3 — _(nombre)_

_(Escribir reflexión individual.)_

---

## 11. Declaración de uso de Inteligencia Artificial

En el marco del Proyecto Final, declaramos el uso de **Cursor** (asistente de código con IA) para generar borradores de código y documentación, siempre **revisados, comprendidos y probados** por el grupo antes de integrarse al repositorio.

| Área | Uso de IA | Rol del equipo |
|---|---|---|
| Backend (Semana 1) | Estructura, entidades, services, controllers, CORS, Postman | Revisión, pruebas en Postman, ajuste de configuración |
| Frontend (Semana 2) | `api.js`, páginas, componentes, estilos, router | Pruebas del flujo completo, validación de props/callbacks |
| Documentación | Informe técnico, README, guion de video | Personalización, reflexiones individuales, datos del grupo |
| Resolución de problemas | Sugerencias para SSL Maven, Docker, npm | Ejecución y verificación en el entorno local |

**Compromiso:** El equipo comprende el código entregado y puede explicarlo en la defensa oral. Las decisiones de diseño (capas, DTOs, carrito en frontend, total en servidor) fueron adoptadas conscientemente según el plan de la materia.

---

## Anexo — Guion del video demo (máx. 3 minutos)

| Tiempo | Qué mostrar |
|---|---|
| 0:00–0:20 | Qué es EcoMarket y el stack: React (Vite) + Spring Boot + MySQL, API REST |
| 0:20–0:50 | Catálogo: productos cargados. Abrir detalle de uno |
| 0:50–1:30 | Carrito: agregar 2–3 productos, cambiar cantidad, total se actualiza |
| 1:30–2:15 | Confirmar pedido con mensaje personalizado. Decir en voz alta que el total lo calcula el servidor |
| 2:15–2:40 | Historial: orden recién creada con fecha, total y mensaje |
| 2:40–3:00 | Cierre: CORS entre :5173 y :8080, arquitectura en capas |

**Requisito:** tener backend (`:8080`) y frontend (`:5173`) corriendo en paralelo. Empezar con el carrito vacío.
