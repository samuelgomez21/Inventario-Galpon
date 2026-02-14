<?php
namespace App\Models;

use App\Core\Database;

/**
 * Modelo para sesiones de usuario
 */
class UserSession
{
    private int $id;
    private int $user_id;
    private string $session_token;
    private string $ip_address;
    private string $user_agent;
    private string $expires_at;
    private string $created_at;
    private ?string $last_activity;

    private Database $db;

    public function __construct()
    {
        $this->db = Database::getInstance();
    }

    /**
     * Crea una nueva sesión
     */
    public static function create(int $userId, string $ipAddress, string $userAgent): string
    {
        $db = Database::getInstance();
        $token = bin2hex(random_bytes(32));
        $now = date('Y-m-d H:i:s');
        $expiresAt = date('Y-m-d H:i:s', time() + (24 * 3600)); // 24 horas

        $db->insert(
            'INSERT INTO user_sessions (user_id, session_token, ip_address, user_agent, expires_at, created_at, last_activity) 
             VALUES (?, ?, ?, ?, ?, ?, ?)',
            [$userId, $token, $ipAddress, $userAgent, $expiresAt, $now, $now]
        );

        return $token;
    }

    /**
     * Valida una sesión
     */
    public static function validate(string $token): ?self
    {
        $db = Database::getInstance();
        $session = $db->fetch(
            'SELECT * FROM user_sessions 
             WHERE session_token = ? AND expires_at > NOW()',
            [$token]
        );

        if (!$session) {
            return null;
        }

        return self::fromArray($session);
    }

    /**
     * Crea una sesión desde array
     */
    public static function fromArray(array $data): self
    {
        $session = new self();
        $session->id = $data['id'];
        $session->user_id = $data['user_id'];
        $session->session_token = $data['session_token'];
        $session->ip_address = $data['ip_address'];
        $session->user_agent = $data['user_agent'];
        $session->expires_at = $data['expires_at'];
        $session->created_at = $data['created_at'];
        $session->last_activity = $data['last_activity'] ?? null;

        return $session;
    }

    /**
     * Actualiza la última actividad
     */
    public function updateActivity(): void
    {
        $now = date('Y-m-d H:i:s');
        $this->db->update(
            'UPDATE user_sessions SET last_activity = ? WHERE id = ?',
            [$now, $this->id]
        );
        $this->last_activity = $now;
    }

    /**
     * Termina la sesión
     */
    public function logout(): void
    {
        $this->db->update(
            'UPDATE sessions SET expires_at = NOW() WHERE id = ?',
            [$this->id]
        );
    }

    /**
     * Invalida la sesión por seguridad (ej: IP cambió)
     */
    public function invalidate(): void
    {
        $this->logout();
    }

    /**
     * Obtiene todas las sesiones activas de un usuario
     */
    public static function getActiveSessions(int $userId): array
    {
        $db = Database::getInstance();
        $sessions = $db->fetchAll(
            'SELECT * FROM user_sessions WHERE user_id = ? AND expires_at > NOW()',
            [$userId]
        );

        return array_map(fn($session) => self::fromArray($session), $sessions);
    }

    /**
     * Cierra todas las sesiones de un usuario
     */
    public static function logoutAllSessions(int $userId): void
    {
        $db = Database::getInstance();
        $db->execute(
            'UPDATE user_sessions SET expires_at = NOW() WHERE user_id = ?',
            [$userId]
        );
    }

    // Getters
    public function getId(): int { return $this->id; }
    public function getUserId(): int { return $this->user_id; }
    public function getSessionToken(): string { return $this->session_token; }
    public function getIpAddress(): string { return $this->ip_address; }
    public function getUserAgent(): string { return $this->user_agent; }
    public function getExpiresAt(): string { return $this->expires_at; }
    public function getCreatedAt(): string { return $this->created_at; }
    public function getLastActivity(): ?string { return $this->last_activity; }
}

