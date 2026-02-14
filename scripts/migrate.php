<?php
/**
 * Script de migración de base de datos
 * EL-Galpon - Sistema de Inventario
 */

require_once __DIR__ . '/../src/Core/Autoloader.php';

use App\Core\Env;
use App\Core\Config;
use App\Core\Database;

// Cargar configuración
Env::load();

try {
    echo "🚀 Iniciando migración de base de datos...\n\n";

    // Obtener conexión a la base de datos
    $db = Database::getInstance();
    $connection = $db->getConnection();

    // Leer archivo de migración
    $migrationFile = __DIR__ . '/../database/migrations/001_initial_structure.sql';

    if (!file_exists($migrationFile)) {
        throw new Exception("Archivo de migración no encontrado: {$migrationFile}");
    }

    $sql = file_get_contents($migrationFile);

    if (!$sql) {
        throw new Exception("No se pudo leer el archivo de migración");
    }

    echo "📁 Archivo de migración cargado\n";

    // Dividir el SQL en declaraciones individuales
    $statements = array_filter(
        array_map('trim', explode(';', $sql)),
        function($stmt) {
            return !empty($stmt) && !str_starts_with($stmt, '--');
        }
    );

    echo "📋 Ejecutando " . count($statements) . " declaraciones SQL...\n\n";

    // Ejecutar cada declaración
    $connection->beginTransaction();

    foreach ($statements as $index => $statement) {
        if (trim($statement)) {
            echo "⏳ Ejecutando declaración " . ($index + 1) . "...\n";
            $connection->exec($statement);
        }
    }

    $connection->commit();

    echo "\n✅ Migración completada exitosamente!\n";
    echo "📊 Se han creado todas las tablas necesarias\n";
    echo "👤 Usuario administrador creado:\n";
    echo "   📧 Email: admin@elgalpon.com\n";
    echo "   🔐 Contraseña: admin123\n";
    echo "   ⚠️  IMPORTANTE: Cambia la contraseña al primer login\n\n";

    // Verificar que las tablas se crearon correctamente
    $tables = $connection->query("SHOW TABLES")->fetchAll(PDO::FETCH_COLUMN);
    echo "📋 Tablas creadas: " . count($tables) . "\n";
    foreach ($tables as $table) {
        echo "   - {$table}\n";
    }

    echo "\n🎉 Sistema listo para usar!\n";

} catch (Exception $e) {
    if (isset($connection) && $connection->inTransaction()) {
        $connection->rollBack();
    }

    echo "❌ Error durante la migración: " . $e->getMessage() . "\n";
    echo "📍 Ubicación: " . $e->getFile() . ":" . $e->getLine() . "\n";
    exit(1);
}
