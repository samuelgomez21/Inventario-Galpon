-- =============================================
-- EL GALPÓN - DATOS DE INVENTARIO COMPLETO
-- Base de datos: el_galpon
-- Ejecutar en MySQL/phpMyAdmin después de la estructura
-- =============================================

-- =============================================
-- 1. LIMPIAR DATOS EXISTENTES (OPCIONAL)
-- =============================================
-- DELETE FROM quotation_items;
-- DELETE FROM quotations;
-- DELETE FROM inventory_movements;
-- DELETE FROM products;
-- DELETE FROM subcategories;
-- DELETE FROM categories;
-- DELETE FROM suppliers;

-- =============================================
-- 2. PROVEEDORES (Distribuidores Agroveterinarios Reales de Colombia)
-- =============================================

INSERT INTO suppliers (name, email, phone, address, city, contact_person, notes, balance, is_active) VALUES
-- Grandes distribuidores nacionales
('Distribuidora Agropecuaria Nacional S.A.S', 'ventas@distragro.com.co', '(602) 881-5500', 'Carrera 23 #15-45, Zona Industrial', 'Cali', 'Roberto Méndez', 'Distribuidor mayorista de concentrados y medicamentos veterinarios', 0.00, 1),
('Agroveterinaria El Surco Ltda', 'pedidos@elsurco.com.co', '(602) 445-3322', 'Avenida 6N #25-110', 'Cali', 'Patricia Londoño', 'Especialistas en insumos agrícolas y nutrición animal', 0.00, 1),
('Purina Colombia - Nestlé', 'clientes@purina.com.co', '(601) 745-1234', 'Calle 100 #19-54, Oficina 801', 'Bogotá', 'Andrés Gutiérrez', 'Distribuidor oficial Purina - Dog Chow, Cat Chow, Pro Plan', 0.00, 1),
('Gabrica S.A.S', 'ventas@gabrica.com.co', '(604) 311-5500', 'Carrera 43A #14-109, El Poblado', 'Medellín', 'Lucía Restrepo', 'Distribuidor Ringo, Mirringo, MasterDog', 0.00, 1),
('Italcol S.A', 'serviciocliente@italcol.com', '(601) 892-0000', 'Km 1.5 Vía Funza-Siberia', 'Funza', 'Carlos Pineda', 'Fabricante de concentrados Italcol, Supercan, Nutrion', 0.00, 1),
('Bayer Animal Health Colombia', 'animalhealth.co@bayer.com', '(601) 423-4000', 'Carrera 58 #10-76', 'Bogotá', 'María Fernanda Ríos', 'Medicamentos veterinarios - Advantage, Drontal, Baytril', 0.00, 1),
('Zoetis Colombia', 'colombia@zoetis.com', '(601) 744-1000', 'Calle 90 #11-13, Piso 6', 'Bogotá', 'Juan Pablo Vargas', 'Vacunas y medicamentos - Rimadyl, Revolution, Convenia', 0.00, 1),
('Vecol S.A', 'contacto@vecol.com.co', '(601) 262-2222', 'Avenida El Dorado #82-93', 'Bogotá', 'Sandra Milena Ortiz', 'Biológicos y medicamentos veterinarios nacionales', 0.00, 1),
('Laboratorios Chalver', 'ventas@chalver.com.co', '(602) 665-8000', 'Carrera 1 #48-140, Yumbo', 'Yumbo', 'Diego Alejandro Paz', 'Antiparasitarios y vitaminas veterinarias', 0.00, 1),
('Agromilenio S.A.S', 'info@agromilenio.com', '(602) 524-7890', 'Calle 10 #25-34', 'Palmira', 'Héctor Fabio Gómez', 'Insumos agrícolas, fertilizantes y semillas', 0.00, 1),
('Colinagro S.A', 'servicio@colinagro.com.co', '(601) 592-6677', 'Carrera 7 #32-85', 'Bogotá', 'Marcela Duque', 'Fertilizantes y nutrición vegetal', 0.00, 1),
('Pet Shop Mayorista del Valle', 'ventas@petshopvalle.com', '(602) 339-4455', 'Carrera 8 #12-30', 'Tuluá', 'Alejandra Mejía', 'Accesorios, juguetes y artículos para mascotas', 0.00, 1),
('Distribuciones Agropecuarias Eje Cafetero', 'pedidos@agroeje.com', '(606) 742-3300', 'Avenida 30 de Agosto #42-15', 'Pereira', 'Fernando Castro', 'Distribuidor regional de productos agropecuarios', 0.00, 1),
('Almacén Agropecuario La Hacienda', 'lahacienda@agro.com.co', '(602) 224-1155', 'Calle 25 #8-42', 'Cartago', 'Gustavo Adolfo Marín', 'Proveedor local de insumos veterinarios', 0.00, 1),
('MasKotas Premium', 'contacto@maskotaspremium.co', '(604) 448-9900', 'Centro Comercial Premium Plaza, Local 215', 'Medellín', 'Natalia Ospina', 'Alimentos premium y accesorios de alta gama', 0.00, 1);

