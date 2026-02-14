/**
 * ============================================================
 * 🏪 EL GALPÓN - SERVIDOR PRINCIPAL
 * Sistema de Gestión de Inventario Profesional
 * ============================================================
 *
 * Backend: Node.js + Express
 * Base de Datos: MySQL
 * Autenticación: Email + JWT
 * Puerto: 3000
 */

const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');
const nodemailer = require('nodemailer');
const mysql = require('mysql2/promise');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// ============================================================
// CONEXIÓN A BASE DE DATOS MYSQL
// ============================================================

const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASS || '',
  database: process.env.DB_NAME || 'el_galpon',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
};

let db;

async function initDatabase() {
  try {
    db = await mysql.createPool(dbConfig);
    const [rows] = await db.query('SELECT 1');
    console.log('✅ Conexión a MySQL establecida correctamente');
    return true;
  } catch (error) {
    console.log('⚠️ No se pudo conectar a MySQL:', error.message);
    console.log('📦 Usando base de datos en memoria como respaldo');
    db = null;
    return false;
  }
}

// ============================================================
// CONFIGURACIÓN DE CORREO (NODEMAILER)
// ============================================================

const transporter = nodemailer.createTransport({
  host: process.env.MAIL_HOST || 'smtp.gmail.com',
  port: parseInt(process.env.MAIL_PORT) || 587,
  secure: false,
  auth: {
    user: process.env.MAIL_USERNAME,
    pass: process.env.MAIL_PASSWORD
  }
});

// Almacén temporal de códigos de verificación
const verificationCodes = {};

// Función para enviar código por correo
async function sendVerificationEmail(email, code, userName) {
  const mailOptions = {
    from: `"${process.env.MAIL_FROM_NAME || 'EL-Galpon Sistema'}" <${process.env.MAIL_FROM_ADDRESS || process.env.MAIL_USERNAME}>`,
    to: email,
    subject: '🔐 Código de Verificación - El Galpón',
    html: `
      <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: 0 auto; background: #f9fafb; padding: 40px 20px;">
        <div style="background: linear-gradient(135deg, #1e40af 0%, #10b981 100%); padding: 30px; border-radius: 16px 16px 0 0; text-align: center;">
          <h1 style="color: white; margin: 0; font-size: 28px;">🏪 El Galpón</h1>
          <p style="color: rgba(255,255,255,0.9); margin: 10px 0 0 0;">Sistema de Gestión de Inventario</p>
        </div>
        <div style="background: white; padding: 40px 30px; border-radius: 0 0 16px 16px; box-shadow: 0 4px 20px rgba(0,0,0,0.1);">
          <h2 style="color: #111827; margin: 0 0 20px 0;">Hola ${userName} 👋</h2>
          <p style="color: #6b7280; font-size: 16px; line-height: 1.6;">Has solicitado iniciar sesión en el sistema. Usa el siguiente código de verificación:</p>
          <div style="background: linear-gradient(135deg, #1e40af 0%, #10b981 100%); padding: 25px; border-radius: 12px; text-align: center; margin: 30px 0;">
            <span style="font-size: 42px; font-weight: 700; color: white; letter-spacing: 8px;">${code}</span>
          </div>
          <p style="color: #6b7280; font-size: 14px; text-align: center;">Este código expira en <strong>15 minutos</strong></p>
          <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 30px 0;">
          <p style="color: #9ca3af; font-size: 12px; text-align: center;">Si no solicitaste este código, ignora este mensaje.<br>© ${new Date().getFullYear()} El Galpón - Todos los derechos reservados</p>
        </div>
      </div>
    `
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log(`📧 Correo enviado exitosamente a: ${email}`);
    return true;
  } catch (error) {
    console.error(`❌ Error enviando correo:`, error.message);
    return false;
  }
}

// ============================================================
// MIDDLEWARE
// ============================================================

app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true
}));
app.use(bodyParser.json({ limit: '50mb' }));
app.use(bodyParser.urlencoded({ limit: '50mb', extended: true }));

// Servir archivos estáticos
app.use(express.static(path.join(__dirname, 'frontend/public')));

// Logger middleware
app.use((req, res, next) => {
  const timestamp = new Date().toLocaleTimeString('es-CO');
  console.log(`[${timestamp}] ${req.method.padEnd(6)} ${req.path}`);
  next();
});

// ============================================================
// BASE DE DATOS SIMULADA (Por ahora)
// TODO: Conectar a MySQL real
// ============================================================

