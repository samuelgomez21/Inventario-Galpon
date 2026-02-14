<?php
/**
 * Script para actualizar contraseñas de usuarios de prueba
 * Ejecutar: php scripts/update_passwords.php
 */

require_once __DIR__ . '/../src/Core/Autoloader.php';

use App\Core\Database;
use App\Core\Config;

// Cargar variables de entorno
if (file_exists(__DIR__ . '/../.env')) {
    $env = parse_ini_file(__DIR__ . '/../.env');
    foreach ($env as $key => $value) {
        putenv("$key=$value");
    }
}

$db = Database::getInstance();

// Contraseñas de prueba
$updates = [
    'manuela.gomez@elgalpon-alcala.com' => 'admin123',
    'carlos.gomez@elgalpon-alcala.com' => 'admin123',
    'sebastian.rodriguez@elgalpon-alcala.com' => 'emp123'
];

foreach ($updates as $email => $password) {
    $hashedPassword = password_hash($password, PASSWORD_BCRYPT);

    $db->query(
        'UPDATE users SET password = ? WHERE email = ?',
        [$hashedPassword, $email]
    );

    echo "✓ Actualizada contraseña para: $email\n";
}

echo "\n✓ Todas las contraseñas han sido actualizadas correctamente\n";

