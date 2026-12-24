<?php
declare(strict_types=1);
require_once dirname(__DIR__).'/src/LocalRequest.php';
LocalRequest::enforce($_SERVER);

// Use only with php -S 127.0.0.1:8008 -t public public/router.php.
$path = rawurldecode((string) parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH));
if ($path === '/' && is_file(__DIR__ . '/index.html')) {
    header('Content-Type: text/html; charset=utf-8');
    readfile(__DIR__ . '/index.html');
    return true;
}
if (!str_contains($path, "\0") && (str_starts_with($path, '/assets/') || $path === '/index.html' || $path === '/favicon.ico')) {
    $file = realpath(__DIR__ . $path);
    $root = realpath(__DIR__) . DIRECTORY_SEPARATOR;
    if ($file !== false && str_starts_with($file, $root) && is_file($file)
        && preg_match('/\.(?:css|js|mjs|json|html|ico|png|jpe?g|svg|webp|woff2?|ttf)$/iD', $file)) {
        return false;
    }
}
require __DIR__ . '/index.php';