const database = {
  users: {
    'manuela.gomez@elgalpon-alcala.com': {
      id: 1,
      name: 'Manuela Gómez',
      email: 'manuela.gomez@elgalpon-alcala.com',
      phone: '315 111 1111',
      password: 'admin123', // TODO: Hash con bcrypt
      role: 'admin',
      role_name: 'Administrador',
      active: true,
      createdAt: new Date()
    },
    'carlos.gomez@elgalpon-alcala.com': {
      id: 2,
      name: 'Carlos Manuel Gómez',
      email: 'carlos.gomez@elgalpon-alcala.com',
      phone: '315 222 2222',
      password: 'admin123',
      role: 'admin',
      role_name: 'Administrador',
      active: true,
      createdAt: new Date()
    },
    'sebastian.rodriguez@elgalpon-alcala.com': {
      id: 3,
      name: 'Sebastián Rodríguez',
      email: 'sebastian.rodriguez@elgalpon-alcala.com',
      phone: '315 333 3333',
      password: 'emp123',
      role: 'empleado',
      role_name: 'Empleado',
      active: true,
      createdAt: new Date()
    },
    'samugj22@gmail.com': {
      id: 4,
      name: 'Samuel Gómez',
      email: 'samugj22@gmail.com',
      phone: '315 444 4444',
      password: 'admin123',
      role: 'admin',
      role_name: 'Administrador',
      active: true,
      createdAt: new Date()
    }
  },

  sessions: {},

  products: [
    { id: 1, name: 'Dog Chow Adulto 21kg', categoryId: 1, stock: 3, minStock: 20, price: 85.99, sku: 'DOGCHOW001' },
    { id: 2, name: 'Ivermectina 50ml', categoryId: 3, stock: 5, minStock: 15, price: 12.50, sku: 'IVER001' },
    { id: 3, name: 'Collar Antipulgas Perro', categoryId: 4, stock: 12, minStock: 15, price: 25.00, sku: 'COLLAR001' },
    { id: 4, name: 'Alimento Gatos Premium 5kg', categoryId: 1, stock: 45, minStock: 20, price: 75.00, sku: 'CATFOOD001' },
    { id: 5, name: 'Fertilizante NPK 20-20-20', categoryId: 2, stock: 120, minStock: 50, price: 35.50, sku: 'FERT001' }
  ],

  categories: [
    { id: 1, name: 'Alimentos para Mascotas', icon: '🍖' },
    { id: 2, name: 'Insumos Agrícolas', icon: '🌱' },
    { id: 3, name: 'Medicamentos Veterinarios', icon: '💊' },
    { id: 4, name: 'Accesorios para Mascotas', icon: '🦴' }
  ],

  suppliers: [
    {
      id: 1,
      name: 'Distribuidora Nacional',
      email: 'ventas@distrnacional.com',
      phone: '(601) 555-0123',
      city: 'Bogotá',
      country: 'Colombia',
      active: true,
      contactPerson: 'Juan Pérez',
      products: [1, 4, 5],
      totalPurchases: 45000,
      rating: 5
    },
    {
      id: 2,
      name: 'Veterinaria Supply SA',
      email: 'info@vetssupply.com',
      phone: '(602) 555-0456',
      city: 'Medellín',
      country: 'Colombia',
      active: true,
      contactPerson: 'María López',
      products: [1, 2, 3, 4],
      totalPurchases: 28000,
      rating: 4
    },
    {
      id: 3,
      name: 'Agro Insumos del Valle',
      email: 'contacto@agroinsumosvalle.com',
      phone: '(602) 555-0789',
      city: 'Cali',
      country: 'Colombia',
      active: true,
      contactPerson: 'Carlos Ramírez',
      products: [1, 2, 3, 5],
      totalPurchases: 35000,
      rating: 4
    },
    {
      id: 4,
      name: 'Pet Shop Mayorista',
      email: 'ventas@petshopmayorista.com',
      phone: '(601) 555-0321',
      city: 'Bogotá',
      country: 'Colombia',
      active: true,
      contactPerson: 'Ana García',
      products: [1, 3, 4],
      totalPurchases: 22000,
      rating: 5
    }
  ],

  inventoryMovements: [
    { id: 1, productId: 1, type: 'entrada', quantity: 50, date: new Date('2026-02-10'), notes: 'Compra a Distribuidor' },
    { id: 2, productId: 2, type: 'salida', quantity: 10, date: new Date('2026-02-09'), notes: 'Venta' },
    { id: 3, productId: 3, type: 'ajuste', quantity: 3, date: new Date('2026-02-08'), notes: 'Ajuste inventario físico' }
  ],

  // Precios por proveedor para cada producto
  supplierPrices: [
    // Distribuidor Nacional - Precios
    { supplierId: 1, productId: 1, unitPrice: 82000, lastUpdated: '2026-02-01' },
    { supplierId: 1, productId: 4, unitPrice: 71000, lastUpdated: '2026-02-01' },
    { supplierId: 1, productId: 5, unitPrice: 33000, lastUpdated: '2026-02-01' },
    // Veterinaria Supply SA - Precios
    { supplierId: 2, productId: 1, unitPrice: 85000, lastUpdated: '2026-02-01' },
    { supplierId: 2, productId: 2, unitPrice: 11500, lastUpdated: '2026-02-01' },
    { supplierId: 2, productId: 3, unitPrice: 23000, lastUpdated: '2026-02-01' },
    { supplierId: 2, productId: 4, unitPrice: 73000, lastUpdated: '2026-02-01' },
    // Nuevo proveedor: Agro Insumos del Valle
    { supplierId: 3, productId: 1, unitPrice: 79500, lastUpdated: '2026-02-01' },
    { supplierId: 3, productId: 2, unitPrice: 12000, lastUpdated: '2026-02-01' },
    { supplierId: 3, productId: 3, unitPrice: 24500, lastUpdated: '2026-02-01' },
    { supplierId: 3, productId: 5, unitPrice: 32000, lastUpdated: '2026-02-01' },
    // Nuevo proveedor: Pet Shop Mayorista
    { supplierId: 4, productId: 1, unitPrice: 84000, lastUpdated: '2026-02-01' },
    { supplierId: 4, productId: 3, unitPrice: 22000, lastUpdated: '2026-02-01' },
    { supplierId: 4, productId: 4, unitPrice: 69000, lastUpdated: '2026-02-01' }
  ],

  // Cotizaciones guardadas
  quotations: [
    {
      id: 1,
      supplierId: 1,
      supplierName: 'Distribuidora Nacional',
      items: [
        { productId: 1, productName: 'Dog Chow Adulto 21kg', quantity: 10, unitPrice: 82000, totalPrice: 820000 },
        { productId: 4, productName: 'Alimento Gatos Premium 5kg', quantity: 5, unitPrice: 71000, totalPrice: 355000 }
      ],
      total: 1175000,
      status: 'approved',
      notes: 'Entrega programada para la próxima semana',
      createdAt: '2026-02-05T10:30:00',
      createdBy: 1
    },
    {
      id: 2,
      supplierId: 2,
      supplierName: 'Veterinaria Supply SA',
      items: [
        { productId: 2, productName: 'Ivermectina 50ml', quantity: 20, unitPrice: 11500, totalPrice: 230000 },
        { productId: 3, productName: 'Collar Antipulgas Perro', quantity: 15, unitPrice: 23000, totalPrice: 345000 }
      ],
      total: 575000,
      status: 'pending',
      notes: 'Urgente - bajo stock',
      createdAt: '2026-02-10T14:00:00',
      createdBy: 1
    }
  ]
};

// ============================================================
// RUTAS API - AUTENTICACIÓN
// ============================================================

app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;

  console.log(`🔐 Intento de login: ${email}`);

  if (!email || !password) {
    return res.status(400).json({
      success: false,
      message: 'Email y contraseña requeridos'
    });
  }

  const user = database.users[email];
  if (!user || user.password !== password) {
    return res.status(401).json({
      success: false,
      message: 'Email o contraseña incorrectos'
    });
  }

  if (!user.active) {
    return res.status(403).json({
      success: false,
      message: 'Usuario desactivado'
    });
  }

  // Lista de usuarios que reciben código por correo real
  const usersWithRealEmail = ['samugj22@gmail.com'];
  const useRealEmail = usersWithRealEmail.includes(email);

  // Genera código verificación
  let code;
  if (useRealEmail) {
    // Código aleatorio para usuarios con correo real
    code = Math.floor(100000 + Math.random() * 900000).toString();
    console.log(`🔐 Código generado para ${email}: ${code}`);
  } else {
    // Código predeterminado para usuarios sin correo configurado
    code = '123456';
    console.log(`🔐 Código predeterminado para ${email}: ${code}`);
  }

  // Guardar código con expiración (15 minutos)
  verificationCodes[email] = {
    code: code,
    expiresAt: Date.now() + 15 * 60 * 1000,
    attempts: 0
  };

  // Solo enviar email real si el usuario tiene correo configurado
  if (useRealEmail) {
    const emailSent = await sendVerificationEmail(email, code, user.name);

    if (!emailSent) {
      return res.status(500).json({
        success: false,
        message: 'Error al enviar el código. Intenta de nuevo.'
      });
    }
  }

  res.json({
    success: true,
    message: useRealEmail ? 'Código enviado a tu email' : 'Usa el código predeterminado: 123456',
    data: {
      email: email,
      expiresIn: 900,
      useDefaultCode: !useRealEmail
    }
  });
});

