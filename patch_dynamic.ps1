$base = "c:\Users\danie\Desktop\LEADGEN\app\(components)\(content-layout)\dashboard"
$files = Get-ChildItem -Path $base -Recurse -Filter "page.js" -File

foreach ($f in $files) {
    $content = Get-Content $f.FullName -Raw -Encoding UTF8
    if ($content -notmatch 'export const dynamic') {
        $newContent = 'export const dynamic = "force-dynamic";' + "`n" + $content
        Set-Content -Path $f.FullName -Value $newContent -Encoding UTF8 -NoNewline
        Write-Host "Patched: $($f.FullName)"
    }
}

# Also patch layout files
$layouts = @(
    "c:\Users\danie\Desktop\LEADGEN\app\(components)\layout.js",
    "c:\Users\danie\Desktop\LEADGEN\app\(components)\(content-layout)\layout.js"
)
foreach ($f in $layouts) {
    $content = Get-Content $f -Raw -Encoding UTF8
    if ($content -notmatch 'export const dynamic') {
        $newContent = 'export const dynamic = "force-dynamic";' + "`n" + $content
        Set-Content -Path $f -Value $newContent -Encoding UTF8 -NoNewline
        Write-Host "Patched layout: $f"
    }
}
Write-Host "DONE"
