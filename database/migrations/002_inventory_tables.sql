-- =============================================
-- BASE DE DATOS COMPLETA - EL GALPÓN
-- Sistema de Gestión de Inventario
-- =============================================

-- Usar la base de datos
USE el_galpon;

-- =============================================
-- TABLAS DE INVENTARIO
-- =============================================

-- Categorías de productos
CREATE TABLE IF NOT EXISTS categories (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    slug VARCHAR(100) NOT NULL UNIQUE,
    description TEXT,
    icon VARCHAR(50) DEFAULT '📦',
    color VARCHAR(20) DEFAULT '#10b981',
    parent_id INT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    FOREIGN KEY (parent_id) REFERENCES categories(id) ON DELETE SET NULL,
    INDEX idx_slug (slug),
    INDEX idx_parent (parent_id)
);

-- Proveedores
CREATE TABLE IF NOT EXISTS suppliers (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(200) NOT NULL,
    email VARCHAR(255),
    phone VARCHAR(50),
    address TEXT,
    city VARCHAR(100),
    nit VARCHAR(50),
    contact_name VARCHAR(200),
    notes TEXT,
    debt DECIMAL(15,2) DEFAULT 0,
    status ENUM('active', 'inactive', 'debt') DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    INDEX idx_status (status)
);

-- Productos
CREATE TABLE IF NOT EXISTS products (
    id INT PRIMARY KEY AUTO_INCREMENT,
    code VARCHAR(50) NOT NULL UNIQUE,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    category_id INT NOT NULL,
    supplier_id INT,
    stock INT DEFAULT 0,
    min_stock INT DEFAULT 10,
    purchase_price DECIMAL(15,2) DEFAULT 0,
    sale_price DECIMAL(15,2) NOT NULL,
    unit VARCHAR(50) DEFAULT 'unidad',
    location VARCHAR(100),
    barcode VARCHAR(100),
    image_url VARCHAR(500),
    is_active BOOLEAN DEFAULT TRUE,
    supports_invoice BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    FOREIGN KEY (category_id) REFERENCES categories(id),
    FOREIGN KEY (supplier_id) REFERENCES suppliers(id) ON DELETE SET NULL,
    INDEX idx_code (code),
    INDEX idx_category (category_id),
    INDEX idx_stock (stock),
    INDEX idx_active (is_active)
);

-- Movimientos de inventario (entradas y salidas)
CREATE TABLE IF NOT EXISTS inventory_movements (
    id INT PRIMARY KEY AUTO_INCREMENT,
    product_id INT NOT NULL,
    user_id INT NOT NULL,
    type ENUM('entry', 'exit', 'adjustment') NOT NULL,
    quantity INT NOT NULL,
    previous_stock INT NOT NULL,
    new_stock INT NOT NULL,
    unit_price DECIMAL(15,2),
    total_price DECIMAL(15,2),
    reference VARCHAR(100),
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (product_id) REFERENCES products(id),
    FOREIGN KEY (user_id) REFERENCES users(id),
    INDEX idx_product (product_id),
    INDEX idx_type (type),
    INDEX idx_created (created_at)
);

-- Cotizaciones
CREATE TABLE IF NOT EXISTS quotations (
    id INT PRIMARY KEY AUTO_INCREMENT,
    supplier_id INT NOT NULL,
    user_id INT NOT NULL,
    status ENUM('pending', 'approved', 'rejected', 'expired') DEFAULT 'pending',
    total DECIMAL(15,2) DEFAULT 0,
    notes TEXT,
    valid_until DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    FOREIGN KEY (supplier_id) REFERENCES suppliers(id),
    FOREIGN KEY (user_id) REFERENCES users(id),
    INDEX idx_status (status)
);

