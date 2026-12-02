#!/bin/sh
set -e

PORT="${PORT:-80}"

cat <<EOF > /etc/nginx/conf.d/default.conf
server {
    listen ${PORT};
    server_name _;
    root /usr/share/nginx/html;
    index index.html;

    location / {
        try_files \$uri \$uri/ /index.html;
    }
}
EOF

# Escape double quotes and backslashes for safe JS string literals
esc() {
  printf '%s' "$1" | sed 's/\\/\\\\/g; s/"/\\"/g'
}

cat <<EOF > /usr/share/nginx/html/js/env.js
window.__AURELIA_ENV__ = {
  brandName: "$(esc "${BRAND_NAME:-}")",
  tagline: "$(esc "${BRAND_TAGLINE:-}")",
  whatsappNumber: "$(esc "${WHATSAPP_NUMBER:-}")",
  instagramHandle: "$(esc "${INSTAGRAM_HANDLE:-}")",
  email: "$(esc "${CONCIERGE_EMAIL:-}")",
  address: "$(esc "${BOUTIQUE_ADDRESS:-}")",
  currency: "$(esc "${CURRENCY:-}")",
  adminUsername: "$(esc "${ADMIN_USERNAME:-}")",
  adminPassword: "$(esc "${ADMIN_PASSWORD:-}")"
};
EOF

exec nginx -g "daemon off;"
