<?php
// Kopieer dit bestand naar /private/kenazorg-config.php op de server (naast httpdocs en new.kenazorg.nl, NIET erin).
// Vul de geheimen zelf in via Plesk; zet ze nooit in de repo.
return [
    'recipient'     => 'info@kenazorg.nl',    // hier komen alle formulieren binnen
    'recipients'    => [
        // 'aanmelding'   => 'aanmelding@kenazorg.nl',
        // 'sollicitatie' => 'administratie@kenazorg.nl',
    ],
    'from_email'    => 'info@kenazorg.nl',    // afzender: de Microsoft 365-mailbox
    'from_name'     => 'Kena Zorg',
    'allowed_hosts' => ['kenazorg.nl', 'www.kenazorg.nl', 'new.kenazorg.nl'],

    // Microsoft 365 via Microsoft Graph (aanbevolen). App-registratie in Entra met
    // Microsoft Graph > Toepassingsmachtiging > Mail.Send (+ beheerderstoestemming).
    'graph' => [
        'tenant_id'     => '',   // Directory (tenant) ID
        'client_id'     => '',   // Application (client) ID
        'client_secret' => '',   // Waarde van het client secret (niet de Secret ID)
        // Bijlagen groter dan 3 MB (tot 20 MB) toestaan. Vereist ook Mail.ReadWrite,
        // bij voorkeur beperkt tot info@ via Exchange RBAC for Applications.
        // 'large_attachments' => true,   // pas aanzetten als Mail.ReadWrite beperkt is tot info@ (en grens in Form.tsx naar 20 MB)
    ],

    // Chatbot Kena: vrije vragen via Claude (Anthropic). Zonder sleutel werkt de chatbot met knoppen
    // en vaste antwoorden. Sleutel aanmaken op console.anthropic.com (met verwerkersovereenkomst).
    'anthropic' => [
        'api_key'    => '',                  // invullen op de server
        'model'      => 'claude-haiku-5-5',
        'max_tokens' => 350,
    ],
    'chat_log' => true,                      // geanonimiseerd logboek in private/chatlogs, 3 maanden bewaard

    // Alternatief zonder Graph (wordt eind december 2026 standaard uitgezet door Microsoft):
    // 'smtp' => ['host' => 'smtp.office365.com', 'port' => 587, 'secure' => 'tls', 'user' => 'info@kenazorg.nl', 'pass' => ''],
];