-- Items de cotización
CREATE TABLE IF NOT EXISTS quotation_items (
    id INT PRIMARY KEY AUTO_INCREMENT,
    quotation_id INT NOT NULL,
    product_id INT,
    product_name VARCHAR(255) NOT NULL,
    quantity INT NOT NULL,
    unit_price DECIMAL(15,2) NOT NULL,
    total_price DECIMAL(15,2) NOT NULL,

    FOREIGN KEY (quotation_id) REFERENCES quotations(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE SET NULL
);

-- Configuración del sistema
CREATE TABLE IF NOT EXISTS settings (
    id INT PRIMARY KEY AUTO_INCREMENT,
    `key` VARCHAR(100) NOT NULL UNIQUE,
    value TEXT,
    type VARCHAR(50) DEFAULT 'string',
    description VARCHAR(255),
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- =============================================
-- DATOS INICIALES
-- =============================================

-- Categorías
INSERT INTO categories (name, slug, description, icon, color) VALUES
('Alimentos para Mascotas', 'alimentos-mascotas', 'Concentrados, snacks y alimentos especializados', '🐾', '#3b82f6'),
('Medicamentos Veterinarios', 'medicamentos-veterinarios', 'Vacunas, antiparasitarios y tratamientos', '💊', '#f59e0b'),
('Insumos Agrícolas', 'insumos-agricolas', 'Fertilizantes, semillas y herramientas', '🌱', '#10b981'),
('Accesorios para Mascotas', 'accesorios-mascotas', 'Collares, juguetes y accesorios', '🎾', '#8b5cf6'),
('Suplementos Animales', 'suplementos-animales', 'Vitaminas, minerales y nutracéuticos', '💪', '#ec4899')
ON DUPLICATE KEY UPDATE name = VALUES(name);

-- Subcategorías
INSERT INTO categories (name, slug, description, parent_id) VALUES
('Perros', 'perros', 'Alimentos para perros', 1),
('Gatos', 'gatos', 'Alimentos para gatos', 1),
('Aves', 'aves', 'Alimentos para aves', 1),
('Peces', 'peces', 'Alimentos para peces', 1),
('Vacunas', 'vacunas', 'Vacunas veterinarias', 2),
('Antiparasitarios', 'antiparasitarios', 'Productos antiparasitarios', 2),
('Antibióticos', 'antibioticos', 'Medicamentos antibióticos', 2)
ON DUPLICATE KEY UPDATE name = VALUES(name);

-- Proveedores
INSERT INTO suppliers (name, email, phone, city, status, debt) VALUES
('Purina Colombia', 'ventas@purina.com.co', '+57 1 234 5678', 'Bogotá', 'active', 0),
('Mars Colombia', 'pedidos@mars.com.co', '+57 1 345 6789', 'Medellín', 'debt', 450000),
('Bayer Animal Health', 'colombia@bayer.com', '+57 1 456 7890', 'Cali', 'active', 0),
('Zoetis', 'info@zoetis.com.co', '+57 1 567 8901', 'Bogotá', 'active', 0)
ON DUPLICATE KEY UPDATE name = VALUES(name);

-- Productos de ejemplo
INSERT INTO products (code, name, description, category_id, supplier_id, stock, min_stock, purchase_price, sale_price, unit) VALUES
('ALI-001', 'Dog Chow Adulto 21kg', 'Alimento completo para perros adultos', 1, 1, 3, 20, 85000, 105000, 'bulto'),
('ALI-002', 'Cat Chow Gatitos 8kg', 'Alimento para gatitos hasta 12 meses', 1, 1, 25, 15, 65000, 82000, 'bulto'),
('MED-001', 'Ivermectina 50ml', 'Antiparasitario de amplio espectro', 2, 3, 5, 15, 25000, 35000, 'unidad'),
('MED-002', 'Vacuna Triple Felina', 'Vacuna contra panleucopenia, calicivirus y rinotraqueitis', 2, 4, 30, 20, 18000, 28000, 'dosis'),
('ACC-001', 'Collar Antipulgas Perro', 'Collar antipulgas y garrapatas para perros', 4, 3, 12, 15, 22000, 35000, 'unidad'),
('INS-001', 'Fertilizante NPK 10kg', 'Fertilizante completo para cultivos', 3, NULL, 50, 20, 35000, 48000, 'bulto'),
('SUP-001', 'Vitaminas Caninas 100tab', 'Suplemento vitamínico para perros', 5, 4, 20, 10, 28000, 42000, 'frasco')
ON DUPLICATE KEY UPDATE name = VALUES(name);

-- Configuración inicial
INSERT INTO settings (`key`, value, type, description) VALUES
('business_name', 'El Galpón - Agropecuaria y Veterinaria', 'string', 'Nombre del negocio'),
('business_address', 'Calle 5 #4-33, Alcalá, Valle del Cauca', 'string', 'Dirección'),
('business_phone', '+57 315 000 0000', 'string', 'Teléfono'),
('business_email', 'contacto@elgalpon-alcala.com', 'string', 'Email de contacto'),
('low_stock_alert', '1', 'boolean', 'Activar alertas de stock bajo'),
('email_notifications', '0', 'boolean', 'Enviar notificaciones por email'),
('daily_summary', '0', 'boolean', 'Enviar resumen diario')
ON DUPLICATE KEY UPDATE value = VALUES(value);

-- Permisos adicionales para el sistema
INSERT INTO permissions (name, `key`, description) VALUES
('Ver inventario', 'inventory.view', 'Puede ver el inventario'),
('Agregar productos', 'products.create', 'Puede agregar productos'),
('Editar productos', 'products.edit', 'Puede editar productos'),
('Eliminar productos', 'products.delete', 'Puede eliminar productos'),
('Ver presupuesto', 'budget.view', 'Puede ver el presupuesto'),
('Generar reportes', 'reports.generate', 'Puede generar reportes'),
('Gestionar usuarios', 'users.manage', 'Puede gestionar usuarios'),
('Configuración sistema', 'settings.manage', 'Puede modificar configuración')
ON DUPLICATE KEY UPDATE name = VALUES(name);

-- Asignar todos los permisos al rol Admin
INSERT INTO role_permissions (role_id, permission_id)
SELECT 1, id FROM permissions
ON DUPLICATE KEY UPDATE role_id = role_id;

-- Usuarios de prueba (contraseña: admin123)
INSERT INTO users (email, name, password, role_id, is_active) VALUES
('manuela.gomez@elgalpon-alcala.com', 'Manuela Gómez', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 1, 1),
('carlos.gomez@elgalpon-alcala.com', 'Carlos Manuel Gómez', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 1, 1),
('sebastian.rodriguez@elgalpon-alcala.com', 'Sebastián Rodríguez', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 2, 1)
ON DUPLICATE KEY UPDATE name = VALUES(name);

SELECT 'Base de datos actualizada correctamente' as message;

