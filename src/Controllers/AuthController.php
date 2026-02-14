<?php
namespace App\Controllers;

use App\Core\Request;
use App\Core\Response;
use App\Services\AuthService;
use App\Services\ValidationService;
use App\Models\AuditLog;
use App\Middleware\CsrfMiddleware;

/**
 * Controlador de autenticación
 */
class AuthController
{
    private AuthService $authService;
    private ValidationService $validator;

    public function __construct()
    {
        $this->authService = new AuthService();
        $this->validator = new ValidationService();
    }

    /**
     * Envía token de login por email
     * POST /api/auth/login
     */
    public function login(Request $request): Response
    {
        $data = $request->all();

        // Validación
        $isValid = $this->validator->validate($data, [
            'email' => 'required|email',
            'password' => 'required'
        ]);

        if (!$isValid) {
            return Response::validationError($this->validator->getErrorsFlat());
        }

        try {
            $success = $this->authService->sendLoginToken(
                $data['email'],
                $data['password'],
                $request->getClientIp()
            );

            if ($success) {
                // Registra auditoría
                AuditLog::log(
                    0, // Usuario anónimo
                    'login_attempt',
                    'auth',
                    null,
                    $request->getClientIp(),
                    "Token enviado a: {$data['email']}"
                );

                return Response::success(
                    null,
                    'Se ha enviado un código de verificación a tu email'
                );
            } else {
                return Response::error('Error al enviar el email');
            }
        } catch (\Exception $e) {
            return Response::error($e->getMessage());
        }
    }

    /**
     * Verifica token y crea sesión
     * POST /api/auth/verify
     */
    public function verify(Request $request): Response
    {
        $data = $request->all();

        // Validación
        $isValid = $this->validator->validate($data, [
            'token' => 'required',
            'email' => 'required|email'
        ]);

        if (!$isValid) {
            return Response::validationError($this->validator->getErrorsFlat());
        }

        try {
            $sessionData = $this->authService->verifyLoginToken(
                $data['token'],
                $data['email'],
                $request->getClientIp(),
                $_SERVER['HTTP_USER_AGENT'] ?? 'Unknown'
            );

            if ($sessionData) {
                // Registra auditoría
                AuditLog::log(
                    $sessionData['user']['id'],
                    'login_success',
                    'auth',
                    null,
                    $request->getClientIp(),
                    'Login exitoso'
                );

                return Response::success($sessionData, 'Login exitoso');
            } else {
                return Response::error('Token inválido o expirado');
            }
        } catch (\Exception $e) {
            // Registra auditoría del intento fallido
            AuditLog::log(
                0,
                'login_failed',
                'auth',
                null,
                $request->getClientIp(),
                "Login fallido: {$e->getMessage()}"
            );

            return Response::error($e->getMessage());
        }
    }

    /**
     * Obtiene información del usuario actual
     * GET /api/auth/me
     */
    public function me(Request $request): Response
    {
        $user = $_SESSION['current_user'] ?? null;

        if (!$user) {
            return Response::unauthorized('No autenticado');
        }

        return Response::success($user->toArray());
    }

    /**
     * Cierra sesión
     * POST /api/auth/logout
     */
    public function logout(Request $request): Response
    {
        $sessionToken = $request->getBearerToken();

        if (!$sessionToken) {
            return Response::error('Token de sesión requerido');
        }

        $user = $_SESSION['current_user'] ?? null;

        $success = $this->authService->logout($sessionToken);

        if ($success && $user) {
            // Registra auditoría
            AuditLog::log(
                $user->getId(),
                'logout',
                'auth',
                null,
                $request->getClientIp(),
                'Logout exitoso'
            );
        }

        // Limpia la sesión
        unset($_SESSION['current_user']);

        return Response::success(null, 'Logout exitoso');
    }

    /**
     * Cierra todas las sesiones del usuario
     * POST /api/auth/logout-all
     */
    public function logoutAll(Request $request): Response
    {
        $user = $_SESSION['current_user'] ?? null;

        if (!$user) {
            return Response::unauthorized('No autenticado');
        }

        $this->authService->logoutAll($user->getId());

        // Registra auditoría
        AuditLog::log(
            $user->getId(),
            'logout_all',
            'auth',
            null,
            $request->getClientIp(),
            'Logout de todas las sesiones'
        );

        // Limpia la sesión actual
        unset($_SESSION['current_user']);

        return Response::success(null, 'Todas las sesiones cerradas exitosamente');
    }

    /**
     * Obtiene token CSRF
     * GET /api/auth/csrf
     */
    public function csrf(Request $request): Response
    {
        $token = CsrfMiddleware::generateToken();

        return Response::success(['csrf_token' => $token]);
    }

    /**
     * Solicita reset de contraseña
     * POST /api/auth/forgot-password
     */
    public function forgotPassword(Request $request): Response
    {
        $data = $request->all();

        // Validación
        $isValid = $this->validator->validate($data, [
            'email' => 'required|email'
        ]);

        if (!$isValid) {
            return Response::validationError($this->validator->getErrorsFlat());
        }

        try {
            $success = $this->authService->sendPasswordReset($data['email']);

            if ($success) {
                // Registra auditoría
                AuditLog::log(
                    0,
                    'password_reset_request',
                    'auth',
                    null,
                    $request->getClientIp(),
                    "Reset solicitado para: {$data['email']}"
                );

                return Response::success(
                    null,
                    'Se ha enviado un enlace de recuperación a tu email'
                );
            } else {
                return Response::error('Error al enviar el email');
            }
        } catch (\Exception $e) {
            return Response::error($e->getMessage());
        }
    }

    /**
     * Resetea la contraseña
     * POST /api/auth/reset-password
     */
    public function resetPassword(Request $request): Response
    {
        $data = $request->all();

        // Validación
        $isValid = $this->validator->validate($data, [
            'token' => 'required',
            'password' => 'required|min:8',
            'password_confirmation' => 'required'
        ]);

        if (!$isValid) {
            return Response::validationError($this->validator->getErrorsFlat());
        }

        // Verifica que las contraseñas coincidan
        if ($data['password'] !== $data['password_confirmation']) {
            return Response::validationError(['password' => 'Las contraseñas no coinciden']);
        }

        try {
            $success = $this->authService->resetPassword($data['token'], $data['password']);

            if ($success) {
                // Registra auditoría
                AuditLog::log(
                    0,
                    'password_reset_success',
                    'auth',
                    null,
                    $request->getClientIp(),
                    'Contraseña reseteada exitosamente'
                );

                return Response::success(null, 'Contraseña actualizada exitosamente');
            } else {
                return Response::error('Error al resetear la contraseña');
            }
        } catch (\Exception $e) {
            return Response::error($e->getMessage());
        }
    }
}
