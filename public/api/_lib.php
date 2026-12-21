<?php
// Gedeelde functies voor de formulieren van kenazorg.nl.
// Gevoelige instellingen staan BUITEN de webroot in: private/kenazorg-config.php (naast httpdocs).

declare(strict_types=1);

function load_config(): array
{
    $defaults = [
        'recipient'      => 'info@kenazorg.nl',          // ontvanger van alle aanvragen
        'recipients'     => [],                           // optioneel per formulier, bv. ['aanmelding' => 'aanmelding@kenazorg.nl']
        'from_email'     => 'noreply@kenazorg.nl',        // adres op het eigen domein (SPF/DKIM)
        'from_name'      => 'Kena Zorg website',
        'allowed_hosts'  => ['kenazorg.nl', 'www.kenazorg.nl', 'new.kenazorg.nl'], // new. = testomgeving
        'smtp'           => null,                         // ['host'=>'', 'port'=>587, 'secure'=>'tls'|'ssl', 'user'=>'', 'pass'=>'']
        'graph'          => null,                         // Microsoft 365: ['tenant_id'=>'', 'client_id'=>'', 'client_secret'=>''] – heeft voorrang op smtp
        'anthropic'      => null,                         // chatbot-AI: ['api_key'=>'', 'model'=>'claude-haiku-5-5', 'max_tokens'=>350]
        'chat_log'       => true,                         // geanonimiseerd chatlogboek in private/chatlogs (3 maanden)
        'graph_login'    => 'https://login.microsoftonline.com',
        'graph_api'      => 'https://graph.microsoft.com/v1.0',
    ];
    $file = dirname(__DIR__, 2) . '/private/kenazorg-config.php';
    if (is_file($file)) {
        $cfg = require $file;
        if (is_array($cfg)) return array_replace($defaults, $cfg, ['_config' => 'gevonden']);
        return array_replace($defaults, ['_config' => 'ongeldig']);
    }
    return array_replace($defaults, ['_config' => 'niet_gevonden']);
}

/** Korte, niet-gevoelige reden waarom versturen mislukte (voor diagnose). */
function mail_fail(string $reason): bool
{
    $GLOBALS['kena_mail_error'] = $reason;
    error_log('kenazorg mail: ' . $reason);
    return false;
}

/** Haalt alleen de Microsoft-foutcode uit een antwoord (geen tokens of inhoud). */
function graph_error_code(string $res): string
{
    $d = json_decode($res, true);
    $c = $d['error']['code'] ?? $d['error'] ?? 'onbekend';
    return preg_replace('/[^A-Za-z0-9_.\-]/', '', is_string($c) ? $c : 'onbekend') ?: 'onbekend';
}

function json_response(int $status, array $data): never
{
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    header('X-Content-Type-Options: nosniff');
    echo json_encode($data, JSON_UNESCAPED_UNICODE);
    exit;
}

function require_same_origin(array $cfg): void
{
    $origin = $_SERVER['HTTP_ORIGIN'] ?? $_SERVER['HTTP_REFERER'] ?? '';
    $host = strtolower((string) parse_url($origin, PHP_URL_HOST));
    if ($host === '' || !in_array($host, $cfg['allowed_hosts'], true)) {
        json_response(403, ['ok' => false, 'error' => 'Ongeldige aanvraag.']);
    }
}

/** Eenvoudige rate limit per IP op basis van een tijdelijk bestand. */
function rate_limit(string $key, int $max, int $seconds): void
{
    $ip = $_SERVER['REMOTE_ADDR'] ?? 'onbekend';
    $file = sys_get_temp_dir() . '/kena_rl_' . hash('sha256', $key . '|' . $ip);
    $now = time();
    $hits = [];
    if (is_file($file)) {
        $hits = array_filter(
            array_map('intval', explode(',', (string) file_get_contents($file))),
            fn ($t) => $t > $now - $seconds
        );
    }
    if (count($hits) >= $max) {
        json_response(429, ['ok' => false, 'error' => 'Je hebt al een paar keer een formulier verstuurd. Probeer het over een paar minuten opnieuw of bel ons.']);
    }
    $hits[] = $now;
    file_put_contents($file, implode(',', $hits), LOCK_EX);
}

function clean_line(string $v, int $max = 200): string
{
    $v = trim(preg_replace('/[\r\n\t]+/', ' ', $v) ?? '');
    return mb_substr($v, 0, $max);
}

function clean_text(string $v, int $max = 5000): string
{
    $v = str_replace("\r\n", "\n", trim($v));
    return mb_substr($v, 0, $max);
}

