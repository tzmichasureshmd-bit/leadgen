$root = "c:\Users\danie\Desktop\LEADGEN"

# Fix all files under app/ and shared/
$files = Get-ChildItem -Path "$root\app", "$root\shared" -Recurse -Include "*.js","*.jsx" -File

foreach ($f in $files) {
    $content = Get-Content $f.FullName -Raw -Encoding UTF8
    $original = $content

    # Replace any relative path that goes up to shared/ with @/shared/
    $content = $content -replace '"\.\./+shared/', '"@/shared/'
    $content = $content -replace "'\.\.\/+shared/", "'@/shared/"

    # Fix paths like ../../../../shared/ -> @/shared/
    $content = $content -replace '"(\.\./){1,8}shared/', '"@/shared/'
    $content = $content -replace "'(\.\./){1,8}shared/", "'@/shared/"

    if ($content -ne $original) {
        Set-Content -Path $f.FullName -Value $content -Encoding UTF8 -NoNewline
        Write-Host "Fixed: $($f.FullName)"
    }
}
Write-Host "DONE"