app.post('/api/auth/verify', (req, res) => {
  const { email, code } = req.body;

  if (!email || !code) {
    return res.status(400).json({
      success: false,
      message: 'Email y código requeridos'
    });
  }

  const user = database.users[email];
  if (!user) {
    return res.status(401).json({
      success: false,
      message: 'Usuario no encontrado'
    });
  }

  // Validar código almacenado
  const storedCode = verificationCodes[email];

  if (!storedCode) {
    return res.status(400).json({
      success: false,
      message: 'No hay código pendiente. Solicita uno nuevo.'
    });
  }

  // Verificar expiración
  if (Date.now() > storedCode.expiresAt) {
    delete verificationCodes[email];
    return res.status(400).json({
      success: false,
      message: 'El código ha expirado. Solicita uno nuevo.'
    });
  }

  // Verificar intentos (máximo 5)
  if (storedCode.attempts >= 5) {
    delete verificationCodes[email];
    return res.status(429).json({
      success: false,
      message: 'Demasiados intentos. Solicita un nuevo código.'
    });
  }

  // Validar código
  if (storedCode.code !== code) {
    storedCode.attempts++;
    return res.status(400).json({
      success: false,
      message: `Código incorrecto. Intentos restantes: ${5 - storedCode.attempts}`
    });
  }

  // Código válido - eliminar de la memoria
  delete verificationCodes[email];

  // Crea token JWT
  const token = 'token-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9);

  // Crea sesión
  database.sessions[token] = {
    userId: user.id,
    email: user.email,
    role: user.role,
    createdAt: new Date(),
    expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 días
  };

  // Definir permisos según el rol
  const rolePermissions = {
    admin: [
      'products.view', 'products.create', 'products.edit', 'products.delete',
      'categories.view', 'categories.create', 'categories.edit', 'categories.delete',
      'suppliers.view', 'suppliers.create', 'suppliers.edit', 'suppliers.delete',
      'quotations.view', 'quotations.create', 'quotations.edit', 'quotations.delete',
      'settings.view', 'settings.edit',
      'users.view', 'users.create', 'users.edit', 'users.delete'
    ],
    empleado: [
      'products.view',
      'categories.view',
      'suppliers.view',
      'quotations.view'
    ]
  };

  const userPermissions = rolePermissions[user.role] || [];

  console.log(`✅ Login exitoso: ${user.name}`);

  res.json({
    success: true,
    message: 'Login exitoso',
    data: {
      sessionToken: token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        role_name: user.role === 'admin' ? 'Administrador' : 'Empleado',
        permissions: userPermissions
      }
    }
  });
});

app.post('/api/auth/logout', (req, res) => {
  const token = req.headers.authorization?.replace('Bearer ', '');

  if (token && database.sessions[token]) {
    delete database.sessions[token];
  }

  res.json({
    success: true,
    message: 'Sesión cerrada'
  });
});

app.get('/api/auth/me', (req, res) => {
  const token = req.headers.authorization?.replace('Bearer ', '');

  if (!token || !database.sessions[token]) {
    return res.status(401).json({
      success: false,
      message: 'No autorizado'
    });
  }

  const session = database.sessions[token];
  const user = Object.values(database.users).find(u => u.id === session.userId);

  res.json({
    success: true,
    data: user
  });
});

// ============================================================
// RUTAS API - DASHBOARD
// ============================================================

