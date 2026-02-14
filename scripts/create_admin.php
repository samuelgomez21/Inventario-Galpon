<?php
/**
 * Script para crear un nuevo usuario administrador
 * EL-Galpon - Sistema de Inventario
 */

require_once __DIR__ . '/../src/Core/Autoloader.php';

use App\Core\Env;
use App\Models\User;
use App\Models\Role;

// Cargar configuración
Env::load();

// Función para leer input del usuario
function readInput($prompt) {
    echo $prompt;
    return trim(fgets(STDIN));
}

try {
    echo "🔧 Crear Usuario Administrador\n";
    echo "===============================\n\n";

    // Solicitar datos del usuario
    $email = readInput("📧 Email del administrador: ");
    $name = readInput("👤 Nombre completo: ");
    $password = readInput("🔐 Contraseña (mínimo 8 caracteres): ");
    $confirmPassword = readInput("🔐 Confirmar contraseña: ");

    // Validaciones básicas
    if (empty($email) || empty($name) || empty($password)) {
        throw new Exception("Todos los campos son obligatorios");
    }

    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        throw new Exception("Email inválido");
    }

    if (strlen($password) < 8) {
        throw new Exception("La contraseña debe tener al menos 8 caracteres");
    }

    if ($password !== $confirmPassword) {
        throw new Exception("Las contraseñas no coinciden");
    }

    // Verificar si el email ya existe
    $existingUser = User::findByEmail($email);
    if ($existingUser) {
        throw new Exception("Ya existe un usuario con ese email");
    }

    // Obtener rol de administrador
    $adminRole = Role::findBySlug('admin');
    if (!$adminRole) {
        throw new Exception("Rol de administrador no encontrado. Ejecuta primero las migraciones.");
    }

    // Crear el usuario
    $user = new User();
    $userId = $user->create($email, $name, $password, $adminRole->getId());

    echo "\n✅ Usuario administrador creado exitosamente!\n";
    echo "📧 Email: {$email}\n";
    echo "👤 Nombre: {$name}\n";
    echo "🆔 ID: {$userId}\n";
    echo "🔰 Rol: Administrador\n\n";
    echo "🎉 El usuario puede acceder al sistema inmediatamente.\n";

} catch (Exception $e) {
    echo "\n❌ Error: " . $e->getMessage() . "\n";
    exit(1);
}
