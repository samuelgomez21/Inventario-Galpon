<?php
namespace App\Middleware;

use App\Core\Request;
use App\Core\Response;
use App\Core\Database;

/**
 * Middleware de limitación de velocidad (Rate Limiting)
 */
class RateLimitMiddleware
{
    private int $maxAttempts;
    private int $decayMinutes;

    public function __construct(int $maxAttempts = 60, int $decayMinutes = 1)
    {
        $this->maxAttempts = $maxAttempts;
        $this->decayMinutes = $decayMinutes;
    }

    /**
     * Maneja la limitación de velocidad
     */
    public function handle(Request $request)
    {
        $key = $this->resolveRequestSignature($request);

        if ($this->tooManyAttempts($key)) {
            return Response::error(
                'Demasiadas peticiones. Intenta nuevamente más tarde.',
                Response::HTTP_TOO_MANY_REQUESTS
            );
        }

        $this->incrementAttempts($key);

        return null;
    }

    /**
     * Genera una clave única para la petición
     */
    private function resolveRequestSignature(Request $request): string
    {
        $ip = $request->getClientIp();
        $route = $request->getUri();

        return sha1($ip . '|' . $route);
    }

    /**
     * Verifica si se han excedido los intentos
     */
    private function tooManyAttempts(string $key): bool
    {
        return $this->attempts($key) >= $this->maxAttempts;
    }

    /**
     * Obtiene el número de intentos actuales
     */
    private function attempts(string $key): int
    {
        $db = Database::getInstance();

        // Limpia intentos antiguos
        $this->clearOldAttempts();

        $result = $db->fetch(
            'SELECT attempts FROM rate_limits WHERE key_hash = ?',
            [$key]
        );

        return $result ? (int)$result['attempts'] : 0;
    }

    /**
     * Incrementa los intentos
     */
    private function incrementAttempts(string $key): void
    {
        $db = Database::getInstance();
        $expiresAt = date('Y-m-d H:i:s', time() + ($this->decayMinutes * 60));

        $existing = $db->fetch(
            'SELECT id, attempts FROM rate_limits WHERE key_hash = ?',
            [$key]
        );

        if ($existing) {
            $db->update(
                'UPDATE rate_limits SET attempts = attempts + 1, expires_at = ? WHERE id = ?',
                [$expiresAt, $existing['id']]
            );
        } else {
            $db->insert(
                'INSERT INTO rate_limits (key_hash, attempts, expires_at) VALUES (?, 1, ?)',
                [$key, $expiresAt]
            );
        }
    }

    /**
     * Limpia intentos expirados
     */
    private function clearOldAttempts(): void
    {
        $db = Database::getInstance();
        $db->execute('DELETE FROM rate_limits WHERE expires_at < NOW()');
    }
}