app.get('/api/dashboard/summary', async (req, res) => {
  try {
    if (db) {
      // Obtener estadísticas desde MySQL
      const [[productStats]] = await db.query(`
        SELECT 
          COUNT(*) as totalProducts,
          COALESCE(SUM(stock * sale_price), 0) as totalValue,
          COUNT(CASE WHEN stock <= stock_min THEN 1 END) as lowStockItems
        FROM products WHERE is_active = 1
      `);

      const [[supplierStats]] = await db.query(`
        SELECT COUNT(*) as activeSuppliers FROM suppliers WHERE is_active = 1
      `);

      // Obtener alertas de stock bajo
      const [lowStockAlerts] = await db.query(`
        SELECT id, name, stock, stock_min as minStock,
          CASE WHEN stock = 0 THEN 'critical' ELSE 'low' END as status
        FROM products 
        WHERE is_active = 1 AND stock <= stock_min
        ORDER BY stock ASC
        LIMIT 10
      `);

      // Obtener categorías con conteo
      const [categories] = await db.query(`
        SELECT c.name, c.icon, COUNT(p.id) as productCount
        FROM categories c
        LEFT JOIN products p ON p.category_id = c.id AND p.is_active = 1
        WHERE c.is_active = 1
        GROUP BY c.id, c.name, c.icon
        ORDER BY productCount DESC
        LIMIT 10
      `);

      const totalValue = parseFloat(productStats.totalValue || 0);

      return res.json({
        success: true,
        data: {
          stats: {
            totalProducts: productStats.totalProducts || 0,
            totalValue: '$' + (totalValue / 1000000).toFixed(1) + 'M',
            lowStockItems: productStats.lowStockItems || 0,
            activeSuppliers: supplierStats.activeSuppliers || 0
          },
          lowStockAlerts: lowStockAlerts,
          recentMovements: [],
          categories: categories
        }
      });
    }

    // Fallback a datos en memoria
    const totalProducts = database.products.length;
    const totalValue = database.products.reduce((sum, p) => sum + (p.stock * p.price), 0);
    const lowStockItems = database.products.filter(p => p.stock <= p.minStock).length;
    const suppliers = database.suppliers.filter(s => s.active).length;

    res.json({
      success: true,
      data: {
        stats: {
          totalProducts,
          totalValue: '$' + (totalValue / 1000000).toFixed(1) + 'M',
          lowStockItems,
          activeSuppliers: suppliers
        },
        lowStockAlerts: database.products
          .filter(p => p.stock <= p.minStock)
          .map(p => ({
            id: p.id,
            name: p.name,
            stock: p.stock,
            minStock: p.minStock,
            status: p.stock === 0 ? 'critical' : 'low'
          })),
        recentMovements: database.inventoryMovements.slice(0, 5),
        categories: database.categories.map(c => ({
          name: c.name,
          icon: c.icon,
          productCount: database.products.filter(p => p.categoryId === c.id).length
        }))
      }
    });
  } catch (error) {
    console.error('Error en dashboard:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// ============================================================
// RUTAS API - PRODUCTOS (MySQL)
// ============================================================

app.get('/api/products', async (req, res) => {
  const { categoryId, search, page = 1, limit = 100 } = req.query;

  try {
    if (db) {
      let query = `
        SELECT p.*, c.name as category_name, c.icon as category_icon, s.name as supplier_name
        FROM products p
        LEFT JOIN categories c ON p.category_id = c.id
        LEFT JOIN suppliers s ON p.supplier_id = s.id
        WHERE p.is_active = 1
      `;
      const params = [];

      if (categoryId) {
        query += ' AND p.category_id = ?';
        params.push(categoryId);
      }

      if (search) {
        query += ' AND (p.name LIKE ? OR p.code LIKE ? OR p.description LIKE ?)';
        params.push(`%${search}%`, `%${search}%`, `%${search}%`);
      }

      query += ' ORDER BY p.name ASC';

      const [rows] = await db.query(query, params);

      return res.json({
        success: true,
        data: {
          items: rows,
          total: rows.length,
          page: 1,
          pages: 1
        }
      });
    }

    // Fallback: datos en memoria
    let filtered = [...database.products];

    if (categoryId) {
      filtered = filtered.filter(p => p.categoryId == categoryId);
    }

    if (search) {
      filtered = filtered.filter(p => p.name.toLowerCase().includes(search.toLowerCase()));
    }

    res.json({
      success: true,
      data: {
        items: filtered,
        total: filtered.length,
        page: 1,
        pages: 1
      }
    });
  } catch (error) {
    console.error('Error obteniendo productos:', error);
    res.status(500).json({ success: false, message: 'Error al obtener productos' });
  }
});

app.get('/api/products/:id', async (req, res) => {
  try {
    if (db) {
      const [rows] = await db.query(`
        SELECT p.*, c.name as category_name, s.name as supplier_name
        FROM products p
        LEFT JOIN categories c ON p.category_id = c.id
        LEFT JOIN suppliers s ON p.supplier_id = s.id
        WHERE p.id = ?
      `, [req.params.id]);

      if (rows.length === 0) {
        return res.status(404).json({ success: false, message: 'Producto no encontrado' });
      }

      return res.json({ success: true, data: rows[0] });
    }

    const product = database.products.find(p => p.id == req.params.id);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Producto no encontrado' });
    }
    res.json({ success: true, data: product });
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ success: false, message: 'Error al obtener producto' });
  }
});

app.post('/api/products', async (req, res) => {
  const { code, name, description, category_id, stock, stock_min, purchase_price, sale_price, unit, location } = req.body;

  if (!name || !code || !sale_price) {
    return res.status(400).json({ success: false, message: 'Código, nombre y precio de venta son requeridos' });
  }

  try {
    if (db) {
      // Verificar código único
      const [existing] = await db.query('SELECT id FROM products WHERE code = ?', [code]);
      if (existing.length > 0) {
        return res.status(400).json({ success: false, message: 'Ya existe un producto con ese código' });
      }

      const [result] = await db.query(`
        INSERT INTO products (code, name, description, category_id, stock, stock_min, purchase_price, sale_price, unit, location)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `, [code, name, description || '', category_id || 1, stock || 0, stock_min || 10, purchase_price || 0, sale_price, unit || 'unidad', location || '']);

      console.log(`✅ Producto creado en MySQL: ${name} (${code})`);

      return res.status(201).json({
        success: true,
        message: 'Producto creado correctamente',
        data: { id: result.insertId, code, name, stock: stock || 0, sale_price }
      });
    }

    // Fallback
    const newProduct = {
      id: Math.max(...database.products.map(p => p.id), 0) + 1,
      name, categoryId: category_id, stock: stock || 0, minStock: stock_min || 5,
      price: sale_price, sku: code
    };
    database.products.push(newProduct);

    res.status(201).json({ success: true, message: 'Producto creado', data: newProduct });
  } catch (error) {
    console.error('Error creando producto:', error);
    res.status(500).json({ success: false, message: 'Error al crear producto' });
  }
});

app.put('/api/products/:id', async (req, res) => {
  const productId = req.params.id;
  const { code, name, description, category_id, stock_min, purchase_price, sale_price, unit, location } = req.body;

  try {
    if (db) {
      const [existing] = await db.query('SELECT * FROM products WHERE id = ?', [productId]);
      if (existing.length === 0) {
        return res.status(404).json({ success: false, message: 'Producto no encontrado' });
      }

      let updateFields = [];
      let updateValues = [];

      if (code) { updateFields.push('code = ?'); updateValues.push(code); }
      if (name) { updateFields.push('name = ?'); updateValues.push(name); }
      if (description !== undefined) { updateFields.push('description = ?'); updateValues.push(description); }
      if (category_id) { updateFields.push('category_id = ?'); updateValues.push(category_id); }
      if (stock_min !== undefined) { updateFields.push('stock_min = ?'); updateValues.push(stock_min); }
      if (purchase_price !== undefined) { updateFields.push('purchase_price = ?'); updateValues.push(purchase_price); }
      if (sale_price !== undefined) { updateFields.push('sale_price = ?'); updateValues.push(sale_price); }
      if (unit) { updateFields.push('unit = ?'); updateValues.push(unit); }
      if (location !== undefined) { updateFields.push('location = ?'); updateValues.push(location); }

      if (updateFields.length > 0) {
        updateValues.push(productId);
        await db.query(`UPDATE products SET ${updateFields.join(', ')} WHERE id = ?`, updateValues);
      }

      console.log(`✅ Producto actualizado en MySQL: ID ${productId}`);
      return res.json({ success: true, message: 'Producto actualizado' });
    }

    const product = database.products.find(p => p.id == productId);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Producto no encontrado' });
    }
    Object.assign(product, { name, minStock: stock_min, price: sale_price, sku: code });
    res.json({ success: true, message: 'Producto actualizado', data: product });
  } catch (error) {
    console.error('Error actualizando producto:', error);
    res.status(500).json({ success: false, message: 'Error al actualizar producto' });
  }
});

app.delete('/api/products/:id', async (req, res) => {
  const productId = req.params.id;

  try {
    if (db) {
      // Soft delete
      const [result] = await db.query('UPDATE products SET is_active = 0 WHERE id = ?', [productId]);
      if (result.affectedRows === 0) {
        return res.status(404).json({ success: false, message: 'Producto no encontrado' });
      }
      console.log(`✅ Producto eliminado (soft) de MySQL: ID ${productId}`);
      return res.json({ success: true, message: 'Producto eliminado' });
    }

    const idx = database.products.findIndex(p => p.id == productId);
    if (idx === -1) {
      return res.status(404).json({ success: false, message: 'Producto no encontrado' });
    }
    database.products.splice(idx, 1);
    res.json({ success: true, message: 'Producto eliminado' });
  } catch (error) {
    console.error('Error eliminando producto:', error);
    res.status(500).json({ success: false, message: 'Error al eliminar producto' });
  }
});

// ============================================================
// RUTAS API - CATEGORÍAS (MySQL)
// ============================================================

app.get('/api/categories', async (req, res) => {
  try {
    if (db) {
      const [categories] = await db.query(`
        SELECT c.*, 
               (SELECT COUNT(*) FROM products WHERE category_id = c.id AND is_active = 1) as product_count
        FROM categories c
        WHERE c.is_active = 1
        ORDER BY c.name ASC
      `);

      return res.json({ success: true, data: categories });
    }

    res.json({
      success: true,
      data: database.categories.map(c => ({
        ...c,
        productCount: database.products.filter(p => p.categoryId === c.id).length
      }))
    });
  } catch (error) {
    console.error('Error obteniendo categorías:', error);
    res.status(500).json({ success: false, message: 'Error al obtener categorías' });
  }
});

app.get('/api/categories/:id', async (req, res) => {
  try {
    if (db) {
      const [rows] = await db.query('SELECT * FROM categories WHERE id = ?', [req.params.id]);
      if (rows.length === 0) {
        return res.status(404).json({ success: false, message: 'Categoría no encontrada' });
      }
      return res.json({ success: true, data: rows[0] });
    }

    const category = database.categories.find(c => c.id == req.params.id);
    if (!category) {
      return res.status(404).json({ success: false, message: 'Categoría no encontrada' });
    }
    res.json({ success: true, data: category });
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ success: false, message: 'Error' });
  }
});

