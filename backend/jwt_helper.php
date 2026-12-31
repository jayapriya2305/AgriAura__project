<?php
/**
 * Pure-PHP HS256 JWT helper (zero external dependencies).
 * Secret is loaded from AGRIAURA_JWT_SECRET env var or a local gitignored key file.
 * Never hardcodes credentials in source control.
 */

function jwt_get_secret(): string {
    $env = getenv('AGRIAURA_JWT_SECRET');
    if ($env !== false && strlen($env) >= 16) {
        return $env;
    }

    $keyFile = __DIR__ . DIRECTORY_SEPARATOR . 'jwt_secret.key';
    if (file_exists($keyFile)) {
        $stored = trim((string)file_get_contents($keyFile));
        if (strlen($stored) >= 32) {
            return $stored;
        }
    }

    $generated = bin2hex(random_bytes(32));
    @file_put_contents($keyFile, $generated);
    return $generated;
}

function jwt_base64url_encode(string $data): string {
    return rtrim(strtr(base64_encode($data), '+/', '-_'), '=');
}

function jwt_base64url_decode(string $data): string {
    $remainder = strlen($data) % 4;
    if ($remainder > 0) {
        $data .= str_repeat('=', 4 - $remainder);
    }
    $decoded = base64_decode(strtr($data, '-_', '+/'), true);
    return $decoded === false ? '' : $decoded;
}

function jwt_sign(array $payload, int $ttlSeconds = 604800): string {
    $now = time();
    $header = ['alg' => 'HS256', 'typ' => 'JWT'];
    $claims = array_merge([
        'iat' => $now,
        'exp' => $now + $ttlSeconds,
    ], $payload);

    $h = jwt_base64url_encode((string)json_encode($header));
    $p = jwt_base64url_encode((string)json_encode($claims));
    $sig = hash_hmac('sha256', "$h.$p", jwt_get_secret(), true);
    return "$h.$p." . jwt_base64url_encode($sig);
}

function jwt_extract_bearer_token(): ?string {
    $candidates = [];
    if (isset($_SERVER['HTTP_AUTHORIZATION'])) {
        $candidates[] = $_SERVER['HTTP_AUTHORIZATION'];
    }
    if (isset($_SERVER['REDIRECT_HTTP_AUTHORIZATION'])) {
        $candidates[] = $_SERVER['REDIRECT_HTTP_AUTHORIZATION'];
    }
    if (function_exists('getallheaders')) {
        $headers = getallheaders();
        if (is_array($headers)) {
            foreach ($headers as $k => $v) {
                if (strtolower((string)$k) === 'authorization') {
                    $candidates[] = $v;
                }
            }
        }
    }
    if (function_exists('apache_request_headers')) {
        $headers = apache_request_headers();
        if (is_array($headers)) {
            foreach ($headers as $k => $v) {
                if (strtolower((string)$k) === 'authorization') {
                    $candidates[] = $v;
                }
            }
        }
    }

    foreach ($candidates as $header) {
        if (preg_match('/Bearer\s+(\S+)/i', (string)$header, $m)) {
            return trim($m[1]);
        }
    }
    return null;
}

function jwt_verify_token(string $token): ?array {
    $parts = explode('.', $token);
    if (count($parts) !== 3) {
        return null;
    }
    [$h, $p, $s] = $parts;
    $expected = jwt_base64url_encode(hash_hmac('sha256', "$h.$p", jwt_get_secret(), true));
    if (!hash_equals($expected, $s)) {
        return null;
    }

    $payloadJson = jwt_base64url_decode($p);
    $payload = json_decode($payloadJson, true);
    if (!is_array($payload)) {
        return null;
    }
    if (!isset($payload['sub']) || !is_numeric($payload['sub'])) {
        return null;
    }
    if (isset($payload['exp']) && time() > (int)$payload['exp']) {
        return null;
    }
    return $payload;
}

/**
 * Verifies Bearer JWT token and enforces ownership against requested user_id (if supplied).
 * Returns the authenticated integer user ID, or emits HTTP 401/403 JSON and exits.
 */
function require_auth_user($requestedUserId = null): int {
    $token = jwt_extract_bearer_token();
    if ($token === null) {
        http_response_code(401);
        echo json_encode([
            'status' => 'unauthorized',
            'success' => false,
            'message' => 'Authentication token required'
        ]);
        exit;
    }

    $payload = jwt_verify_token($token);
    if ($payload === null) {
        http_response_code(401);
        echo json_encode([
            'status' => 'unauthorized',
            'success' => false,
            'message' => 'Invalid or expired authentication token'
        ]);
        exit;
    }

    $authUid = (int)$payload['sub'];
    if ($authUid <= 0) {
        http_response_code(401);
        echo json_encode([
            'status' => 'unauthorized',
            'success' => false,
            'message' => 'Invalid authenticated user'
        ]);
        exit;
    }

    if ($requestedUserId !== null && $requestedUserId !== '' && is_numeric($requestedUserId)) {
        $reqUid = (int)$requestedUserId;
        if ($reqUid > 0 && $reqUid !== $authUid) {
            http_response_code(403);
            echo json_encode([
                'status' => 'forbidden',
                'success' => false,
                'message' => 'Access denied for another user account'
            ]);
            exit;
        }
    }

    return $authUid;
}
?>