-- =============================================
-- 3. CATEGORÍAS
-- =============================================

INSERT INTO categories (name, slug, description, icon, color) VALUES
('Alimentos para Perros', 'alimentos-perros', 'Concentrados, snacks y alimentos especializados para perros de todas las edades', '🐕', '#f59e0b'),
('Alimentos para Gatos', 'alimentos-gatos', 'Concentrados y alimentos húmedos para gatos', '🐱', '#8b5cf6'),
('Alimentos para Aves', 'alimentos-aves', 'Concentrados y semillas para aves de corral y ornamentales', '🐔', '#22c55e'),
('Alimentos para Ganado', 'alimentos-ganado', 'Sales mineralizadas, suplementos y concentrados para bovinos', '🐄', '#0ea5e9'),
('Medicamentos Caninos', 'medicamentos-caninos', 'Vacunas, antiparasitarios y tratamientos para perros', '💉', '#ef4444'),
('Medicamentos Felinos', 'medicamentos-felinos', 'Vacunas y tratamientos específicos para gatos', '💊', '#ec4899'),
('Medicamentos Bovinos', 'medicamentos-bovinos', 'Vacunas, antibióticos y tratamientos para ganado', '🏥', '#14b8a6'),
('Antiparasitarios', 'antiparasitarios', 'Desparasitantes internos y externos para todas las especies', '🦠', '#f97316'),
('Fertilizantes', 'fertilizantes', 'Fertilizantes químicos, orgánicos y foliares', '🌱', '#84cc16'),
('Semillas', 'semillas', 'Semillas certificadas para cultivos y pastos', '🌾', '#a3e635'),
('Herramientas Agrícolas', 'herramientas-agricolas', 'Herramientas manuales y equipos para agricultura', '🔧', '#6b7280'),
('Accesorios Mascotas', 'accesorios-mascotas', 'Collares, correas, camas, juguetes y más', '🎾', '#a855f7'),
('Higiene Mascotas', 'higiene-mascotas', 'Shampoos, cepillos y productos de aseo', '🧴', '#06b6d4'),
('Suplementos Vitamínicos', 'suplementos-vitaminicos', 'Vitaminas y minerales para animales', '💪', '#eab308');

-- =============================================
-- 4. SUBCATEGORÍAS
-- =============================================

INSERT INTO subcategories (category_id, name, slug) VALUES
-- Alimentos Perros (1)
(1, 'Cachorro', 'cachorro'),
(1, 'Adulto', 'adulto'),
(1, 'Senior', 'senior'),
(1, 'Razas Pequeñas', 'razas-pequenas'),
(1, 'Razas Grandes', 'razas-grandes'),
-- Alimentos Gatos (2)
(2, 'Gatito', 'gatito'),
(2, 'Adulto', 'adulto'),
(2, 'Esterilizado', 'esterilizado'),
-- Alimentos Aves (3)
(3, 'Ponedoras', 'ponedoras'),
(3, 'Pollos de Engorde', 'pollos-engorde'),
(3, 'Aves Ornamentales', 'aves-ornamentales'),
-- Alimentos Ganado (4)
(4, 'Lechería', 'lecheria'),
(4, 'Engorde', 'engorde'),
(4, 'Sales Mineralizadas', 'sales-mineralizadas'),
-- Medicamentos Caninos (5)
(5, 'Vacunas', 'vacunas'),
(5, 'Antibióticos', 'antibioticos'),
(5, 'Analgésicos', 'analgesicos'),
-- Medicamentos Felinos (6)
(6, 'Vacunas', 'vacunas'),
(6, 'Tratamientos', 'tratamientos'),
-- Medicamentos Bovinos (7)
(7, 'Vacunas', 'vacunas'),
(7, 'Antibióticos', 'antibioticos'),
(7, 'Hormonas', 'hormonas'),
-- Antiparasitarios (8)
(8, 'Internos', 'internos'),
(8, 'Externos', 'externos'),
(8, 'Pipetas', 'pipetas'),
-- Fertilizantes (9)
(9, 'Químicos', 'quimicos'),
(9, 'Orgánicos', 'organicos'),
(9, 'Foliares', 'foliares'),
-- Semillas (10)
(10, 'Pastos', 'pastos'),
(10, 'Hortalizas', 'hortalizas'),
(10, 'Maíz', 'maiz'),
-- Herramientas (11)
(11, 'Manuales', 'manuales'),
(11, 'Fumigación', 'fumigacion'),
-- Accesorios (12)
(12, 'Collares y Correas', 'collares-correas'),
(12, 'Camas y Casas', 'camas-casas'),
(12, 'Juguetes', 'juguetes'),
(12, 'Platos y Comederos', 'platos-comederos'),
-- Higiene (13)
(13, 'Shampoos', 'shampoos'),
(13, 'Cepillos', 'cepillos'),
-- Suplementos (14)
(14, 'Vitaminas', 'vitaminas'),
(14, 'Minerales', 'minerales'),
(14, 'Omega 3-6', 'omega');

