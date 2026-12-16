const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const root = path.join(__dirname, "..");
const serverScript = fs.readFileSync(path.join(root, "scripts/servidor.ps1"), "utf8");
const exampleConfig = fs.readFileSync(path.join(root, "app/config/servidor.local.php.example"), "utf8");
const gitignore = fs.readFileSync(path.join(root, ".gitignore"), "utf8");

assert.doesNotMatch(serverScript, /DB_CONNECTION\s*=\s*['"][^'"]+['"]/, "O iniciador nao deve trocar o driver SQL Server.");
assert.match(serverScript, /servidor-local\.port/);
assert.match(serverScript, /Get-PortInUse/);
assert.match(serverScript, /Usando a porta/);
assert.match(serverScript, /\[string\]\$Ano/);
assert.match(serverScript, /\$Ano -eq 'ambos'/);
assert.match(serverScript, /Estrategia_2027/);
assert.match(serverScript, /APP_ANO_2027_URL/);
assert.match(exampleConfig, /'db_driver'\s*=>\s*'sqlsrv'/);
assert.match(exampleConfig, /'app_env'\s*=>\s*'development'/);
assert.match(gitignore, /\/app\/config\/servidor\.local\.php/);

console.log("Configuracao local: SQL Server obrigatorio sem versionar credenciais.");
