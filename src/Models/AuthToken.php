<?php
namespace App\Models;

use App\Core\Database;

/**
 * Modelo para tokens de autenticación por email
 */
class AuthToken
{
    private int $id;
    private int $user_id;
    private string $token;
    private string $type; // 'email_verification', 'password_reset', 'login_verification'
    private string $expires_at;
    private bool $is_used;
    private ?array $metadata; // Almacena IP, User-Agent, etc.
    private string $created_at;

    private Database $db;

    public function __construct()
    {
        $this->db = Database::getInstance();
    }

    /**
     * Genera un nuevo token para el usuario
     * @param int $userId ID del usuario
     * @param string $type Tipo de token
     * @param int $expiryMinutes Tiempo de expiración en minutos
     * @param array $metadata Datos adicionales (IP, User-Agent, etc.)
     */
    public static function generate(
        int $userId,
        string $type = 'email_verification',
        int $expiryMinutes = 15,
        array $metadata = []
    ): string {
        $db = Database::getInstance();
        $token = bin2hex(random_bytes(32));
        $now = date('Y-m-d H:i:s');
        $expiresAt = date('Y-m-d H:i:s', time() + ($expiryMinutes * 60));
        $metadataJson = !empty($metadata) ? json_encode($metadata) : null;

        $db->insert(
            'INSERT INTO auth_tokens (user_id, token, type, expires_at, is_used, metadata, created_at) 
             VALUES (?, ?, ?, ?, 0, ?, ?)',
            [$userId, $token, $type, $expiresAt, $metadataJson, $now]
        );

        return $token;
    }

    /**
     * Valida un token
     */
    public static function validate(string $token): ?self
    {
        $db = Database::getInstance();
        $tokenData = $db->fetch(
            'SELECT * FROM auth_tokens 
             WHERE token = ? AND is_used = 0 AND expires_at > NOW()',
            [$token]
        );

        if (!$tokenData) {
            return null;
        }

        return self::fromArray($tokenData);
    }

    /**
     * Crea un token desde array
     */
    public static function fromArray(array $data): self
    {
        $authToken = new self();
        $authToken->id = $data['id'];
        $authToken->user_id = $data['user_id'];
        $authToken->token = $data['token'];
        $authToken->type = $data['type'];
        $authToken->expires_at = $data['expires_at'];
        $authToken->is_used = (bool) $data['is_used'];
        $authToken->metadata = isset($data['metadata']) && $data['metadata']
            ? json_decode($data['metadata'], true)
            : null;
        $authToken->created_at = $data['created_at'];

        return $authToken;
    }

    /**
     * Marca el token como usado
     */
    public function markAsUsed(): void
    {
        $this->db->update(
            'UPDATE auth_tokens SET is_used = 1 WHERE id = ?',
            [$this->id]
        );
        $this->is_used = true;
    }

    /**
     * Invalida todos los tokens no utilizados del usuario
     */
    public static function invalidateAllForUser(int $userId, string $type = null): void
    {
        $db = Database::getInstance();

        if ($type) {
            $db->execute(
                'UPDATE auth_tokens SET is_used = 1 WHERE user_id = ? AND type = ? AND is_used = 0',
                [$userId, $type]
            );
        } else {
            $db->execute(
                'UPDATE auth_tokens SET is_used = 1 WHERE user_id = ? AND is_used = 0',
                [$userId]
            );
        }
    }

    // Getters
    public function getId(): int { return $this->id; }
    public function getUserId(): int { return $this->user_id; }
    public function getToken(): string { return $this->token; }
    public function getType(): string { return $this->type; }
    public function getExpiresAt(): string { return $this->expires_at; }
    public function isUsed(): bool { return $this->is_used; }
    public function getCreatedAt(): string { return $this->created_at; }
    public function getMetadata(): ?array { return $this->metadata; }
}

