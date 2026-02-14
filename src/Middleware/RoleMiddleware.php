<?php
namespace App\Middleware;

use App\Core\Request;
use App\Core\Response;
use App\Models\User;

/**
 * Middleware de roles y permisos
 */
class RoleMiddleware
{
    /**
     * Verifica que el usuario tenga un permiso específico
     */
    public function requirePermission(string $permission)
    {
        return function(Request $request) use ($permission) {
            $user = $_SESSION['current_user'] ?? null;

            if (!$user instanceof User) {
                return Response::unauthorized('Usuario no autenticado');
            }

            if (!$user->hasPermission($permission)) {
                return Response::forbidden('No tienes permisos para realizar esta acción');
            }

            return null;
        };
    }

    /**
     * Verifica que el usuario tenga uno de los roles especificados
     */
    public function requireRole(array $allowedRoles)
    {
        return function(Request $request) use ($allowedRoles) {
            $user = $_SESSION['current_user'] ?? null;

            if (!$user instanceof User) {
                return Response::unauthorized('Usuario no autenticado');
            }

            $userRole = $user->getRole();
            if (!$userRole || !in_array($userRole->getSlug(), $allowedRoles)) {
                return Response::forbidden('No tienes el rol necesario para acceder');
            }

            return null;
        };
    }

    /**
     * Solo permite acceso al administrador
     */
    public function adminOnly()
    {
        return $this->requireRole(['admin']);
    }

    /**
     * Permite acceso a admin y gerente
     */
    public function managerOrAbove()
    {
        return $this->requireRole(['admin', 'gerente']);
    }
}
