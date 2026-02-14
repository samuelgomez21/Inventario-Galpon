-- Migración de estructura inicial para EL-Galpon
-- Sistema de autenticación y roles

-- =============================================
-- TABLAS DE ROLES Y PERMISOS
-- =============================================

-- Tabla de roles
CREATE TABLE roles (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL UNIQUE,
    slug VARCHAR(50) NOT NULL UNIQUE,
    description TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    INDEX idx_slug (slug),
    INDEX idx_active (is_active)
);

-- Tabla de permisos
CREATE TABLE permissions (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    key VARCHAR(100) NOT NULL UNIQUE,
    description TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    INDEX idx_key (key),
    INDEX idx_active (is_active)
);

-- Tabla de relación roles-permisos (muchos a muchos)
CREATE TABLE role_permissions (
    id INT PRIMARY KEY AUTO_INCREMENT,
    role_id INT NOT NULL,
    permission_id INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (role_id) REFERENCES roles(id) ON DELETE CASCADE,
    FOREIGN KEY (permission_id) REFERENCES permissions(id) ON DELETE CASCADE,
    UNIQUE KEY unique_role_permission (role_id, permission_id)
);

-- =============================================
-- TABLA DE USUARIOS
-- =============================================

CREATE TABLE users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    email VARCHAR(255) NOT NULL UNIQUE,
    name VARCHAR(255) NOT NULL,
    password VARCHAR(255) NOT NULL,
    role_id INT NOT NULL,
    phone VARCHAR(20) DEFAULT '',
    address TEXT DEFAULT '',
    is_active BOOLEAN DEFAULT TRUE,
    last_login TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    FOREIGN KEY (role_id) REFERENCES roles(id),
    INDEX idx_email (email),
    INDEX idx_active (is_active),
    INDEX idx_role (role_id)
);

-- =============================================
-- TABLAS DE AUTENTICACIÓN
-- =============================================

-- Tabla de tokens de autenticación (email, reset password)
CREATE TABLE auth_tokens (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    token VARCHAR(64) NOT NULL UNIQUE,
    type ENUM('email_verification', 'login_verification', 'password_reset') NOT NULL,
    expires_at TIMESTAMP NOT NULL,
    is_used BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_token (token),
    INDEX idx_user_type (user_id, type),
    INDEX idx_expires (expires_at)
);

-- Tabla de sesiones de usuario
CREATE TABLE user_sessions (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    session_token VARCHAR(64) NOT NULL UNIQUE,
    ip_address VARCHAR(45) NOT NULL,
    user_agent TEXT,
    expires_at TIMESTAMP NOT NULL,
    last_activity TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_session_token (session_token),
    INDEX idx_user_id (user_id),
    INDEX idx_expires (expires_at)
);

-- =============================================
-- TABLAS DE AUDITORÍA Y SEGURIDAD
-- =============================================

-- Tabla de logs de auditoría
CREATE TABLE audit_logs (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL DEFAULT 0, -- 0 para acciones anónimas
    action VARCHAR(100) NOT NULL,
    entity_type VARCHAR(50),
    entity_id INT NULL,
    ip_address VARCHAR(45) NOT NULL,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    INDEX idx_user_id (user_id),
    INDEX idx_action (action),
    INDEX idx_entity (entity_type, entity_id),
    INDEX idx_created_at (created_at)
);

-- Tabla de limitación de velocidad (Rate Limiting)
CREATE TABLE rate_limits (
    id INT PRIMARY KEY AUTO_INCREMENT,
    key_hash VARCHAR(64) NOT NULL,
    attempts INT NOT NULL DEFAULT 1,
    expires_at TIMESTAMP NOT NULL,

    UNIQUE KEY unique_key_hash (key_hash),
    INDEX idx_expires (expires_at)
);

-- =============================================
-- DATOS INICIALES
-- =============================================

-- Insertar roles iniciales
INSERT INTO roles (name, slug, description) VALUES
('Administrador', 'admin', 'Acceso completo al sistema'),
('Gerente', 'gerente', 'Gestión general y reportes'),
('Almacén', 'almacen', 'Gestión de inventario y stock'),
('Contabilidad', 'contabilidad', 'Acceso a facturación y contabilidad'),
('Vendedor', 'vendedor', 'Acceso a ventas y consulta de productos'),
('Invitado', 'invitado', 'Acceso de solo lectura limitado');

-- Insertar permisos iniciales
INSERT INTO permissions (name, key, description) VALUES
-- Permisos de usuarios y sistema
('Ver usuarios', 'users.view', 'Ver lista de usuarios'),
('Crear usuarios', 'users.create', 'Crear nuevos usuarios'),
('Editar usuarios', 'users.edit', 'Modificar usuarios existentes'),
('Eliminar usuarios', 'users.delete', 'Eliminar usuarios'),
('Gestionar roles', 'roles.manage', 'Administrar roles y permisos'),

