# EcoMarket — Informe Técnico Parcial (Semana 1)

**Proyecto:** EcoMarket — E-commerce ecológico  
**Stack backend:** Spring Boot 3.3 · Spring Data JPA · MySQL 8 · Java 17  
**Package base:** `com.ecomarket.api`  
**Base de datos:** `ecomarket`

---

## 1. Arquitectura

El backend sigue una **arquitectura en capas**, patrón estándar en aplicaciones Spring Boot y alineado con lo visto en la materia:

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

**Responsabilidad por capa:**

| Capa | Responsabilidad |
|---|---|
| `controller` | Contrato HTTP: rutas, verbos, códigos de estado, serialización JSON |
| `service` | Reglas de negocio y orquestación |
| `repository` | CRUD y consultas a la base de datos |
| `model` | Entidades JPA (modelo interno, no expuesto en la API) |
| `dto` | Objetos de transferencia para request/response de la API |
| `exception` | Manejo centralizado de errores (`@RestControllerAdvice`) |
| `config` | CORS, carga de datos de prueba |

---

## 2. Decisiones de diseño

| Decisión | Qué elegimos | Por qué |
|---|---|---|
| **Arquitectura** | Capas: Controller → Service → Repository | Separación de responsabilidades; patrón de la materia y estándar de Spring |
| **DTOs** | La API expone DTOs, nunca entidades JPA | No filtra el modelo interno, evita loops de serialización en relaciones bidireccionales y desacopla el contrato de la API de la BD |
| **Tipo para dinero** | `BigDecimal` (no `double`) | `double` tiene errores de redondeo en punto flotante. Inaceptable para montos monetarios |
| **Carrito** | Vive en el **frontend** (estado React); se persiste al confirmar | El carrito es estado efímero de UI. Persistir cada cambio sería sobrecarga innecesaria |
| **Precio en la orden** | `OrderItem.unitPrice` guarda un **snapshot** del precio | Si el precio del producto cambia, la orden confirmada conserva el precio histórico de compra |
| **Cálculo del total** | Se calcula en el **server**, sumando los ítems | Nunca confiar en el cliente: el front podría mandar cualquier total. El server es la fuente de verdad |
| **Validación de stock** | Se valida y descuenta stock al confirmar pedido | Evita vender más unidades de las disponibles; devuelve `400 Bad Request` si no alcanza |

---

## 3. Modelo de datos

Relación entre entidades:

```
Product (1) ───< (N) OrderItem (N) >─── (1) Order
```

### Tabla `products`

| Campo | Tipo | Descripción |
|---|---|---|
| `id` | BIGINT (PK, AUTO) | Identificador |
| `name` | VARCHAR, NOT NULL | Nombre del producto |
| `description` | VARCHAR(1000) | Descripción |
| `price` | DECIMAL, NOT NULL | Precio en pesos (BigDecimal) |
| `stock` | INT | Unidades disponibles |

### Tabla `orders`

| Campo | Tipo | Descripción |
|---|---|---|
| `id` | BIGINT (PK, AUTO) | Identificador |
| `created_at` | DATETIME | Fecha/hora de confirmación |
| `customer_message` | VARCHAR, nullable | Mensaje opcional del cliente |
| `total` | DECIMAL | Total calculado en el servidor |

### Tabla `order_items`

| Campo | Tipo | Descripción |
|---|---|---|
| `id` | BIGINT (PK, AUTO) | Identificador |
| `quantity` | INT | Cantidad comprada |
| `unit_price` | DECIMAL | Snapshot del precio al momento de la compra |
| `product_id` | BIGINT (FK) | Referencia a `products` |
| `order_id` | BIGINT (FK) | Referencia a `orders` |

Hibernate crea/actualiza el esquema con `spring.jpa.hibernate.ddl-auto=update`.

---

## 4. Diseño de la API REST

Base URL: `http://localhost:8080`

### Productos (`/api/products`)

| Método | Ruta | Acción | Éxito | Body |
|---|---|---|---|---|
| GET | `/api/products` | Listar catálogo | 200 | — |
| GET | `/api/products/{id}` | Detalle | 200 | — |
| POST | `/api/products` | Crear | 201 | `ProductRequest` |
| PUT | `/api/products/{id}` | Modificar | 200 | `ProductRequest` |
| DELETE | `/api/products/{id}` | Eliminar | 204 | — |

**ProductRequest:**
```json
{
  "name": "Bolsa reutilizable",
  "description": "Algodón orgánico",
  "price": 4500.00,
  "stock": 50
}
```

### Órdenes (`/api/orders`)

| Método | Ruta | Acción | Éxito | Body |
|---|---|---|---|---|
| POST | `/api/orders` | Confirmar pedido | 201 | `CreateOrderRequest` |
| GET | `/api/orders` | Historial (más reciente primero) | 200 | — |
| GET | `/api/orders/{id}` | Detalle | 200 | — |

**CreateOrderRequest:**
```json
{
  "customerMessage": "Entregar por la tarde, gracias!",
  "items": [
    { "productId": 1, "quantity": 2 },
    { "productId": 3, "quantity": 1 }
  ]
}
```

