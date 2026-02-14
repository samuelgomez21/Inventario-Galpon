<?php
namespace App\Core;

/**
 * Router simple para manejar las rutas de la API
 */
class Router
{
    private array $routes = [];
    private array $middlewares = [];
    private string $prefix = '';
    private array $groupMiddlewares = [];

    /**
     * Registra una ruta GET
     */
    public function get(string $path, $handler, array $middlewares = []): self
    {
        return $this->addRoute('GET', $path, $handler, $middlewares);
    }

    /**
     * Registra una ruta POST
     */
    public function post(string $path, $handler, array $middlewares = []): self
    {
        return $this->addRoute('POST', $path, $handler, $middlewares);
    }

    /**
     * Registra una ruta PUT
     */
    public function put(string $path, $handler, array $middlewares = []): self
    {
        return $this->addRoute('PUT', $path, $handler, $middlewares);
    }

    /**
     * Registra una ruta DELETE
     */
    public function delete(string $path, $handler, array $middlewares = []): self
    {
        return $this->addRoute('DELETE', $path, $handler, $middlewares);
    }

    /**
     * Registra una ruta PATCH
     */
    public function patch(string $path, $handler, array $middlewares = []): self
    {
        return $this->addRoute('PATCH', $path, $handler, $middlewares);
    }

    /**
     * Agrupa rutas con un prefijo y middlewares comunes
     */
    public function group(array $options, callable $callback): self
    {
        $previousPrefix = $this->prefix;
        $previousMiddlewares = $this->groupMiddlewares;

        if (isset($options['prefix'])) {
            $this->prefix .= '/' . trim($options['prefix'], '/');
        }

        if (isset($options['middleware'])) {
            $middlewares = is_array($options['middleware'])
                ? $options['middleware']
                : [$options['middleware']];
            $this->groupMiddlewares = array_merge($this->groupMiddlewares, $middlewares);
        }

        $callback($this);

        $this->prefix = $previousPrefix;
        $this->groupMiddlewares = $previousMiddlewares;

        return $this;
    }

    /**
     * Añade una ruta al registro
     */
    private function addRoute(string $method, string $path, $handler, array $middlewares): self
    {
        $fullPath = $this->prefix . '/' . trim($path, '/');
        $fullPath = '/' . trim($fullPath, '/');

        // Convierte parámetros de ruta {param} a regex
        $pattern = preg_replace('/\{([a-zA-Z_]+)\}/', '(?P<$1>[^/]+)', $fullPath);
        $pattern = '#^' . $pattern . '$#';

        $allMiddlewares = array_merge($this->groupMiddlewares, $middlewares);

        $this->routes[] = [
            'method' => $method,
            'path' => $fullPath,
            'pattern' => $pattern,
            'handler' => $handler,
            'middlewares' => $allMiddlewares
        ];

        return $this;
    }

    /**
     * Añade un middleware global
     */
    public function addMiddleware($middleware): self
    {
        $this->middlewares[] = $middleware;
        return $this;
    }

    /**
     * Despacha la petición actual
     */
    public function dispatch(Request $request): Response
    {
        $method = $request->getMethod();
        $uri = $request->getUri();

        // Maneja peticiones OPTIONS para CORS
        if ($method === 'OPTIONS') {
            return (new Response())
                ->withCors()
                ->setStatusCode(Response::HTTP_NO_CONTENT);
        }

        // Busca la ruta que coincida
        foreach ($this->routes as $route) {
            if ($route['method'] !== $method) {
                continue;
            }

            if (preg_match($route['pattern'], $uri, $matches)) {
                // Extrae los parámetros de la ruta
                $params = array_filter($matches, 'is_string', ARRAY_FILTER_USE_KEY);

                // Ejecuta middlewares globales
                foreach ($this->middlewares as $middleware) {
                    $result = $this->executeMiddleware($middleware, $request);
                    if ($result instanceof Response) {
                        return $result->withCors();
                    }
                }

                // Ejecuta middlewares de la ruta
                foreach ($route['middlewares'] as $middleware) {
                    $result = $this->executeMiddleware($middleware, $request);
                    if ($result instanceof Response) {
                        return $result->withCors();
                    }
                }

                // Ejecuta el handler
                $response = $this->executeHandler($route['handler'], $request, $params);
                return $response->withCors();
            }
        }

        // Ruta no encontrada
        return Response::notFound('Ruta no encontrada')->withCors();
    }

    /**
     * Ejecuta un middleware
     */
    private function executeMiddleware($middleware, Request $request)
    {
        if (is_string($middleware)) {
            $middleware = new $middleware();
        }

        return $middleware->handle($request);
    }

    /**
     * Ejecuta el handler de una ruta
     */
    private function executeHandler($handler, Request $request, array $params): Response
    {
        // Handler como string "Controller@method"
        if (is_string($handler)) {
            list($controller, $method) = explode('@', $handler);
            $controller = "App\\Controllers\\{$controller}";
            $instance = new $controller();
            return $instance->$method($request, $params);
        }

        // Handler como array [Controller::class, 'method']
        if (is_array($handler)) {
            list($controller, $method) = $handler;
            $instance = new $controller();
            return $instance->$method($request, $params);
        }

        // Handler como callable
        if (is_callable($handler)) {
            return $handler($request, $params);
        }

        throw new \RuntimeException('Handler inválido');
    }
}