-- =============================================
-- 5. PRODUCTOS - ALIMENTOS PARA PERROS
-- =============================================

INSERT INTO products (code, name, description, category_id, subcategory_id, supplier_id, stock, stock_min, purchase_price, sale_price, unit, location) VALUES
-- Dog Chow (Purina) - Proveedor 3
('DOG-001', 'Dog Chow Cachorro 21kg', 'Alimento completo para cachorros de todas las razas con DHA para desarrollo cerebral', 1, 1, 3, 25, 10, 142000, 175000, 'bulto', 'A-1'),
('DOG-002', 'Dog Chow Adulto Razas Medianas/Grandes 21kg', 'Nutrición balanceada para perros adultos de razas medianas y grandes', 1, 2, 3, 30, 12, 138000, 168000, 'bulto', 'A-1'),
('DOG-003', 'Dog Chow Adulto Razas Pequeñas 21kg', 'Croquetas pequeñas especiales para razas pequeñas', 1, 4, 3, 18, 8, 145000, 178000, 'bulto', 'A-1'),
('DOG-004', 'Dog Chow Senior 7+ 8kg', 'Fórmula especial para perros mayores de 7 años', 1, 3, 3, 12, 5, 68000, 85000, 'bulto', 'A-2'),
-- Pedigree (Gabrica)
('PED-001', 'Pedigree Cachorro 17kg', 'Alimento para cachorros con vitamina E y minerales', 1, 1, 4, 20, 8, 125000, 155000, 'bulto', 'A-2'),
('PED-002', 'Pedigree Adulto Carne y Vegetales 17kg', 'Nutrición completa sabor carne y vegetales', 1, 2, 4, 35, 15, 118000, 145000, 'bulto', 'A-2'),
('PED-003', 'Pedigree Adulto Razas Pequeñas 8kg', 'Croquetas pequeñas para razas miniatura', 1, 4, 4, 15, 6, 62000, 78000, 'bulto', 'A-2'),
-- Ringo (Gabrica)
('RIN-001', 'Ringo Premium Adulto 30kg', 'Alimento económico de alta calidad', 1, 2, 4, 40, 20, 95000, 125000, 'bulto', 'A-3'),
('RIN-002', 'Ringo Cachorro 30kg', 'Nutrición para cachorros en crecimiento', 1, 1, 4, 25, 10, 98000, 128000, 'bulto', 'A-3'),
-- Italcol
('ITA-001', 'Supercan Adulto 30kg', 'Concentrado para perros adultos', 1, 2, 5, 50, 25, 82000, 105000, 'bulto', 'A-4'),
('ITA-002', 'Supercan Cachorro 30kg', 'Alimento para cachorros con calcio extra', 1, 1, 5, 30, 15, 88000, 112000, 'bulto', 'A-4'),
('ITA-003', 'Nutrion Adulto Premium 22kg', 'Alimento premium con omega 3 y 6', 1, 2, 5, 22, 10, 110000, 138000, 'bulto', 'A-4'),
-- Pro Plan (Premium)
('PRO-001', 'Pro Plan Adulto Razas Grandes 15kg', 'Nutrición avanzada con proteína de pollo', 1, 5, 3, 10, 5, 185000, 228000, 'bulto', 'A-5'),
('PRO-002', 'Pro Plan Cachorro Razas Medianas 15kg', 'Fórmula con OPTISTART para inmunidad', 1, 1, 3, 8, 4, 195000, 245000, 'bulto', 'A-5'),
('PRO-003', 'Pro Plan Sensitive Skin 13kg', 'Para perros con piel sensible', 1, 2, 3, 6, 3, 210000, 265000, 'bulto', 'A-5'),

-- =============================================
-- 6. PRODUCTOS - ALIMENTOS PARA GATOS
-- =============================================

-- Cat Chow (Purina)
('CAT-001', 'Cat Chow Adulto Pescado 8kg', 'Alimento completo sabor pescado', 2, 7, 3, 20, 8, 78000, 98000, 'bulto', 'B-1'),
('CAT-002', 'Cat Chow Gatitos 8kg', 'Nutrición para gatitos en crecimiento', 2, 6, 3, 15, 6, 82000, 102000, 'bulto', 'B-1'),
('CAT-003', 'Cat Chow Defense Plus 8kg', 'Con sistema de defensa natural', 2, 7, 3, 12, 5, 85000, 108000, 'bulto', 'B-1'),
-- Whiskas (Gabrica)
('WHI-001', 'Whiskas Adulto Carne 10kg', 'Alimento completo sabor carne', 2, 7, 4, 18, 8, 75000, 95000, 'bulto', 'B-2'),
('WHI-002', 'Whiskas Gatitos 10kg', 'Con DHA para desarrollo cerebral', 2, 6, 4, 12, 5, 78000, 98000, 'bulto', 'B-2'),
-- Mirringo (Gabrica)
('MIR-001', 'Mirringo Adulto 8kg', 'Alimento económico para gatos adultos', 2, 7, 4, 25, 10, 52000, 68000, 'bulto', 'B-2'),
('MIR-002', 'Mirringo Gatitos 8kg', 'Para gatitos de 2 a 12 meses', 2, 6, 4, 18, 8, 55000, 72000, 'bulto', 'B-2'),
-- Pro Plan Gatos
('PRO-004', 'Pro Plan Gato Adulto Pollo 7.5kg', 'Nutrición premium para gatos adultos', 2, 7, 3, 8, 4, 165000, 205000, 'bulto', 'B-3'),
('PRO-005', 'Pro Plan Gato Esterilizado 7.5kg', 'Control de peso para gatos esterilizados', 2, 8, 3, 6, 3, 175000, 218000, 'bulto', 'B-3'),