function h(string $v): string
{
    return htmlspecialchars($v, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}

function encode_header(string $v): string
{
    return '=?UTF-8?B?' . base64_encode($v) . '?=';
}

/**
 * Verstuur een HTML-mail met platte-tekstversie en optionele bijlagen.
 * Gebruikt SMTP als dat in de config staat, anders mail() met -f (envelope sender).
 *
 * @param array<int, array{name:string, path:string, type:string}> $attachments
 */
function send_mail(array $cfg, string $to, string $subject, string $html, string $text, ?string $replyTo = null, array $attachments = []): bool
{
    $boundaryAlt = 'alt_' . bin2hex(random_bytes(12));
    $boundaryMix = 'mix_' . bin2hex(random_bytes(12));
    $fromHeader = encode_header($cfg['from_name']) . ' <' . $cfg['from_email'] . '>';

    $headers = [
        'Date: ' . date('r'),
        'From: ' . $fromHeader,
        'Message-ID: <' . bin2hex(random_bytes(16)) . '@' . substr(strrchr($cfg['from_email'], '@'), 1) . '>',
        'MIME-Version: 1.0',
    ];
    if ($replyTo && filter_var($replyTo, FILTER_VALIDATE_EMAIL)) $headers[] = 'Reply-To: ' . $replyTo;

    $alt = "--$boundaryAlt\r\nContent-Type: text/plain; charset=UTF-8\r\nContent-Transfer-Encoding: base64\r\n\r\n"
        . chunk_split(base64_encode($text))
        . "--$boundaryAlt\r\nContent-Type: text/html; charset=UTF-8\r\nContent-Transfer-Encoding: base64\r\n\r\n"
        . chunk_split(base64_encode($html))
        . "--$boundaryAlt--\r\n";

    if ($attachments) {
        $headers[] = "Content-Type: multipart/mixed; boundary=\"$boundaryMix\"";
        $body = "--$boundaryMix\r\nContent-Type: multipart/alternative; boundary=\"$boundaryAlt\"\r\n\r\n" . $alt;
        foreach ($attachments as $a) {
            $name = preg_replace('/[^\w.\- ]+/u', '_', $a['name']) ?: 'bijlage';
            $body .= "--$boundaryMix\r\nContent-Type: {$a['type']}; name=\"" . encode_header($name) . "\"\r\n"
                . "Content-Transfer-Encoding: base64\r\nContent-Disposition: attachment; filename=\"" . encode_header($name) . "\"\r\n\r\n"
                . chunk_split(base64_encode((string) file_get_contents($a['path'])));
        }
        $body .= "--$boundaryMix--\r\n";
    } else {
        $headers[] = "Content-Type: multipart/alternative; boundary=\"$boundaryAlt\"";
        $body = $alt;
    }

    if (!empty($cfg['graph']['client_id'])) {
        return graph_send($cfg, $to, $subject, $html, $replyTo, $attachments);
    }
    if (!empty($cfg['smtp']['host'])) {
        return smtp_send($cfg, $to, encode_header($subject), $headers, $body);
    }
    $ok = mail($to, encode_header($subject), $body, implode("\r\n", $headers), '-f' . $cfg['from_email']);
    return $ok ?: mail_fail('php_mail_mislukt');
}

/** Minimale SMTP-client (STARTTLS of SSL, AUTH LOGIN). */
function smtp_send(array $cfg, string $to, string $subject, array $headers, string $body): bool
{
    $s = $cfg['smtp'];
    $secure = $s['secure'] ?? 'tls';
    $host = ($secure === 'ssl' ? 'ssl://' : 'tcp://') . $s['host'] . ':' . (int) ($s['port'] ?? 587);
    $fp = @stream_socket_client($host, $errno, $errstr, 15);
    if (!$fp) {
        return mail_fail('smtp_verbinding');
    }
    stream_set_timeout($fp, 15);
    $read = function () use ($fp): string {
        $data = '';
        while (($line = fgets($fp, 515)) !== false) {
            $data .= $line;
            if (isset($line[3]) && $line[3] === ' ') break;
        }
        return $data;
    };
    $cmd = function (string $c, array $ok) use ($fp, $read): bool {
        fwrite($fp, $c . "\r\n");
        $r = $read();
        if (!in_array((int) substr($r, 0, 3), $ok, true)) {
            error_log('SMTP fout bij "' . explode(' ', $c)[0] . '": ' . trim($r));
            return false;
        }
        return true;
    };
    $ehlo = 'EHLO ' . (substr(strrchr($cfg['from_email'], '@'), 1) ?: 'localhost');
    $ok = (int) substr($read(), 0, 3) === 220 && $cmd($ehlo, [250]);
    if ($ok && $secure === 'tls') {
        $ok = $cmd('STARTTLS', [220])
            && stream_socket_enable_crypto($fp, true, STREAM_CRYPTO_METHOD_TLSv1_2_CLIENT | STREAM_CRYPTO_METHOD_TLSv1_3_CLIENT)
            && $cmd($ehlo, [250]);
    }
    if ($ok && !empty($s['user'])) {
        $ok = $cmd('AUTH LOGIN', [334]) && $cmd(base64_encode($s['user']), [334]) && $cmd(base64_encode($s['pass']), [235]);
    }
    $ok = $ok && $cmd('MAIL FROM:<' . $cfg['from_email'] . '>', [250]) && $cmd('RCPT TO:<' . $to . '>', [250, 251]) && $cmd('DATA', [354]);
    if ($ok) {
        $msg = implode("\r\n", array_merge(["To: <$to>", "Subject: $subject"], $headers)) . "\r\n\r\n" . $body;
        $msg = preg_replace('/^\./m', '..', $msg);
        $ok = $cmd($msg . "\r\n.", [250]);
    }
    @fwrite($fp, "QUIT\r\n");
    fclose($fp);
    return $ok;
}


/* ------------------------------------------------------------------ */
/* Microsoft 365 via Microsoft Graph (app-registratie, Mail.Send)      */
/* ------------------------------------------------------------------ */

const GRAPH_INLINE_MAX = 3000000; // bytes; base64 + JSON blijft onder de 4 MB-limiet van Graph

function graph_http(string $method, string $url, array $headers, ?string $body): array
{
    $ch = curl_init($url);
    curl_setopt_array($ch, [
        CURLOPT_CUSTOMREQUEST  => $method,
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_HTTPHEADER     => $headers,
        CURLOPT_TIMEOUT        => 30,
    ]);
    if ($body !== null) curl_setopt($ch, CURLOPT_POSTFIELDS, $body);
    $res = curl_exec($ch);
    $code = (int) curl_getinfo($ch, CURLINFO_RESPONSE_CODE);
    if ($res === false) $GLOBALS['kena_curl_error'] = curl_errno($ch);
    curl_close($ch);
    return [$code, is_string($res) ? $res : ''];
}

/** Haalt een access token op (client credentials) en bewaart het tot kort voor het verloopt. */
function graph_token_cache(array $cfg): string
{
    $g = $cfg['graph'];
    return sys_get_temp_dir() . '/kena_graph_' . hash('sha256', $g['tenant_id'] . $g['client_id']);
}

function graph_token(array $cfg, bool $fresh = false): ?string
{
    $g = $cfg['graph'];
    $cache = graph_token_cache($cfg);
    if ($fresh) @unlink($cache);
    if (is_file($cache)) {
        $c = json_decode((string) file_get_contents($cache), true);
        if (is_array($c) && ($c['exp'] ?? 0) > time() + 60) return $c['token'];
    }
    [$code, $res] = graph_http('POST', rtrim($cfg['graph_login'], '/') . '/' . rawurlencode($g['tenant_id']) . '/oauth2/v2.0/token',
        ['Content-Type: application/x-www-form-urlencoded'],
        http_build_query([
            'client_id'     => $g['client_id'],
            'client_secret' => $g['client_secret'],
            'scope'         => 'https://graph.microsoft.com/.default',
            'grant_type'    => 'client_credentials',
        ]));
    $d = json_decode($res, true);
    if ($code !== 200 || empty($d['access_token'])) {
        mail_fail("graph_token_$code:" . graph_error_code($res));
        return null;
    }
    file_put_contents($cache, json_encode(['token' => $d['access_token'], 'exp' => time() + (int) ($d['expires_in'] ?? 3000)]), LOCK_EX);
    @chmod($cache, 0600);
    return $d['access_token'];
}

/**
 * Verstuurt via POST /users/{afzender}/... zodat de mail echt uit de Microsoft 365-mailbox komt
 * (SPF/DKIM kloppen, kopie in Verzonden items). Met bijlagen: concept maken, bijlagen toevoegen
 * (grote bestanden via een upload-sessie) en daarna versturen.
 */
function graph_send(array $cfg, string $to, string $subject, string $html, ?string $replyTo, array $attachments): bool
{
    if (!function_exists('curl_init')) return mail_fail('php_curl_ontbreekt');
    if (empty($cfg['graph']['tenant_id']) || empty($cfg['graph']['client_secret'])) return mail_fail('graph_config_onvolledig');
    if (graph_send_once($cfg, $to, $subject, $html, $replyTo, $attachments, false)) return true;
    // Geweigerd (401/403)? Mogelijk een bewaard token van vóór het verlenen van rechten: één keer opnieuw met een vers token.
    if (preg_match('/^graph_\w+_(401|403):/', $GLOBALS['kena_mail_error'] ?? '')) {
        unset($GLOBALS['kena_mail_error']);
        return graph_send_once($cfg, $to, $subject, $html, $replyTo, $attachments, true);
    }
    return false;
}

function graph_send_once(array $cfg, string $to, string $subject, string $html, ?string $replyTo, array $attachments, bool $fresh): bool
{
    $token = graph_token($cfg, $fresh);
    if (!$token) return false;
    $api = rtrim($cfg['graph_api'], '/') . '/users/' . rawurlencode($cfg['from_email']);
    $auth = ['Authorization: Bearer ' . $token, 'Content-Type: application/json'];

    $message = [
        'subject'      => $subject,
        'body'         => ['contentType' => 'HTML', 'content' => $html],
        'toRecipients' => [['emailAddress' => ['address' => $to]]],
        'from'         => ['emailAddress' => ['address' => $cfg['from_email'], 'name' => $cfg['from_name']]],
    ];
    if ($replyTo && filter_var($replyTo, FILTER_VALIDATE_EMAIL)) {
        $message['replyTo'] = [['emailAddress' => ['address' => $replyTo]]];
    }

    // Bijlagen tot samen 3 MB gaan direct mee in sendMail (alleen Mail.Send nodig).
    // Grotere bijlagen alleen als 'large_attachments' aan staat (vereist ook Mail.ReadWrite).
    $total = array_sum(array_map(fn ($a) => (int) filesize($a['path']), $attachments));
    if ($attachments && ($total <= GRAPH_INLINE_MAX || empty($cfg['graph']['large_attachments']))) {
        if ($total > GRAPH_INLINE_MAX) return mail_fail('bijlagen_te_groot');
        $message['attachments'] = array_map(fn ($a) => [
            '@odata.type'  => '#microsoft.graph.fileAttachment',
            'name'         => preg_replace('/[^\w.\- ]+/u', '_', $a['name']) ?: 'bijlage',
            'contentType'  => $a['type'],
            'contentBytes' => base64_encode((string) file_get_contents($a['path'])),
        ], $attachments);
        $attachments = [];
    }

    if (!$attachments) {
        [$code, $res] = graph_http('POST', "$api/sendMail", $auth, json_encode(['message' => $message, 'saveToSentItems' => true]));
        if ($code !== 202) return mail_fail("graph_sendmail_$code:" . graph_error_code($res));
        return true;
    }

    [$code, $res] = graph_http('POST', "$api/messages", $auth, json_encode($message));
    $draft = json_decode($res, true);
    if ($code !== 201 || empty($draft['id'])) {
        return mail_fail("graph_concept_$code:" . graph_error_code($res));
    }
    $msgUrl = "$api/messages/" . rawurlencode($draft['id']);

    foreach ($attachments as $a) {
        $name = preg_replace('/[^\w.\- ]+/u', '_', $a['name']) ?: 'bijlage';
        $bytes = (string) file_get_contents($a['path']);
        $size = strlen($bytes);
        if ($size < 3 * 1024 * 1024) {
            [$code, $res] = graph_http('POST', "$msgUrl/attachments", $auth, json_encode([
                '@odata.type'  => '#microsoft.graph.fileAttachment',
                'name'         => $name,
                'contentType'  => $a['type'],
                'contentBytes' => base64_encode($bytes),
            ]));
            if ($code !== 201) {
                return mail_fail("graph_bijlage_$code:" . graph_error_code($res));
            }
            continue;
        }
        // Groter dan 3 MB: upload-sessie in delen van max. 4 MB (veelvoud van 320 KB).
        [$code, $res] = graph_http('POST', "$msgUrl/attachments/createUploadSession", $auth, json_encode([
            'AttachmentItem' => ['attachmentType' => 'file', 'name' => $name, 'size' => $size, 'contentType' => $a['type']],
        ]));
        $session = json_decode($res, true);
        if ($code !== 201 || empty($session['uploadUrl'])) {
            return mail_fail("graph_uploadsessie_$code:" . graph_error_code($res));
        }
        $chunk = 320 * 1024 * 12;
        for ($offset = 0; $offset < $size; $offset += $chunk) {
            $part = substr($bytes, $offset, $chunk);
            $end = $offset + strlen($part) - 1;
            [$code, $res] = graph_http('PUT', $session['uploadUrl'], [
                'Content-Type: application/octet-stream',
                'Content-Length: ' . strlen($part),
                "Content-Range: bytes $offset-$end/$size",
            ], $part);
            if (!in_array($code, [200, 201], true)) {
                return mail_fail("graph_upload_$code:" . graph_error_code($res));
            }
        }
    }

    [$code, $res] = graph_http('POST', "$msgUrl/send", ['Authorization: Bearer ' . $token, 'Content-Length: 0'], '');
    if ($code !== 202) return mail_fail("graph_send_$code:" . graph_error_code($res));
    return true;
}
