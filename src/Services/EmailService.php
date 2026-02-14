<?php
namespace App\Services;

use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception;
use App\Core\Config;

/**
 * Servicio de envío de emails
 */
class EmailService
{
    private PHPMailer $mailer;

    public function __construct()
    {
        $this->mailer = new PHPMailer(true);
        $this->configureMailer();
    }

    /**
     * Configura el cliente de email
     */
    private function configureMailer(): void
    {
        $mailConfig = Config::load('mail');

        try {
            // Utiliza SMTP
            $this->mailer->isSMTP();
            $this->mailer->Host = $mailConfig['host'];
            $this->mailer->SMTPAuth = true;
            $this->mailer->Username = $mailConfig['username'];
            $this->mailer->Password = $mailConfig['password'];
            $this->mailer->SMTPSecure = $mailConfig['encryption'];
            $this->mailer->Port = $mailConfig['port'];

            // Configuración general
            $this->mailer->setFrom($mailConfig['from']['address'], $mailConfig['from']['name']);
            $this->mailer->CharSet = 'UTF-8';

            // Debug
            if ($mailConfig['debug']) {
                $this->mailer->SMTPDebug = 2;
            }
        } catch (Exception $e) {
            throw new \RuntimeException("Error en configuración de email: " . $e->getMessage());
        }
    }

    /**
     * Envía un email de verificación con token
     */
    public function sendVerificationToken(string $email, string $name, string $token, string $link): bool
    {
        try {
            $this->mailer->clearAddresses();
            $this->mailer->addAddress($email, $name);
            $this->mailer->Subject = 'Verifica tu cuenta en EL-Galpon';

            $htmlBody = $this->getVerificationEmailTemplate($name, $token, $link);
            $this->mailer->isHTML(true);
            $this->mailer->Body = $htmlBody;
            $this->mailer->AltBody = "Tu código de verificación es: $token";

            return $this->mailer->send();
        } catch (Exception $e) {
            throw new \RuntimeException("Error al enviar email: " . $e->getMessage());
        }
    }

    /**
     * Envía un email de recuperación de contraseña
     */
    public function sendPasswordReset(string $email, string $name, string $token, string $link): bool
    {
        try {
            $this->mailer->clearAddresses();
            $this->mailer->addAddress($email, $name);
            $this->mailer->Subject = 'Recupera tu contraseña en EL-Galpon';

            $htmlBody = $this->getPasswordResetEmailTemplate($name, $token, $link);
            $this->mailer->isHTML(true);
            $this->mailer->Body = $htmlBody;
            $this->mailer->AltBody = "Tu enlace de recuperación: $link";

            return $this->mailer->send();
        } catch (Exception $e) {
            throw new \RuntimeException("Error al enviar email: " . $e->getMessage());
        }
    }

    /**
     * Envía notificación genérica
     */
    public function sendNotification(string $email, string $subject, string $htmlBody): bool
    {
        try {
            $this->mailer->clearAddresses();
            $this->mailer->addAddress($email);
            $this->mailer->Subject = $subject;
            $this->mailer->isHTML(true);
            $this->mailer->Body = $htmlBody;

            return $this->mailer->send();
        } catch (Exception $e) {
            throw new \RuntimeException("Error al enviar email: " . $e->getMessage());
        }
    }

    /**
     * Template para email de verificación
     */
    private function getVerificationEmailTemplate(string $name, string $token, string $link): string
    {
        return <<<HTML
<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background-color: #2c3e50; color: #fff; padding: 20px; text-align: center; border-radius: 5px 5px 0 0; }
        .content { background-color: #ecf0f1; padding: 20px; }
        .token-box { background-color: #fff; border: 2px dashed #3498db; padding: 15px; text-align: center; margin: 20px 0; border-radius: 5px; }
        .token-box .label { font-size: 12px; color: #7f8c8d; text-transform: uppercase; }
        .token-box .token { font-size: 24px; font-weight: bold; color: #3498db; letter-spacing: 2px; }
        .button { display: inline-block; background-color: #3498db; color: #fff; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin: 20px 0; }
        .footer { background-color: #2c3e50; color: #fff; padding: 15px; text-align: center; border-radius: 0 0 5px 5px; font-size: 12px; }
        .warning { background-color: #fff3cd; border: 1px solid #ffc107; color: #856404; padding: 10px; border-radius: 5px; margin: 10px 0; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>🐾 EL-Galpon</h1>
            <p>Sistema de Gestión de Inventario</p>
        </div>
        
        <div class="content">
            <p>¡Hola <strong>{$name}</strong>!</p>
            
            <p>Bienvenido a <strong>EL-Galpon</strong>. Hemos recibido tu solicitud de registro.</p>
            
            <p>Para verificar tu cuenta, utiliza el siguiente código de verificación:</p>
            
            <div class="token-box">
                <div class="label">Código de Verificación</div>
                <div class="token">{$token}</div>
            </div>
            
            <p>O accede directamente haciendo clic en el siguiente enlace:</p>
            
            <center>
                <a href="{$link}" class="button">Verificar Mi Cuenta</a>
            </center>
            
            <div class="warning">
                <strong>⏰ Importante:</strong> Este código es válido por 15 minutos.
            </div>
            
            <p>Si no solicitaste esta verificación, por favor ignora este email.</p>
            
            <p>¿Necesitas ayuda? Contáctanos en <strong>soporte@elgalpon.com</strong></p>
        </div>
        
        <div class="footer">
            <p>&copy; 2026 EL-Galpon. Todos los derechos reservados.</p>
            <p>Este es un email automático, por favor no responda a este mensaje.</p>
        </div>
    </div>
</body>
</html>
HTML;
    }

    /**
     * Template para email de recuperación de contraseña
     */
    private function getPasswordResetEmailTemplate(string $name, string $token, string $link): string
    {
        return <<<HTML
<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background-color: #e74c3c; color: #fff; padding: 20px; text-align: center; border-radius: 5px 5px 0 0; }
        .content { background-color: #ecf0f1; padding: 20px; }
        .button { display: inline-block; background-color: #e74c3c; color: #fff; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin: 20px 0; }
        .footer { background-color: #2c3e50; color: #fff; padding: 15px; text-align: center; border-radius: 0 0 5px 5px; font-size: 12px; }
        .warning { background-color: #fcf8e3; border: 1px solid #faebcc; color: #8a6d3b; padding: 10px; border-radius: 5px; margin: 10px 0; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>🔐 Recuperar Contraseña</h1>
        </div>
        
        <div class="content">
            <p>¡Hola <strong>{$name}</strong>!</p>
            
            <p>Hemos recibido una solicitud para recuperar tu contraseña en EL-Galpon.</p>
            
            <p>Para continuar con la recuperación de tu contraseña, haz clic en el siguiente enlace:</p>
            
            <center>
                <a href="{$link}" class="button">Recuperar Contraseña</a>
            </center>
            
            <div class="warning">
                <strong>⏰ Importante:</strong> Este enlace es válido por 30 minutos. Si no solicitaste esta recuperación, ignora este email.
            </div>
            
            <p>Si el botón anterior no funciona, copia y pega el siguiente enlace en tu navegador:</p>
            <p><small>{$link}</small></p>
            
            <p>¿Preguntas? Contacta a nuestro equipo de soporte en <strong>soporte@elgalpon.com</strong></p>
        </div>
        
        <div class="footer">
            <p>&copy; 2026 EL-Galpon. Todos los derechos reservados.</p>
            <p>Este es un email automático, por favor no responda a este mensaje.</p>
        </div>
    </div>
</body>
</html>
HTML;
    }
}

