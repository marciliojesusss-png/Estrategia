<?php

return array(
    'app_env' => 'local',
    'app_base_path' => '/estrategia',
    'app_ano_referencia' => 2026,
    'app_ano_2026_url' => '',
    'app_ano_2027_url' => '',

    'db_driver' => 'sqlsrv',
    'db_host' => 'DF7436SR439',
    'db_database' => 'DB5319_Monitoramento_Estrategia',
    'db_auth_mode' => 'sql',
    'db_username' => 's531902',
    // Nunca versione a senha real. Preencha apenas no servidor.local.php.
    'db_password' => '',

    'auth_provider' => 'legacy_file',
    'ldap_legacy_path' => dirname(APP_ROOT) . '/acessoldap/LDAP.php',
    'auth_require_caixa_loterias_unit' => true,

    'diagnostico_php_version' => '',
);