app.post('/api/categories', async (req, res) => {
  const { name, icon, description, color } = req.body;

  if (!name) {
    return res.status(400).json({ success: false, message: 'Nombre requerido' });
  }

  try {
    if (db) {
      const slug = name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');

      const [result] = await db.query(`
        INSERT INTO categories (name, slug, description, icon, color)
        VALUES (?, ?, ?, ?, ?)
      `, [name, slug, description || '', icon || '📦', color || '#3b82f6']);

      console.log(`✅ Categoría creada en MySQL: ${name}`);
      return res.status(201).json({
        success: true,
        message: 'Categoría creada',
        data: { id: result.insertId, name, slug, icon: icon || '📦' }
      });
    }

    const newCategory = {
      id: Math.max(...database.categories.map(c => c.id), 0) + 1,
      name, icon: icon || '📦'
    };
    database.categories.push(newCategory);
    res.status(201).json({ success: true, message: 'Categoría creada', data: newCategory });
  } catch (error) {
    console.error('Error creando categoría:', error);
    res.status(500).json({ success: false, message: 'Error al crear categoría' });
  }
});

app.put('/api/categories/:id', async (req, res) => {
  const { name, icon, description, color } = req.body;

  try {
    if (db) {
      let updates = [];
      let values = [];

      if (name) { updates.push('name = ?'); values.push(name); }
      if (icon) { updates.push('icon = ?'); values.push(icon); }
      if (description !== undefined) { updates.push('description = ?'); values.push(description); }
      if (color) { updates.push('color = ?'); values.push(color); }

      if (updates.length > 0) {
        values.push(req.params.id);
        await db.query(`UPDATE categories SET ${updates.join(', ')} WHERE id = ?`, values);
      }

      return res.json({ success: true, message: 'Categoría actualizada' });
    }

    res.json({ success: true, message: 'Categoría actualizada' });
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ success: false, message: 'Error' });
  }
});

app.delete('/api/categories/:id', async (req, res) => {
  try {
    if (db) {
      await db.query('UPDATE categories SET is_active = 0 WHERE id = ?', [req.params.id]);
      return res.json({ success: true, message: 'Categoría eliminada' });
    }
    res.json({ success: true, message: 'Categoría eliminada' });
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ success: false, message: 'Error' });
  }
});

// ============================================================
// RUTAS API - PROVEEDORES (MySQL)
// ============================================================

app.get('/api/suppliers', async (req, res) => {
  const { search, active } = req.query;

  try {
    if (db) {
      let query = 'SELECT * FROM suppliers WHERE 1=1';
      const params = [];

      if (active !== undefined) {
        query += ' AND is_active = ?';
        params.push(active === 'true' ? 1 : 0);
      } else {
        query += ' AND is_active = 1';
      }

      if (search) {
        query += ' AND (name LIKE ? OR email LIKE ? OR contact_person LIKE ?)';
        params.push(`%${search}%`, `%${search}%`, `%${search}%`);
      }

      query += ' ORDER BY name ASC';

      const [rows] = await db.query(query, params);
      return res.json({ success: true, data: rows });
    }

    let filtered = [...database.suppliers];
    if (active !== undefined) {
      filtered = filtered.filter(s => s.active == (active === 'true'));
    }
    if (search) {
      filtered = filtered.filter(s =>
        s.name.toLowerCase().includes(search.toLowerCase()) ||
        s.email.toLowerCase().includes(search.toLowerCase())
      );
    }
    res.json({ success: true, data: filtered });
  } catch (error) {
    console.error('Error obteniendo proveedores:', error);
    res.status(500).json({ success: false, message: 'Error al obtener proveedores' });
  }
});

app.get('/api/suppliers/:id', async (req, res) => {
  try {
    if (db) {
      const [rows] = await db.query('SELECT * FROM suppliers WHERE id = ?', [req.params.id]);
      if (rows.length === 0) {
        return res.status(404).json({ success: false, message: 'Proveedor no encontrado' });
      }
      return res.json({ success: true, data: rows[0] });
    }

    const supplier = database.suppliers.find(s => s.id == req.params.id);
    if (!supplier) {
      return res.status(404).json({ success: false, message: 'Proveedor no encontrado' });
    }
    res.json({ success: true, data: supplier });
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ success: false, message: 'Error' });
  }
});

app.post('/api/suppliers', async (req, res) => {
  const { name, email, phone, address, city, contact_person, notes } = req.body;

  if (!name) {
    return res.status(400).json({ success: false, message: 'Nombre requerido' });
  }

  try {
    if (db) {
      const [result] = await db.query(`
        INSERT INTO suppliers (name, email, phone, address, city, contact_person, notes)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `, [name, email || '', phone || '', address || '', city || '', contact_person || '', notes || '']);

      console.log(`✅ Proveedor creado en MySQL: ${name}`);
      return res.status(201).json({
        success: true,
        message: 'Proveedor creado',
        data: { id: result.insertId, name, email }
      });
    }

    const newSupplier = {
      id: Math.max(...database.suppliers.map(s => s.id), 0) + 1,
      name, email: email || '', phone: phone || '', city: city || '',
      contactPerson: contact_person || '', active: true
    };
    database.suppliers.push(newSupplier);
    res.status(201).json({ success: true, message: 'Proveedor creado', data: newSupplier });
  } catch (error) {
    console.error('Error creando proveedor:', error);
    res.status(500).json({ success: false, message: 'Error al crear proveedor' });
  }
});

app.put('/api/suppliers/:id', async (req, res) => {
  const { name, email, phone, address, city, contact_person, notes, is_active } = req.body;

  try {
    if (db) {
      let updates = [];
      let values = [];

      if (name) { updates.push('name = ?'); values.push(name); }
      if (email !== undefined) { updates.push('email = ?'); values.push(email); }
      if (phone !== undefined) { updates.push('phone = ?'); values.push(phone); }
      if (address !== undefined) { updates.push('address = ?'); values.push(address); }
      if (city !== undefined) { updates.push('city = ?'); values.push(city); }
      if (contact_person !== undefined) { updates.push('contact_person = ?'); values.push(contact_person); }
      if (notes !== undefined) { updates.push('notes = ?'); values.push(notes); }
      if (is_active !== undefined) { updates.push('is_active = ?'); values.push(is_active ? 1 : 0); }

      if (updates.length > 0) {
        values.push(req.params.id);
        await db.query(`UPDATE suppliers SET ${updates.join(', ')} WHERE id = ?`, values);
      }

      return res.json({ success: true, message: 'Proveedor actualizado' });
    }

    const supplier = database.suppliers.find(s => s.id == req.params.id);
    if (supplier) Object.assign(supplier, req.body);
    res.json({ success: true, message: 'Proveedor actualizado' });
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ success: false, message: 'Error' });
  }
});

app.delete('/api/suppliers/:id', async (req, res) => {
  try {
    if (db) {
      await db.query('UPDATE suppliers SET is_active = 0 WHERE id = ?', [req.params.id]);
      return res.json({ success: true, message: 'Proveedor eliminado' });
    }
    res.json({ success: true, message: 'Proveedor eliminado' });
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ success: false, message: 'Error' });
  }
});

// ============================================================
// RUTAS API - USUARIOS (MySQL)
// ============================================================