**OrderResponse (ejemplo):**
```json
{
  "id": 1,
  "createdAt": "2026-06-29T15:30:00",
  "customerMessage": "Entregar por la tarde, gracias!",
  "total": 11200.00,
  "items": [
    {
      "productId": 1,
      "productName": "Bolsa reutilizable de algodón orgánico",
      "quantity": 2,
      "unitPrice": 4500.00,
      "subtotal": 9000.00
    }
  ]
}
```

### Códigos de error

| Código | Cuándo | Formato del body |
|---|---|---|
| `400` | Validación fallida (`@Valid`) o stock insuficiente | `{ timestamp, status, error, message/errors }` |
| `404` | Recurso no encontrado | `{ timestamp, status, error, message }` |
| `500` | Error inesperado del servidor | `{ timestamp, status, error, message }` |

---

## 5. CORS — Problema y solución

### Problema

Cuando el frontend React (por ejemplo en `http://localhost:5173`) hace peticiones al backend (`http://localhost:8080`), el navegador aplica la **Same-Origin Policy**: bloquea requests cross-origin si el servidor no autoriza explícitamente el origen del frontend.

Sin configuración CORS, el navegador muestra errores del tipo:
```
Access to fetch at 'http://localhost:8080/api/products' from origin 'http://localhost:5173'
has been blocked by CORS policy
```

### Solución implementada

Se creó `CorsConfig` implementando `WebMvcConfigurer`, habilitando CORS sobre `/api/**`:

- **Orígenes permitidos:** `http://localhost:5173` (Vite/React), `http://localhost:3000`
- **Métodos:** GET, POST, PUT, DELETE, OPTIONS
- **Headers:** todos (`*`)

Esto permite que el frontend consuma la API sin que el navegador bloquee las peticiones.

---

## 6. Flujo de confirmación de pedido

```mermaid
sequenceDiagram
    participant F as Frontend
    participant C as OrderController
    participant S as OrderService
    participant R as Repositories

    F->>C: POST /api/orders (items[])
    C->>S: create(CreateOrderRequest)
    loop Por cada ítem
        S->>R: buscar Product por id
        S->>S: validar stock >= quantity
        S->>S: descontar stock
        S->>S: crear OrderItem con unitPrice snapshot
    end
    S->>S: calcular total en servidor
    S->>R: guardar Order (cascade items)
    S-->>C: OrderResponse
    C-->>F: 201 Created
```

---

## 7. Pruebas realizadas

Pruebas ejecutadas el **29/06/2026** contra `http://localhost:8080` con MySQL 8 en Docker (`root`/`root`).

| # | Endpoint | Método | Resultado |
|---|---|---|---|
| 1 | `/api/products` | GET | 200 — 6 productos del DataLoader |
| 2 | `/api/products/1` | GET | 200 — detalle correcto |
| 3 | `/api/products` | POST | 201 — producto creado (id 7) |
| 4 | `/api/products/1` | PUT | 200 — nombre actualizado a "Bolsa actualizada" |
| 5 | `/api/orders` | POST | 201 — total calculado: $11.800,00 (2×$4.800 + 1×$2.200) |
| 6 | `/api/orders` | GET | 200 — 1 orden en historial |
| 7 | `/api/orders/1` | GET | 200 — 2 ítems con subtotales |
| 8 | `/api/products/7` | DELETE | 204 — producto de prueba eliminado |

Colección Postman: `api/postman/EcoMarket-API.postman_collection.json`

---

## 8. Declaración de uso de Inteligencia Artificial

En el marco del Proyecto Final de la materia, declaramos el siguiente uso de herramientas de IA (Cursor / asistente de código):

| Área | Uso de IA | Rol del equipo |
|---|---|---|
| **Estructura del proyecto** | La IA generó la estructura de carpetas, `pom.xml` y archivos base según el plan de la materia | Revisamos y validamos que cumpla con el enunciado |
| **Entidades y repositorios JPA** | Generación de `Product`, `Order`, `OrderItem` y sus repositorios | Verificamos relaciones, anotaciones y nombres de tablas |
| **DTOs, services y controllers** | Generación del CRUD de productos y flujo de órdenes con mapeo manual | Probamos cada endpoint en Postman y corregimos detalles |
| **Manejo de errores** | Generación de `GlobalExceptionHandler` con handlers para 404, 400 y 500 | Validamos formatos de respuesta JSON |
| **CORS y configuración** | Generación de `CorsConfig` y `application.properties` | Ajustamos credenciales de MySQL para el entorno local |
| **DataLoader** | Generación de 6 productos ecológicos de ejemplo | Revisamos precios y stock para la demo |
| **Colección Postman** | Generación del archivo `.json` con los 8 endpoints | Ejecutamos y documentamos las pruebas |
| **Este informe** | Borrador inicial de arquitectura, decisiones y documentación CORS | Completamos, personalizamos y validamos el contenido |

**Compromiso:** Todo el código generado con IA fue revisado, comprendido y probado por el equipo antes de integrarse al repositorio. Las decisiones de diseño (DTOs, BigDecimal, snapshot de precios, carrito en frontend, cálculo de total en servidor) son las definidas en el plan del proyecto y fueron adoptadas conscientemente.

---

## 9. Estado del proyecto (Semana 2 — completado)

El frontend React fue implementado en la carpeta `web/` e integrado con esta API. Ver el informe final en `docs/INFORME-TECNICO-FINAL.md`.
