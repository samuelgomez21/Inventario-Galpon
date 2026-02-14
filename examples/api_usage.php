<?php
/**
 * Ejemplo de uso de la API de EL-Galpon
 * Muestra cómo interactuar con el sistema de autenticación
 */

// Configuración de la API
$apiUrl = 'http://localhost:8000/api/v1';
$email = 'admin@elgalpon.com';

echo "🚀 Ejemplo de uso de la API EL-Galpon\n";
echo "=====================================\n\n";

/**
 * Función helper para hacer peticiones HTTP
 */
function makeRequest($url, $method = 'GET', $data = null, $headers = []) {
    $ch = curl_init();

    curl_setopt_array($ch, [
        CURLOPT_URL => $url,
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_CUSTOMREQUEST => $method,
        CURLOPT_HTTPHEADER => array_merge([
            'Content-Type: application/json',
            'Accept: application/json'
        ], $headers),
        CURLOPT_SSL_VERIFYPEER => false
    ]);

    if ($data) {
        curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($data));
    }

    $response = curl_exec($ch);
    $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);

    return [
        'status' => $httpCode,
        'body' => json_decode($response, true)
    ];
}

try {
    // 1. Verificar salud del sistema
    echo "1️⃣ Verificando salud del sistema...\n";
    $health = makeRequest("$apiUrl/health");
    if ($health['status'] === 200) {
        echo "   ✅ Sistema funcionando correctamente\n";
        echo "   📊 Versión: " . $health['body']['data']['version'] . "\n\n";
    } else {
        throw new Exception("Sistema no disponible");
    }

    // 2. Solicitar login
    echo "2️⃣ Solicitando login para: $email\n";
    $login = makeRequest("$apiUrl/auth/login", 'POST', ['email' => $email]);

    if ($login['status'] === 200) {
        echo "   ✅ " . $login['body']['message'] . "\n\n";
    } else {
        throw new Exception($login['body']['message'] ?? 'Error en login');
    }

    // 3. Solicitar token al usuario
    echo "3️⃣ Revisa tu email y ingresa el código de verificación:\n";
    echo "📧 Token: ";
    $token = trim(fgets(STDIN));

    // 4. Verificar token
    echo "\n4️⃣ Verificando token...\n";
    $verify = makeRequest("$apiUrl/auth/verify", 'POST', [
        'email' => $email,
        'token' => $token
    ]);

    if ($verify['status'] !== 200) {
        throw new Exception($verify['body']['message'] ?? 'Token inválido');
    }

    $sessionToken = $verify['body']['data']['session_token'];
    $user = $verify['body']['data']['user'];

    echo "   ✅ Login exitoso!\n";
    echo "   👤 Usuario: " . $user['name'] . "\n";
    echo "   🔰 Rol: " . $user['role']['name'] . "\n\n";

    // 5. Obtener información del usuario
    echo "5️⃣ Obteniendo información del perfil...\n";
    $me = makeRequest("$apiUrl/auth/me", 'GET', null, [
        "Authorization: Bearer $sessionToken"
    ]);

    if ($me['status'] === 200) {
        echo "   ✅ Perfil obtenido\n";
        echo "   📧 Email: " . $me['body']['data']['email'] . "\n";
        echo "   📱 Permisos: " . count($me['body']['data']['permissions']) . "\n\n";
    }

    // 6. Listar roles (si tiene permisos)
    echo "6️⃣ Intentando listar roles...\n";
    $roles = makeRequest("$apiUrl/roles", 'GET', null, [
        "Authorization: Bearer $sessionToken"
    ]);

    if ($roles['status'] === 200) {
        echo "   ✅ Roles obtenidos: " . count($roles['body']['data']) . "\n";
        foreach ($roles['body']['data'] as $role) {
            echo "   - " . $role['name'] . " (" . count($role['permissions']) . " permisos)\n";
        }
    } else {
        echo "   ❌ Sin permisos para ver roles\n";
    }

    echo "\n7️⃣ Cerrando sesión...\n";
    $logout = makeRequest("$apiUrl/auth/logout", 'POST', null, [
        "Authorization: Bearer $sessionToken"
    ]);

    if ($logout['status'] === 200) {
        echo "   ✅ Sesión cerrada exitosamente\n";
    }

    echo "\n🎉 Ejemplo completado exitosamente!\n";
    echo "💡 El sistema de autenticación funciona correctamente.\n\n";

} catch (Exception $e) {
    echo "❌ Error: " . $e->getMessage() . "\n";
    exit(1);
}
