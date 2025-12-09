# HelpDeskPro - Sistema de Soporte y Tickets

Sistema profesional de gestión de tickets de soporte desarrollado con Next.js, TypeScript, MongoDB y React. Permite a los clientes crear tickets de soporte y a los agentes gestionarlos de manera eficiente.

## Descripción General

HelpDeskPro es un sistema completo de gestión de tickets que facilita la comunicación entre clientes y agentes de soporte. El sistema incluye:

- **Autenticación de usuarios** con roles diferenciados (Cliente/Agente)
- **Gestión completa de tickets** (crear, editar, cerrar, filtrar)
- **Sistema de comentarios** para comunicación en tiempo real
- **Notificaciones por email** para eventos importantes
- **Panel de control personalizado** según el rol del usuario
- **Filtros avanzados** por estado y prioridad
- **Interfaz moderna y responsive** con diseño profesional

## Características Principales

### Para Clientes
- Crear tickets de soporte con título, descripción y prioridad
- Ver historial de tickets propios
- Agregar comentarios a los tickets
- Recibir notificaciones por email

### Para Agentes
- Ver todos los tickets del sistema
- Filtrar tickets por estado y prioridad
- Actualizar estado y prioridad de tickets
- Responder a tickets mediante comentarios
- Cerrar tickets resueltos

## Tecnologías Utilizadas

- **Frontend**: Next.js 16, React 18, TypeScript
- **Backend**: Next.js API Routes
- **Base de datos**: MongoDB con Mongoose
- **Autenticación**: Sistema custom con Context API
- **Notificaciones**: React-Toastify
- **Email**: Nodemailer
- **Estilos**: Tailwind CSS
- **Testing**: Cypress

## Requisitos Previos

Antes de comenzar, asegúrate de tener instalado:

- Node.js 18+ y npm
- MongoDB (local o MongoDB Atlas)
- Cuenta de Gmail para envío de emails (o servidor SMTP)

## Variables de Entorno

Crea un archivo `.env` en la raíz del proyecto con las siguientes variables:

```env
# MongoDB
MONGODB_URI=mongodb+srv://usuario:password@cluster.mongodb.net/helpdeskpro

# Email Configuration
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_SECURE=false
EMAIL_USER=tu-email@gmail.com
EMAIL_PASS=tu-app-password
EMAIL_FROM="HelpDeskPro <noreply@helpdeskpro.com>"
```

### Configuración de Gmail

1. Ve a tu cuenta de Google
2. Activa la verificación en dos pasos
3. Genera una "Contraseña de aplicación"
4. Usa esa contraseña en `EMAIL_PASS`

## Instalación y Configuración

### 1. Clonar el repositorio

```bash
git clone <url-del-repositorio>
cd aura-by-vm-complete
```

### 2. Instalar dependencias

```bash
npm install
```

### 3. Configurar variables de entorno

Crea el archivo `.env` con las variables mencionadas anteriormente.

### 4. Poblar la base de datos (opcional)

```bash
MONGODB_URI="tu-connection-string" npx tsx scripts/seed.ts
```

Esto creará usuarios de prueba:
- **Cliente**: client@test.com / client123
- **Agente**: agent@test.com / agent123

### 5. Ejecutar el proyecto

```bash
npm run dev
```

El proyecto estará disponible en `http://localhost:3000`

## Estructura del Proyecto

```
src/
├── app/
│   ├── api/              # API Routes
│   │   ├── auth/         # Autenticación
│   │   ├── tickets/      # CRUD de tickets
│   │   ├── comments/     # Gestión de comentarios
│   │   └── cron/         # Tareas programadas
│   ├── dashboard/        # Dashboards
│   │   ├── client/       # Panel de cliente
│   │   └── agent/        # Panel de agente
│   ├── login/            # Página de login
│   ├── register/         # Página de registro
│   └── tickets/[id]/     # Detalle de ticket
├── components/
│   ├── ui/               # Componentes reutilizables
│   └── Nav.tsx           # Navegación
├── context/
│   └── AuthContext.tsx   # Contexto de autenticación
├── lib/
│   ├── mongodb.ts        # Conexión a MongoDB
│   └── email.ts          # Servicio de email
└── models/               # Modelos de Mongoose
    ├── User.ts
    ├── Ticket.ts
    └── Comment.ts
```

## Flujo de Uso

### 1. Creación de Ticket (Cliente)

1. El cliente inicia sesión con sus credenciales
2. Accede al dashboard de cliente
3. Hace clic en "Create New Ticket"
4. Completa el formulario:
   - Título del problema
   - Descripción detallada
   - Prioridad (Low, Medium, High)
5. Envía el ticket
6. Recibe confirmación por email

### 2. Gestión de Ticket (Agente)

1. El agente inicia sesión
2. Ve todos los tickets en el dashboard
3. Puede filtrar por:
   - Estado (Open, In Progress, Resolved, Closed)
   - Prioridad (Low, Medium, High)
4. Selecciona un ticket para ver detalles
5. Puede:
   - Cambiar el estado del ticket
   - Modificar la prioridad
   - Agregar comentarios de respuesta
   - Cerrar el ticket cuando esté resuelto

### 3. Sistema de Comentarios

1. Tanto clientes como agentes pueden agregar comentarios
2. Los comentarios se muestran en orden cronológico
3. Se distinguen visualmente los comentarios de agentes
4. El cliente recibe email cuando un agente responde


## API Endpoints

### Autenticación
- `POST /api/auth/login` - Iniciar sesión
- `POST /api/auth/register` - Registrar usuario

### Tickets
- `GET /api/tickets` - Listar tickets
- `POST /api/tickets` - Crear ticket
- `GET /api/tickets/[id]` - Obtener ticket
- `PUT /api/tickets/[id]` - Actualizar ticket
- `DELETE /api/tickets/[id]` - Eliminar ticket

### Comentarios
- `GET /api/comments?ticketId=[id]` - Listar comentarios
- `POST /api/comments` - Crear comentario

### Cron
- `GET /api/cron` - Verificar tickets sin respuesta

## Testing

### Ejecutar tests de Cypress

```bash
npm run cypress:open
```

## Scripts Disponibles

```bash
npm run dev          # Ejecutar en desarrollo
npm run build        # Construir para producción
npm run start        # Ejecutar en producción
npm run lint         # Ejecutar linter
npm run cypress:open # Abrir Cypress
```

## Notificaciones por Email

El sistema envía emails automáticos en los siguientes casos:

1. **Ticket creado**: Confirmación al cliente
2. **Agente responde**: Notificación al cliente
3. **Ticket cerrado**: Confirmación de cierre
4. **Recordatorio**: A agentes por tickets sin respuesta >24h

## Datos del Desarrollador

- **Nombre**: Ivana vanessa machado usuga
- **Clan**: gosling
- **Correo**: machadovanessa537@gmail.com
- **Documento de Identidad**: 1022144065


