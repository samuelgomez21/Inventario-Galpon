<?php
namespace App\Services;

use App\Models\User;
use App\Models\AuthToken;
use App\Models\UserSession;
use App\Core\Config;
use App\Core\Request;
use App\Core\Database;

/**
 * Servicio de autenticación
 */
class AuthService
{
    private EmailService $emailService;

    public function __construct()
    {
        $this->emailService = new EmailService();
    }

    /**
     * Envía un email con token de verificación para login
     * Implementa rate limiting para prevenir fuerza bruta
     */
    public function sendLoginToken(string $email, string $password, string $ipAddress = ''): bool
    {
        if (!$ipAddress) {
            $ipAddress = $_SERVER['REMOTE_ADDR'] ?? '';
        }

        // Implementa rate limiting - máximo 5 intentos en 30 minutos
        $this->checkRateLimit($email, $ipAddress, 'login_attempt', 5, 1800);

        // Verifica si el usuario existe
        $user = User::findByEmail($email);
        if (!$user) {
            // Registra intento fallido para rate limiting
            $this->recordFailedAttempt($email, $ipAddress, 'login_attempt');
            throw new \Exception('Usuario no encontrado');
        }

        // Valida la contraseña
        if (!password_verify($password, $user->getPassword())) {
            $this->recordFailedAttempt($email, $ipAddress, 'login_attempt');
            throw new \Exception('Contraseña incorrecta');
        }

        // Valida que el usuario esté activo
        if (!$user->isActive()) {
            $this->recordFailedAttempt($email, $ipAddress, 'login_attempt');
            throw new \Exception('Usuario inactivo');
        }

        // Genera un token con vinculación IP/User-Agent
        $userAgent = $_SERVER['HTTP_USER_AGENT'] ?? 'Unknown';
        $token = AuthToken::generate(
            $user->getId(),
            'login_verification',
            15,
            ['ip' => $ipAddress, 'user_agent' => $userAgent]
        );

        // Prepara el link de verificación
        $appUrl = Config::get('app.url');
        $link = "{$appUrl}/auth/verify?token={$token}&email={$email}";

        // Envía el email
        return $this->emailService->sendVerificationToken(
            $user->getEmail(),
            $user->getName(),
            substr($token, 0, 6), // Muestra solo los primeros 6 caracteres
            $link
        );
    }

    /**
     * Verifica rate limiting para prevenir fuerza bruta
     */
    private function checkRateLimit(string $email, string $ip, string $type, int $maxAttempts, int $timeWindow): void
    {
        $db = Database::getInstance();

        $sql = "SELECT COUNT(*) as count FROM audit_logs 
                WHERE (email = ? OR ip_address = ?) 
                AND action = ? 
                AND created_at > DATE_SUB(NOW(), INTERVAL ? SECOND)";

        $result = $db->fetch($sql, [$email, $ip, $type, $timeWindow]);

        if ($result && $result['count'] >= $maxAttempts) {
            throw new \Exception('Demasiados intentos. Intenta más tarde.');
        }
    }

    /**
     * Registra intentos fallidos para auditoría y rate limiting
     */
    private function recordFailedAttempt(string $email, string $ip, string $type): void
    {
        $db = Database::getInstance();
        $db->insert('audit_logs', [
            'email' => $email,
            'ip_address' => $ip,
            'action' => $type,
            'status' => 'failed',
            'created_at' => date('Y-m-d H:i:s')
        ]);
    }

    /**
     * Verifica el token de login y crea una sesión
     * Valida que IP y User-Agent coincidan
     */
    public function verifyLoginToken(string $token, string $email, string $ipAddress, string $userAgent): ?array
    {
        // Busca y valida el token
        $authToken = AuthToken::validate($token);
        if (!$authToken) {
            $this->recordFailedAttempt($email, $ipAddress, 'verify_token_attempt');
            throw new \Exception('Token inválido o expirado');
        }

        // Verifica que sea un token de login
        if ($authToken->getType() !== 'login_verification') {
            $this->recordFailedAttempt($email, $ipAddress, 'verify_token_attempt');
            throw new \Exception('Token inválido para esta operación');
        }

        // Busca el usuario
        $user = User::findByEmail($email);
        if (!$user || $user->getId() !== $authToken->getUserId()) {
            $this->recordFailedAttempt($email, $ipAddress, 'verify_token_attempt');
            throw new \Exception('Email no coincide con el token');
        }

        // Valida que el usuario esté activo
        if (!$user->isActive()) {
            $this->recordFailedAttempt($email, $ipAddress, 'verify_token_attempt');
            throw new \Exception('Usuario inactivo');
        }

        // Valida vinculación de IP y User-Agent
        $tokenData = $authToken->getMetadata();
        if ($tokenData && isset($tokenData['ip']) && $tokenData['ip'] !== $ipAddress) {
            throw new \Exception('IP no coincide. Token puede haber sido comprometido.');
        }
        if ($tokenData && isset($tokenData['user_agent']) && $tokenData['user_agent'] !== $userAgent) {
            throw new \Exception('Navegador no coincide. Token puede haber sido comprometido.');
        }

        // Marca el token como utilizado
        $authToken->markAsUsed();

        // Crea una sesión
        $sessionToken = UserSession::create($user->getId(), $ipAddress, $userAgent);

        // Actualiza último login
        $user->updateLastLogin();

        // Obtiene permisos del usuario
        $permissions = $user->getPermissions();

        // Retorna datos de la sesión
        return [
            'session_token' => $sessionToken,
            'user' => [
                'id' => $user->getId(),
                'name' => $user->getName(),
                'email' => $user->getEmail(),
                'role' => $user->getRole()->getSlug(),
                'role_name' => $user->getRole()->getName(),
                'permissions' => $permissions
            ],
            'expires_in' => 24 * 60 * 60 // 24 horas en segundos
        ];
    }

