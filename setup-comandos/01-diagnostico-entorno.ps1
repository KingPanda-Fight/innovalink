# 01 - Diagnóstico del entorno de desarrollo (Windows / PowerShell)
# Verifica las herramientas base instaladas en el sistema.

$tools = @('node', 'npm', 'npx', 'pnpm', 'python', 'pip', 'git', 'docker')
foreach ($t in $tools) {
    $cmd = Get-Command $t -ErrorAction SilentlyContinue
    if ($cmd) {
        $ver = & $t --version 2>&1 | Select-Object -First 1
        Write-Output "$t : OK ($ver)"
    } else {
        Write-Output "$t : MISSING"
    }
}
