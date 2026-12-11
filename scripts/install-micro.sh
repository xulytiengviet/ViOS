#!/usr/bin/env bash
set -euo pipefail
if [ "$(id -u)" = 0 ] || [ "$(uname -m)" != aarch64 ]; then echo "Run as non-root ARM64 desktop user."; exit 1; fi
. /etc/os-release
if [ "${ID:-}" != debian ]; then echo "Use Armbian Debian ARM64 XFCE."; exit 1; fi
root="$(cd "$(dirname "$0")/.." && pwd)"
src="$root/recipes-devtools/unkernel-web/files"
for f in index.html apps.mjs app-core.mjs desktop.mjs trit.mjs vim-web.mjs vim-ui.mjs prompt-core.mjs prompt-ui.mjs vim-codec.mjs cvnss-core.mjs CVNSS-LICENSE; do test -s "$src/$f"; done
sudo apt-get update
sudo apt-get install -y chromium python3 curl fonts-dejavu-core
app="$HOME/.local/share/vios-micro"
mkdir -p "$app/www" "$HOME/.config/systemd/user" "$HOME/.config/autostart" "$HOME/.local/bin"
for f in index.html apps.mjs app-core.mjs desktop.mjs trit.mjs vim-web.mjs vim-ui.mjs prompt-core.mjs prompt-ui.mjs vim-codec.mjs cvnss-core.mjs CVNSS-LICENSE; do install -m 0644 "$src/$f" "$app/www/$f"; done
install -m 0644 "$root/version.json" "$root/compatibility.json" "$root/hardware/orangepi-zero3-4gb.json" "$app/www/"
cat > "$HOME/.config/systemd/user/vios-micro.service" <<'EOF'
[Unit]
Description=ViOS Micro loopback workspace
[Service]
ExecStart=/usr/bin/python3 -m http.server 8765 --bind 127.0.0.1 --directory %h/.local/share/vios-micro/www
Restart=on-failure
NoNewPrivileges=true
[Install]
WantedBy=default.target
EOF
cat > "$HOME/.local/bin/vios-micro" <<'EOF'
#!/usr/bin/env bash
set -euo pipefail
systemctl --user start vios-micro.service
url=http://127.0.0.1:8765
for i in $(seq 1 30); do
  if curl --noproxy '*' --fail --silent --max-time 1 "$url/version.json" | python3 -c 'import json,sys; assert json.load(sys.stdin)["referenceHardware"]=="orangepi-zero3-4gb"' 2>/dev/null; then
    exec chromium --user-data-dir="$HOME/.local/share/vios-micro/chromium" --no-first-run --kiosk "$url/?profile=micro"
  fi
  sleep 1
done
echo "ViOS local service unavailable" >&2
exit 1
EOF
chmod 0755 "$HOME/.local/bin/vios-micro"
cat > "$HOME/.config/autostart/vios-micro.desktop" <<'EOF'
[Desktop Entry]
Type=Application
Name=ViOS Micro
Exec=sh -c "exec $HOME/.local/bin/vios-micro"
Terminal=false
EOF
systemctl --user daemon-reload
systemctl --user enable --now vios-micro.service
echo "Run ~/.local/bin/vios-micro from XFCE or log out and in. Configure desktop auto-login separately."
