<?php
/**
 * Clase de Configuración
 * EL-Galpon - Sistema de Inventario
 */

namespace App\Core;

class Config
{
    private static array $configs = [];

    public static function load(string $name): array
    {
        if (!isset(self::$configs[$name])) {
            $path = __DIR__ . '/../../config/' . $name . '.php';
            if (!file_exists($path)) {
                throw new \RuntimeException("Archivo de configuración no encontrado: $name");
            }
            self::$configs[$name] = require $path;
        }
        return self::$configs[$name];
    }

    public static function get(string $key, $default = null)
    {
        $parts = explode('.', $key);
        $config = self::load($parts[0]);

        array_shift($parts);
        foreach ($parts as $part) {
            if (!isset($config[$part])) {
                return $default;
            }
            $config = $config[$part];
        }

        return $config;
    }
}
