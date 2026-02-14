-- =============================================
-- EL GALPÓN - DATOS DE INVENTARIO
-- Usar INSERT IGNORE para evitar duplicados
-- =============================================

-- =============================================
-- 1. PROVEEDORES
-- =============================================

INSERT IGNORE INTO suppliers (name, email, phone, address, city, contact_person, notes, balance, is_active) VALUES
('Distribuidora Agropecuaria Nacional S.A.S', 'ventas@distragro.com.co', '(602) 881-5500', 'Carrera 23 #15-45, Zona Industrial', 'Cali', 'Roberto Méndez', 'Distribuidor mayorista de concentrados', 0.00, 1),
('Agroveterinaria El Surco Ltda', 'pedidos@elsurco.com.co', '(602) 445-3322', 'Avenida 6N #25-110', 'Cali', 'Patricia Londoño', 'Insumos agrícolas y nutrición animal', 0.00, 1),
('Purina Colombia - Nestlé', 'clientes@purina.com.co', '(601) 745-1234', 'Calle 100 #19-54', 'Bogotá', 'Andrés Gutiérrez', 'Dog Chow, Cat Chow, Pro Plan', 0.00, 1),
('Gabrica S.A.S', 'ventas@gabrica.com.co', '(604) 311-5500', 'Carrera 43A #14-109', 'Medellín', 'Lucía Restrepo', 'Ringo, Mirringo, Pedigree', 0.00, 1),
('Italcol S.A', 'serviciocliente@italcol.com', '(601) 892-0000', 'Km 1.5 Vía Funza-Siberia', 'Funza', 'Carlos Pineda', 'Supercan, Nutrion', 0.00, 1),
('Bayer Animal Health Colombia', 'animalhealth.co@bayer.com', '(601) 423-4000', 'Carrera 58 #10-76', 'Bogotá', 'María Fernanda Ríos', 'Advantage, Drontal, Baytril', 0.00, 1),
('Zoetis Colombia', 'colombia@zoetis.com', '(601) 744-1000', 'Calle 90 #11-13', 'Bogotá', 'Juan Pablo Vargas', 'Vacunas y medicamentos', 0.00, 1),
('Vecol S.A', 'contacto@vecol.com.co', '(601) 262-2222', 'Avenida El Dorado #82-93', 'Bogotá', 'Sandra Milena Ortiz', 'Biológicos veterinarios', 0.00, 1),
('Laboratorios Chalver', 'ventas@chalver.com.co', '(602) 665-8000', 'Carrera 1 #48-140', 'Yumbo', 'Diego Alejandro Paz', 'Antiparasitarios y vitaminas', 0.00, 1),
('Agromilenio S.A.S', 'info@agromilenio.com', '(602) 524-7890', 'Calle 10 #25-34', 'Palmira', 'Héctor Fabio Gómez', 'Fertilizantes y semillas', 0.00, 1),
('Colinagro S.A', 'servicio@colinagro.com.co', '(601) 592-6677', 'Carrera 7 #32-85', 'Bogotá', 'Marcela Duque', 'Fertilizantes', 0.00, 1),
('Pet Shop Mayorista del Valle', 'ventas@petshopvalle.com', '(602) 339-4455', 'Carrera 8 #12-30', 'Tuluá', 'Alejandra Mejía', 'Accesorios mascotas', 0.00, 1),
('Distribuciones Eje Cafetero', 'pedidos@agroeje.com', '(606) 742-3300', 'Avenida 30 de Agosto #42-15', 'Pereira', 'Fernando Castro', 'Productos agropecuarios', 0.00, 1),
('Almacén La Hacienda', 'lahacienda@agro.com.co', '(602) 224-1155', 'Calle 25 #8-42', 'Cartago', 'Gustavo Adolfo Marín', 'Proveedor local', 0.00, 1),
('MasKotas Premium', 'contacto@maskotaspremium.co', '(604) 448-9900', 'Centro Comercial Premium Plaza', 'Medellín', 'Natalia Ospina', 'Productos premium', 0.00, 1);

-- =============================================
-- 2. CATEGORÍAS (usar REPLACE para actualizar si existe)
-- =============================================

