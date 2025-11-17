# ArreglaMax

Sistema completo de gestión de servicios de reparación y mantenimiento.

## Características

- **Backend API REST** con Express y SQLite
- **Frontend React** con Vite para una interfaz moderna
- **Base de datos** para almacenar servicios, técnicos y asignaciones
- **Dashboard** con estadísticas en tiempo real
- **Formularios** para registrar nuevos servicios

## Estructura del Proyecto

```
ArreglaMax/
├── backend/           # API REST con Express
│   ├── server.js     # Servidor principal
│   ├── package.json
│   └── arreglamax.db # Base de datos SQLite (se crea automáticamente)
├── frontend/         # Aplicación React
│   ├── src/
│   │   ├── App.jsx   # Componente principal
│   │   ├── main.jsx
│   │   └── index.css
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
└── start.sh          # Script para iniciar todo
```

## Instalación

### Instalar dependencias del backend:
```bash
cd backend
npm install
```

### Instalar dependencias del frontend:
```bash
cd frontend
npm install
```

### O instalar todo de una vez:
```bash
npm run install-all
```

## Uso

### Opción 1: Script de inicio (recomendado)
```bash
chmod +x start.sh
./start.sh
```

### Opción 2: Iniciar manualmente

Backend:
```bash
cd backend
npm start
```

Frontend (en otra terminal):
```bash
cd frontend
npm run dev
```

## Acceso

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:3000

## API Endpoints

### Servicios
- `GET /api/servicios` - Obtener todos los servicios
- `GET /api/servicios/:id` - Obtener un servicio específico
- `POST /api/servicios` - Crear nuevo servicio
- `PATCH /api/servicios/:id` - Actualizar estado de servicio

### Técnicos
- `GET /api/tecnicos` - Obtener todos los técnicos
- `POST /api/tecnicos` - Crear nuevo técnico

### Asignaciones
- `POST /api/asignaciones` - Asignar técnico a servicio

### Estadísticas
- `GET /api/estadisticas` - Obtener estadísticas generales

## Tipos de Servicios

- Plomería
- Electricidad
- Carpintería
- Pintura
- Refrigeración
- Jardinería
- Limpieza
- Otros

## Base de Datos

El sistema utiliza SQLite con las siguientes tablas:

- **servicios**: Almacena solicitudes de servicio de clientes
- **tecnicos**: Información de técnicos disponibles
- **asignaciones**: Relación entre servicios y técnicos

## Tecnologías

- **Backend**: Node.js, Express, SQLite (better-sqlite3)
- **Frontend**: React 18, Vite
- **Estilos**: CSS vanilla con diseño moderno
