<?php
namespace App\Models;

use App\Core\Database;

/**
 * Modelo de Permiso
 */
class Permission
{
    private int $id;
    private string $name;
    private string $key;
    private string $description;
    private bool $is_active;
    private string $created_at;

    private Database $db;

    public function __construct()
    {
        $this->db = Database::getInstance();
    }

    /**
     * Obtiene todos los permisos
     */
    public static function all(): array
    {
        $db = Database::getInstance();
        $permissions = $db->fetchAll('SELECT * FROM permissions WHERE is_active = 1 ORDER BY name');

        return array_map(fn($permission) => self::fromArray($permission), $permissions);
    }

    /**
     * Busca un permiso por ID
     */
    public static function findById(int $id): ?self
    {
        $db = Database::getInstance();
        $permission = $db->fetch(
            'SELECT * FROM permissions WHERE id = ? AND is_active = 1',
            [$id]
        );

        if (!$permission) {
            return null;
        }

        return self::fromArray($permission);
    }

    /**
     * Busca un permiso por clave
     */
    public static function findByKey(string $key): ?self
    {
        $db = Database::getInstance();
        $permission = $db->fetch(
            'SELECT * FROM permissions WHERE key = ? AND is_active = 1',
            [$key]
        );

        if (!$permission) {
            return null;
        }

        return self::fromArray($permission);
    }

    /**
     * Crea un permiso desde un array
     */
    public static function fromArray(array $data): self
    {
        $permission = new self();
        $permission->id = $data['id'];
        $permission->name = $data['name'];
        $permission->key = $data['key'];
        $permission->description = $data['description'];
        $permission->is_active = (bool) $data['is_active'];
        $permission->created_at = $data['created_at'];

        return $permission;
    }

    /**
     * Convierte el permiso a array
     */
    public function toArray(): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'key' => $this->key,
            'description' => $this->description,
            'is_active' => $this->is_active,
            'created_at' => $this->created_at
        ];
    }

    // Getters
    public function getId(): int { return $this->id; }
    public function getName(): string { return $this->name; }
    public function getKey(): string { return $this->key; }
    public function getDescription(): string { return $this->description; }
    public function isActive(): bool { return $this->is_active; }
}