-- =============================================
-- 7. PRODUCTOS - ALIMENTOS PARA AVES
-- =============================================

('AVE-001', 'Concentrado Ponedoras Fase 1 40kg', 'Para gallinas en inicio de postura', 3, 9, 5, 60, 30, 78000, 98000, 'bulto', 'C-1'),
('AVE-002', 'Concentrado Ponedoras Fase 2 40kg', 'Para gallinas en producción', 3, 9, 5, 80, 40, 75000, 95000, 'bulto', 'C-1'),
('AVE-003', 'Concentrado Pollos Engorde Inicio 40kg', 'Inicio para pollos de engorde (1-21 días)', 3, 10, 5, 45, 20, 85000, 105000, 'bulto', 'C-2'),
('AVE-004', 'Concentrado Pollos Engorde Finalización 40kg', 'Finalización para pollos de engorde', 3, 10, 5, 50, 25, 82000, 102000, 'bulto', 'C-2'),
('AVE-005', 'Alpiste Premium 1kg', 'Semilla de alpiste para canarios', 3, 11, 12, 100, 40, 8500, 12000, 'kilo', 'C-3'),
('AVE-006', 'Mezcla para Periquitos 1kg', 'Mezcla de semillas variadas', 3, 11, 12, 80, 30, 7500, 11000, 'kilo', 'C-3'),
('AVE-007', 'Maíz Partido para Aves 40kg', 'Maíz trillado para alimentación', 3, 9, 10, 40, 15, 55000, 72000, 'bulto', 'C-4'),

-- =============================================
-- 8. PRODUCTOS - ALIMENTOS PARA GANADO
-- =============================================

('GAN-001', 'Sal Mineralizada 7% 50kg', 'Sal mineralizada al 7% para ganado de carne', 4, 15, 5, 100, 50, 48000, 62000, 'bulto', 'D-1'),
('GAN-002', 'Sal Mineralizada 12% Lechería 50kg', 'Sal mineralizada para ganado lechero', 4, 12, 5, 80, 40, 58000, 75000, 'bulto', 'D-1'),
('GAN-003', 'Concentrado Lechería 40kg', 'Suplemento para vacas en producción', 4, 12, 1, 45, 20, 68000, 85000, 'bulto', 'D-2'),
('GAN-004', 'Concentrado Engorde Bovino 40kg', 'Para ganado en ceba', 4, 13, 1, 50, 25, 62000, 78000, 'bulto', 'D-2'),
('GAN-005', 'Melaza 20L', 'Melaza para suplementación energética', 4, 13, 10, 30, 10, 28000, 38000, 'caneca', 'D-3'),
('GAN-006', 'Bloque Nutricional Multimineral 25kg', 'Bloque para libre consumo', 4, 15, 1, 25, 10, 45000, 58000, 'bloque', 'D-3'),

-- =============================================
-- 9. PRODUCTOS - MEDICAMENTOS CANINOS
-- =============================================

-- Vacunas
('VAC-001', 'Vacuna Puppy DP (Parvovirus/Distemper)', 'Vacuna para cachorros desde 6 semanas', 5, 16, 7, 50, 20, 18000, 28000, 'dosis', 'E-1'),
('VAC-002', 'Vacuna Séxtuple Canina', 'Protección contra 6 enfermedades', 5, 16, 7, 40, 15, 22000, 35000, 'dosis', 'E-1'),
('VAC-003', 'Vacuna Antirrábica', 'Vacuna contra la rabia', 5, 16, 8, 60, 25, 12000, 20000, 'dosis', 'E-1'),
('VAC-004', 'Vacuna KC (Tos de las Perreras)', 'Bordetella bronchiseptica intranasal', 5, 16, 7, 25, 10, 35000, 52000, 'dosis', 'E-1'),
-- Antibióticos
('ANT-001', 'Enrofloxacina 50mg/ml 100ml', 'Antibiótico de amplio espectro', 5, 17, 6, 30, 10, 45000, 62000, 'frasco', 'E-2'),
('ANT-002', 'Amoxicilina + Ácido Clavulánico 250mg 10 tabs', 'Antibiótico oral', 5, 17, 6, 40, 15, 28000, 42000, 'caja', 'E-2'),
('ANT-003', 'Cefalexina 500mg 20 cápsulas', 'Para infecciones de piel', 5, 17, 9, 35, 12, 32000, 48000, 'caja', 'E-2'),
-- Analgésicos
('ANA-001', 'Meloxicam 0.5mg/ml 30ml', 'Antiinflamatorio no esteroide', 5, 18, 7, 25, 10, 38000, 55000, 'frasco', 'E-3'),
('ANA-002', 'Tramadol 50mg 20 tabs', 'Analgésico para dolor moderado a severo', 5, 18, 9, 20, 8, 42000, 62000, 'caja', 'E-3'),
('ANA-003', 'Carprofeno 100mg 20 tabs', 'Antiinflamatorio para artritis', 5, 18, 7, 15, 6, 85000, 115000, 'caja', 'E-3'),

