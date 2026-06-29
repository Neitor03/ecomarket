# EcoMarket API

Backend REST de EcoMarket — e-commerce ecológico.

**Stack:** Spring Boot 3.3 · Spring Data JPA · MySQL 8 · Java 17

## Requisitos

- Java 17 (`C:\Program Files\Java\jdk-17`)
- Docker Desktop (para MySQL) **o** MySQL 8 local en puerto 3306

## Inicio rápido

### 1. Base de datos

Desde la raíz del proyecto:

```powershell
docker compose up -d
```

Esto levanta MySQL con:
- Usuario: `root`
- Contraseña: `root`
- Base: `ecomarket` (se crea sola)

### 2. Compilar y ejecutar

```powershell
cd api
.\setup-truststore.cmd    # primera vez: corrige SSL de Maven en este entorno
.\run.cmd
```

La API queda en **http://localhost:8080**.

Al primer arranque se cargan 6 productos ecológicos de ejemplo si la tabla está vacía.

## Endpoints

| Método | Ruta | Código éxito |
|---|---|---|
| GET | `/api/products` | 200 |
| GET | `/api/products/{id}` | 200 |
| POST | `/api/products` | 201 |
| PUT | `/api/products/{id}` | 200 |
| DELETE | `/api/products/{id}` | 204 |
| POST | `/api/orders` | 201 |
| GET | `/api/orders` | 200 |
| GET | `/api/orders/{id}` | 200 |

## Postman

Importar: `postman/EcoMarket-API.postman_collection.json`

Variable `baseUrl` = `http://localhost:8080`

## Configuración

`src/main/resources/application.properties`:

```properties
spring.datasource.url=jdbc:mysql://localhost:3306/ecomarket?createDatabaseIfNotExist=true&serverTimezone=UTC
spring.datasource.username=root
spring.datasource.password=root
```

Si usás otro MySQL, cambiá la contraseña acá.

## CORS

Habilitado para `http://localhost:5173` y `http://localhost:3000` en `/api/**`.
Ver detalle en `docs/INFORME-TECNICO-SEMANA1.md`.

## Scripts útiles

| Script | Descripción |
|---|---|
| `setup-truststore.cmd` | Crea `maven-truststore.jks` (necesario si Maven falla por SSL) |
| `run.cmd` | Inicia la API con `spring-boot:run` |
| `mvn-local.cmd` | Wrapper de Maven con truststore configurado |

## Estructura

```
src/main/java/com/ecomarket/api/
├── config/          CorsConfig, DataLoader
├── controller/      ProductController, OrderController
├── service/         ProductService, OrderService
├── repository/      ProductRepository, OrderRepository
├── model/           Product, Order, OrderItem
├── dto/             Request/Response DTOs
└── exception/       ResourceNotFoundException, GlobalExceptionHandler
```
