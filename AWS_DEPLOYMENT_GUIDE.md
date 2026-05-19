# AWS EC2 Deployment Guide - Complete Setup from Scratch

## Prerequisites
- AWS Account with billing enabled
- SSH client (PuTTY on Windows, or terminal on Mac/Linux)
- Your application code ready

---




## Part 1: AWS EC2 Instance Setup

### Step 1: Create EC2 Instance

1. Go to AWS Console → EC2 Dashboard
2. Click **Launch Instances**
3. Select **Ubuntu Server 22.04 LTS** (Free tier eligible)
4. Choose instance type: **t2.micro** (Free tier)
5. Click **Next: Configure Instance Details**
6. Leave defaults, click **Next**

# AWS EC2 Deployment Guide — EC2 + Elastic IP (Updated)

This guide walks through deploying the `ec2-implementation` project (frontend + backend) onto an EC2 instance using an Elastic IP. It focuses on using the instance IP (no domain required).

Important: replace `13.202.178.66` in examples with your actual Elastic IP if different.

---

## Prerequisites

- AWS account with permissions to create EC2 instances and elastic IPs
- SSH access (key pair `.pem`) and a terminal (or PuTTY on Windows)
- Your project files (`backend/` and `frontend/`) available to the server (git clone or SCP)

---

## Part 1 — Launch & Prepare EC2

1. Launch an EC2 instance (Ubuntu Server recommended — Ubuntu 22.04 LTS). If you choose Amazon Linux the package commands differ (see notes).
2. Create or use an existing key pair (download `.pem`).
3. Security Group rules:
   - SSH (22) from your IP
   - HTTP (80) from anywhere
   - HTTPS (443) from anywhere (optional)
   - (Optional) TCP 3000 if you want direct remote access — not required when using Nginx proxy
4. Launch the instance and note its Instance ID.
5. Allocate an Elastic IP in the EC2 console and associate it with your instance. Note the IP (example used below: `13.202.178.66`).

SSH connect (Ubuntu example):

```bash
chmod 400 form-app-key.pem
ssh -i form-app-key.pem ubuntu@13.202.178.66
```

If your instance uses the `ec2-user` account (Amazon Linux), connect with `ec2-user@...`.

---

## Part 2 — Install system dependencies

On Ubuntu (recommended):

```bash
sudo apt update
sudo apt upgrade -y
sudo apt install -y git nginx nodejs npm
```

On Amazon Linux / CentOS use `yum`/`dnf` instead, for example:

```bash
sudo yum update -y
sudo yum install -y git nginx
# install Node.js from NodeSource or Amazon Linux Extras
```

Install PM2 (process manager):

```bash
sudo npm install -g pm2
pm2 startup
sudo env PATH=$PATH:/usr/bin /usr/local/lib/node_modules/pm2/bin/pm2 startup systemd -u ubuntu --hp /home/ubuntu
pm2 save
```

---

## Part 3 — Transfer or clone your project

Option A — clone from GitHub:

```bash
cd /home/ubuntu
git clone <your-repo-url>
cd ec2-implementation
```

Option B — upload from your workstation:

```bash
# from your machine
scp -i form-app-key.pem -r backend ubuntu@13.202.178.66:/home/ubuntu/
scp -i form-app-key.pem -r frontend ubuntu@13.202.178.66:/home/ubuntu/
```

---

## Part 4 — Backend setup

```bash
cd /home/ubuntu/backend
npm install

# start (or restart) with PM2
pm2 start server.js --name "form-backend" || pm2 restart form-backend
pm2 save
```

If you get `Script already launched` use `pm2.restart form-backend` or `pm2 delete form-backend` then `pm2 start ...`.

Check logs:

```bash
pm2 status
pm2 logs form-backend
```

---

## Part 5 — Frontend build

Edit the frontend service URL so the app uses the proxied `/api` path rather than calling port 3000 directly.

```bash
sudo nano /home/ubuntu/frontend/src/app/services/form.service.ts
```

Replace the API URL:

```typescript
private apiUrl = '/api/forms';
```

