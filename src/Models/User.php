<?php
namespace App\Models;

use App\Core\Database;

/**
 * Modelo de Usuario
 */
class User
{
    private int $id;
    private string $email;
    private string $name;
    private string $password;
    private int $role_id;
    private bool $is_active;
    private string $created_at;
    private string $updated_at;
    private ?string $last_login;
    private string $phone;
    private string $address;

    private Database $db;

    public function __construct()
    {
        $this->db = Database::getInstance();
    }

    /**
     * Busca un usuario por email
     */
    public static function findByEmail(string $email): ?self
    {
        $db = Database::getInstance();
        $user = $db->fetch(
            'SELECT * FROM users WHERE email = ? AND is_active = 1',
            [$email]
        );

        if (!$user) {
            return null;
        }

        return self::fromArray($user);
    }

    /**
     * Busca un usuario por ID
     */
    public static function findById(int $id): ?self
    {
        $db = Database::getInstance();
        $user = $db->fetch(
            'SELECT * FROM users WHERE id = ? AND is_active = 1',
            [$id]
        );

        if (!$user) {
            return null;
        }

        return self::fromArray($user);
    }

    /**
     * Crea un usuario desde un array
     */
    public static function fromArray(array $data): self
    {
        $user = new self();
        $user->id = $data['id'];
        $user->email = $data['email'];
        $user->name = $data['name'];
        $user->password = $data['password'];
        $user->role_id = $data['role_id'];
        $user->is_active = (bool) $data['is_active'];
        $user->created_at = $data['created_at'];
        $user->updated_at = $data['updated_at'];
        $user->last_login = $data['last_login'] ?? null;
        $user->phone = $data['phone'] ?? '';
        $user->address = $data['address'] ?? '';

        return $user;
    }

    /**
     * Crea un nuevo usuario
     */
    public function create(string $email, string $name, string $password, int $roleId): int
    {
        $hashedPassword = password_hash($password, PASSWORD_BCRYPT);
        $now = date('Y-m-d H:i:s');

        return $this->db->insert(
            'INSERT INTO users (email, name, password, role_id, is_active, created_at, updated_at, phone, address) 
             VALUES (?, ?, ?, ?, 1, ?, ?, ?, ?)',
            [
                $email,
                $name,
                $hashedPassword,
                $roleId,
                $now,
                $now,
                '',
                ''
            ]
        );
    }

    /**
     * Verifica si la contraseña es correcta
     */
    public function verifyPassword(string $password): bool
    {
        return password_verify($password, $this->password);
    }

    /**
     * Actualiza el último login
     */
    public function updateLastLogin(): void
    {
        $now = date('Y-m-d H:i:s');
        $this->db->update(
            'UPDATE users SET last_login = ? WHERE id = ?',
            [$now, $this->id]
        );
        $this->last_login = $now;
    }

    /**
     * Obtiene el rol con sus permisos
     */
    public function getRole(): ?Role
    {
        return Role::findById($this->role_id);
    }

    /**
     * Obtiene todos los permisos del usuario a través de su rol
     */
    public function getPermissions(): array
    {
        $role = $this->getRole();
        return $role ? $role->getPermissions() : [];
    }

    /**
     * Verifica si el usuario tiene un permiso específico
     */
    public function hasPermission(string $permissionKey): bool
    {
        $permissions = $this->getPermissions();
        foreach ($permissions as $permission) {
            if ($permission['key'] === $permissionKey) {
                return true;
            }
        }
        return false;
    }

    /**
     * Obtiene los datos públicos del usuario (sin contraseña)
     */
    public function toArray(): array
    {
        return [
            'id' => $this->id,
            'email' => $this->email,
            'name' => $this->name,
            'role_id' => $this->role_id,
            'is_active' => $this->is_active,
            'created_at' => $this->created_at,
            'updated_at' => $this->updated_at,
            'last_login' => $this->last_login,
            'phone' => $this->phone,
            'address' => $this->address,
            'role' => $this->getRole()->toArray(),
            'permissions' => $this->getPermissions()
        ];
    }

    // Getters
    public function getId(): int { return $this->id; }
    public function getEmail(): string { return $this->email; }
    public function getName(): string { return $this->name; }
    public function getPassword(): string { return $this->password; }
    public function getRoleId(): int { return $this->role_id; }
    public function isActive(): bool { return $this->is_active; }
    public function getCreatedAt(): string { return $this->created_at; }
    public function getUpdatedAt(): string { return $this->updated_at; }
    public function getLastLogin(): ?string { return $this->last_login; }
    public function getPhone(): string { return $this->phone; }
    public function getAddress(): string { return $this->address; }
}