INSERT INTO categories (name, slug, description, icon, color) VALUES
('Alimentos Perros', 'alimentos-perros', 'Concentrados para perros', '🐕', '#f59e0b'),
('Alimentos Gatos', 'alimentos-gatos', 'Concentrados para gatos', '🐱', '#8b5cf6'),
('Alimentos Aves', 'alimentos-aves', 'Concentrados para aves', '🐔', '#22c55e'),
('Alimentos Ganado', 'alimentos-ganado', 'Sales y concentrados bovinos', '🐄', '#0ea5e9'),
('Medicamentos Caninos', 'medicamentos-caninos', 'Vacunas y tratamientos perros', '💉', '#ef4444'),
('Medicamentos Felinos', 'medicamentos-felinos', 'Vacunas y tratamientos gatos', '💊', '#ec4899'),
('Medicamentos Bovinos', 'medicamentos-bovinos', 'Vacunas y antibióticos ganado', '🏥', '#14b8a6'),
('Antiparasitarios', 'antiparasitarios', 'Desparasitantes todas las especies', '🦠', '#f97316'),
('Fertilizantes', 'fertilizantes', 'Fertilizantes químicos y orgánicos', '🌱', '#84cc16'),
('Semillas', 'semillas', 'Semillas certificadas', '🌾', '#a3e635'),
('Herramientas', 'herramientas', 'Herramientas agrícolas', '🔧', '#6b7280'),
('Accesorios', 'accesorios', 'Accesorios para mascotas', '🎾', '#a855f7'),
('Higiene', 'higiene', 'Productos de aseo mascotas', '🧴', '#06b6d4'),
('Suplementos', 'suplementos', 'Vitaminas y minerales', '💪', '#eab308')
ON DUPLICATE KEY UPDATE name=VALUES(name), description=VALUES(description);

-- =============================================
-- 3. PRODUCTOS
-- =============================================

-- Obtener IDs de categorías y proveedores
SET @cat_perros = (SELECT id FROM categories WHERE slug = 'alimentos-perros' LIMIT 1);
SET @cat_gatos = (SELECT id FROM categories WHERE slug = 'alimentos-gatos' LIMIT 1);
SET @cat_aves = (SELECT id FROM categories WHERE slug = 'alimentos-aves' LIMIT 1);
SET @cat_ganado = (SELECT id FROM categories WHERE slug = 'alimentos-ganado' LIMIT 1);
SET @cat_med_can = (SELECT id FROM categories WHERE slug = 'medicamentos-caninos' LIMIT 1);
SET @cat_med_fel = (SELECT id FROM categories WHERE slug = 'medicamentos-felinos' LIMIT 1);
SET @cat_med_bov = (SELECT id FROM categories WHERE slug = 'medicamentos-bovinos' LIMIT 1);
SET @cat_antipar = (SELECT id FROM categories WHERE slug = 'antiparasitarios' LIMIT 1);
SET @cat_fertil = (SELECT id FROM categories WHERE slug = 'fertilizantes' LIMIT 1);
SET @cat_semillas = (SELECT id FROM categories WHERE slug = 'semillas' LIMIT 1);
SET @cat_herram = (SELECT id FROM categories WHERE slug = 'herramientas' LIMIT 1);
SET @cat_acces = (SELECT id FROM categories WHERE slug = 'accesorios' LIMIT 1);
SET @cat_higiene = (SELECT id FROM categories WHERE slug = 'higiene' LIMIT 1);
SET @cat_suplem = (SELECT id FROM categories WHERE slug = 'suplementos' LIMIT 1);

-- Si las categorías no existen, usar IDs por defecto
SET @cat_perros = IFNULL(@cat_perros, 1);
SET @cat_gatos = IFNULL(@cat_gatos, 2);
SET @cat_aves = IFNULL(@cat_aves, 3);
SET @cat_ganado = IFNULL(@cat_ganado, 4);
SET @cat_med_can = IFNULL(@cat_med_can, 5);
SET @cat_med_fel = IFNULL(@cat_med_fel, 6);
SET @cat_med_bov = IFNULL(@cat_med_bov, 7);
SET @cat_antipar = IFNULL(@cat_antipar, 8);
SET @cat_fertil = IFNULL(@cat_fertil, 9);
SET @cat_semillas = IFNULL(@cat_semillas, 10);
SET @cat_herram = IFNULL(@cat_herram, 11);
SET @cat_acces = IFNULL(@cat_acces, 12);
SET @cat_higiene = IFNULL(@cat_higiene, 13);
SET @cat_suplem = IFNULL(@cat_suplem, 14);

