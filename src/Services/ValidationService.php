<?php
namespace App\Services;

use App\Core\Database;

/**
 * Servicio de Validación
 */
class ValidationService
{
    private array $errors = [];

    /**
     * Ejecuta las validaciones
     */
    public function validate(array $data, array $rules): bool
    {
        $this->errors = [];

        foreach ($rules as $field => $fieldRules) {
            $value = $data[$field] ?? null;
            $rulesList = is_string($fieldRules) ? explode('|', $fieldRules) : $fieldRules;

            foreach ($rulesList as $rule) {
                $this->applyRule($field, $value, $rule);
            }
        }

        return empty($this->errors);
    }

    /**
     * Aplica una regla de validación
     */
    private function applyRule(string $field, $value, string $rule): void
    {
        // Parsea la regla (por ejemplo, "min:8")
        $parts = explode(':', $rule);
        $ruleName = $parts[0];
        $ruleParam = $parts[1] ?? null;

        switch ($ruleName) {
            case 'required':
                if (empty($value)) {
                    $this->errors[$field][] = "{$field} es obligatorio";
                }
                break;

            case 'email':
                if (!empty($value) && !filter_var($value, FILTER_VALIDATE_EMAIL)) {
                    $this->errors[$field][] = "{$field} debe ser un email válido";
                }
                break;

            case 'min':
                if (!empty($value) && strlen($value) < (int)$ruleParam) {
                    $this->errors[$field][] = "{$field} debe tener al menos {$ruleParam} caracteres";
                }
                break;

            case 'max':
                if (!empty($value) && strlen($value) > (int)$ruleParam) {
                    $this->errors[$field][] = "{$field} no puede exceder {$ruleParam} caracteres";
                }
                break;

            case 'unique':
                if (!empty($value)) {
                    $this->validateUnique($field, $value, $ruleParam);
                }
                break;

            case 'confirmed':
                $confirmField = "{$field}_confirmation";
                if ($value !== ($GLOBALS['validation_data'][$confirmField] ?? null)) {
                    $this->errors[$field][] = "{$field} no coincide";
                }
                break;

            case 'numeric':
                if (!empty($value) && !is_numeric($value)) {
                    $this->errors[$field][] = "{$field} debe ser un número";
                }
                break;

            case 'regex':
                if (!empty($value) && !preg_match($ruleParam, $value)) {
                    $this->errors[$field][] = "{$field} tiene un formato inválido";
                }
                break;
        }
    }

    /**
     * Valida que un valor sea único en la BD
     */
    private function validateUnique(string $field, $value, string $tableField): void
    {
        // Formato: "tabla.columna"
        list($table, $column) = explode('.', $tableField);

        $db = Database::getInstance();
        $result = $db->fetch(
            "SELECT 1 FROM {$table} WHERE {$column} = ?",
            [$value]
        );

        if ($result) {
            $this->errors[$field][] = "{$field} ya existe";
        }
    }

    /**
     * Obtiene los errores de validación
     */
    public function getErrors(): array
    {
        return $this->errors;
    }

    /**
     * Obtiene todos los errores como un array plano
     */
    public function getErrorsFlat(): array
    {
        $flat = [];
        foreach ($this->errors as $field => $fieldErrors) {
            $flat[$field] = implode(', ', $fieldErrors);
        }
        return $flat;
    }

    /**
     * Obtiene un error específico
     */
    public function getError(string $field): ?string
    {
        return $this->errors[$field][0] ?? null;
    }

    /**
     * Verifica si hay errores
     */
    public function hasErrors(): bool
    {
        return !empty($this->errors);
    }
}