-- =============================================
-- 10. PRODUCTOS - MEDICAMENTOS FELINOS
-- =============================================

('VAC-005', 'Vacuna Triple Felina', 'Rinotraqueítis, Calicivirus, Panleucopenia', 6, 19, 7, 35, 15, 25000, 38000, 'dosis', 'E-4'),
('VAC-006', 'Vacuna Leucemia Felina', 'Protección contra FeLV', 6, 19, 7, 20, 8, 35000, 52000, 'dosis', 'E-4'),
('VAC-007', 'Vacuna Rabia Felina', 'Vacuna antirrábica para gatos', 6, 19, 8, 30, 12, 12000, 20000, 'dosis', 'E-4'),
('MED-010', 'Metronidazol 250mg 20 tabs', 'Para infecciones gastrointestinales', 6, 20, 9, 25, 10, 18000, 28000, 'caja', 'E-4'),
('MED-011', 'Prednisolona 5mg 30 tabs', 'Corticoide para alergias', 6, 20, 9, 20, 8, 22000, 35000, 'caja', 'E-4'),

-- =============================================
-- 11. PRODUCTOS - MEDICAMENTOS BOVINOS
-- =============================================

('VAC-010', 'Vacuna Fiebre Aftosa 50 dosis', 'Vacuna oficial contra fiebre aftosa', 7, 21, 8, 30, 15, 125000, 158000, 'frasco', 'F-1'),
('VAC-011', 'Vacuna Triple Bovina 10 dosis', 'Carbón, Edema, Septicemia', 7, 21, 8, 25, 10, 45000, 62000, 'frasco', 'F-1'),
('VAC-012', 'Vacuna Brucelosis 5 dosis', 'Para terneras de 3-8 meses', 7, 21, 8, 20, 8, 38000, 52000, 'frasco', 'F-1'),
('ANT-010', 'Oxitetraciclina LA 100ml', 'Antibiótico de larga acción', 7, 22, 9, 35, 15, 28000, 42000, 'frasco', 'F-2'),
('ANT-011', 'Penicilina + Estreptomicina 100ml', 'Antibiótico combinado', 7, 22, 8, 40, 20, 22000, 35000, 'frasco', 'F-2'),
('HOR-001', 'Prostaglandina 10ml', 'Para sincronización de celos', 7, 23, 7, 15, 5, 65000, 88000, 'frasco', 'F-3'),
('HOR-002', 'GnRH 10ml', 'Hormona liberadora de gonadotropina', 7, 23, 7, 12, 5, 78000, 105000, 'frasco', 'F-3'),

-- =============================================
-- 12. PRODUCTOS - ANTIPARASITARIOS
-- =============================================

-- Internos
('PAR-001', 'Ivermectina 1% 500ml', 'Antiparasitario inyectable bovino', 8, 24, 9, 45, 20, 35000, 48000, 'frasco', 'G-1'),
('PAR-002', 'Ivermectina 3.15% 500ml', 'Larga acción para bovinos', 8, 24, 6, 30, 12, 85000, 115000, 'frasco', 'G-1'),
('PAR-003', 'Albendazol 10% 1L', 'Desparasitante oral bovino', 8, 24, 9, 35, 15, 42000, 58000, 'litro', 'G-1'),
('PAR-004', 'Fenbendazol 10% 100ml', 'Desparasitante oral canino', 8, 24, 6, 40, 15, 28000, 42000, 'frasco', 'G-2'),
('PAR-005', 'Praziquantel + Pirantel 10 tabs', 'Desparasitante oral perros', 8, 24, 6, 50, 20, 18000, 28000, 'caja', 'G-2'),
('PAR-006', 'Drontal Plus Perros 4 tabs', 'Triple acción antiparasitaria', 8, 24, 6, 35, 15, 32000, 48000, 'caja', 'G-2'),
-- Externos
('PAR-010', 'Fipronil Spray 250ml', 'Antipulgas y garrapatas spray', 8, 25, 6, 30, 12, 35000, 52000, 'frasco', 'G-3'),
('PAR-011', 'Collar Antipulgas Perro Grande', 'Protección hasta 8 meses', 8, 25, 6, 25, 10, 28000, 42000, 'unidad', 'G-3'),
('PAR-012', 'Collar Antipulgas Gato', 'Protección hasta 8 meses', 8, 25, 6, 20, 8, 25000, 38000, 'unidad', 'G-3'),
-- Pipetas
('PIP-001', 'Advantage Perro 10-25kg', 'Pipeta antipulgas mensual', 8, 26, 6, 40, 15, 32000, 48000, 'pipeta', 'G-4'),
('PIP-002', 'Advantage Perro 4-10kg', 'Pipeta antipulgas mensual', 8, 26, 6, 45, 18, 28000, 42000, 'pipeta', 'G-4'),
('PIP-003', 'Advantage Gato', 'Pipeta antipulgas mensual para gatos', 8, 26, 6, 35, 12, 28000, 42000, 'pipeta', 'G-4'),
('PIP-004', 'Revolution Perro 10-20kg', 'Pipeta completa mensual', 8, 26, 7, 25, 10, 48000, 68000, 'pipeta', 'G-4'),
('PIP-005', 'Frontline Plus Perro L', 'Triple protección mensual', 8, 26, 6, 30, 12, 45000, 65000, 'pipeta', 'G-4'),

