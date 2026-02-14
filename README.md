# 🏪 El Galpón - Sistema de Gestión de Inventario

Sistema profesional de gestión de inventario para negocios agropecuarios.

## 🚀 Inicio Rápido

### Requisitos
- Node.js 18+
- npm

### Instalación

```bash
# Instalar dependencias
npm install

# Iniciar el servidor
node server-main.js
```

### Acceder a la Aplicación
Abre tu navegador en: **http://localhost:3000**

## 👥 Usuarios del Sistema

| Usuario | Email | Contraseña | Rol | Código |
|---------|-------|------------|-----|--------|
| Samuel Gómez | samugj22@gmail.com | admin123 | Admin | Llega al correo |
| Manuela Gómez | manuela.gomez@elgalpon-alcala.com | admin123 | Admin | 123456 |
| Carlos Gómez | carlos.gomez@elgalpon-alcala.com | admin123 | Admin | 123456 |
| Sebastián Rodríguez | sebastian.rodriguez@elgalpon-alcala.com | emp123 | Empleado | 123456 |

## 🔐 Sistema de Autenticación

1. Ingresa email y contraseña
2. Recibe código de verificación (por correo o predeterminado)
3. Ingresa el código para acceder

## 📁 Estructura del Proyecto

```
EL-Galpon/
├── server-main.js      # Servidor principal (Node.js + Express)
├── package.json        # Dependencias
├── .env               # Configuración de entorno
├── config/            # Configuración de la aplicación
├── database/          # Migraciones SQL
├── docs/              # Documentación
├── frontend/          # Aplicación web
│   └── public/        # Archivos HTML del frontend
├── scripts/           # Scripts de utilidad
└── src/               # Código PHP (backend alternativo)
```

## ✨ Características

- ✅ Login con verificación 2FA por correo
- ✅ Dashboard con estadísticas en tiempo real
- ✅ Gestión de productos con categorías
- ✅ Control de stock con alertas
- ✅ Gestión de proveedores
- ✅ Sistema de roles (Admin/Empleado)
- ✅ Interfaz profesional y responsive

## 🛡️ Permisos por Rol

- **Administrador**: Acceso completo (crear, editar, eliminar)
- **Empleado**: Solo lectura (consultar información)

---

Desarrollado con ❤️ para El Galpón - Alcalá, Valle

