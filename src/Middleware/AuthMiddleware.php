<?php
namespace App\Middleware;

use App\Core\Request;
use App\Core\Response;
use App\Core\Logger;
use App\Services\AuthService;

/**
 * Middleware de autenticación
 * Valida tokens Bearer y revalida IP para seguridad
 */
class AuthMiddleware
{
    private AuthService $authService;

    public function __construct()
    {
        $this->authService = new AuthService();
    }

    /**
     * Maneja la petición de autenticación
     */
    public function handle(Request $request)
    {
        // Obtiene el token de sesión del header Authorization
        $sessionToken = $request->getBearerToken();

        if (!$sessionToken) {
            Logger::warning('Intento de acceso sin token', [
                'ip' => $_SERVER['REMOTE_ADDR'] ?? 'unknown',
                'uri' => $request->getUri()
            ]);
            return Response::unauthorized('Token de sesión requerido');
        }

        try {
            // Verifica la sesión (incluye revalidación de IP)
            $ipAddress = $_SERVER['REMOTE_ADDR'] ?? '';
            $user = $this->authService->verifySession($sessionToken, $ipAddress);

            if (!$user) {
                Logger::warning('Sesión inválida o expirada', [
                    'ip' => $ipAddress,
                    'token_preview' => substr($sessionToken, 0, 10) . '...'
                ]);
                return Response::unauthorized('Sesión inválida o expirada');
            }

            // Registra acceso exitoso
            Logger::audit(
                $user->getId(),
                'api_access',
                'auth',
                $user->getId(),
                [],
                [],
                $ipAddress
            );

            // Almacena el usuario en la petición para uso posterior
            $request->setUser($user);

            return null; // Continúa con la ejecución

        } catch (\Exception $e) {
            Logger::error('Error en autenticación: ' . $e->getMessage(), [
                'ip' => $_SERVER['REMOTE_ADDR'] ?? 'unknown'
            ]);
            return Response::unauthorized($e->getMessage());
        }
    }
}
