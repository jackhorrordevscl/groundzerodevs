<?php
/**
 * Health check for uptime monitors. PHP 7.4+ compatible, no dependencies.
 *
 * GET or HEAD: 200 {"status":"ok"} when PHP runs and the contact form's private data directory is
 * usable, 503 {"status":"fail"} otherwise. It does not send mail, so it cannot prove delivery.
 * No versions, paths or settings are exposed; details go to error_log.
 */

// Reuse the contact form's own config and data directory rules without handling a submission.
define('GZD_LIBRARY_ONLY', true);
require __DIR__ . '/contact.php';

header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');
header('X-Robots-Tag: noindex');

$method = $_SERVER['REQUEST_METHOD'] ?? '';
if ($method !== 'GET' && $method !== 'HEAD') {
    http_response_code(405);
    header('Allow: GET, HEAD');
    header('Content-Type: text/plain; charset=UTF-8');
    echo 'Method Not Allowed';
    exit;
}

$healthy = gzd_data_dir(gzd_config()) !== null;
if (!$healthy) {
    error_log('health.php: contact data dir unusable');
}

http_response_code($healthy ? 200 : 503);
header('Content-Type: application/json; charset=UTF-8');
echo json_encode(array('status' => $healthy ? 'ok' : 'fail'));
