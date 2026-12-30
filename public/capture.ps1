# Captures your own Girls Garden account data once, then removes the temporary certificate.
& {
    py -c "import mitmproxy" 2>$null
    if ($LASTEXITCODE -ne 0) { py -m pip install mitmproxy }
    if ($LASTEXITCODE -ne 0) { Write-Host "Install Python from python.org, then run this again."; return }

    $out = Join-Path (Get-Location) "roster_capture.json"
    $addon = Join-Path $env:TEMP "farfalla_save_roster.py"
    $env:FARFALLA_OUT = $out
    @'
import base64, json, os, time
from mitmproxy import ctx

def response(flow):
    r = flow.request
    if not r.pretty_host.endswith("muvluv-girls-garden.com") or r.path.split("?")[0] != "/api/data/user":
        return
    if flow.response.status_code != 200:
        return
    doc = {"format": "mgg-http-capture", "version": 1, "captured_at": time.strftime("%Y-%m-%dT%H:%M:%S"),
           "request": {"method": r.method, "url": r.pretty_url.split("?")[0], "status": 200},
           "headers": {"x-client-version": r.headers.get("x-client-version", "")},
           "body_b64": base64.b64encode(flow.response.content).decode()}
    with open(os.environ["FARFALLA_OUT"], "w", encoding="utf-8") as f:
        json.dump(doc, f)
    print("Saved " + os.environ["FARFALLA_OUT"] + ". Close the game.", flush=True)
    ctx.master.shutdown()
'@ | Set-Content -Path $addon -Encoding ascii

    $dir = "$env:USERPROFILE\.mitmproxy"
    py -c "from mitmproxy.certs import CertStore; CertStore.from_store(r'$dir', 'mitmproxy', 2048)"
    certutil -user -addstore Root "$dir\mitmproxy-ca-cert.cer" | Out-Null
    $started = Get-Date
    try {
        Write-Host "Now start the game and log in. Press Ctrl+C to cancel."
        py -c "from mitmproxy.tools.main import mitmdump; mitmdump()" -q --mode local:muv_luv_girlsgarden --allow-hosts "muvluv-girls-garden\.com" -s "$addon"
    }
    finally {
        certutil -user -delstore Root mitmproxy | Out-Null
        Remove-Item $addon -ErrorAction SilentlyContinue
        Write-Host "Temporary certificate removed."
    }
    if ((Test-Path $out) -and (Get-Item $out).LastWriteTime -ge $started) {
        # show the folder with the new file selected
        Start-Process explorer.exe "/select,`"$out`""
    }
}
