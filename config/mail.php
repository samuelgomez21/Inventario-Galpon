<?php
/**
 * Configuración de correo electrónico
 * EL-Galpon - Sistema de Inventario
 */

return [
    'driver' => getenv('MAIL_DRIVER') ?: 'smtp',
    'host' => getenv('MAIL_HOST') ?: 'smtp.gmail.com',
    'port' => getenv('MAIL_PORT') ?: 587,
    'username' => getenv('MAIL_USERNAME') ?: '',
    'password' => getenv('MAIL_PASSWORD') ?: '',
    'encryption' => getenv('MAIL_ENCRYPTION') ?: 'tls',
    'from' => [
        'address' => getenv('MAIL_FROM_ADDRESS') ?: 'noreply@elgalpon.com',
        'name' => getenv('MAIL_FROM_NAME') ?: 'EL-Galpon Sistema'
    ],
    'debug' => getenv('MAIL_DEBUG') ?: false,
];

