<?php
namespace App\Core;

/**
 * Clase para manejar las respuestas HTTP
 */
class Response
{
    private int $statusCode = 200;
    private array $headers = [];
    private $body = null;

    /**
     * Códigos de estado HTTP comunes
     */
    public const HTTP_OK = 200;
    public const HTTP_CREATED = 201;
    public const HTTP_NO_CONTENT = 204;
    public const HTTP_BAD_REQUEST = 400;
    public const HTTP_UNAUTHORIZED = 401;
    public const HTTP_FORBIDDEN = 403;
    public const HTTP_NOT_FOUND = 404;
    public const HTTP_METHOD_NOT_ALLOWED = 405;
    public const HTTP_UNPROCESSABLE_ENTITY = 422;
    public const HTTP_TOO_MANY_REQUESTS = 429;
    public const HTTP_INTERNAL_SERVER_ERROR = 500;

    /**
     * Establece el código de estado HTTP
     */
    public function setStatusCode(int $code): self
    {
        $this->statusCode = $code;
        return $this;
    }

    /**
     * Obtiene el código de estado actual
     */
    public function getStatusCode(): int
    {
        return $this->statusCode;
    }

    /**
     * Establece un header
     */
    public function setHeader(string $name, string $value): self
    {
        $this->headers[$name] = $value;
        return $this;
    }

    /**
     * Establece múltiples headers
     */
    public function setHeaders(array $headers): self
    {
        foreach ($headers as $name => $value) {
            $this->headers[$name] = $value;
        }
        return $this;
    }

    /**
     * Establece el cuerpo de la respuesta
     */
    public function setBody($body): self
    {
        $this->body = $body;
        return $this;
    }

    /**
     * Envía una respuesta JSON
     */
    public function json($data, int $statusCode = null): self
    {
        if ($statusCode !== null) {
            $this->statusCode = $statusCode;
        }

        $this->headers['Content-Type'] = 'application/json; charset=utf-8';
        $this->body = json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);

        return $this;
    }

    /**
     * Respuesta de éxito
     */
    public static function success($data = null, string $message = 'Operación exitosa', int $statusCode = 200): self
    {
        $response = new self();
        return $response->json([
            'success' => true,
            'message' => $message,
            'data' => $data
        ], $statusCode);
    }

    /**
     * Respuesta de error
     */
    public static function error(string $message, int $statusCode = 400, array $errors = []): self
    {
        $response = new self();
        $payload = [
            'success' => false,
            'message' => $message
        ];

        if (!empty($errors)) {
            $payload['errors'] = $errors;
        }

        return $response->json($payload, $statusCode);
    }

    /**
     * Respuesta de validación fallida
     */
    public static function validationError(array $errors, string $message = 'Error de validación'): self
    {
        return self::error($message, self::HTTP_UNPROCESSABLE_ENTITY, $errors);
    }

    /**
     * Respuesta de no autorizado
     */
    public static function unauthorized(string $message = 'No autorizado'): self
    {
        return self::error($message, self::HTTP_UNAUTHORIZED);
    }

    /**
     * Respuesta de prohibido
     */
    public static function forbidden(string $message = 'Acceso denegado'): self
    {
        return self::error($message, self::HTTP_FORBIDDEN);
    }

    /**
     * Respuesta de no encontrado
     */
    public static function notFound(string $message = 'Recurso no encontrado'): self
    {
        return self::error($message, self::HTTP_NOT_FOUND);
    }

    /**
     * Configura CORS headers
     */
    public function withCors(): self
    {
        $corsConfig = Config::get('app.cors');

        $origin = $_SERVER['HTTP_ORIGIN'] ?? '';

        if (in_array($origin, $corsConfig['allowed_origins'])) {
            $this->headers['Access-Control-Allow-Origin'] = $origin;
        }

        $this->headers['Access-Control-Allow-Methods'] = implode(', ', $corsConfig['allowed_methods']);
        $this->headers['Access-Control-Allow-Headers'] = implode(', ', $corsConfig['allowed_headers']);

        if ($corsConfig['allow_credentials']) {
            $this->headers['Access-Control-Allow-Credentials'] = 'true';
        }

        return $this;
    }

    /**
     * Envía la respuesta al cliente
     */
    public function send(): void
    {
        // Envía código de estado
        http_response_code($this->statusCode);

        // Envía headers
        foreach ($this->headers as $name => $value) {
            header("$name: $value");
        }

        // Envía el cuerpo
        if ($this->body !== null) {
            echo $this->body;
        }

        exit;
    }
}