-- ALIMENTOS PARA PERROS
INSERT IGNORE INTO products (code, name, description, category_id, supplier_id, stock, stock_min, purchase_price, sale_price, unit, location) VALUES
('DOG-001', 'Dog Chow Cachorro 21kg', 'Alimento para cachorros con DHA', @cat_perros, 3, 25, 10, 142000, 175000, 'bulto', 'A-1'),
('DOG-002', 'Dog Chow Adulto 21kg', 'Nutrición para perros adultos', @cat_perros, 3, 30, 12, 138000, 168000, 'bulto', 'A-1'),
('DOG-003', 'Dog Chow Razas Pequeñas 21kg', 'Croquetas pequeñas', @cat_perros, 3, 18, 8, 145000, 178000, 'bulto', 'A-1'),
('DOG-004', 'Dog Chow Senior 8kg', 'Para perros mayores 7+', @cat_perros, 3, 12, 5, 68000, 85000, 'bulto', 'A-2'),
('PED-001', 'Pedigree Cachorro 17kg', 'Con vitamina E y minerales', @cat_perros, 4, 20, 8, 125000, 155000, 'bulto', 'A-2'),
('PED-002', 'Pedigree Adulto 17kg', 'Sabor carne y vegetales', @cat_perros, 4, 35, 15, 118000, 145000, 'bulto', 'A-2'),
('PED-003', 'Pedigree Razas Pequeñas 8kg', 'Croquetas miniatura', @cat_perros, 4, 15, 6, 62000, 78000, 'bulto', 'A-2'),
('RIN-001', 'Ringo Premium Adulto 30kg', 'Alimento económico calidad', @cat_perros, 4, 40, 20, 95000, 125000, 'bulto', 'A-3'),
('RIN-002', 'Ringo Cachorro 30kg', 'Para cachorros en crecimiento', @cat_perros, 4, 25, 10, 98000, 128000, 'bulto', 'A-3'),
('ITA-001', 'Supercan Adulto 30kg', 'Concentrado adultos', @cat_perros, 5, 50, 25, 82000, 105000, 'bulto', 'A-4'),
('ITA-002', 'Supercan Cachorro 30kg', 'Con calcio extra', @cat_perros, 5, 30, 15, 88000, 112000, 'bulto', 'A-4'),
('ITA-003', 'Nutrion Premium 22kg', 'Con omega 3 y 6', @cat_perros, 5, 22, 10, 110000, 138000, 'bulto', 'A-4'),
('PRO-001', 'Pro Plan Razas Grandes 15kg', 'Nutrición premium', @cat_perros, 3, 10, 5, 185000, 228000, 'bulto', 'A-5'),
('PRO-002', 'Pro Plan Cachorro 15kg', 'Con OPTISTART', @cat_perros, 3, 8, 4, 195000, 245000, 'bulto', 'A-5'),
('PRO-003', 'Pro Plan Sensitive 13kg', 'Piel sensible', @cat_perros, 3, 6, 3, 210000, 265000, 'bulto', 'A-5');

-- ALIMENTOS PARA GATOS
INSERT IGNORE INTO products (code, name, description, category_id, supplier_id, stock, stock_min, purchase_price, sale_price, unit, location) VALUES
('CAT-001', 'Cat Chow Adulto Pescado 8kg', 'Sabor pescado', @cat_gatos, 3, 20, 8, 78000, 98000, 'bulto', 'B-1'),
('CAT-002', 'Cat Chow Gatitos 8kg', 'Para gatitos', @cat_gatos, 3, 15, 6, 82000, 102000, 'bulto', 'B-1'),
('CAT-003', 'Cat Chow Defense Plus 8kg', 'Sistema de defensa', @cat_gatos, 3, 12, 5, 85000, 108000, 'bulto', 'B-1'),
('WHI-001', 'Whiskas Adulto Carne 10kg', 'Sabor carne', @cat_gatos, 4, 18, 8, 75000, 95000, 'bulto', 'B-2'),
('WHI-002', 'Whiskas Gatitos 10kg', 'Con DHA', @cat_gatos, 4, 12, 5, 78000, 98000, 'bulto', 'B-2'),
('MIR-001', 'Mirringo Adulto 8kg', 'Económico adultos', @cat_gatos, 4, 25, 10, 52000, 68000, 'bulto', 'B-2'),
('MIR-002', 'Mirringo Gatitos 8kg', 'De 2 a 12 meses', @cat_gatos, 4, 18, 8, 55000, 72000, 'bulto', 'B-2'),
('PRO-004', 'Pro Plan Gato Adulto 7.5kg', 'Premium pollo', @cat_gatos, 3, 8, 4, 165000, 205000, 'bulto', 'B-3'),
('PRO-005', 'Pro Plan Esterilizado 7.5kg', 'Control peso', @cat_gatos, 3, 6, 3, 175000, 218000, 'bulto', 'B-3');

