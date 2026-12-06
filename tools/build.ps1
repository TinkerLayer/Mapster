# Makes Mapster.html: the whole app in one file, to use or to send to anyone (Windows or Mac).
#
# It is index.html with the style sheet and every script written into it, so it needs no other file: it can be
# mailed, opened straight from a .zip or copied alone to a USB stick. Mapster.html is never edited by hand. Change
# index.html, css\ or js\ and run this again (or double-click "Make shareable copy.bat").
param([string]$Out = 'Mapster.html')
$ErrorActionPreference = 'Stop'

$root = Split-Path -Parent $PSScriptRoot
$utf8 = New-Object System.Text.UTF8Encoding($false)   # no byte-order mark
function Read-Source([string]$rel) {
  $path = Join-Path $root ($rel -replace '/', '\')
  if (-not (Test-Path $path -PathType Leaf)) { throw "index.html refers to $rel, which does not exist" }
  # one newline convention throughout, so the result does not depend on how a file was last saved
  return [IO.File]::ReadAllText($path, $utf8).Replace("`r`n", "`n").TrimEnd()
}

try {
  $html = Read-Source 'index.html'
  $inlined = New-Object System.Collections.Generic.List[string]

  # <link rel="stylesheet" href="css/style.css?v=2">  ->  <style>...</style>
  $html = [regex]::Replace($html, '<link rel="stylesheet" href="([^"?]+)(\?[^"]*)?">', [System.Text.RegularExpressions.MatchEvaluator] {
      param($m)
      $inlined.Add($m.Groups[1].Value)
      $css = (Read-Source $m.Groups[1].Value) -replace '(?i)</style', '<\/style'
      return "<style>`n$css`n</style>"
    })

  # <script src="js/app.js?v=4"></script>  ->  <script>...</script>, each script kept as a script of its own.
  # Nothing in a script may look like the end of the script element (or the start of an HTML comment) to the browser.
  $html = [regex]::Replace($html, '<script src="([^"?]+)(\?[^"]*)?"></script>', [System.Text.RegularExpressions.MatchEvaluator] {
      param($m)
      $inlined.Add($m.Groups[1].Value)
      $js = (Read-Source $m.Groups[1].Value) -replace '(?i)</script', '<\/script' -replace '<!--', '<\!--'
      return "<script>`n$js`n</script>"
    })

  # What only makes sense for the folder of separate files is left out.
  $html = [regex]::Replace($html, '(?s)[ \t]*<!--folder-only-->.*?<!--/folder-only-->[ \t]*\n?', '')

  # Say what this file is, and when it was made (shown when the pointer rests on the name).
  $when = (Get-Date).ToString('d MMMM yyyy', [Globalization.CultureInfo]::InvariantCulture)
  $note = "<!-- Mapster: the whole app in this one file. Made on $when by tools/build.ps1 from index.html, css/ and js/.`n     To change Mapster, change those files and build again; this file is written anew each time. -->"
  $html = $html -replace '(?i)^<!doctype html>', "<!doctype html>`n$note"
  $html = $html.Replace('<div class="brand">', "<div class=`"brand`" title=`"Mapster, the whole app in one file. This copy was made on $when.`">")

  # Nothing may still point at another file.
  $left = [regex]::Matches($html, '<(script|link|img|iframe)\b[^>]*\b(src|href)="(?!data:)[^"]*"')
  if ($left.Count) { throw "it would still refer to other files: $(($left | ForEach-Object { $_.Value }) -join ', ')" }
  if (@($inlined | Where-Object { $_ -like '*.js' }).Count -lt 1 -or @($inlined | Where-Object { $_ -like '*.css' }).Count -lt 1) { throw 'index.html names no style sheet or no scripts to write in' }

  # Written last, so a build that fails leaves the previous copy as it was.
  $target = Join-Path $root $Out
  [IO.File]::WriteAllText($target, $html + "`n", $utf8)
  $kb = [Math]::Round((Get-Item $target).Length / 1KB)
  Write-Host "Made $Out ($kb KB): index.html with $($inlined.Count) files written into it"
  Write-Host "  $($inlined -join ', ')"
  Write-Host "It is the whole of Mapster. Send that one file to anyone - they double-click it, on Windows or Mac."
} catch {
  $e = $_.Exception
  while ($e.InnerException) { $e = $e.InnerException }
  Write-Host "Could not make ${Out}: $($e.Message)"
  exit 1
}