    /**
     * Verifica una sesión activa y revalida IP
     */
    public function verifySession(string $sessionToken, string $ipAddress = ''): ?User
    {
        if (!$ipAddress) {
            $ipAddress = $_SERVER['REMOTE_ADDR'] ?? '';
        }

        $session = UserSession::validate($sessionToken);

        if (!$session) {
            return null;
        }

        // Revalida la IP (previene session hijacking)
        if ($session->getIpAddress() !== $ipAddress) {
            // Invalida la sesión por seguridad
            $session->invalidate();
            throw new \Exception('Sesión comprometida: IP no coincide');
        }

        // Actualiza la actividad
        $session->updateActivity();

        // Retorna el usuario
        $user = User::findById($session->getUserId());
        return $user && $user->isActive() ? $user : null;
    }

    /**
     * Cierra una sesión
     */
    public function logout(string $sessionToken): bool
    {
        $session = UserSession::validate($sessionToken);

        if (!$session) {
            return false;
        }

        $session->logout();
        return true;
    }

    /**
     * Cierra todas las sesiones de un usuario
     */
    public function logoutAll(int $userId): void
    {
        UserSession::logoutAllSessions($userId);
    }

    /**
     * Registra un nuevo usuario (solo para admin)
     */
    public function registerUser(string $email, string $name, string $password, int $roleId): int
    {
        // Valida que el email no exista
        $existing = User::findByEmail($email);
        if ($existing) {
            throw new \Exception('El email ya está registrado');
        }

        // Valida la contraseña
        $appConfig = Config::load('app');
        $minLength = $appConfig['security']['password_min_length'];

        if (strlen($password) < $minLength) {
            throw new \Exception("La contraseña debe tener al menos {$minLength} caracteres");
        }

        // Crea el usuario
        $user = new User();
        return $user->create($email, $name, $password, $roleId);
    }

    /**
     * Envía un email de recuperación de contraseña
     */
    public function sendPasswordReset(string $email): bool
    {
        $user = User::findByEmail($email);
        if (!$user) {
            throw new \Exception('Usuario no encontrado');
        }

        // Invalida tokens anteriores de reset
        AuthToken::invalidateAllForUser($user->getId(), 'password_reset');

        // Genera nuevo token
        $token = AuthToken::generate($user->getId(), 'password_reset', 30);

        // Prepara el link
        $appUrl = Config::get('app.url');
        $link = "{$appUrl}/auth/reset-password?token={$token}";

        // Envía el email
        return $this->emailService->sendPasswordReset(
            $user->getEmail(),
            $user->getName(),
            substr($token, 0, 6),
            $link
        );
    }

    /**
     * Verifica y procesa reset de contraseña
     */
    public function resetPassword(string $token, string $newPassword): bool
    {
        // Valida el token
        $authToken = AuthToken::validate($token);
        if (!$authToken || $authToken->getType() !== 'password_reset') {
            throw new \Exception('Token inválido o expirado');
        }

        // Obtiene el usuario
        $user = User::findById($authToken->getUserId());
        if (!$user) {
            throw new \Exception('Usuario no encontrado');
        }

        // Valida la nueva contraseña
        $appConfig = Config::load('app');
        $minLength = $appConfig['security']['password_min_length'];

        if (strlen($newPassword) < $minLength) {
            throw new \Exception("La contraseña debe tener al menos {$minLength} caracteres");
        }

        // Actualiza la contraseña
        $hashedPassword = password_hash($newPassword, PASSWORD_BCRYPT);
        $db = Database::getInstance();
        $db->update(
            'UPDATE users SET password = ? WHERE id = ?',
            [$hashedPassword, $user->getId()]
        );

        // Marca el token como utilizado
        $authToken->markAsUsed();

        // Invalida todas las sesiones del usuario
        UserSession::logoutAllSessions($user->getId());

        return true;
    }
}