-- Permisos de productos
('Ver productos', 'products.view', 'Ver catálogo de productos'),
('Crear productos', 'products.create', 'Crear nuevos productos'),
('Editar productos', 'products.edit', 'Modificar productos existentes'),
('Eliminar productos', 'products.delete', 'Eliminar productos'),
('Gestionar precios', 'products.prices', 'Modificar precios de venta'),

-- Permisos de inventario
('Ver inventario', 'inventory.view', 'Ver stock disponible'),
('Ingresar stock', 'inventory.stock_in', 'Registrar entradas de inventario'),
('Ajustar inventario', 'inventory.adjust', 'Realizar ajustes de inventario'),
('Ver reportes inventario', 'inventory.reports', 'Acceso a reportes de inventario'),

-- Permisos de proveedores
('Ver proveedores', 'suppliers.view', 'Ver lista de proveedores'),
('Gestionar proveedores', 'suppliers.manage', 'Crear y editar proveedores'),

-- Permisos de facturación
('Ver facturas', 'invoices.view', 'Ver facturas emitidas'),
('Crear facturas', 'invoices.create', 'Emitir nuevas facturas'),
('Anular facturas', 'invoices.cancel', 'Anular facturas existentes'),

-- Permisos de devoluciones
('Ver devoluciones', 'returns.view', 'Ver solicitudes de devolución'),
('Procesar devoluciones', 'returns.process', 'Aprobar/rechazar devoluciones'),

-- Permisos de reportes
('Reportes básicos', 'reports.basic', 'Acceso a reportes básicos'),
('Reportes avanzados', 'reports.advanced', 'Acceso a todos los reportes'),
('Exportar reportes', 'reports.export', 'Exportar reportes a Excel/PDF'),

-- Permisos de sistema
('Ver logs', 'system.logs', 'Ver logs del sistema'),
('Configurar sistema', 'system.config', 'Modificar configuración del sistema');

-- Asignar permisos a roles
-- ADMINISTRADOR - Todos los permisos
INSERT INTO role_permissions (role_id, permission_id)
SELECT 1, id FROM permissions WHERE is_active = 1;

-- GERENTE - Casi todos menos gestión de usuarios y configuración del sistema
INSERT INTO role_permissions (role_id, permission_id)
SELECT 2, id FROM permissions
WHERE key NOT IN ('users.create', 'users.delete', 'roles.manage', 'system.config', 'system.logs')
AND is_active = 1;

-- ALMACÉN - Permisos relacionados con inventario y productos
INSERT INTO role_permissions (role_id, permission_id)
SELECT 3, id FROM permissions
WHERE key IN (
    'products.view', 'products.create', 'products.edit',
    'inventory.view', 'inventory.stock_in', 'inventory.adjust', 'inventory.reports',
    'suppliers.view', 'returns.view', 'returns.process',
    'reports.basic'
) AND is_active = 1;

-- CONTABILIDAD - Permisos de facturación y reportes
INSERT INTO role_permissions (role_id, permission_id)
SELECT 4, id FROM permissions
WHERE key IN (
    'products.view', 'inventory.view',
    'invoices.view', 'invoices.create', 'invoices.cancel',
    'returns.view', 'suppliers.view',
    'reports.basic', 'reports.advanced', 'reports.export'
) AND is_active = 1;

-- VENDEDOR - Permisos básicos de consulta y facturación
INSERT INTO role_permissions (role_id, permission_id)
SELECT 5, id FROM permissions
WHERE key IN (
    'products.view', 'inventory.view',
    'invoices.view', 'invoices.create',
    'suppliers.view', 'reports.basic'
) AND is_active = 1;

-- INVITADO - Solo lectura básica
INSERT INTO role_permissions (role_id, permission_id)
SELECT 6, id FROM permissions
WHERE key IN ('products.view', 'inventory.view') AND is_active = 1;

-- Crear usuario administrador por defecto
-- Contraseña: admin123 (se debe cambiar en primer uso)
INSERT INTO users (email, name, password, role_id, phone, address) VALUES
('admin@elgalpon.com', 'Administrador Sistema', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 1, '1234567890', 'Dirección principal');

-- Insertar algunos permisos adicionales específicos del negocio
INSERT INTO permissions (name, key, description) VALUES
('Gestionar alertas', 'alerts.manage', 'Configurar alertas de stock mínimo'),
('Ver dashboard', 'dashboard.view', 'Acceso al panel de control'),
('Gestionar categorías', 'categories.manage', 'Administrar categorías de productos'),
('Acceso a veterinaria', 'veterinary.access', 'Módulo específico de veterinaria'),
('Gestionar clientes', 'customers.manage', 'Administrar base de datos de clientes');
