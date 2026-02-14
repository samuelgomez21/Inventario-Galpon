<?php
/**
 * Instalador manual de dependencias
 * Para casos donde Composer no está disponible
 */

echo "📦 Instalador Manual de Dependencias EL-Galpon\n";
echo "=============================================\n\n";

// Crear directorio vendor si no existe
$vendorDir = __DIR__ . '/../vendor';
$phpMailerDir = $vendorDir . '/phpmailer/phpmailer';

if (!file_exists($vendorDir)) {
    mkdir($vendorDir, 0755, true);
    echo "✅ Directorio vendor/ creado\n";
}

if (!file_exists($phpMailerDir)) {
    mkdir($phpMailerDir, 0755, true);
    echo "✅ Directorio phpmailer/ creado\n";
}

// Crear autoload simplificado para PHPMailer
$autoloadContent = <<<'PHP'
<?php
/**
 * Autoload simplificado para PHPMailer
 */

spl_autoload_register(function ($class) {
    // PHPMailer classes
    if (strpos($class, 'PHPMailer\\PHPMailer\\') === 0) {
        $classFile = str_replace('PHPMailer\\PHPMailer\\', '', $class);
        $file = __DIR__ . '/phpmailer/phpmailer/src/' . $classFile . '.php';
        
        if (file_exists($file)) {
            require $file;
        }
    }
});
PHP;

file_put_contents($vendorDir . '/autoload.php', $autoloadContent);
echo "✅ Autoload básico creado\n";

// Crear versión simplificada de PHPMailer para testing
$phpMailerSrc = $phpMailerDir . '/src';
if (!file_exists($phpMailerSrc)) {
    mkdir($phpMailerSrc, 0755, true);
}

// PHPMailer básico (versión simplificada para desarrollo)
$phpMailerClass = <<<'PHP'
<?php
namespace PHPMailer\PHPMailer;

class PHPMailer
{
    public $CharSet = 'UTF-8';
    public $Host;
    public $SMTPAuth = true;
    public $Username;
    public $Password;
    public $SMTPSecure;
    public $Port;
    public $Subject;
    public $Body;
    public $AltBody;
    public $SMTPDebug = 0;
    
    private $addresses = [];
    private $fromAddress;
    private $fromName;
    
    public function __construct($exceptions = null) {}
    
    public function isSMTP() {}
    
    public function setFrom($address, $name = '') {
        $this->fromAddress = $address;
        $this->fromName = $name;
    }
    
    public function addAddress($address, $name = '') {
        $this->addresses[] = ['address' => $address, 'name' => $name];
    }
    
    public function clearAddresses() {
        $this->addresses = [];
    }
    
    public function isHTML($isHtml = true) {}
    
    public function send() {
        // Simulación de envío para desarrollo
        error_log("📧 EMAIL SIMULADO - Para: " . json_encode($this->addresses));
        error_log("📧 EMAIL SIMULADO - Asunto: " . $this->Subject);
        error_log("📧 EMAIL SIMULADO - Cuerpo: " . substr(strip_tags($this->Body), 0, 100) . "...");
        
        return true; // Siempre exitoso en modo desarrollo
    }
}
PHP;

file_put_contents($phpMailerSrc . '/PHPMailer.php', $phpMailerClass);

$exceptionClass = <<<'PHP'
<?php
namespace PHPMailer\PHPMailer;

class Exception extends \Exception {}
PHP;

file_put_contents($phpMailerSrc . '/Exception.php', $exceptionClass);

echo "✅ PHPMailer simulado instalado (modo desarrollo)\n";
echo "\n🎉 Instalación manual completada!\n";
echo "💡 Para producción, instala PHPMailer real con: composer install\n";
echo "📧 Los emails se mostrarán en los logs durante el desarrollo\n\n";