-- =============================================
-- 13. PRODUCTOS - FERTILIZANTES
-- =============================================

('FER-001', 'Urea 46% 50kg', 'Fertilizante nitrogenado', 9, 27, 11, 80, 40, 125000, 158000, 'bulto', 'H-1'),
('FER-002', 'Triple 15 (15-15-15) 50kg', 'Fertilizante balanceado NPK', 9, 27, 11, 100, 50, 135000, 168000, 'bulto', 'H-1'),
('FER-003', 'DAP (18-46-0) 50kg', 'Fosfato diamónico', 9, 27, 11, 60, 30, 175000, 218000, 'bulto', 'H-1'),
('FER-004', 'KCL (Cloruro de Potasio) 50kg', 'Fertilizante potásico', 9, 27, 11, 50, 25, 145000, 182000, 'bulto', 'H-2'),
('FER-005', 'Sulfato de Amonio 50kg', 'Nitrógeno y azufre', 9, 27, 11, 45, 20, 85000, 108000, 'bulto', 'H-2'),
('FER-006', 'Cal Dolomita 50kg', 'Corrector de acidez del suelo', 9, 28, 10, 120, 60, 18000, 28000, 'bulto', 'H-3'),
('FER-007', 'Gallinaza Compostada 50kg', 'Abono orgánico', 9, 28, 10, 80, 40, 22000, 35000, 'bulto', 'H-3'),
('FER-008', 'Fertilizante Foliar NPK 1L', 'Aplicación foliar', 9, 29, 11, 40, 15, 28000, 42000, 'litro', 'H-4'),
('FER-009', 'Aminoácidos Foliares 1L', 'Bioestimulante foliar', 9, 29, 11, 35, 12, 45000, 65000, 'litro', 'H-4'),

-- =============================================
-- 14. PRODUCTOS - SEMILLAS
-- =============================================

('SEM-001', 'Semilla Pasto Brachiaria 20kg', 'Brachiaria decumbens', 10, 30, 10, 30, 15, 185000, 235000, 'bulto', 'I-1'),
('SEM-002', 'Semilla Pasto Estrella 5kg', 'Cynodon nlemfuensis', 10, 30, 10, 25, 10, 125000, 165000, 'bolsa', 'I-1'),
('SEM-003', 'Semilla Maíz ICA V-305 20kg', 'Maíz amarillo tradicional', 10, 32, 10, 40, 20, 78000, 98000, 'bolsa', 'I-2'),
('SEM-004', 'Semilla Maíz Híbrido 60.000 sem', 'Maíz híbrido alto rendimiento', 10, 32, 10, 15, 5, 450000, 565000, 'bolsa', 'I-2'),
('SEM-005', 'Semilla Fríjol Cargamanto 20kg', 'Fríjol arbustivo', 10, 31, 10, 20, 8, 145000, 185000, 'bolsa', 'I-3'),
('SEM-006', 'Semilla Tomate Chonto 500 sem', 'Tomate indeterminado', 10, 31, 10, 50, 20, 28000, 42000, 'sobre', 'I-3'),
('SEM-007', 'Semilla Cebolla Cabezona 100g', 'Cebolla de bulbo', 10, 31, 10, 35, 15, 45000, 65000, 'sobre', 'I-3'),

-- =============================================
-- 15. PRODUCTOS - HERRAMIENTAS AGRÍCOLAS
-- =============================================

