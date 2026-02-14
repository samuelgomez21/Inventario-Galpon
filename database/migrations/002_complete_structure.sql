-- =============================================
-- EL GALPON - Sistema de Gestión de Inventario
-- Migración completa de base de datos
-- =============================================

SET FOREIGN_KEY_CHECKS = 0;

-- Eliminar tablas existentes si existen
DROP TABLE IF EXISTS inventory_movements;
DROP TABLE IF EXISTS quotation_items;
DROP TABLE IF EXISTS quotations;
DROP TABLE IF EXISTS products;
DROP TABLE IF EXISTS subcategories;
DROP TABLE IF EXISTS categories;
DROP TABLE IF EXISTS suppliers;
DROP TABLE IF EXISTS login_tokens;
DROP TABLE IF EXISTS sessions;
DROP TABLE IF EXISTS role_permissions;
DROP TABLE IF EXISTS permissions;
DROP TABLE IF EXISTS users;
DROP TABLE IF EXISTS roles;
DROP TABLE IF EXISTS settings;

SET FOREIGN_KEY_CHECKS = 1;

-- =============================================
-- TABLAS DE ROLES Y PERMISOS
-- =============================================

CREATE TABLE roles (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    slug VARCHAR(50) NOT NULL UNIQUE,
    description TEXT,
    is_active TINYINT(1) DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE permissions (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    `key` VARCHAR(100) NOT NULL UNIQUE,
    module VARCHAR(50) NOT NULL,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE role_permissions (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    role_id INT UNSIGNED NOT NULL,
    permission_id INT UNSIGNED NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (role_id) REFERENCES roles(id) ON DELETE CASCADE,
    FOREIGN KEY (permission_id) REFERENCES permissions(id) ON DELETE CASCADE,
    UNIQUE KEY unique_role_permission (role_id, permission_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================
-- TABLA DE USUARIOS
-- =============================================

CREATE TABLE users (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) DEFAULT NULL,
    role_id INT UNSIGNED NOT NULL,
    phone VARCHAR(20) DEFAULT NULL,
    avatar VARCHAR(255) DEFAULT NULL,
    is_active TINYINT(1) DEFAULT 1,
    is_online TINYINT(1) DEFAULT 0,
    last_login TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (role_id) REFERENCES roles(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================
-- TABLAS DE AUTENTICACIÓN
-- =============================================

CREATE TABLE login_tokens (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id INT UNSIGNED NOT NULL,
    token VARCHAR(10) NOT NULL,
    email VARCHAR(255) NOT NULL,
    type VARCHAR(50) DEFAULT 'login_verification',
    expires_at TIMESTAMP NOT NULL,
    used_at TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_token (token),
    INDEX idx_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE sessions (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id INT UNSIGNED NOT NULL,
    session_token VARCHAR(64) NOT NULL UNIQUE,
    ip_address VARCHAR(45) NOT NULL,
    user_agent TEXT,
    expires_at TIMESTAMP NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_session_token (session_token)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================
-- TABLAS DE PROVEEDORES
-- =============================================

CREATE TABLE suppliers (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) DEFAULT NULL,
    phone VARCHAR(50) DEFAULT NULL,
    address TEXT,
    city VARCHAR(100) DEFAULT NULL,
    contact_person VARCHAR(255) DEFAULT NULL,
    notes TEXT,
    balance DECIMAL(15,2) DEFAULT 0.00,
    is_active TINYINT(1) DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================
-- TABLAS DE CATEGORÍAS Y PRODUCTOS
-- =============================================

CREATE TABLE categories (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    slug VARCHAR(255) NOT NULL UNIQUE,
    description TEXT,
    icon VARCHAR(50) DEFAULT NULL,
    color VARCHAR(20) DEFAULT '#3b82f6',
    is_active TINYINT(1) DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE subcategories (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    category_id INT UNSIGNED NOT NULL,
    name VARCHAR(255) NOT NULL,
    slug VARCHAR(255) NOT NULL,
    description TEXT,
    is_active TINYINT(1) DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE CASCADE,
    UNIQUE KEY unique_category_subcategory (category_id, slug)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE products (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    code VARCHAR(50) NOT NULL UNIQUE,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    category_id INT UNSIGNED NOT NULL,
    subcategory_id INT UNSIGNED DEFAULT NULL,
    supplier_id INT UNSIGNED DEFAULT NULL,
    stock INT DEFAULT 0,
    stock_min INT DEFAULT 10,
    purchase_price DECIMAL(15,2) DEFAULT 0.00,
    sale_price DECIMAL(15,2) NOT NULL,
    unit VARCHAR(50) DEFAULT 'unidad',
    location VARCHAR(100) DEFAULT NULL,
    image VARCHAR(255) DEFAULT NULL,
    is_invoiceable TINYINT(1) DEFAULT 1,
    is_active TINYINT(1) DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (category_id) REFERENCES categories(id),
    FOREIGN KEY (subcategory_id) REFERENCES subcategories(id) ON DELETE SET NULL,
    FOREIGN KEY (supplier_id) REFERENCES suppliers(id) ON DELETE SET NULL,
    INDEX idx_code (code),
    INDEX idx_category (category_id),
    INDEX idx_stock (stock, stock_min)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================
-- TABLA DE MOVIMIENTOS DE INVENTARIO
-- =============================================

CREATE TABLE inventory_movements (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    product_id INT UNSIGNED NOT NULL,
    user_id INT UNSIGNED NOT NULL,
    type ENUM('entrada', 'salida', 'ajuste') NOT NULL,
    quantity INT NOT NULL,
    previous_stock INT NOT NULL,
    new_stock INT NOT NULL,
    unit_price DECIMAL(15,2) DEFAULT NULL,
    total_price DECIMAL(15,2) DEFAULT NULL,
    reference VARCHAR(100) DEFAULT NULL,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (product_id) REFERENCES products(id),
    FOREIGN KEY (user_id) REFERENCES users(id),
    INDEX idx_product (product_id),
    INDEX idx_type (type),
    INDEX idx_date (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================
-- TABLAS DE COTIZACIONES
-- =============================================

CREATE TABLE quotations (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    supplier_id INT UNSIGNED NOT NULL,
    user_id INT UNSIGNED NOT NULL,
    code VARCHAR(50) NOT NULL UNIQUE,
    status ENUM('pendiente', 'aprobada', 'rechazada', 'completada') DEFAULT 'pendiente',
    subtotal DECIMAL(15,2) DEFAULT 0.00,
    tax DECIMAL(15,2) DEFAULT 0.00,
    total DECIMAL(15,2) DEFAULT 0.00,
    notes TEXT,
    valid_until DATE DEFAULT NULL,
    approved_at TIMESTAMP NULL,
    approved_by INT UNSIGNED DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (supplier_id) REFERENCES suppliers(id),
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (approved_by) REFERENCES users(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE quotation_items (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    quotation_id INT UNSIGNED NOT NULL,
    product_id INT UNSIGNED DEFAULT NULL,
    description VARCHAR(255) NOT NULL,
    quantity INT NOT NULL,
    unit_price DECIMAL(15,2) NOT NULL,
    total_price DECIMAL(15,2) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (quotation_id) REFERENCES quotations(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================
-- TABLA DE CONFIGURACIÓN
-- =============================================

CREATE TABLE settings (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `key` VARCHAR(100) NOT NULL UNIQUE,
    value TEXT,
    type VARCHAR(50) DEFAULT 'string',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================
-- DATOS INICIALES
-- =============================================

-- Roles
INSERT INTO roles (name, slug, description) VALUES
('Administrador', 'admin', 'Acceso completo al sistema'),
('Empleado', 'empleado', 'Acceso limitado al inventario');

-- Permisos
INSERT INTO permissions (name, `key`, module, description) VALUES
('Ver inventario', 'inventory.view', 'inventory', 'Ver lista de productos'),
('Agregar productos', 'inventory.create', 'inventory', 'Crear nuevos productos'),
('Editar productos', 'inventory.edit', 'inventory', 'Modificar productos existentes'),
('Eliminar productos', 'inventory.delete', 'inventory', 'Eliminar productos'),
('Ver presupuesto', 'budget.view', 'budget', 'Ver información financiera'),
('Generar reportes', 'reports.generate', 'reports', 'Generar reportes del sistema'),
('Gestionar usuarios', 'users.manage', 'users', 'Administrar usuarios'),
('Configuración sistema', 'settings.manage', 'settings', 'Modificar configuración');

-- Permisos para Admin (todos)
INSERT INTO role_permissions (role_id, permission_id)
SELECT 1, id FROM permissions;

-- Permisos para Empleado (limitados)
INSERT INTO role_permissions (role_id, permission_id) VALUES
(2, 1), -- Ver inventario
(2, 5), -- Ver presupuesto
(2, 6); -- Generar reportes

-- Usuarios de prueba
INSERT INTO users (name, email, password, role_id) VALUES
('Manuela Gómez', 'manuela.gomez@elgalpon-alcala.com', NULL, 1),
('Carlos Manuel Gómez', 'carlos.gomez@elgalpon-alcala.com', NULL, 1),
('Sebastián Rodríguez', 'sebastian.rodriguez@elgalpon-alcala.com', NULL, 2);

-- Proveedores
INSERT INTO suppliers (name, email, phone, contact_person) VALUES
('Purina Colombia', 'ventas@purina.com.co', '+57 1 555 0001', 'Juan Pérez'),
('Mars Colombia', 'pedidos@mars.com.co', '+57 1 555 0002', 'María López'),
('Bayer Animal Health', 'colombia@bayer.com', '+57 1 555 0003', 'Carlos Ruiz'),
('Zoetis', 'info@zoetis.com.co', '+57 1 555 0004', 'Ana García');

-- Categorías
INSERT INTO categories (name, slug, description, icon, color) VALUES
('Alimentos para Mascotas', 'alimentos-mascotas', 'Concentrados, snacks y alimentos especializados', '🐕', '#3b82f6'),
('Medicamentos Veterinarios', 'medicamentos-veterinarios', 'Vacunas, antiparasitarios y tratamientos', '💊', '#ef4444'),
('Insumos Agrícolas', 'insumos-agricolas', 'Fertilizantes, semillas y herramientas', '🌾', '#22c55e'),
('Accesorios para Mascotas', 'accesorios-mascotas', 'Collares, camas, juguetes y más', '🎾', '#8b5cf6'),
('Suplementos Animales', 'suplementos-animales', 'Vitaminas, minerales y nutracéuticos', '💪', '#f59e0b');

-- Subcategorías
INSERT INTO subcategories (category_id, name, slug) VALUES
(1, 'Perros', 'perros'),
(1, 'Gatos', 'gatos'),
(1, 'Aves', 'aves'),
(1, 'Peces', 'peces'),
(2, 'Vacunas', 'vacunas'),
(2, 'Antiparasitarios', 'antiparasitarios'),
(2, 'Antibióticos', 'antibioticos'),
(3, 'Fertilizantes', 'fertilizantes'),
(3, 'Semillas', 'semillas'),
(4, 'Collares', 'collares'),
(4, 'Camas', 'camas'),
(5, 'Vitaminas', 'vitaminas');

-- Productos de ejemplo
INSERT INTO products (code, name, category_id, subcategory_id, supplier_id, stock, stock_min, purchase_price, sale_price, unit) VALUES
('ALI-001', 'Dog Chow Adulto 21kg', 1, 1, 1, 3, 20, 85000, 105000, 'bulto'),
('ALI-002', 'Cat Chow Adulto 8kg', 1, 2, 1, 45, 15, 52000, 68000, 'bulto'),
('ALI-003', 'Pedigree Adulto 17kg', 1, 1, 2, 28, 10, 78000, 95000, 'bulto'),
('MED-001', 'Ivermectina 50ml', 2, 6, 3, 5, 15, 25000, 35000, 'frasco'),
('MED-002', 'Vacuna Triple Felina', 2, 5, 3, 20, 10, 18000, 28000, 'dosis'),
('ACC-001', 'Collar Antipulgas Perro', 4, 10, 3, 12, 15, 22000, 32000, 'unidad'),
('ACC-002', 'Cama para Perro Grande', 4, 11, NULL, 8, 5, 65000, 89000, 'unidad'),
('AGR-001', 'Fertilizante NPK 50kg', 3, 8, NULL, 35, 10, 45000, 62000, 'bulto'),
('SUP-001', 'Vitaminas Caninas 100 tabs', 5, 12, 3, 25, 10, 28000, 42000, 'frasco');

-- Configuración inicial
INSERT INTO settings (`key`, value, type) VALUES
('business_name', 'El Galpón - Agropecuaria y Veterinaria', 'string'),
('business_address', 'Calle 5 #4-33, Alcalá, Valle del Cauca', 'string'),
('business_city', 'Alcalá, Valle del Cauca, Colombia', 'string'),
('business_phone', '+57 315 000 0000', 'string'),
('business_email', 'contacto@elgalpon-alcala.com', 'string'),
('low_stock_alert', '1', 'boolean'),
('email_notifications', '0', 'boolean'),
('daily_summary', '0', 'boolean');

