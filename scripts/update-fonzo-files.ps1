Get-ChildItem -Path 'src/app/fonzo' -Recurse -Filter '*.tsx' | ForEach-Object {
    $content = Get-Content $_.FullName -Raw
    $content = $content -replace "'bubblo'", "'fonzo'"
    $content = $content -replace '"bubblo"', '"fonzo"'
    $content = $content -replace 'bubblo-home', 'fonzo-home'
    $content = $content -replace 'BubbloHome', 'FonzoHome'
    $content = $content -replace 'Bubblo', 'Fonzo'
    $content = $content -replace 'why-bubblo', 'why-fonzo'
    $content = $content -replace '@/components/storefront/bubblo/', '@/components/storefront/fonzo/'
    Set-Content $_.FullName -Value $content -NoNewline
}

Write-Host "All fonzo files updated!"