-- ALIMENTOS PARA AVES
INSERT IGNORE INTO products (code, name, description, category_id, supplier_id, stock, stock_min, purchase_price, sale_price, unit, location) VALUES
('AVE-001', 'Concentrado Ponedoras Fase 1 40kg', 'Inicio postura', @cat_aves, 5, 60, 30, 78000, 98000, 'bulto', 'C-1'),
('AVE-002', 'Concentrado Ponedoras Fase 2 40kg', 'Producción', @cat_aves, 5, 80, 40, 75000, 95000, 'bulto', 'C-1'),
('AVE-003', 'Pollos Engorde Inicio 40kg', 'Inicio 1-21 días', @cat_aves, 5, 45, 20, 85000, 105000, 'bulto', 'C-2'),
('AVE-004', 'Pollos Engorde Final 40kg', 'Finalización', @cat_aves, 5, 50, 25, 82000, 102000, 'bulto', 'C-2'),
('AVE-005', 'Alpiste Premium 1kg', 'Para canarios', @cat_aves, 12, 100, 40, 8500, 12000, 'kilo', 'C-3'),
('AVE-006', 'Mezcla Periquitos 1kg', 'Semillas variadas', @cat_aves, 12, 80, 30, 7500, 11000, 'kilo', 'C-3'),
('AVE-007', 'Maíz Partido Aves 40kg', 'Maíz trillado', @cat_aves, 10, 40, 15, 55000, 72000, 'bulto', 'C-4');

-- ALIMENTOS PARA GANADO
INSERT IGNORE INTO products (code, name, description, category_id, supplier_id, stock, stock_min, purchase_price, sale_price, unit, location) VALUES
('GAN-001', 'Sal Mineralizada 7% 50kg', 'Ganado de carne', @cat_ganado, 5, 100, 50, 48000, 62000, 'bulto', 'D-1'),
('GAN-002', 'Sal Mineralizada 12% 50kg', 'Ganado lechero', @cat_ganado, 5, 80, 40, 58000, 75000, 'bulto', 'D-1'),
('GAN-003', 'Concentrado Lechería 40kg', 'Vacas producción', @cat_ganado, 1, 45, 20, 68000, 85000, 'bulto', 'D-2'),
('GAN-004', 'Concentrado Engorde 40kg', 'Ganado ceba', @cat_ganado, 1, 50, 25, 62000, 78000, 'bulto', 'D-2'),
('GAN-005', 'Melaza 20L', 'Suplemento energético', @cat_ganado, 10, 30, 10, 28000, 38000, 'caneca', 'D-3'),
('GAN-006', 'Bloque Multimineral 25kg', 'Libre consumo', @cat_ganado, 1, 25, 10, 45000, 58000, 'bloque', 'D-3');

-- MEDICAMENTOS CANINOS
INSERT IGNORE INTO products (code, name, description, category_id, supplier_id, stock, stock_min, purchase_price, sale_price, unit, location) VALUES
('VAC-001', 'Vacuna Puppy DP', 'Parvovirus/Distemper', @cat_med_can, 7, 50, 20, 18000, 28000, 'dosis', 'E-1'),
('VAC-002', 'Vacuna Séxtuple Canina', '6 enfermedades', @cat_med_can, 7, 40, 15, 22000, 35000, 'dosis', 'E-1'),
('VAC-003', 'Vacuna Antirrábica', 'Contra rabia', @cat_med_can, 8, 60, 25, 12000, 20000, 'dosis', 'E-1'),
('VAC-004', 'Vacuna KC Tos Perreras', 'Bordetella intranasal', @cat_med_can, 7, 25, 10, 35000, 52000, 'dosis', 'E-1'),
('ANT-001', 'Enrofloxacina 50mg/ml 100ml', 'Antibiótico amplio', @cat_med_can, 6, 30, 10, 45000, 62000, 'frasco', 'E-2'),
('ANT-002', 'Amoxicilina 250mg 10 tabs', 'Antibiótico oral', @cat_med_can, 6, 40, 15, 28000, 42000, 'caja', 'E-2'),
('ANT-003', 'Cefalexina 500mg 20 caps', 'Infecciones piel', @cat_med_can, 9, 35, 12, 32000, 48000, 'caja', 'E-2'),
('ANA-001', 'Meloxicam 0.5mg/ml 30ml', 'Antiinflamatorio', @cat_med_can, 7, 25, 10, 38000, 55000, 'frasco', 'E-3'),
('ANA-002', 'Tramadol 50mg 20 tabs', 'Analgésico', @cat_med_can, 9, 20, 8, 42000, 62000, 'caja', 'E-3'),
('ANA-003', 'Carprofeno 100mg 20 tabs', 'Antiinflamatorio artritis', @cat_med_can, 7, 15, 6, 85000, 115000, 'caja', 'E-3');

