<?php
namespace App\Middleware;

use App\Core\Request;
use App\Core\Response;

/**
 * Middleware CSRF de protección
 * Usa hash_equals() para prevenir timing attacks
 */
class CsrfMiddleware
{
    /**
     * Maneja la protección CSRF
     */
    public function handle(Request $request)
    {
        // Solo valida CSRF en métodos que modifican datos
        $method = $request->getMethod();
        if (!in_array($method, ['POST', 'PUT', 'PATCH', 'DELETE'])) {
            return null;
        }

        // Obtiene el token del header o del body
        $token = $request->getHeader('X-CSRF-Token')
                 || $request->input('_csrf_token')
                 || '';

        if (!$token) {
            return Response::error('Token CSRF requerido', 403);
        }

        // Verifica el token usando hash_equals para evitar timing attacks
        $sessionToken = $_SESSION['csrf_token'] ?? null;

        if (!$sessionToken || !hash_equals($token, $sessionToken)) {
            return Response::error('Token CSRF inválido', 403);
        }

        return null;
    }

    /**
     * Genera un token CSRF seguro
     */
    public static function generateToken(): string
    {
        if (session_status() === PHP_SESSION_NONE) {
            session_start();
        }

        if (!isset($_SESSION['csrf_token'])) {
            $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
        }

        return $_SESSION['csrf_token'];
    }

    /**
     * Valida un token CSRF
     */
    public static function validateToken(string $token): bool
    {
        if (session_status() === PHP_SESSION_NONE) {
            session_start();
        }

        $sessionToken = $_SESSION['csrf_token'] ?? null;

        return $sessionToken && hash_equals($token, $sessionToken);
    }

    /**
     * Regenera el token CSRF (después de login)
     */
    public static function regenerateToken(): string
    {
        if (session_status() === PHP_SESSION_NONE) {
            session_start();
        }

        unset($_SESSION['csrf_token']);
        return self::generateToken();
    }
}
