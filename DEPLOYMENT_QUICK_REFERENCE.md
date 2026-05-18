# EC2 Deployment - Quick Reference

## 1. INITIAL SETUP (Run once)

```bash
# Connect to EC2
ssh -i form-app-key.pem ubuntu@your-elastic-ip

# Run automated setup
bash setup-ec2.sh
```

## 2. DEPLOY APPLICATION

```bash
# Clone repository (or upload files)
git clone your-repo-url
cd ec2-implementation

# Deploy Backend
cd backend
npm install
pm2 start server.js --name "form-backend"

# Deploy Frontend
cd ../frontend
npm install
npm run build

# Configure Nginx
sudo cp nginx.conf.example /etc/nginx/sites-available/form-app
sudo nano /etc/nginx/sites-available/form-app  # Edit domain
sudo ln -s /etc/nginx/sites-available/form-app /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

## 3. MANAGE PROCESSES

```bash
# Check running processes
pm2 status
pm2 logs form-backend
pm2 restart form-backend
pm2 stop form-backend
pm2 start form-backend

# View Nginx status
sudo systemctl status nginx
sudo systemctl restart nginx
```

## 4. MONITOR & TROUBLESHOOT

```bash
# Check if backend is responding
curl http://localhost:3000/api/forms

# Check Nginx configuration
sudo nginx -t

# View logs
pm2 logs
sudo tail -f /var/log/nginx/error.log
sudo tail -f /var/log/nginx/access.log

# Check system resources
free -h
df -h
top
```

## 5. UPDATE CODE

```bash
cd /home/ubuntu/ec2-implementation

# Get latest code
git pull origin main

# Update backend
cd backend
npm install
pm2 restart form-backend

# Update frontend
cd ../frontend
npm install
npm run build
sudo systemctl reload nginx
```

## 6. SSL CERTIFICATE (Let's Encrypt)

```bash
# Get certificate
sudo certbot certonly --nginx -d your-domain.com

# Auto-renewal check
sudo systemctl status certbot.timer

# Renew manually
sudo certbot renew --dry-run
```

## 7. SECURITY

```bash
# Setup firewall
sudo ufw enable
sudo ufw allow 22/tcp
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw status

# Restart all services securely
pm2 restart all
sudo systemctl restart nginx
```

## 8. BACKUP & RECOVERY

```bash
# Backup database (if using)
# Backup PM2 configuration
pm2 save

# List all PM2 processes
pm2 list

# View PM2 logs
pm2 logs
```

## COMMON ISSUES & FIXES

### Port 3000 in use
```bash
lsof -i :3000
kill -9 <PID>
pm2 restart form-backend
```

### Nginx not starting
```bash
sudo nginx -t
sudo systemctl restart nginx
```

### Rebuild frontend
```bash
cd frontend
rm -rf dist/
npm run build
```

### View real-time logs
```bash
pm2 logs --lines=100 --follow
```

### Check memory usage
```bash
pm2 monit
```

## COST SAVING TIPS

- Use t2.micro for low traffic
- Stop instance when not needed (saves $$$)
- Use Elastic IP only when needed
- Monitor CloudWatch for anomalies
- Clean old PM2 logs: `pm2 flush`

## USEFUL COMMANDS

```bash
# SSH into server
ssh -i form-app-key.pem ubuntu@your-ip

# Copy files to server
scp -i form-app-key.pem file.txt ubuntu@your-ip:/home/ubuntu/

# View available disk space
df -h

# Check current user
whoami

# Change to project directory
cd /home/ubuntu/ec2-implementation

# List files
ls -la

# View file content
cat filename

# Edit file
nano filename
sudo nano /etc/nginx/sites-available/form-app
```

## NEXT STEPS

1. Get domain name (optional)
2. Point domain to Elastic IP
3. Setup SSL certificate
4. Monitor application performance
5. Setup automated backups
6. Configure CI/CD pipeline (optional)