// Obtener todos los usuarios desde MySQL
app.get('/api/users', async (req, res) => {
  try {
    if (db) {
      // Obtener usuarios de MySQL
      const [rows] = await db.query(`
        SELECT u.id, u.name, u.email, u.phone, u.is_active, u.created_at,
               r.slug as role, r.name as role_name
        FROM users u
        LEFT JOIN roles r ON u.role_id = r.id
        ORDER BY u.id ASC
      `);

      const users = rows.map(u => ({
        id: u.id,
        name: u.name,
        email: u.email,
        phone: u.phone || '',
        role: u.role || 'empleado',
        role_name: u.role_name || 'Empleado',
        is_active: u.is_active === 1,
        created_at: u.created_at
      }));

      return res.json({ success: true, data: users });
    }

    // Fallback: usar datos en memoria
    const users = Object.values(database.users).map((u, index) => ({
      id: u.id || index + 1,
      name: u.name,
      email: u.email,
      phone: u.phone || '',
      role: u.role,
      role_name: u.role === 'admin' ? 'Administrador' : 'Empleado',
      is_active: u.active !== false,
      created_at: u.createdAt || new Date()
    }));

    res.json({ success: true, data: users });
  } catch (error) {
    console.error('Error obteniendo usuarios:', error);
    res.status(500).json({ success: false, message: 'Error al obtener usuarios' });
  }
});

// Obtener usuario por ID
app.get('/api/users/:id', async (req, res) => {
  try {
    if (db) {
      const [rows] = await db.query(`
        SELECT u.id, u.name, u.email, u.phone, u.is_active, u.created_at,
               r.slug as role, r.name as role_name
        FROM users u
        LEFT JOIN roles r ON u.role_id = r.id
        WHERE u.id = ?
      `, [req.params.id]);

      if (rows.length === 0) {
        return res.status(404).json({ success: false, message: 'Usuario no encontrado' });
      }

      const u = rows[0];
      return res.json({
        success: true,
        data: {
          id: u.id,
          name: u.name,
          email: u.email,
          phone: u.phone || '',
          role: u.role || 'empleado',
          role_name: u.role_name || 'Empleado',
          is_active: u.is_active === 1
        }
      });
    }

    // Fallback
    const users = Object.values(database.users);
    const user = users.find(u => u.id == req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'Usuario no encontrado' });
    }
    res.json({ success: true, data: user });
  } catch (error) {
    console.error('Error obteniendo usuario:', error);
    res.status(500).json({ success: false, message: 'Error al obtener usuario' });
  }
});

// Crear nuevo usuario
app.post('/api/users', async (req, res) => {
  const { name, email, phone, role, password, is_active } = req.body;

  if (!name || !email || !role) {
    return res.status(400).json({ success: false, message: 'Nombre, email y rol son requeridos' });
  }

  try {
    if (db) {
      // Verificar email único
      const [existing] = await db.query('SELECT id FROM users WHERE email = ?', [email]);
      if (existing.length > 0) {
        return res.status(400).json({ success: false, message: 'Ya existe un usuario con ese email' });
      }

      // Obtener role_id
      const [roles] = await db.query('SELECT id FROM roles WHERE slug = ?', [role]);
      const roleId = roles.length > 0 ? roles[0].id : 2; // 2 = empleado por defecto

      // Insertar usuario
      const [result] = await db.query(`
        INSERT INTO users (name, email, phone, role_id, password, is_active)
        VALUES (?, ?, ?, ?, ?, ?)
      `, [name, email, phone || '', roleId, password || null, is_active !== false ? 1 : 0]);

      console.log(`✅ Usuario creado en MySQL: ${name} (${email}) - Rol: ${role}`);

      return res.status(201).json({
        success: true,
        message: 'Usuario creado correctamente',
        data: { id: result.insertId, name, email, phone: phone || '', role, is_active: is_active !== false }
      });
    }

    // Fallback: memoria
    const newId = Object.keys(database.users).length + 1;
    database.users[email] = {
      id: newId, name, email, phone: phone || '', password: password || '123456',
      role, role_name: role === 'admin' ? 'Administrador' : 'Empleado',
      active: is_active !== false, createdAt: new Date()
    };

    res.status(201).json({
      success: true,
      message: 'Usuario creado correctamente',
      data: { id: newId, name, email, phone: phone || '', role, is_active: is_active !== false }
    });
  } catch (error) {
    console.error('Error creando usuario:', error);
    res.status(500).json({ success: false, message: 'Error al crear usuario' });
  }
});

// Actualizar usuario
app.put('/api/users/:id', async (req, res) => {
  const userId = parseInt(req.params.id);
  const { name, email, phone, role, password, is_active } = req.body;

  try {
    if (db) {
      // Verificar que existe
      const [existing] = await db.query('SELECT * FROM users WHERE id = ?', [userId]);
      if (existing.length === 0) {
        return res.status(404).json({ success: false, message: 'Usuario no encontrado' });
      }

      // Verificar email único
      if (email) {
        const [emailCheck] = await db.query('SELECT id FROM users WHERE email = ? AND id != ?', [email, userId]);
        if (emailCheck.length > 0) {
          return res.status(400).json({ success: false, message: 'Ya existe un usuario con ese email' });
        }
      }

      // Obtener role_id si se cambió el rol
      let roleId = null;
      if (role) {
        const [roles] = await db.query('SELECT id FROM roles WHERE slug = ?', [role]);
        roleId = roles.length > 0 ? roles[0].id : null;
      }

      // Construir query de actualización
      let updateFields = [];
      let updateValues = [];

      if (name) { updateFields.push('name = ?'); updateValues.push(name); }
      if (email) { updateFields.push('email = ?'); updateValues.push(email); }
      if (phone !== undefined) { updateFields.push('phone = ?'); updateValues.push(phone); }
      if (roleId) { updateFields.push('role_id = ?'); updateValues.push(roleId); }
      if (password) { updateFields.push('password = ?'); updateValues.push(password); }
      if (is_active !== undefined) { updateFields.push('is_active = ?'); updateValues.push(is_active ? 1 : 0); }

      if (updateFields.length > 0) {
        updateValues.push(userId);
        await db.query(`UPDATE users SET ${updateFields.join(', ')} WHERE id = ?`, updateValues);
      }

      console.log(`✅ Usuario actualizado en MySQL: ID ${userId}`);

      return res.json({
        success: true,
        message: 'Usuario actualizado correctamente',
        data: { id: userId, name, email, phone, role, is_active }
      });
    }

    // Fallback
    res.json({ success: true, message: 'Usuario actualizado correctamente' });
  } catch (error) {
    console.error('Error actualizando usuario:', error);
    res.status(500).json({ success: false, message: 'Error al actualizar usuario' });
  }
});

// Cambiar estado de usuario
app.patch('/api/users/:id/status', async (req, res) => {
  const userId = parseInt(req.params.id);
  const { is_active } = req.body;

  try {
    if (db) {
      await db.query('UPDATE users SET is_active = ? WHERE id = ?', [is_active ? 1 : 0, userId]);
      console.log(`✅ Usuario ${is_active ? 'activado' : 'desactivado'} en MySQL: ID ${userId}`);
      return res.json({ success: true, message: is_active ? 'Usuario activado' : 'Usuario desactivado' });
    }

    res.json({ success: true, message: is_active ? 'Usuario activado' : 'Usuario desactivado' });
  } catch (error) {
    console.error('Error cambiando estado:', error);
    res.status(500).json({ success: false, message: 'Error al cambiar estado' });
  }
});

