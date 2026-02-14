<?php
namespace App\Controllers;

use App\Core\Request;
use App\Core\Response;
use App\Models\Role;
use App\Models\Permission;

/**
 * Controlador de roles y permisos (solo para administradores)
 */
class RoleController
{
    /**
     * Lista todos los roles
     * GET /api/roles
     */
    public function index(Request $request): Response
    {
        try {
            $roles = Role::all();
            $rolesArray = array_map(fn($role) => $role->toArray(), $roles);

            return Response::success($rolesArray);
        } catch (\Exception $e) {
            return Response::error('Error al obtener roles: ' . $e->getMessage());
        }
    }

    /**
     * Obtiene un rol específico
     * GET /api/roles/{id}
     */
    public function show(Request $request, array $params): Response
    {
        $id = (int)$params['id'];

        try {
            $role = Role::findById($id);

            if (!$role) {
                return Response::notFound('Rol no encontrado');
            }

            return Response::success($role->toArray());
        } catch (\Exception $e) {
            return Response::error('Error al obtener el rol: ' . $e->getMessage());
        }
    }

    /**
     * Lista todos los permisos disponibles
     * GET /api/permissions
     */
    public function permissions(Request $request): Response
    {
        try {
            $permissions = Permission::all();
            $permissionsArray = array_map(fn($permission) => $permission->toArray(), $permissions);

            return Response::success($permissionsArray);
        } catch (\Exception $e) {
            return Response::error('Error al obtener permisos: ' . $e->getMessage());
        }
    }
}
