<?php
namespace App\Models;

use App\Core\Database;

/**
 * Modelo para registros de auditoría
 */
class AuditLog
{
    private int $id;
    private int $user_id;
    private string $action;
    private string $entity_type;
    private ?int $entity_id;
    private string $ip_address;
    private ?string $description;
    private string $created_at;

    private Database $db;

    public function __construct()
    {
        $this->db = Database::getInstance();
    }

    /**
     * Registra una acción de auditoría
     */
    public static function log(
        int $userId,
        string $action,
        string $entityType,
        ?int $entityId = null,
        string $ipAddress = '0.0.0.0',
        ?string $description = null
    ): int {
        $db = Database::getInstance();
        $now = date('Y-m-d H:i:s');

        return $db->insert(
            'INSERT INTO audit_logs (user_id, action, entity_type, entity_id, ip_address, description, created_at) 
             VALUES (?, ?, ?, ?, ?, ?, ?)',
            [$userId, $action, $entityType, $entityId, $ipAddress, $description, $now]
        );
    }

    /**
     * Obtiene los logs de auditoría de un usuario
     */
    public static function getUserLogs(int $userId, int $limit = 50): array
    {
        $db = Database::getInstance();
        $logs = $db->fetchAll(
            'SELECT * FROM audit_logs WHERE user_id = ? ORDER BY created_at DESC LIMIT ?',
            [$userId, $limit]
        );

        return array_map(fn($log) => self::fromArray($log), $logs);
    }

    /**
     * Obtiene todos los logs de una entidad
     */
    public static function getEntityLogs(string $entityType, int $entityId): array
    {
        $db = Database::getInstance();
        $logs = $db->fetchAll(
            'SELECT * FROM audit_logs WHERE entity_type = ? AND entity_id = ? ORDER BY created_at DESC',
            [$entityType, $entityId]
        );

        return array_map(fn($log) => self::fromArray($log), $logs);
    }

    /**
     * Crea un log desde array
     */
    public static function fromArray(array $data): self
    {
        $log = new self();
        $log->id = $data['id'];
        $log->user_id = $data['user_id'];
        $log->action = $data['action'];
        $log->entity_type = $data['entity_type'];
        $log->entity_id = $data['entity_id'];
        $log->ip_address = $data['ip_address'];
        $log->description = $data['description'] ?? null;
        $log->created_at = $data['created_at'];

        return $log;
    }

    /**
     * Convierte el log a array
     */
    public function toArray(): array
    {
        return [
            'id' => $this->id,
            'user_id' => $this->user_id,
            'action' => $this->action,
            'entity_type' => $this->entity_type,
            'entity_id' => $this->entity_id,
            'ip_address' => $this->ip_address,
            'description' => $this->description,
            'created_at' => $this->created_at
        ];
    }

    // Getters
    public function getId(): int { return $this->id; }
    public function getUserId(): int { return $this->user_id; }
    public function getAction(): string { return $this->action; }
    public function getEntityType(): string { return $this->entity_type; }
    public function getEntityId(): ?int { return $this->entity_id; }
    public function getIpAddress(): string { return $this->ip_address; }
    public function getDescription(): ?string { return $this->description; }
    public function getCreatedAt(): string { return $this->created_at; }
}