-- MEDICAMENTOS FELINOS
INSERT IGNORE INTO products (code, name, description, category_id, supplier_id, stock, stock_min, purchase_price, sale_price, unit, location) VALUES
('VAC-005', 'Vacuna Triple Felina', 'Rinotraqueítis/Calici/Pan', @cat_med_fel, 7, 35, 15, 25000, 38000, 'dosis', 'E-4'),
('VAC-006', 'Vacuna Leucemia Felina', 'Protección FeLV', @cat_med_fel, 7, 20, 8, 35000, 52000, 'dosis', 'E-4'),
('VAC-007', 'Vacuna Rabia Felina', 'Antirrábica gatos', @cat_med_fel, 8, 30, 12, 12000, 20000, 'dosis', 'E-4'),
('MED-010', 'Metronidazol 250mg 20 tabs', 'Gastrointestinal', @cat_med_fel, 9, 25, 10, 18000, 28000, 'caja', 'E-4'),
('MED-011', 'Prednisolona 5mg 30 tabs', 'Corticoide alergias', @cat_med_fel, 9, 20, 8, 22000, 35000, 'caja', 'E-4');

-- MEDICAMENTOS BOVINOS
INSERT IGNORE INTO products (code, name, description, category_id, supplier_id, stock, stock_min, purchase_price, sale_price, unit, location) VALUES
('VAC-010', 'Vacuna Fiebre Aftosa 50 dosis', 'Oficial ICA', @cat_med_bov, 8, 30, 15, 125000, 158000, 'frasco', 'F-1'),
('VAC-011', 'Vacuna Triple Bovina 10 dosis', 'Carbón/Edema/Septicemia', @cat_med_bov, 8, 25, 10, 45000, 62000, 'frasco', 'F-1'),
('VAC-012', 'Vacuna Brucelosis 5 dosis', 'Terneras 3-8 meses', @cat_med_bov, 8, 20, 8, 38000, 52000, 'frasco', 'F-1'),
('ANT-010', 'Oxitetraciclina LA 100ml', 'Larga acción', @cat_med_bov, 9, 35, 15, 28000, 42000, 'frasco', 'F-2'),
('ANT-011', 'Penicilina Estreptomicina 100ml', 'Combinado', @cat_med_bov, 8, 40, 20, 22000, 35000, 'frasco', 'F-2'),
('HOR-001', 'Prostaglandina 10ml', 'Sincronización celos', @cat_med_bov, 7, 15, 5, 65000, 88000, 'frasco', 'F-3'),
('HOR-002', 'GnRH 10ml', 'Hormona liberadora', @cat_med_bov, 7, 12, 5, 78000, 105000, 'frasco', 'F-3');

-- ANTIPARASITARIOS
INSERT IGNORE INTO products (code, name, description, category_id, supplier_id, stock, stock_min, purchase_price, sale_price, unit, location) VALUES
('PAR-001', 'Ivermectina 1% 500ml', 'Inyectable bovino', @cat_antipar, 9, 45, 20, 35000, 48000, 'frasco', 'G-1'),
('PAR-002', 'Ivermectina 3.15% 500ml', 'Larga acción', @cat_antipar, 6, 30, 12, 85000, 115000, 'frasco', 'G-1'),
('PAR-003', 'Albendazol 10% 1L', 'Oral bovino', @cat_antipar, 9, 35, 15, 42000, 58000, 'litro', 'G-1'),
('PAR-004', 'Fenbendazol 10% 100ml', 'Oral canino', @cat_antipar, 6, 40, 15, 28000, 42000, 'frasco', 'G-2'),
('PAR-005', 'Praziquantel Pirantel 10 tabs', 'Desparasitante perros', @cat_antipar, 6, 50, 20, 18000, 28000, 'caja', 'G-2'),
('PAR-006', 'Drontal Plus 4 tabs', 'Triple acción', @cat_antipar, 6, 35, 15, 32000, 48000, 'caja', 'G-2'),
('PAR-010', 'Fipronil Spray 250ml', 'Antipulgas spray', @cat_antipar, 6, 30, 12, 35000, 52000, 'frasco', 'G-3'),
('PAR-011', 'Collar Antipulgas Perro Grande', '8 meses protección', @cat_antipar, 6, 25, 10, 28000, 42000, 'unidad', 'G-3'),
('PAR-012', 'Collar Antipulgas Gato', '8 meses protección', @cat_antipar, 6, 20, 8, 25000, 38000, 'unidad', 'G-3'),
('PIP-001', 'Advantage Perro 10-25kg', 'Pipeta mensual', @cat_antipar, 6, 40, 15, 32000, 48000, 'pipeta', 'G-4'),
('PIP-002', 'Advantage Perro 4-10kg', 'Pipeta mensual', @cat_antipar, 6, 45, 18, 28000, 42000, 'pipeta', 'G-4'),
('PIP-003', 'Advantage Gato', 'Pipeta mensual gatos', @cat_antipar, 6, 35, 12, 28000, 42000, 'pipeta', 'G-4'),
('PIP-004', 'Revolution Perro 10-20kg', 'Pipeta completa', @cat_antipar, 7, 25, 10, 48000, 68000, 'pipeta', 'G-4'),
('PIP-005', 'Frontline Plus Perro L', 'Triple protección', @cat_antipar, 6, 30, 12, 45000, 65000, 'pipeta', 'G-4');

