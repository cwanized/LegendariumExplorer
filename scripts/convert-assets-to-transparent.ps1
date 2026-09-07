param(
    [string]$SourceRoot = "assetts",
    [string]$TargetRoot = "assetts\\transparent",
    [int]$SolidTolerance = 44,
    [int]$FeatherTolerance = 88
)

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

Add-Type -AssemblyName System.Drawing

function Get-ColorDistanceSq {
    param(
        [System.Drawing.Color]$A,
        [System.Drawing.Color]$B
    )

    $dr = [int]$A.R - [int]$B.R
    $dg = [int]$A.G - [int]$B.G
    $db = [int]$A.B - [int]$B.B
    return ($dr * $dr) + ($dg * $dg) + ($db * $db)
}

function New-TransparentBitmap {
    param(
        [System.Drawing.Bitmap]$InputBitmap,
        [int]$SolidTol,
        [int]$FeatherTol
    )

    $width = $InputBitmap.Width
    $height = $InputBitmap.Height

    $corners = @(
        $InputBitmap.GetPixel(0, 0),
        $InputBitmap.GetPixel($width - 1, 0),
        $InputBitmap.GetPixel(0, $height - 1),
        $InputBitmap.GetPixel($width - 1, $height - 1)
    )

    $avgR = [int](($corners | Measure-Object -Property R -Average).Average)
    $avgG = [int](($corners | Measure-Object -Property G -Average).Average)
    $avgB = [int](($corners | Measure-Object -Property B -Average).Average)
    $background = [System.Drawing.Color]::FromArgb(255, $avgR, $avgG, $avgB)

    $solidSq = $SolidTol * $SolidTol
    $featherSq = $FeatherTol * $FeatherTol

    $output = New-Object System.Drawing.Bitmap($width, $height, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)

    for ($y = 0; $y -lt $height; $y++) {
        for ($x = 0; $x -lt $width; $x++) {
            $px = $InputBitmap.GetPixel($x, $y)
            $distSq = Get-ColorDistanceSq -A $px -B $background

            if ($distSq -le $solidSq) {
                $output.SetPixel($x, $y, [System.Drawing.Color]::FromArgb(0, $px.R, $px.G, $px.B))
                continue
            }

            if ($distSq -le $featherSq) {
                $t = ($distSq - $solidSq) / [double]([Math]::Max(1, $featherSq - $solidSq))
                $alpha = [int]([Math]::Round(255.0 * $t))
                if ($alpha -lt 0) { $alpha = 0 }
                if ($alpha -gt 255) { $alpha = 255 }
                $output.SetPixel($x, $y, [System.Drawing.Color]::FromArgb($alpha, $px.R, $px.G, $px.B))
                continue
            }

            $output.SetPixel($x, $y, [System.Drawing.Color]::FromArgb(255, $px.R, $px.G, $px.B))
        }
    }

    return $output
}

if (-not (Test-Path -LiteralPath $SourceRoot)) {
    throw "Source root not found: $SourceRoot"
}

$sourceRootFull = (Resolve-Path -LiteralPath $SourceRoot).Path
if (-not (Test-Path -LiteralPath $TargetRoot)) {
    New-Item -ItemType Directory -Path $TargetRoot | Out-Null
}
$targetRootFull = (Resolve-Path -LiteralPath $TargetRoot).Path

$files = Get-ChildItem -Path $sourceRootFull -Recurse -Filter *.png -File |
    Where-Object { -not $_.FullName.StartsWith($targetRootFull, [System.StringComparison]::OrdinalIgnoreCase) }

foreach ($file in $files) {
    $relative = $file.FullName.Substring($sourceRootFull.Length).TrimStart('\\')
    $targetPath = Join-Path $targetRootFull $relative
    $targetDir = Split-Path -Parent $targetPath

    if (-not (Test-Path -LiteralPath $targetDir)) {
        New-Item -ItemType Directory -Path $targetDir -Force | Out-Null
    }

    $inputBitmap = $null
    $outputBitmap = $null

    try {
        $inputBitmap = [System.Drawing.Bitmap]::FromFile($file.FullName)
        $outputBitmap = New-TransparentBitmap -InputBitmap $inputBitmap -SolidTol $SolidTolerance -FeatherTol $FeatherTolerance
        $outputBitmap.Save($targetPath, [System.Drawing.Imaging.ImageFormat]::Png)
        Write-Host "Converted: $relative"
    }
    finally {
        if ($outputBitmap) { $outputBitmap.Dispose() }
        if ($inputBitmap) { $inputBitmap.Dispose() }
    }
}

Write-Host "Done. Transparent assets in: $targetRootFull"
