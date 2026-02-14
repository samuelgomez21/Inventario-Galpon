<?php
namespace App\Core;

use App\Models\AuditLog;

/**
 * Logger de auditoría y errores
 */
class Logger
{
    const LEVEL_DEBUG = 'debug';
    const LEVEL_INFO = 'info';
    const LEVEL_WARNING = 'warning';
    const LEVEL_ERROR = 'error';
    const LEVEL_CRITICAL = 'critical';

    private static ?Logger $instance = null;
    private string $logPath;
    private array $levels = [
        self::LEVEL_DEBUG => 0,
        self::LEVEL_INFO => 1,
        self::LEVEL_WARNING => 2,
        self::LEVEL_ERROR => 3,
        self::LEVEL_CRITICAL => 4
    ];

    private function __construct()
    {
        $this->logPath = BASE_PATH . '/storage/logs/';
        $this->ensureLogDirectory();
    }

    /**
     * Obtiene instancia singleton del logger
     */
    public static function getInstance(): self
    {
        if (self::$instance === null) {
            self::$instance = new self();
        }
        return self::$instance;
    }

    /**
     * Registra un evento de auditoría
     */
    public static function audit(
        ?int $userId,
        string $action,
        string $entity,
        ?int $entityId = null,
        array $oldValues = [],
        array $newValues = [],
        string $ipAddress = ''
    ): void {
        if (!$ipAddress) {
            $ipAddress = $_SERVER['REMOTE_ADDR'] ?? 'unknown';
        }

        try {
            AuditLog::log($userId, $action, $entity, $entityId, $ipAddress, [
                'old_values' => $oldValues,
                'new_values' => $newValues
            ]);
        } catch (\Exception $e) {
            self::getInstance()->error('Error registrando auditoría: ' . $e->getMessage());
        }
    }

    /**
     * Log de información
     */
    public static function info(string $message, array $context = []): void
    {
        self::getInstance()->log(self::LEVEL_INFO, $message, $context);
    }

    /**
     * Log de error
     */
    public static function error(string $message, array $context = []): void
    {
        self::getInstance()->log(self::LEVEL_ERROR, $message, $context);
    }

    /**
     * Log de advertencia
     */
    public static function warning(string $message, array $context = []): void
    {
        self::getInstance()->log(self::LEVEL_WARNING, $message, $context);
    }

    /**
     * Log de depuración
     */
    public static function debug(string $message, array $context = []): void
    {
        self::getInstance()->log(self::LEVEL_DEBUG, $message, $context);
    }

    /**
     * Log crítico
     */
    public static function critical(string $message, array $context = []): void
    {
        self::getInstance()->log(self::LEVEL_CRITICAL, $message, $context);
    }

    /**
     * Registra un log
     */
    private function log(string $level, string $message, array $context = []): void
    {
        $config = Config::load('app');
        $minLevel = $this->levels[$config['debug'] ? self::LEVEL_DEBUG : self::LEVEL_INFO];

        // No registra si está por debajo del nivel mínimo
        if ($this->levels[$level] < $minLevel) {
            return;
        }

        $timestamp = date('Y-m-d H:i:s');
        $contextStr = !empty($context) ? json_encode($context, JSON_UNESCAPED_UNICODE) : '';

        $logEntry = "[{$timestamp}] {$level}: {$message}";
        if ($contextStr) {
            $logEntry .= " | {$contextStr}";
        }
        $logEntry .= PHP_EOL;

        // Escribe en archivo
        $logFile = $this->logPath . date('Y-m-d') . '.log';
        @file_put_contents($logFile, $logEntry, FILE_APPEND);

        // En desarrollo, también muestra en error_log
        if ($config['debug']) {
            error_log($logEntry);
        }
    }

    /**
     * Asegura que el directorio de logs exista
     */
    private function ensureLogDirectory(): void
    {
        if (!is_dir($this->logPath)) {
            @mkdir($this->logPath, 0755, true);
        }
    }

    /**
     * Obtiene logs del día
     */
    public function getTodayLogs(): array
    {
        $logFile = $this->logPath . date('Y-m-d') . '.log';

        if (!file_exists($logFile)) {
            return [];
        }

        $lines = file($logFile, FILE_IGNORE_NEW_LINES);
        return array_filter($lines, fn($line) => !empty(trim($line)));
    }

    /**
     * Limpia logs antiguos (más de 30 días)
     */
    public function cleanup(int $days = 30): int
    {
        $count = 0;
        $cutoffTime = time() - ($days * 86400);

        foreach (glob($this->logPath . '*.log') as $file) {
            if (filemtime($file) < $cutoffTime) {
                unlink($file);
                $count++;
            }
        }

        return $count;
    }
}