-- FERTILIZANTES
INSERT IGNORE INTO products (code, name, description, category_id, supplier_id, stock, stock_min, purchase_price, sale_price, unit, location) VALUES
('FER-001', 'Urea 46% 50kg', 'Nitrogenado', @cat_fertil, 11, 80, 40, 125000, 158000, 'bulto', 'H-1'),
('FER-002', 'Triple 15 (15-15-15) 50kg', 'NPK balanceado', @cat_fertil, 11, 100, 50, 135000, 168000, 'bulto', 'H-1'),
('FER-003', 'DAP (18-46-0) 50kg', 'Fosfato diamónico', @cat_fertil, 11, 60, 30, 175000, 218000, 'bulto', 'H-1'),
('FER-004', 'KCL Cloruro Potasio 50kg', 'Potásico', @cat_fertil, 11, 50, 25, 145000, 182000, 'bulto', 'H-2'),
('FER-005', 'Sulfato de Amonio 50kg', 'Nitrógeno y azufre', @cat_fertil, 11, 45, 20, 85000, 108000, 'bulto', 'H-2'),
('FER-006', 'Cal Dolomita 50kg', 'Corrector acidez', @cat_fertil, 10, 120, 60, 18000, 28000, 'bulto', 'H-3'),
('FER-007', 'Gallinaza Compostada 50kg', 'Abono orgánico', @cat_fertil, 10, 80, 40, 22000, 35000, 'bulto', 'H-3'),
('FER-008', 'Fertilizante Foliar NPK 1L', 'Aplicación foliar', @cat_fertil, 11, 40, 15, 28000, 42000, 'litro', 'H-4'),
('FER-009', 'Aminoácidos Foliares 1L', 'Bioestimulante', @cat_fertil, 11, 35, 12, 45000, 65000, 'litro', 'H-4');

-- SEMILLAS
INSERT IGNORE INTO products (code, name, description, category_id, supplier_id, stock, stock_min, purchase_price, sale_price, unit, location) VALUES
('SEM-001', 'Semilla Pasto Brachiaria 20kg', 'Brachiaria decumbens', @cat_semillas, 10, 30, 15, 185000, 235000, 'bulto', 'I-1'),
('SEM-002', 'Semilla Pasto Estrella 5kg', 'Cynodon nlemfuensis', @cat_semillas, 10, 25, 10, 125000, 165000, 'bolsa', 'I-1'),
('SEM-003', 'Semilla Maíz ICA V-305 20kg', 'Amarillo tradicional', @cat_semillas, 10, 40, 20, 78000, 98000, 'bolsa', 'I-2'),
('SEM-004', 'Semilla Maíz Híbrido 60.000 sem', 'Alto rendimiento', @cat_semillas, 10, 15, 5, 450000, 565000, 'bolsa', 'I-2'),
('SEM-005', 'Semilla Fríjol Cargamanto 20kg', 'Arbustivo', @cat_semillas, 10, 20, 8, 145000, 185000, 'bolsa', 'I-3'),
('SEM-006', 'Semilla Tomate Chonto 500 sem', 'Indeterminado', @cat_semillas, 10, 50, 20, 28000, 42000, 'sobre', 'I-3'),
('SEM-007', 'Semilla Cebolla Cabezona 100g', 'De bulbo', @cat_semillas, 10, 35, 15, 45000, 65000, 'sobre', 'I-3');

-- HERRAMIENTAS
INSERT IGNORE INTO products (code, name, description, category_id, supplier_id, stock, stock_min, purchase_price, sale_price, unit, location) VALUES
('HER-001', 'Machete 20 con Funda', 'Bellota con funda', @cat_herram, 13, 20, 8, 28000, 42000, 'unidad', 'J-1'),
('HER-002', 'Pala Draga con Cabo', 'Para zanjas', @cat_herram, 13, 15, 5, 35000, 52000, 'unidad', 'J-1'),
('HER-003', 'Azadón con Cabo', '2 libras', @cat_herram, 13, 18, 6, 32000, 48000, 'unidad', 'J-1'),
('HER-004', 'Tijera Podadora Bypass', 'Ramas delgadas', @cat_herram, 13, 25, 10, 25000, 38000, 'unidad', 'J-2'),
('HER-005', 'Serrucho Podador Curvo', 'Ramas gruesas', @cat_herram, 13, 12, 5, 42000, 58000, 'unidad', 'J-2'),
('HER-006', 'Bomba Fumigadora Manual 20L', 'Espalda manual', @cat_herram, 13, 10, 4, 125000, 165000, 'unidad', 'J-3'),
('HER-007', 'Bomba Fumigadora Motor 25L', 'Motor 2T', @cat_herram, 13, 5, 2, 650000, 850000, 'unidad', 'J-3'),
('HER-008', 'Manguera Fumigación 100m', 'Alta presión', @cat_herram, 13, 8, 3, 185000, 245000, 'rollo', 'J-3');