('HER-001', 'Machete 20" con Funda', 'Machete bellota con funda de cuero', 11, 33, 13, 20, 8, 28000, 42000, 'unidad', 'J-1'),
('HER-002', 'Pala Draga con Cabo', 'Pala para cavar zanjas', 11, 33, 13, 15, 5, 35000, 52000, 'unidad', 'J-1'),
('HER-003', 'Azadón con Cabo', 'Azadón de 2 libras', 11, 33, 13, 18, 6, 32000, 48000, 'unidad', 'J-1'),
('HER-004', 'Tijera Podadora Bypass', 'Para poda de ramas delgadas', 11, 33, 13, 25, 10, 25000, 38000, 'unidad', 'J-2'),
('HER-005', 'Serrucho Podador Curvo', 'Para poda de ramas gruesas', 11, 33, 13, 12, 5, 42000, 58000, 'unidad', 'J-2'),
('HER-006', 'Bomba Fumigadora Manual 20L', 'Fumigadora de espalda manual', 11, 34, 13, 10, 4, 125000, 165000, 'unidad', 'J-3'),
('HER-007', 'Bomba Fumigadora a Motor 25L', 'Fumigadora con motor 2T', 11, 34, 13, 5, 2, 650000, 850000, 'unidad', 'J-3'),
('HER-008', 'Manguera Fumigación 100m', 'Manguera de alta presión', 11, 34, 13, 8, 3, 185000, 245000, 'rollo', 'J-3'),

-- =============================================
-- 16. PRODUCTOS - ACCESORIOS MASCOTAS
-- =============================================

-- Collares y Correas
('ACC-001', 'Collar Nylon Perro Grande', 'Collar ajustable talla L', 12, 35, 12, 40, 15, 12000, 18000, 'unidad', 'K-1'),
('ACC-002', 'Collar Nylon Perro Mediano', 'Collar ajustable talla M', 12, 35, 12, 45, 18, 10000, 15000, 'unidad', 'K-1'),
('ACC-003', 'Collar Cuero Perro', 'Collar de cuero genuino', 12, 35, 12, 20, 8, 25000, 38000, 'unidad', 'K-1'),
('ACC-004', 'Correa Nylon 1.5m', 'Correa estándar para paseo', 12, 35, 12, 50, 20, 15000, 25000, 'unidad', 'K-1'),
('ACC-005', 'Correa Retráctil 5m', 'Correa extensible automática', 12, 35, 12, 25, 10, 45000, 65000, 'unidad', 'K-1'),
('ACC-006', 'Arnés Perro Grande', 'Arnés acolchado talla L', 12, 35, 12, 18, 6, 35000, 52000, 'unidad', 'K-2'),
-- Camas y Casas
('ACC-010', 'Cama Perro Grande 80x60cm', 'Cama acolchada lavable', 12, 36, 12, 12, 4, 65000, 95000, 'unidad', 'K-3'),
('ACC-011', 'Cama Perro Mediano 60x45cm', 'Cama acolchada lavable', 12, 36, 12, 15, 5, 48000, 72000, 'unidad', 'K-3'),
('ACC-012', 'Casa Plástica Perro Grande', 'Casa resistente para exterior', 12, 36, 12, 8, 3, 145000, 195000, 'unidad', 'K-3'),
('ACC-013', 'Cama Gato Iglú', 'Cama tipo iglú para gatos', 12, 36, 12, 15, 5, 55000, 78000, 'unidad', 'K-4'),
-- Juguetes
('ACC-020', 'Pelota Goma Perro', 'Pelota resistente mordisqueo', 12, 37, 12, 60, 25, 8000, 15000, 'unidad', 'K-5'),
('ACC-021', 'Hueso Nylon Mordedor', 'Hueso resistente para morder', 12, 37, 12, 50, 20, 12000, 22000, 'unidad', 'K-5'),
('ACC-022', 'Cuerda Nudos para Perro', 'Juguete de cuerda resistente', 12, 37, 12, 40, 15, 10000, 18000, 'unidad', 'K-5'),
('ACC-023', 'Ratón Peluche Gato', 'Juguete ratón con cascabel', 12, 37, 12, 70, 30, 5000, 10000, 'unidad', 'K-5'),
('ACC-024', 'Caña con Plumas Gato', 'Juguete interactivo', 12, 37, 12, 35, 12, 12000, 22000, 'unidad', 'K-5'),
-- Platos y Comederos
('ACC-030', 'Plato Acero Inoxidable Grande', 'Comedero antideslizante', 12, 38, 12, 35, 12, 18000, 28000, 'unidad', 'K-6'),
('ACC-031', 'Plato Acero Inoxidable Mediano', 'Comedero antideslizante', 12, 38, 12, 40, 15, 12000, 20000, 'unidad', 'K-6'),
('ACC-032', 'Comedero Doble Perro', 'Comedero y bebedero doble', 12, 38, 12, 20, 8, 28000, 42000, 'unidad', 'K-6'),
('ACC-033', 'Bebedero Tipo Fuente Gato', 'Fuente de agua automática', 12, 38, 15, 10, 4, 85000, 125000, 'unidad', 'K-6'),
('ACC-034', 'Dispensador Alimento Automático', 'Comedero automático programable', 12, 38, 15, 8, 3, 145000, 198000, 'unidad', 'K-6'),

-- =============================================
-- 17. PRODUCTOS - HIGIENE MASCOTAS
-- =============================================

