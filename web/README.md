# EcoMarket — Frontend

Frontend React (Vite) del e-commerce EcoMarket.

## Requisitos

- Node.js 18+
- Backend corriendo en `http://localhost:8080` (ver `../api/README.md`)

## Instalación y ejecución

```powershell
cd web
npm install
npm run dev
```

La app queda en **http://localhost:5173**.

Si `npm install` falla por certificados:

```powershell
$env:NODE_OPTIONS="--use-system-ca"
npm install
```

## Variables de entorno

Opcional — crear `.env`:

```
VITE_API_URL=http://localhost:8080/api
```

Si no se define, usa `http://localhost:8080/api` por defecto.

## Estructura

```
src/
├── api/api.js           Consumo de todos los endpoints REST
├── components/          Navbar, ProductCard, CartItem, OrderCard
├── pages/               CatalogPage, ProductDetailPage, ProductFormPage, CartPage, OrdersPage
├── App.jsx              Estado del carrito + rutas
└── index.css            Estilos (paleta eco)
```

## Build de producción

```powershell
npm run build
npm run preview
```
