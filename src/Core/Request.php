<?php
namespace App\Core;

/**
 * Clase para manejar la petición HTTP entrante
 */
class Request
{
    private array $query;
    private array $body;
    private array $headers;
    private string $method;
    private string $uri;
    private array $files;
    private ?object $user = null;  // Usuario autenticado

    public function __construct()
    {
        $this->method = $_SERVER['REQUEST_METHOD'];
        $this->uri = $this->parseUri();
        $this->query = $_GET;
        $this->headers = $this->parseHeaders();
        $this->files = $_FILES;
        $this->body = $this->parseBody();
    }

    /**
     * Parsea la URI actual
     */
    private function parseUri(): string
    {
        $uri = $_SERVER['REQUEST_URI'] ?? '/';

        // Elimina query string
        if (($pos = strpos($uri, '?')) !== false) {
            $uri = substr($uri, 0, $pos);
        }

        return '/' . trim($uri, '/');
    }

    /**
     * Parsea los headers HTTP
     */
    private function parseHeaders(): array
    {
        $headers = [];

        foreach ($_SERVER as $key => $value) {
            if (strpos($key, 'HTTP_') === 0) {
                $header = str_replace('_', '-', substr($key, 5));
                $headers[$header] = $value;
            }
        }

        // Headers especiales
        if (isset($_SERVER['CONTENT_TYPE'])) {
            $headers['CONTENT-TYPE'] = $_SERVER['CONTENT_TYPE'];
        }

        if (isset($_SERVER['CONTENT_LENGTH'])) {
            $headers['CONTENT-LENGTH'] = $_SERVER['CONTENT_LENGTH'];
        }

        return $headers;
    }

    /**
     * Parsea el cuerpo de la petición
     */
    private function parseBody(): array
    {
        $contentType = $this->getHeader('Content-Type') ?? '';

        // JSON
        if (strpos($contentType, 'application/json') !== false) {
            $json = file_get_contents('php://input');
            return json_decode($json, true) ?? [];
        }

        // Form data
        if (in_array($this->method, ['POST', 'PUT', 'PATCH'])) {
            if (strpos($contentType, 'multipart/form-data') !== false) {
                return $_POST;
            }

            if (strpos($contentType, 'application/x-www-form-urlencoded') !== false) {
                return $_POST;
            }

            // Para PUT/PATCH sin Content-Type específico
            parse_str(file_get_contents('php://input'), $data);
            return $data;
        }

        return [];
    }

    /**
     * Obtiene el método HTTP
     */
    public function getMethod(): string
    {
        return $this->method;
    }

    /**
     * Obtiene la URI
     */
    public function getUri(): string
    {
        return $this->uri;
    }

    /**
     * Obtiene un parámetro del query string
     */
    public function query(string $key, $default = null)
    {
        return $this->query[$key] ?? $default;
    }

    /**
     * Obtiene todos los parámetros del query string
     */
    public function allQuery(): array
    {
        return $this->query;
    }

    /**
     * Obtiene un parámetro del body
     */
    public function input(string $key, $default = null)
    {
        return $this->body[$key] ?? $default;
    }

    /**
     * Obtiene un parámetro de ruta (usado en Router)
     */
    public function getParam(string $key, $default = null)
    {
        return $this->body[$key] ?? $this->query[$key] ?? $default;
    }

    /**
     * Obtiene todos los parámetros del body
     */
    public function all(): array
    {
        return $this->body;
    }

    /**
     * Obtiene un header específico
     */
    public function getHeader(string $name): ?string
    {
        $name = strtoupper(str_replace('-', '-', $name));
        return $this->headers[$name] ?? null;
    }

    /**
     * Obtiene todos los headers
     */
    public function getHeaders(): array
    {
        return $this->headers;
    }

    /**
     * Obtiene el token de autorización (Bearer)
     */
    public function getBearerToken(): ?string
    {
        $auth = $this->getHeader('Authorization');

        if ($auth && preg_match('/Bearer\s+(.+)$/i', $auth, $matches)) {
            return $matches[1];
        }

        return null;
    }

    /**
     * Obtiene los archivos subidos
     */
    public function files(): array
    {
        return $this->files;
    }

    /**
     * Obtiene un archivo específico
     */
    public function file(string $key): ?array
    {
        return $this->files[$key] ?? null;
    }

    /**
     * Obtiene la IP del cliente
     */
    public function getClientIp(): string
    {
        $keys = [
            'HTTP_CLIENT_IP',
            'HTTP_X_FORWARDED_FOR',
            'HTTP_X_FORWARDED',
            'HTTP_X_CLUSTER_CLIENT_IP',
            'HTTP_FORWARDED_FOR',
            'HTTP_FORWARDED',
            'REMOTE_ADDR'
        ];

        foreach ($keys as $key) {
            if (isset($_SERVER[$key])) {
                $ip = $_SERVER[$key];

                // Si hay múltiples IPs, toma la primera
                if (strpos($ip, ',') !== false) {
                    $ip = explode(',', $ip)[0];
                }

                $ip = trim($ip);

                if (filter_var($ip, FILTER_VALIDATE_IP)) {
                    return $ip;
                }
            }
        }

        return '0.0.0.0';
    }

    /**
     * Verifica si es una petición AJAX
     */
    public function isAjax(): bool
    {
        return $this->getHeader('X-Requested-With') === 'XMLHttpRequest';
    }

    /**
     * Verifica si acepta JSON
     */
    public function wantsJson(): bool
    {
        $accept = $this->getHeader('Accept') ?? '';
        return strpos($accept, 'application/json') !== false;
    }

    /**
     * Establece el usuario autenticado
     */
    public function setUser(object $user): void
    {
        $this->user = $user;
    }

    /**
     * Obtiene el usuario autenticado
     */
    public function getUser(): ?object
    {
        return $this->user;
    }
}

