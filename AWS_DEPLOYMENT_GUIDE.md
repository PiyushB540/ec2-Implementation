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
7. Storage: 30 GB (default is fine)
8. Click **Add Tags** → Add tag: Key: `Name`, Value: `form-app-server`
9. Configure Security Group:
   - Allow SSH (Port 22) from your IP
   - Allow HTTP (Port 80) from anywhere
   - Allow HTTPS (Port 443) from anywhere
   - Allow Custom TCP (Port 3000) - for backend API
10. Click **Review and Launch**
11. Create new key pair: Name it `form-app-key`
12. Download and save the `.pem` file securely
13. Click **Launch Instances**

### Step 2: Assign Elastic IP (Optional but Recommended)

1. EC2 Dashboard → Elastic IPs
2. Click **Allocate Elastic IP address**
3. Choose your instance and associate it
4. Note the public IP address

---

## Part 2: Connect to EC2 Instance

### On Windows (Using PuTTY):
1. Download PuTTY and PuTTYgen
2. Open PuTTYgen → Load your `.pem` file → Save as `.ppk`
3. Open PuTTY:
   - Host: `ec2-user@<your-elastic-ip>` or `ubuntu@<your-ip>`
   - SSH → Auth → Select your `.ppk` file
   - Click Open

### On Mac/Linux:
```bash
chmod 400 form-app-key.pem
ssh -i form-app-key.pem ubuntu@<your-elastic-ip>
```

---

## Part 3: System Setup on EC2

Once connected via SSH, run these commands:

### Update System
```bash
sudo apt update
sudo apt upgrade -y
```

### Install Node.js & npm
```bash
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs
node --version
npm --version
```

### Install Git
```bash
sudo apt install -y git
```

### Install Nginx (Reverse Proxy)
```bash
sudo apt install -y nginx
sudo systemctl start nginx
sudo systemctl enable nginx
```

### Install PM2 (Process Manager)
```bash
sudo npm install -g pm2
pm2 startup
sudo env PATH=$PATH:/usr/bin /usr/local/lib/node_modules/pm2/bin/pm2 startup systemd -u ubuntu --hp /home/ubuntu
pm2 save
```

### Install SSL Certificates (Optional - Let's Encrypt)
```bash
sudo apt install -y certbot python3-certbot-nginx
```

---

## Part 4: Deploy Your Application

### Clone Your Repository
```bash
cd /home/ubuntu
git clone <your-repo-url>
cd ec2-implementation
```

Or upload files using SCP:
```bash
scp -i form-app-key.pem -r backend ubuntu@<your-ip>:/home/ubuntu/
scp -i form-app-key.pem -r frontend ubuntu@<your-ip>:/home/ubuntu/
```

### Setup Backend

```bash
cd /home/ubuntu/backend
npm install

# Start with PM2
pm2 start server.js --name "form-backend"
pm2 save
```

Verify backend is running:
```bash
pm2 logs form-backend
```

### Build & Setup Frontend

```bash
cd /home/ubuntu/frontend
npm install
npm run build
```

This creates a `dist/form-frontend` folder.

---

## Part 5: Configure Nginx as Reverse Proxy

### Create Nginx Configuration

```bash
sudo nano /etc/nginx/sites-available/form-app
```

Paste this configuration:

```nginx
# Backend API
upstream backend {
    server 127.0.0.1:3000;
}

# Main server block
server {
    listen 80;
    server_name <your-elastic-ip>;

    # Serve Angular frontend
    location / {
        root /home/ubuntu/frontend/dist/form-frontend;
        try_files $uri $uri/ /index.html;
        expires 1d;
        add_header Cache-Control "public, immutable";
    }

    # Proxy API requests to backend
    location /api {
        proxy_pass http://backend;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # Enable gzip compression
    gzip on;
    gzip_types text/plain text/css application/json application/javascript;
    gzip_min_length 1000;
}
```

Save (Ctrl+X, then Y, then Enter)

### Enable Nginx Configuration

```bash
sudo ln -s /etc/nginx/sites-available/form-app /etc/nginx/sites-enabled/
sudo rm /etc/nginx/sites-enabled/default
sudo nginx -t
sudo systemctl restart nginx
```

---

## Part 6: Update Backend API URL

The backend will now be at `http://localhost:3000` on the server.
Nginx will proxy `/api` requests to it.

Update frontend service:

```bash
sudo nano /home/ubuntu/frontend/src/app/services/form.service.ts
```

Change:
```typescript
private apiUrl = 'http://localhost:3000/api/forms';
```

To:
```typescript
private apiUrl = '/api/forms';
```

Rebuild frontend:
```bash
cd /home/ubuntu/frontend
npm run build
```

---

## Part 7: Setup SSL Certificate (Free - Let's Encrypt)

### Get SSL Certificate

```bash
sudo certbot certonly --nginx -d <your-domain.com>
```

(If you don't have a domain, use IP address for now)

### Update Nginx for HTTPS

```bash
sudo nano /etc/nginx/sites-available/form-app
```

Add/modify to:

```nginx
server {
    listen 80;
    server_name <your-domain.com>;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name <your-domain.com>;

    ssl_certificate /etc/letsencrypt/live/<your-domain.com>/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/<your-domain.com>/privkey.pem;

    # Rest of configuration same as above...
}
```

Restart Nginx:
```bash
sudo systemctl restart nginx
```

---

## Part 8: Verification & Management

### Check Running Processes
```bash
pm2 status
pm2 logs
```

### View Nginx Status
```bash
sudo systemctl status nginx
```

### Restart Services
```bash
pm2 restart all
sudo systemctl restart nginx
```

### Monitor System
```bash
free -h          # RAM usage
df -h            # Disk usage
top              # CPU usage
```

---

## Part 9: Maintenance Commands

### View Logs
```bash
pm2 logs form-backend           # Backend logs
sudo tail -f /var/log/nginx/access.log
sudo tail -f /var/log/nginx/error.log
```

### Update Code
```bash
cd /home/ubuntu/ec2-implementation
git pull origin main
cd backend && npm install && pm2 restart form-backend
cd ../frontend && npm install && npm run build
```

### Auto-renew SSL Certificate
```bash
sudo systemctl enable certbot.timer
sudo systemctl start certbot.timer
```

---

## Part 10: Security Hardening (Recommended)

### Setup Firewall
```bash
sudo ufw enable
sudo ufw default deny incoming
sudo ufw default allow outgoing
sudo ufw allow 22/tcp
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw allow 3000/tcp  # Optional - internal only
sudo ufw status
```

### Setup Fail2Ban (Brute Force Protection)
```bash
sudo apt install -y fail2ban
sudo systemctl enable fail2ban
sudo systemctl start fail2ban
```

---

## Troubleshooting

### Port 3000 in Use
```bash
lsof -i :3000
kill -9 <PID>
```

### Nginx Not Working
```bash
sudo nginx -t          # Test config
sudo systemctl restart nginx
```

### PM2 Not Starting
```bash
pm2 kill
pm2 start server.js --name "form-backend"
```

### Check Backend Connectivity
```bash
curl http://localhost:3000/api/forms
```

### View System Resources
```bash
htop
```

---

## Final Access

Once deployed:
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
