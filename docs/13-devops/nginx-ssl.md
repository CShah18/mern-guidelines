# Nginx & SSL (Let's Encrypt)

> Configuring Nginx as a reverse proxy with free SSL certificates via Certbot.

When deploying a Node.js or Next.js application to a VPS (like DigitalOcean, AWS EC2, or Linode), you should never expose your Node.js process directly to port 80 or 443. Instead, you run Nginx as a reverse proxy in front of it.

## Why use Nginx?
1. **Security:** Hides your internal application architecture and blocks malicious requests before they hit Node.js.
2. **Performance:** Nginx is incredibly efficient at serving static files (images, CSS) and caching, freeing up Node.js to handle only dynamic API requests.
3. **SSL Termination:** Nginx handles the heavy lifting of encrypting and decrypting HTTPS traffic.
4. **Load Balancing:** Can distribute traffic across multiple PM2 or Docker instances.

---

## 1. Installing Nginx & Certbot (Ubuntu/Debian)

Connect to your server via SSH and install the required packages:

```bash
# Update package list
sudo apt update

# Install Nginx
sudo apt install nginx

# Install Certbot (Let's Encrypt client) and the Nginx plugin
sudo apt install certbot python3-certbot-nginx
```

Ensure your firewall allows HTTP and HTTPS traffic:
```bash
sudo ufw allow 'Nginx Full'
```

---

## 2. Basic Nginx Configuration (Reverse Proxy)

Assuming your Express API or Next.js app is running on port `3000` (via PM2 or Docker), we need to tell Nginx to forward incoming web traffic to it.

Create a new Nginx configuration file for your domain:
```bash
sudo nano /etc/nginx/sites-available/mywebsite.com
```

Add the following configuration:
```nginx
server {
    listen 80;
    listen [::]:80;
    server_name mywebsite.com www.mywebsite.com;

    location / {
        proxy_pass http://localhost:3000; # Forward requests to Node.js
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        
        # Pass real client IP to Node.js
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

Enable the site by creating a symlink to `sites-enabled`:
```bash
sudo ln -s /etc/nginx/sites-available/mywebsite.com /etc/nginx/sites-enabled/
```

Test the configuration for syntax errors and restart Nginx:
```bash
sudo nginx -t
sudo systemctl restart nginx
```

*At this point, visiting `http://mywebsite.com` should load your Node.js application.*

---

## 3. Securing with SSL (Let's Encrypt)

Certbot makes it incredibly easy to secure your site with a free SSL certificate. It will automatically modify your Nginx configuration to enforce HTTPS.

Run the following command and follow the interactive prompts:
```bash
sudo certbot --nginx -d mywebsite.com -d www.mywebsite.com
```

### What Certbot does:
1. Verifies that you own the domain by placing a temporary file on your server and requesting it.
2. Generates the SSL certificates and stores them in `/etc/letsencrypt/live/mywebsite.com/`.
3. Automatically updates your Nginx configuration (the file we created in step 2) to listen on port 443 (HTTPS) and adds a 301 redirect from HTTP to HTTPS.

### Automatic Renewal
Let's Encrypt certificates expire every 90 days. The Certbot package automatically installs a systemd timer to renew them. You can test the renewal process with:
```bash
sudo certbot renew --dry-run
```

---

## 4. Advanced: Serving Frontend (React) and Backend (Express)

If you have a built React SPA (e.g., Vite output in `/var/www/mywebsite/dist`) and an Express API running on port 3000 on the *same server*, you can configure Nginx to serve both efficiently.

```nginx
server {
    server_name mywebsite.com;

    # 1. Serve React Static Files
    location / {
        root /var/www/mywebsite/dist;
        index index.html;
        # Fallback to index.html for React Router (Client-side routing)
        try_files $uri $uri/ /index.html;
    }

    # 2. Reverse Proxy API requests to Express
    location /api/ {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }

    # (Certbot will inject SSL settings below this line automatically)
}
```

---

## 5. WebSockets (Socket.io) Configuration

If your Node.js application uses WebSockets (e.g., via `socket.io` or native `ws`), Nginx needs specific configuration to keep the persistent TCP connection open and handle the protocol upgrade from HTTP to WS.

```nginx
server {
    server_name mywebsite.com;

    # Regular API Routes
    location /api/ {
        proxy_pass http://localhost:3000;
        # ... standard proxy settings ...
    }

    # WebSocket Route (Socket.io defaults to /socket.io/)
    location /socket.io/ {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        
        # Crucial headers for WebSocket upgrades
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "Upgrade";
        proxy_set_header Host $host;

        # Disable timeouts so the connection doesn't drop during idle periods
        proxy_read_timeout 86400s;
        proxy_send_timeout 86400s;
    }
}
```

---

## Commands & Suggestions

### Practical Suggestions
- **Trust Proxy in Express:** Because Nginx is proxying requests to Express, Express will think all requests are coming from `127.0.0.1` (localhost). This breaks IP-based rate limiting. You MUST add `app.set('trust proxy', 1);` in your Express `app.ts` so it respects the `X-Forwarded-For` header injected by Nginx.
- **Upload Limits:** By default, Nginx restricts file uploads (e.g., image uploads via forms) to 1MB. If your app accepts user uploads, you need to increase this by adding `client_max_body_size 50M;` inside your `server { }` block.
- **Gzip Compression:** Ensure Gzip is enabled in `/etc/nginx/nginx.conf` (it usually is by default on Ubuntu) to dramatically compress JSON API responses and static assets before sending them over the network.