-- ACCESORIOS
INSERT IGNORE INTO products (code, name, description, category_id, supplier_id, stock, stock_min, purchase_price, sale_price, unit, location) VALUES
('ACC-001', 'Collar Nylon Perro Grande', 'Ajustable talla L', @cat_acces, 12, 40, 15, 12000, 18000, 'unidad', 'K-1'),
('ACC-002', 'Collar Nylon Perro Mediano', 'Ajustable talla M', @cat_acces, 12, 45, 18, 10000, 15000, 'unidad', 'K-1'),
('ACC-003', 'Collar Cuero Perro', 'Cuero genuino', @cat_acces, 12, 20, 8, 25000, 38000, 'unidad', 'K-1'),
('ACC-004', 'Correa Nylon 1.5m', 'Estándar paseo', @cat_acces, 12, 50, 20, 15000, 25000, 'unidad', 'K-1'),
('ACC-005', 'Correa Retráctil 5m', 'Extensible', @cat_acces, 12, 25, 10, 45000, 65000, 'unidad', 'K-1'),
('ACC-006', 'Arnés Perro Grande', 'Acolchado L', @cat_acces, 12, 18, 6, 35000, 52000, 'unidad', 'K-2'),
('ACC-010', 'Cama Perro Grande 80x60', 'Acolchada lavable', @cat_acces, 12, 12, 4, 65000, 95000, 'unidad', 'K-3'),
('ACC-011', 'Cama Perro Mediano 60x45', 'Acolchada lavable', @cat_acces, 12, 15, 5, 48000, 72000, 'unidad', 'K-3'),
('ACC-012', 'Casa Plástica Perro Grande', 'Resistente exterior', @cat_acces, 12, 8, 3, 145000, 195000, 'unidad', 'K-3'),
('ACC-013', 'Cama Gato Iglú', 'Tipo iglú', @cat_acces, 12, 15, 5, 55000, 78000, 'unidad', 'K-4'),
('ACC-020', 'Pelota Goma Perro', 'Resistente', @cat_acces, 12, 60, 25, 8000, 15000, 'unidad', 'K-5'),
('ACC-021', 'Hueso Nylon Mordedor', 'Resistente morder', @cat_acces, 12, 50, 20, 12000, 22000, 'unidad', 'K-5'),
('ACC-022', 'Cuerda Nudos Perro', 'Cuerda resistente', @cat_acces, 12, 40, 15, 10000, 18000, 'unidad', 'K-5'),
('ACC-023', 'Ratón Peluche Gato', 'Con cascabel', @cat_acces, 12, 70, 30, 5000, 10000, 'unidad', 'K-5'),
('ACC-024', 'Caña Plumas Gato', 'Interactivo', @cat_acces, 12, 35, 12, 12000, 22000, 'unidad', 'K-5'),
('ACC-030', 'Plato Acero Grande', 'Antideslizante', @cat_acces, 12, 35, 12, 18000, 28000, 'unidad', 'K-6'),
('ACC-031', 'Plato Acero Mediano', 'Antideslizante', @cat_acces, 12, 40, 15, 12000, 20000, 'unidad', 'K-6'),
('ACC-032', 'Comedero Doble Perro', 'Comedero y bebedero', @cat_acces, 12, 20, 8, 28000, 42000, 'unidad', 'K-6'),
('ACC-033', 'Bebedero Fuente Gato', 'Automática', @cat_acces, 15, 10, 4, 85000, 125000, 'unidad', 'K-6'),
('ACC-034', 'Dispensador Alimento Auto', 'Programable', @cat_acces, 15, 8, 3, 145000, 198000, 'unidad', 'K-6');