// Eliminar usuario
app.delete('/api/users/:id', async (req, res) => {
  const userId = parseInt(req.params.id);

  try {
    if (db) {
      const [result] = await db.query('DELETE FROM users WHERE id = ?', [userId]);
      if (result.affectedRows === 0) {
        return res.status(404).json({ success: false, message: 'Usuario no encontrado' });
      }
      console.log(`✅ Usuario eliminado de MySQL: ID ${userId}`);
      return res.json({ success: true, message: 'Usuario eliminado correctamente' });
    }

    res.json({ success: true, message: 'Usuario eliminado correctamente' });
  } catch (error) {
    console.error('Error eliminando usuario:', error);
    res.status(500).json({ success: false, message: 'Error al eliminar usuario' });
  }
});

// ============================================================
// RUTAS API - COTIZACIONES
// ============================================================

// ============================================================
// RUTAS API - MOVIMIENTOS DE INVENTARIO (MySQL)
// ============================================================

// Obtener todos los movimientos
app.get('/api/inventory/movements', async (req, res) => {
  try {
    if (db) {
      const [rows] = await db.query(`
        SELECT im.*, 
               p.name as product_name, p.code as product_code,
               u.name as user_name
        FROM inventory_movements im
        LEFT JOIN products p ON im.product_id = p.id
        LEFT JOIN users u ON im.user_id = u.id
        ORDER BY im.created_at DESC
        LIMIT 500
      `);

      return res.json({ success: true, data: rows });
    }

    // Fallback: datos en memoria
    res.json({ success: true, data: database.inventoryMovements || [] });
  } catch (error) {
    console.error('Error obteniendo movimientos:', error);
    res.status(500).json({ success: false, message: 'Error al obtener movimientos' });
  }
});

// Crear nuevo movimiento
app.post('/api/inventory/movements', async (req, res) => {
  const { product_id, type, quantity, unit_price, reference, notes } = req.body;

  if (!product_id || !type || !quantity || quantity <= 0) {
    return res.status(400).json({
      success: false,
      message: 'Producto, tipo y cantidad son requeridos'
    });
  }

  const validTypes = ['entrada', 'salida', 'ajuste'];
  if (!validTypes.includes(type)) {
    return res.status(400).json({ success: false, message: 'Tipo de movimiento inválido' });
  }

  try {
    if (db) {
      // Obtener stock actual del producto
      const [products] = await db.query('SELECT * FROM products WHERE id = ?', [product_id]);

      if (products.length === 0) {
        return res.status(404).json({ success: false, message: 'Producto no encontrado' });
      }

      const product = products[0];
      const previousStock = product.stock || 0;
      let newStock;

      // Calcular nuevo stock según tipo
      if (type === 'entrada') {
        newStock = previousStock + quantity;
      } else if (type === 'salida') {
        if (previousStock < quantity) {
          return res.status(400).json({
            success: false,
            message: `Stock insuficiente. Stock actual: ${previousStock}`
          });
        }
        newStock = previousStock - quantity;
      } else {
        // Ajuste: el quantity es el nuevo stock absoluto
        newStock = quantity;
      }

      const totalPrice = (unit_price || 0) * quantity;

      // Iniciar transacción
      const connection = await db.getConnection();
      await connection.beginTransaction();

      try {
        // Insertar movimiento
        const [result] = await connection.query(`
          INSERT INTO inventory_movements 
          (product_id, user_id, type, quantity, previous_stock, new_stock, unit_price, total_price, reference, notes)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `, [product_id, 1, type, quantity, previousStock, newStock, unit_price || 0, totalPrice, reference || '', notes || '']);

        // Actualizar stock del producto
        await connection.query('UPDATE products SET stock = ? WHERE id = ?', [newStock, product_id]);

        await connection.commit();
        connection.release();

        console.log(`✅ Movimiento registrado: ${type} de ${quantity} unidades - Producto ID: ${product_id}`);

        return res.status(201).json({
          success: true,
          message: 'Movimiento registrado correctamente',
          data: {
            id: result.insertId,
            product_id,
            type,
            quantity,
            previous_stock: previousStock,
            new_stock: newStock,
            total_price: totalPrice
          }
        });
      } catch (err) {
        await connection.rollback();
        connection.release();
        throw err;
      }
    }

    // Fallback: datos en memoria
    const product = database.products.find(p => p.id == product_id);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Producto no encontrado' });
    }

    const previousStock = product.stock || 0;
    let newStock;

    if (type === 'entrada') {
      newStock = previousStock + quantity;
    } else if (type === 'salida') {
      newStock = Math.max(0, previousStock - quantity);
    } else {
      newStock = quantity;
    }

    product.stock = newStock;

    const movement = {
      id: (database.inventoryMovements?.length || 0) + 1,
      productId: product_id,
      type,
      quantity,
      previousStock,
      newStock,
      date: new Date(),
      notes: notes || ''
    };

    database.inventoryMovements = database.inventoryMovements || [];
    database.inventoryMovements.unshift(movement);

    res.status(201).json({
      success: true,
      message: 'Movimiento registrado',
      data: movement
    });
  } catch (error) {
    console.error('Error registrando movimiento:', error);
    res.status(500).json({ success: false, message: 'Error al registrar movimiento' });
  }
});

// Obtener movimientos por producto
app.get('/api/inventory/movements/product/:productId', async (req, res) => {
  const productId = req.params.productId;

  try {
    if (db) {
      const [rows] = await db.query(`
        SELECT im.*, u.name as user_name
        FROM inventory_movements im
        LEFT JOIN users u ON im.user_id = u.id
        WHERE im.product_id = ?
        ORDER BY im.created_at DESC
      `, [productId]);

      return res.json({ success: true, data: rows });
    }

    const movements = (database.inventoryMovements || []).filter(m => m.productId == productId);
    res.json({ success: true, data: movements });
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ success: false, message: 'Error al obtener movimientos' });
  }
});

// Resumen de movimientos
app.get('/api/inventory/movements/summary', async (req, res) => {
  try {
    if (db) {
      const [entradas] = await db.query(`
        SELECT COALESCE(SUM(quantity), 0) as total
        FROM inventory_movements WHERE type = 'entrada'
      `);
      const [salidas] = await db.query(`
        SELECT COALESCE(SUM(quantity), 0) as total
        FROM inventory_movements WHERE type = 'salida'
      `);
      const [ajustes] = await db.query(`
        SELECT COUNT(*) as total
        FROM inventory_movements WHERE type = 'ajuste'
      `);

      return res.json({
        success: true,
        data: {
          entradas: entradas[0].total,
          salidas: salidas[0].total,
          ajustes: ajustes[0].total
        }
      });
    }

    res.json({
      success: true,
      data: { entradas: 0, salidas: 0, ajustes: 0 }
    });
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ success: false, message: 'Error' });
  }
});

// Obtener todas las cotizaciones
app.get('/api/quotations', (req, res) => {
  res.json({
    success: true,
    data: database.quotations
  });
});

// Obtener cotización por ID
app.get('/api/quotations/:id', (req, res) => {
  const quotation = database.quotations.find(q => q.id == req.params.id);

  if (!quotation) {
    return res.status(404).json({
      success: false,
      message: 'Cotización no encontrada'
    });
  }

  res.json({
    success: true,
    data: quotation
  });
});

