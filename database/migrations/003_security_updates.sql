-- =============================================
-- EL GALPON - Migración de actualización de seguridad
-- Actualiza la tabla de tokens con soporte para metadata
-- =============================================

-- Actualiza tabla login_tokens para soportar metadata
ALTER TABLE `login_tokens` ADD COLUMN `metadata` JSON NULL AFTER `used_at`;

-- Renombra login_tokens a auth_tokens para consistencia
RENAME TABLE `login_tokens` TO `auth_tokens`;

-- Actualiza la estructura de auth_tokens
ALTER TABLE `auth_tokens`
    MODIFY COLUMN `token` VARCHAR(128) NOT NULL,
    CHANGE COLUMN `used_at` `is_used` TINYINT(1) DEFAULT 0,
    ADD COLUMN `type` VARCHAR(50) DEFAULT 'login_verification' AFTER `token`,
    ADD INDEX idx_user_type (user_id, type),
    ADD INDEX idx_expires (expires_at);

-- Crea tabla de audit_logs para rate limiting
CREATE TABLE IF NOT EXISTS `audit_logs` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `user_id` INT UNSIGNED DEFAULT NULL,
    `email` VARCHAR(255) DEFAULT NULL,
    `ip_address` VARCHAR(45) NOT NULL,
    `user_agent` TEXT,
    `action` VARCHAR(100) NOT NULL,
    `status` VARCHAR(50) DEFAULT 'success',
    `details` JSON DEFAULT NULL,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE SET NULL,
    INDEX idx_action (action),
    INDEX idx_ip (ip_address),
    INDEX idx_email (email),
    INDEX idx_created (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Asegura que sessions tenga el user_agent
ALTER TABLE `sessions`
    ADD COLUMN `last_activity` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP AFTER `user_agent`,
    ADD INDEX idx_user_id (user_id);

-- Crea tabla de audit_logs si no existe (para las otras tablas también)
CREATE TABLE IF NOT EXISTS `audit_actions` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `user_id` INT UNSIGNED NOT NULL,
    `action` VARCHAR(100) NOT NULL,
    `entity_type` VARCHAR(50) NOT NULL,
    `entity_id` INT UNSIGNED DEFAULT NULL,
    `old_values` JSON,
    `new_values` JSON,
    `ip_address` VARCHAR(45),
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE,
    INDEX idx_entity (entity_type, entity_id),
    INDEX idx_created (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

