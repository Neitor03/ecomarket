# EcoMarket — Proyecto Final Siglo 21

E-commerce ecológico full-stack: **React (Vite)** + **Spring Boot** + **MySQL**.

## Integrantes

| Nombre | Legajo |
|---|---|
| Reviglio Nicolás | SOF02321 |
| Garzón Quintana Conrado | SOF02053 |
| Figueroa Joaquín | SOF02308 |
| Pidoux Suppo Felipe | SOF021337 |

## Arquitectura

```
React (Vite) :5173  ──HTTP/JSON──►  Spring Boot API :8080  ──JPA──►  MySQL (ecomarket)
```

El frontend consume la API REST del backend. CORS está habilitado para `http://localhost:5173`.

## Estructura del repositorio

```
proyecto final siglo21/
├── api/                              Backend Spring Boot
│   ├── postman/                      Colección Postman
│   ├── run.cmd                       Iniciar backend
│   └── README.md
├── web/                              Frontend React (Vite)
│   └── README.md
├── docs/
│   ├── INFORME-TECNICO-SEMANA1.md    Informe parcial (backend)
│   └── INFORME-TECNICO-FINAL.md      Informe final (backend + frontend)
└── docker-compose.yml                MySQL local
```

## Inicio rápido

### 1. Base de datos

```powershell
docker compose up -d
```

MySQL queda en `localhost:3306` — usuario `root`, contraseña `root`, base `ecomarket`.

### 2. Backend (puerto 8080)

```powershell
cd api
.\setup-truststore.cmd   # solo la primera vez
.\run.cmd
```

### 3. Frontend (puerto 5173)

En otra terminal:

```powershell
cd web
npm install
npm run dev
```

Abrí **http://localhost:5173**. El backend tiene que estar corriendo para que el catálogo y el carrito funcionen.

> Si npm falla por certificados SSL: `$env:NODE_OPTIONS="--use-system-ca"` antes de `npm install`.

## Frontend (React)

| Ruta | Pantalla |
|---|---|
| `/` | Catálogo de productos |
| `/productos/nuevo` | Alta de producto |
| `/productos/:id` | Detalle de producto |
| `/productos/:id/editar` | Edición de producto |
| `/carrito` | Carrito y confirmación de pedido |
| `/ordenes` | Historial de órdenes |

**Requisitos del enunciado cumplidos:**
- Componentes funcionales con `useState` y `useEffect`
- Flujo unidireccional: props hacia abajo, callbacks hacia arriba
- Todos los endpoints de la API consumidos desde el frontend

## Documentación

- [Informe técnico final](docs/INFORME-TECNICO-FINAL.md)
- [Informe Semana 1 — backend](docs/INFORME-TECNICO-SEMANA1.md)
- [Reflexiones individuales](docs/REFLEXIONES-INDIVIDUALES.md)

## Checklist de entrega

- [x] App completa (React :5173 + Spring Boot :8080)
- [x] Frontend con componentes funcionales, hooks y props/callbacks
- [x] Todos los endpoints consumidos desde el front
- [x] Informe técnico final
- [x] README con instrucciones de backend y frontend
- [x] Colección Postman
- [ ] Video demo (máx. 3 min) — guion en el informe final
- [x] Tabla de integrantes con nombres y legajos
- [x] Reflexión individual de cada integrante (1 carilla c/u)
- [ ] Exportar informe a PDF y subir a GitHub o entregar `.zip`
