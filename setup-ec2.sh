#!/bin/bash

# Automated EC2 Deployment Script
# Run this on your EC2 instance with: bash setup-ec2.sh

set -e

echo "=========================================="
echo "Form App - EC2 Setup Script"
echo "=========================================="
echo ""

# Update system
echo "Step 1: Updating system packages..."
sudo apt update
sudo apt upgrade -y

# Install Node.js
echo "Step 2: Installing Node.js..."
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# Install Git
echo "Step 3: Installing Git..."
sudo apt install -y git

# Install Nginx
echo "Step 4: Installing Nginx..."
sudo apt install -y nginx
sudo systemctl start nginx
sudo systemctl enable nginx

# Install PM2
echo "Step 5: Installing PM2..."
sudo npm install -g pm2
pm2 startup
sudo env PATH=$PATH:/usr/bin /usr/local/lib/node_modules/pm2/bin/pm2 startup systemd -u ubuntu --hp /home/ubuntu
pm2 save

# Install Certbot for SSL
echo "Step 6: Installing Certbot..."
sudo apt install -y certbot python3-certbot-nginx

# Verify installations
echo ""
echo "=========================================="
echo "Installation Complete!"
echo "=========================================="
echo ""
echo "Node.js Version:"
node --version
echo ""
echo "NPM Version:"
npm --version
echo ""
echo "Next Steps:"
echo "1. Clone your repository"
echo "2. Deploy backend: cd backend && npm install && pm2 start server.js --name 'form-backend'"
echo "3. Deploy frontend: cd frontend && npm install && npm run build"
echo "4. Configure Nginx (see AWS_DEPLOYMENT_GUIDE.md)"
echo "5. Setup SSL certificate with certbot"
echo ""
