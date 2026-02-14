<?php
namespace App\Models;

use App\Core\Database;

/**
 * Modelo de Rol
 */
class Role
{
    private int $id;
    private string $name;
    private string $slug;
    private string $description;
    private bool $is_active;
    private string $created_at;
    private string $updated_at;

    private Database $db;

    public function __construct()
    {
        $this->db = Database::getInstance();
    }

    /**
     * Obtiene todos los roles
     */
    public static function all(): array
    {
        $db = Database::getInstance();
        $roles = $db->fetchAll('SELECT * FROM roles WHERE is_active = 1 ORDER BY name');

        return array_map(fn($role) => self::fromArray($role), $roles);
    }

    /**
     * Busca un rol por ID
     */
    public static function findById(int $id): ?self
    {
        $db = Database::getInstance();
        $role = $db->fetch(
            'SELECT * FROM roles WHERE id = ? AND is_active = 1',
            [$id]
        );

        if (!$role) {
            return null;
        }

        return self::fromArray($role);
    }

    /**
     * Busca un rol por slug
     */
    public static function findBySlug(string $slug): ?self
    {
        $db = Database::getInstance();
        $role = $db->fetch(
            'SELECT * FROM roles WHERE slug = ? AND is_active = 1',
            [$slug]
        );

        if (!$role) {
            return null;
        }

        return self::fromArray($role);
    }

    /**
     * Crea un rol desde un array
     */
    public static function fromArray(array $data): self
    {
        $role = new self();
        $role->id = $data['id'];
        $role->name = $data['name'];
        $role->slug = $data['slug'];
        $role->description = $data['description'];
        $role->is_active = (bool) $data['is_active'];
        $role->created_at = $data['created_at'];
        $role->updated_at = $data['updated_at'];

        return $role;
    }

    /**
     * Obtiene los permisos de este rol
     */
    public function getPermissions(): array
    {
        $permissions = $this->db->fetchAll(
            'SELECT p.* FROM permissions p
             INNER JOIN role_permissions rp ON p.id = rp.permission_id
             WHERE rp.role_id = ? AND p.is_active = 1',
            [$this->id]
        );

        return $permissions;
    }

    /**
     * Verifica si el rol tiene un permiso específico
     */
    public function hasPermission(string $permissionKey): bool
    {
        $permission = $this->db->fetch(
            'SELECT 1 FROM permissions p
             INNER JOIN role_permissions rp ON p.id = rp.permission_id
             WHERE rp.role_id = ? AND p.key = ? AND p.is_active = 1',
            [$this->id, $permissionKey]
        );

        return $permission !== null;
    }

    /**
     * Asigna un permiso al rol
     */
    public function assignPermission(int $permissionId): void
    {
        // Verifica si ya existe
        $exists = $this->db->fetch(
            'SELECT 1 FROM role_permissions WHERE role_id = ? AND permission_id = ?',
            [$this->id, $permissionId]
        );

        if (!$exists) {
            $this->db->insert(
                'INSERT INTO role_permissions (role_id, permission_id) VALUES (?, ?)',
                [$this->id, $permissionId]
            );
        }
    }

    /**
     * Remueve un permiso del rol
     */
    public function revokePermission(int $permissionId): void
    {
        $this->db->execute(
            'DELETE FROM role_permissions WHERE role_id = ? AND permission_id = ?',
            [$this->id, $permissionId]
        );
    }

    /**
     * Convierte el rol a array
     */
    public function toArray(): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'slug' => $this->slug,
            'description' => $this->description,
            'is_active' => $this->is_active,
            'created_at' => $this->created_at,
            'updated_at' => $this->updated_at,
            'permissions' => $this->getPermissions()
        ];
    }

    // Getters
    public function getId(): int { return $this->id; }
    public function getName(): string { return $this->name; }
    public function getSlug(): string { return $this->slug; }
    public function getDescription(): string { return $this->description; }
    public function isActive(): bool { return $this->is_active; }
}