-- HIGIENE
INSERT IGNORE INTO products (code, name, description, category_id, supplier_id, stock, stock_min, purchase_price, sale_price, unit, location) VALUES
('HIG-001', 'Shampoo Antipulgas 500ml', 'Medicado', @cat_higiene, 12, 40, 15, 18000, 28000, 'frasco', 'L-1'),
('HIG-002', 'Shampoo Avena 500ml', 'Pieles sensibles', @cat_higiene, 12, 35, 12, 22000, 35000, 'frasco', 'L-1'),
('HIG-003', 'Shampoo Pelo Blanco 500ml', 'Blanqueador', @cat_higiene, 12, 25, 10, 25000, 38000, 'frasco', 'L-1'),
('HIG-004', 'Shampoo Gatos 300ml', 'Fórmula suave', @cat_higiene, 12, 30, 12, 20000, 32000, 'frasco', 'L-1'),
('HIG-005', 'Acondicionador Perros 500ml', 'Desenredante', @cat_higiene, 12, 25, 10, 25000, 38000, 'frasco', 'L-2'),
('HIG-006', 'Colonia Perros 120ml', 'Fragancia duradera', @cat_higiene, 12, 30, 12, 18000, 28000, 'frasco', 'L-2'),
('HIG-010', 'Cepillo Cardas Grande', 'Pelaje largo', @cat_higiene, 12, 25, 10, 15000, 25000, 'unidad', 'L-3'),
('HIG-011', 'Cepillo Cardas Pequeño', 'Razas pequeñas', @cat_higiene, 12, 30, 12, 12000, 20000, 'unidad', 'L-3'),
('HIG-012', 'Peine Deslanador', 'Pelo muerto', @cat_higiene, 12, 20, 8, 22000, 35000, 'unidad', 'L-3'),
('HIG-013', 'Cortauñas Perro Grande', 'Con guarda', @cat_higiene, 12, 25, 10, 18000, 28000, 'unidad', 'L-3'),
('HIG-014', 'Cortauñas Gato', 'Tamaño pequeño', @cat_higiene, 12, 30, 12, 12000, 20000, 'unidad', 'L-3'),
('HIG-015', 'Cepillo Dental Set', 'Kit limpieza', @cat_higiene, 12, 20, 8, 15000, 25000, 'set', 'L-4');

-- SUPLEMENTOS
INSERT IGNORE INTO products (code, name, description, category_id, supplier_id, stock, stock_min, purchase_price, sale_price, unit, location) VALUES
('VIT-001', 'Vitaminas AD3E Inyect 100ml', 'Bovino', @cat_suplem, 9, 40, 15, 28000, 42000, 'frasco', 'M-1'),
('VIT-002', 'Vitaminas B Complex 100ml', 'Inyectable', @cat_suplem, 9, 35, 12, 32000, 48000, 'frasco', 'M-1'),
('VIT-003', 'Vitaminas Perro 60 tabs', 'Multivitamínico', @cat_suplem, 12, 45, 18, 35000, 52000, 'frasco', 'M-2'),
('VIT-004', 'Vitaminas Gato 60 tabs', 'Multivitamínico', @cat_suplem, 12, 35, 12, 32000, 48000, 'frasco', 'M-2'),
('VIT-005', 'Calcio Vitamina D 100 tabs', 'Huesos fuertes', @cat_suplem, 12, 30, 10, 38000, 55000, 'frasco', 'M-2'),
('MIN-001', 'Hierro Dextrano 100ml', 'Anemia lechones', @cat_suplem, 9, 25, 10, 35000, 52000, 'frasco', 'M-3'),
('MIN-002', 'Calcio Oral Bovino 500ml', 'Fiebre de leche', @cat_suplem, 9, 20, 8, 42000, 62000, 'frasco', 'M-3'),
('MIN-003', 'Selenio Vitamina E 100ml', 'Reproducción', @cat_suplem, 9, 30, 12, 48000, 68000, 'frasco', 'M-3'),
('OME-001', 'Omega 3-6 Perros 120ml', 'Piel y pelaje', @cat_suplem, 12, 40, 15, 38000, 55000, 'frasco', 'M-4'),
('OME-002', 'Omega 3-6 Gatos 60ml', 'Aceite pescado', @cat_suplem, 12, 30, 12, 32000, 48000, 'frasco', 'M-4'),
('OME-003', 'Suplemento Articular 60 tabs', 'Glucosamina', @cat_suplem, 15, 25, 10, 65000, 92000, 'frasco', 'M-4');

-- =============================================
-- VERIFICACIÓN FINAL
-- =============================================
SELECT 'DATOS INSERTADOS CORRECTAMENTE' AS resultado;
SELECT 'Proveedores' AS tabla, COUNT(*) AS cantidad FROM suppliers;
SELECT 'Categorías' AS tabla, COUNT(*) AS cantidad FROM categories;
SELECT 'Productos' AS tabla, COUNT(*) AS cantidad FROM products;

