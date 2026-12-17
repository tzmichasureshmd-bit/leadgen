$base = "c:\Users\danie\Desktop\LEADGEN\app\(components)\(content-layout)\dashboard"
$files = Get-ChildItem -Path $base -Recurse -Filter "page.js" -File

foreach ($f in $files) {
    $content = Get-Content $f.FullName -Raw -Encoding UTF8
    # Fix: move "use client" before export const dynamic
    if ($content -match '^export const dynamic = "force-dynamic";\r?\n"use client";') {
        $content = $content -replace '^export const dynamic = "force-dynamic";\r?\n"use client";', '"use client";' + "`nexport const dynamic = `"force-dynamic`";"
        Set-Content -Path $f.FullName -Value $content -Encoding UTF8 -NoNewline
        Write-Host "Fixed: $($f.Name)"
    }
}

# Fix layout files too
$layouts = @(
    "c:\Users\danie\Desktop\LEADGEN\app\(components)\layout.js",
    "c:\Users\danie\Desktop\LEADGEN\app\(components)\(content-layout)\layout.js"
)
foreach ($f in $layouts) {
    $content = Get-Content $f -Raw -Encoding UTF8
    if ($content -match '^export const dynamic = "force-dynamic";\r?\n"use client";') {
        $content = $content -replace '^export const dynamic = "force-dynamic";\r?\n"use client";', '"use client";' + "`nexport const dynamic = `"force-dynamic`";"
        Set-Content -Path $f -Value $content -Encoding UTF8 -NoNewline
        Write-Host "Fixed layout: $f"
    }
}
Write-Host "DONE"