Save and exit (Ctrl+O, Enter, Ctrl+X), then build:

```bash
cd /home/ubuntu/frontend
npm install
npm run build
```

Build output should appear in `/home/ubuntu/frontend/dist/form-frontend`.

---

## Part 6 — Nginx reverse proxy

We will serve the Angular `dist` folder and proxy `/api` to the Node backend running locally on port 3000.

Create the `sites-available`/`sites-enabled` structure if missing:

```bash
sudo mkdir -p /etc/nginx/sites-available /etc/nginx/sites-enabled
```

Write the site config (example uses your Elastic IP):

```bash
sudo tee /etc/nginx/sites-available/form-app > /dev/null <<'EOF'
upstream backend { server 127.0.0.1:3000; }

server {
    listen 80;
    server_name 13.202.178.66;

    location / {
        root /home/ubuntu/frontend/dist/form-frontend;
        try_files $uri $uri/ /index.html;
    }

    location /api {
        proxy_pass http://backend;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    gzip on;
}
EOF
```

Enable site and remove default if desired:

```bash
sudo ln -sfn /etc/nginx/sites-available/form-app /etc/nginx/sites-enabled/form-app
sudo rm -f /etc/nginx/sites-enabled/default
sudo nginx -t
sudo systemctl restart nginx
```

If `nginx -t` reports errors, follow the error message to the line and fix syntax, or paste the error here.

---

## Part 7 — Verify the app

- Open `http://13.202.178.66/` in your browser. The Angular app should load.
- The app's requests to `/api/...` will be proxied to the backend on port 3000.
- Test backend endpoint directly on the server:

```bash
curl http://localhost:3000/api/forms
```

If that works but the frontend request fails, check Nginx access/error logs:

```bash
sudo tail -n 200 /var/log/nginx/access.log
sudo tail -n 200 /var/log/nginx/error.log
```

---

## Part 8 — SSL / HTTPS notes

- Let's Encrypt will not issue certificates for bare IP addresses. To use HTTPS you must:
  - Register a domain and point it to your Elastic IP, or
  - Use a self-signed certificate (not recommended for public production).

If you obtain a domain and point DNS to your Elastic IP, you can run:

```bash
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d your-domain.com
```

---

## Part 9 — Common troubleshooting

- `bash: pm: command not found` — you typed `pm` instead of `npm`.
- `sudo: apt: command not found` — you are likely on Amazon Linux; use `yum`/`dnf` instead.
- `pm2[ERROR] Script already launched` — use `pm2 restart form-backend` or `pm2 delete form-backend` then `pm2 start` again.
- `ln: failed to create symbolic link ... File exists` — the symlink already exists; check with `ls -l` and either keep it or recreate with `sudo ln -sfn ...`.

---

## Part 10 — Maintenance commands

```bash
# Update code
cd /home/ubuntu/ec2-implementation
git pull origin main

# Backend
cd backend && npm install && pm2 restart form-backend

# Frontend
cd ../frontend && npm install && npm run build

# Nginx
sudo nginx -t && sudo systemctl.restart nginx

# Logs
pm2 logs form-backend
sudo tail -f /var/log/nginx/error.log
```

---

## Final notes

- You can run everything using the Elastic IP `13.202.178.66` (replace with yours). No domain required for HTTP.
- For production use, consider adding a domain and enabling HTTPS.

If you'd like, I can:

- update `nginx.conf.example` in the repo to match this IP, and
- commit & push the changes to a GitHub repo (tell me if you want me to run git commands here).

- Frontend: `http://<your-elastic-ip>` or `https://your-domain.com`
- Backend API: `http://<your-elastic-ip>/api`
- SSH: `ssh -i form-app-key.pem ubuntu@<your-elastic-ip>`

---

## Costs (AWS Free Tier - 12 months)

- EC2 t2.micro: Free
- Elastic IP: Free (when associated)
- Data Transfer: 15 GB/month free
- Total: $0 for first year (with conditions)

Charges after free tier: ~$10-15/month for t2.micro instance
