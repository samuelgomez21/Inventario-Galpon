<?php
/**
 * Configuración general de la aplicación
 * EL-Galpon - Sistema de Inventario
 */

return [
    'name' => 'EL-Galpon',
    'version' => '1.0.0',
    'env' => getenv('APP_ENV') ?: 'development',
    'debug' => getenv('APP_DEBUG') ?: true,
    'url' => getenv('APP_URL') ?: 'http://localhost:8000',
    'timezone' => 'America/Managua',

    // Configuración de seguridad
    'security' => [
        'token_expiry_minutes' => 15, // Token de email expira en 15 minutos
        'session_expiry_hours' => 24, // Sesión expira en 24 horas
        'max_login_attempts' => 5,
        'lockout_minutes' => 30,
        'password_min_length' => 8,
    ],

    // Configuración de CORS para React
    'cors' => [
        'allowed_origins' => ['http://localhost:3000', 'http://localhost:5173'],
        'allowed_methods' => ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
        'allowed_headers' => ['Content-Type', 'Authorization', 'X-CSRF-Token'],
        'allow_credentials' => true,
    ]
];