-- Shampoos
('HIG-001', 'Shampoo Perros Antipulgas 500ml', 'Shampoo medicado antipulgas', 13, 39, 12, 40, 15, 18000, 28000, 'frasco', 'L-1'),
('HIG-002', 'Shampoo Perros Avena 500ml', 'Para pieles sensibles', 13, 39, 12, 35, 12, 22000, 35000, 'frasco', 'L-1'),
('HIG-003', 'Shampoo Perros Pelo Blanco 500ml', 'Blanqueador y brillo', 13, 39, 12, 25, 10, 25000, 38000, 'frasco', 'L-1'),
('HIG-004', 'Shampoo Gatos 300ml', 'Fórmula suave para gatos', 13, 39, 12, 30, 12, 20000, 32000, 'frasco', 'L-1'),
('HIG-005', 'Acondicionador Perros 500ml', 'Desenredante y brillo', 13, 39, 12, 25, 10, 25000, 38000, 'frasco', 'L-2'),
('HIG-006', 'Colonia Perros 120ml', 'Fragancia duradera', 13, 39, 12, 30, 12, 18000, 28000, 'frasco', 'L-2'),
-- Cepillos y Peines
('HIG-010', 'Cepillo Cardas Grande', 'Para pelaje largo', 13, 40, 12, 25, 10, 15000, 25000, 'unidad', 'L-3'),
('HIG-011', 'Cepillo Cardas Pequeño', 'Para razas pequeñas', 13, 40, 12, 30, 12, 12000, 20000, 'unidad', 'L-3'),
('HIG-012', 'Peine Deslanador', 'Remueve pelo muerto', 13, 40, 12, 20, 8, 22000, 35000, 'unidad', 'L-3'),
('HIG-013', 'Cortauñas Perro Grande', 'Con guarda de seguridad', 13, 40, 12, 25, 10, 18000, 28000, 'unidad', 'L-3'),
('HIG-014', 'Cortauñas Gato', 'Tamaño pequeño', 13, 40, 12, 30, 12, 12000, 20000, 'unidad', 'L-3'),
('HIG-015', 'Cepillo Dental Perro Set', 'Kit limpieza dental', 13, 40, 12, 20, 8, 15000, 25000, 'set', 'L-4'),

-- =============================================
-- 18. PRODUCTOS - SUPLEMENTOS VITAMÍNICOS
-- =============================================

-- Vitaminas
('VIT-001', 'Vitaminas AD3E Inyectable 100ml', 'Complejo vitamínico bovino', 14, 41, 9, 40, 15, 28000, 42000, 'frasco', 'M-1'),
('VIT-002', 'Vitaminas B Complex 100ml', 'Complejo B inyectable', 14, 41, 9, 35, 12, 32000, 48000, 'frasco', 'M-1'),
('VIT-003', 'Vitaminas Perro 60 tabs', 'Multivitamínico diario', 14, 41, 12, 45, 18, 35000, 52000, 'frasco', 'M-2'),
('VIT-004', 'Vitaminas Gato 60 tabs', 'Multivitamínico felino', 14, 41, 12, 35, 12, 32000, 48000, 'frasco', 'M-2'),
('VIT-005', 'Calcio + Vitamina D Perros 100 tabs', 'Para huesos fuertes', 14, 41, 12, 30, 10, 38000, 55000, 'frasco', 'M-2'),
-- Minerales
('MIN-001', 'Hierro Dextrano Inyectable 100ml', 'Prevención anemia lechones', 14, 42, 9, 25, 10, 35000, 52000, 'frasco', 'M-3'),
('MIN-002', 'Calcio Oral Bovino 500ml', 'Prevención fiebre de leche', 14, 42, 9, 20, 8, 42000, 62000, 'frasco', 'M-3'),
('MIN-003', 'Selenio + Vitamina E 100ml', 'Para reproducción', 14, 42, 9, 30, 12, 48000, 68000, 'frasco', 'M-3'),
-- Omega
('OME-001', 'Omega 3-6 Perros 120ml', 'Para piel y pelaje brillante', 14, 43, 12, 40, 15, 38000, 55000, 'frasco', 'M-4'),
('OME-002', 'Omega 3-6 Gatos 60ml', 'Aceite de pescado felino', 14, 43, 12, 30, 12, 32000, 48000, 'frasco', 'M-4'),
('OME-003', 'Suplemento Articulaciones Perro 60 tabs', 'Glucosamina y condroitina', 14, 43, 15, 25, 10, 65000, 92000, 'frasco', 'M-4');

-- =============================================
-- FIN DE LAS CONSULTAS DE INVENTARIO
-- =============================================

-- Verificar totales
SELECT 'RESUMEN DE DATOS INSERTADOS' as '';
SELECT 'Proveedores' as Tabla, COUNT(*) as Cantidad FROM suppliers;
SELECT 'Categorías' as Tabla, COUNT(*) as Cantidad FROM categories;
SELECT 'Subcategorías' as Tabla, COUNT(*) as Cantidad FROM subcategories;
SELECT 'Productos' as Tabla, COUNT(*) as Cantidad FROM products;