// Comparar precios de proveedores
app.post('/api/quotations/compare', (req, res) => {
  const { items } = req.body;

  if (!items || items.length === 0) {
    return res.status(400).json({
      success: false,
      message: 'Se requieren productos para comparar'
    });
  }

  // Obtener los IDs de productos solicitados
  const productIds = items.map(item => parseInt(item.productId));

  // Calcular totales por proveedor
  const supplierTotals = [];

  database.suppliers.forEach(supplier => {
    let total = 0;
    let hasAllProducts = true;
    const supplierItems = [];

    items.forEach(item => {
      const priceEntry = database.supplierPrices.find(
        sp => sp.supplierId === supplier.id && sp.productId === parseInt(item.productId)
      );

      if (priceEntry) {
        const itemTotal = priceEntry.unitPrice * item.quantity;
        total += itemTotal;
        supplierItems.push({
          productId: item.productId,
          productName: item.productName,
          quantity: item.quantity,
          unitPrice: priceEntry.unitPrice,
          totalPrice: itemTotal
        });
      } else {
        hasAllProducts = false;
      }
    });

    if (supplierItems.length > 0) {
      supplierTotals.push({
        id: supplier.id,
        name: supplier.name,
        city: supplier.city,
        totalPrice: total,
        hasAllProducts: hasAllProducts,
        itemCount: supplierItems.length,
        rating: supplier.rating || 4,
        items: supplierItems
      });
    }
  });

  // Ordenar por precio (menor primero)
  supplierTotals.sort((a, b) => a.totalPrice - b.totalPrice);

  // Calcular comparación por producto
  const productComparison = items.map(item => {
    const prices = [];

    database.suppliers.forEach(supplier => {
      const priceEntry = database.supplierPrices.find(
        sp => sp.supplierId === supplier.id && sp.productId === parseInt(item.productId)
      );

      if (priceEntry) {
        prices.push({
          supplierId: supplier.id,
          supplierName: supplier.name,
          unitPrice: priceEntry.unitPrice,
          totalPrice: priceEntry.unitPrice * item.quantity
        });
      }
    });

    // Ordenar por precio unitario
    prices.sort((a, b) => a.unitPrice - b.unitPrice);

    return {
      productId: item.productId,
      productName: item.productName,
      quantity: item.quantity,
      prices: prices
    };
  });

  // Calcular ahorro potencial
  const bestPrice = supplierTotals[0]?.totalPrice || 0;
  const worstPrice = supplierTotals[supplierTotals.length - 1]?.totalPrice || 0;
  const savings = worstPrice - bestPrice;
  const savingsPercent = worstPrice > 0 ? ((savings / worstPrice) * 100).toFixed(1) : 0;

  res.json({
    success: true,
    data: {
      bestOption: {
        supplierId: supplierTotals[0]?.id,
        supplierName: supplierTotals[0]?.name,
        totalPrice: supplierTotals[0]?.totalPrice,
        hasAllProducts: supplierTotals[0]?.hasAllProducts
      },
      savings: savings,
      savingsPercent: savingsPercent,
      bySupplier: supplierTotals,
      byProduct: productComparison
    }
  });
});

// Crear nueva cotización
app.post('/api/quotations', (req, res) => {
  const { supplierId, items, notes } = req.body;

  if (!supplierId || !items || items.length === 0) {
    return res.status(400).json({
      success: false,
      message: 'Proveedor y productos requeridos'
    });
  }

  const supplier = database.suppliers.find(s => s.id == supplierId);
  if (!supplier) {
    return res.status(404).json({
      success: false,
      message: 'Proveedor no encontrado'
    });
  }

  // Calcular precios para cada item
  const quotationItems = items.map(item => {
    const priceEntry = database.supplierPrices.find(
      sp => sp.supplierId == supplierId && sp.productId == item.productId
    );
    const unitPrice = priceEntry?.unitPrice || 0;
    const product = database.products.find(p => p.id == item.productId);

    return {
      productId: item.productId,
      productName: product?.name || item.productName,
      quantity: item.quantity,
      unitPrice: unitPrice,
      totalPrice: unitPrice * item.quantity
    };
  });

  const total = quotationItems.reduce((sum, item) => sum + item.totalPrice, 0);

  const newQuotation = {
    id: Math.max(...database.quotations.map(q => q.id), 0) + 1,
    supplierId: parseInt(supplierId),
    supplierName: supplier.name,
    items: quotationItems,
    total: total,
    status: 'pending',
    notes: notes || '',
    createdAt: new Date().toISOString(),
    createdBy: 1 // TODO: obtener del token
  };

  database.quotations.push(newQuotation);

  res.status(201).json({
    success: true,
    message: 'Cotización creada exitosamente',
    data: newQuotation
  });
});

// Actualizar estado de cotización
app.put('/api/quotations/:id/status', (req, res) => {
  const { status } = req.body;
  const quotation = database.quotations.find(q => q.id == req.params.id);

  if (!quotation) {
    return res.status(404).json({
      success: false,
      message: 'Cotización no encontrada'
    });
  }

  const validStatuses = ['pending', 'approved', 'rejected', 'completed'];
  if (!validStatuses.includes(status)) {
    return res.status(400).json({
      success: false,
      message: 'Estado inválido'
    });
  }

  quotation.status = status;
  quotation.updatedAt = new Date().toISOString();

  res.json({
    success: true,
    message: 'Estado actualizado',
    data: quotation
  });
});

// ============================================================
// RUTAS - FRONTEND
// ============================================================

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'frontend/public/index.html'));
});

// ============================================================
// ERROR HANDLER
// ============================================================

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Ruta no encontrada',
    path: req.path
  });
});

// ============================================================
// INICIAR SERVIDOR
// ============================================================

function startServer(port) {
  const server = app.listen(port, () => {
    console.log(`
╔═══════════════════════════════════════════════════════════════╗
║                                                               ║
║   ✅ 🏪 EL GALPÓN - SERVIDOR INICIADO                        ║
║                                                               ║
║   Acceso: http://localhost:${port}                               ║
║                                                               ║
╚═══════════════════════════════════════════════════════════════╝

📊 MÓDULOS ACTIVOS:
   ✓ Autenticación (Email + JWT)
   ✓ Dashboard
   ✓ Productos (CRUD)
   ✓ Categorías
   ✓ Proveedores
   ✓ Usuarios (MySQL)
   ✓ Movimientos de Inventario

🗄️ BASE DE DATOS: ${db ? 'MySQL Conectada ✅' : 'Memoria (Fallback) ⚠️'}

👥 USUARIOS DEL SISTEMA:
   samugj22@gmail.com (Administrador)
   manuela.gomez@elgalpon-alcala.com (Administrador)
   carlos.gomez@elgalpon-alcala.com (Administrador)
   sebastian.rodriguez@elgalpon-alcala.com (Empleado)

📍 API Base: http://localhost:${port}/api

═══════════════════════════════════════════════════════════════════
    `);
  });

  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.log(`⚠️ Puerto ${port} en uso, intentando puerto ${port + 1}...`);
      startServer(port + 1);
    } else {
      console.error('Error al iniciar servidor:', err);
    }
  });

  return server;
}

// Inicializar base de datos y luego iniciar servidor
initDatabase().then(() => {
  const server = startServer(PORT);
  module.exports = server;
});

