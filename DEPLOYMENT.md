# SaaS IDNC Deployment Guide

Complete guide for deploying the SaaS IDNC application using Nginx and PM2.

## Table of Contents

- [Prerequisites](#prerequisites)
- [Server Setup](#server-setup)
- [Nginx Configuration](#nginx-configuration)
- [PM2 Setup](#pm2-setup)
- [Deployment Process](#deployment-process)
- [CI/CD Setup](#cicd-setup)
- [Monitoring and Maintenance](#monitoring-and-maintenance)
- [Troubleshooting](#troubleshooting)

## Prerequisites

### Required Software

- **Node.js**: v18.x or higher
- **npm**: v9.x or higher
- **PM2**: Latest version
- **Nginx**: v1.18 or higher
- **Git**: Latest version
- **SSL Certificate**: Let's Encrypt or commercial SSL

### Server Requirements

- **OS**: Ubuntu 20.04 LTS or higher (recommended)
- **RAM**: Minimum 2GB (4GB recommended)
- **CPU**: 2 cores minimum
- **Storage**: 20GB minimum
- **Network**: Public IP address with ports 80 and 443 open

## Server Setup

### 1. Initial Server Configuration

```bash
# Update system packages
sudo apt update && sudo apt upgrade -y

# Install Node.js 18.x
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# Verify installation
node --version
npm --version

# Install build essentials
sudo apt install -y build-essential git
```

### 2. Install PM2

```bash
# Install PM2 globally
sudo npm install -g pm2

# Setup PM2 startup script
pm2 startup systemd
sudo env PATH=$PATH:/usr/bin pm2 startup systemd -u $USER --hp /home/$USER

# Verify PM2 installation
pm2 --version
```

### 3. Install and Configure Nginx

```bash
# Install Nginx
sudo apt install -y nginx

# Start and enable Nginx
sudo systemctl start nginx
sudo systemctl enable nginx

# Check Nginx status
sudo systemctl status nginx
```

### 4. Setup Application Directory

```bash
# Create application directory
sudo mkdir -p /var/www/saas-idnc
sudo chown -R $USER:$USER /var/www/saas-idnc

# Navigate to directory
cd /var/www/saas-idnc

# Clone repository
git clone https://github.com/yourusername/saas-idnc.git .

# Create logs directory
mkdir -p logs
mkdir -p backups
```

## Nginx Configuration

### 1. Copy Nginx Configuration

```bash
# Copy the nginx.conf to sites-available
sudo cp nginx.conf /etc/nginx/sites-available/saas-idnc

# Update the configuration with your domain
sudo nano /etc/nginx/sites-available/saas-idnc
# Replace 'yourdomain.com' with your actual domain

# Create symbolic link to sites-enabled
sudo ln -s /etc/nginx/sites-available/saas-idnc /etc/nginx/sites-enabled/

# Remove default site (optional)
sudo rm /etc/nginx/sites-enabled/default
```

### 2. SSL Certificate Setup (Let's Encrypt)

```bash
# Install Certbot
sudo apt install -y certbot python3-certbot-nginx

# Obtain SSL certificate
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com

# Test automatic renewal
sudo certbot renew --dry-run
```

### 3. Test and Reload Nginx

```bash
# Test Nginx configuration
sudo nginx -t

# Reload Nginx
sudo systemctl reload nginx
```

## PM2 Setup

### 1. Environment Variables

Create a `.env.production` file in the application directory:

```bash
cd /var/www/saas-idnc
nano .env.production
```

Add your production environment variables:

```env
NODE_ENV=production
PORT=8000
NEXT_PUBLIC_API_URL=https://api-idnc.onpointsoft.com
DATABASE_URL=your_database_url
JWT_SECRET=your_jwt_secret
# Add other environment variables
```

### 2. Install Dependencies and Build

```bash
# Install dependencies
npm ci --production=false

# Build the application
npm run build
```

### 3. Start Application with PM2

```bash
# Start the application using ecosystem config
pm2 start ecosystem.config.js --env production

# Save PM2 process list
pm2 save

# Check application status
pm2 status
pm2 logs saas-idnc
```

## Deployment Process

### Manual Deployment

```bash
# Navigate to application directory
cd /var/www/saas-idnc

# Make deploy script executable
chmod +x deploy.sh

# Run deployment script
./deploy.sh
```

### What the Deploy Script Does:

1. Creates backup of current build
2. Pulls latest code from repository
3. Installs dependencies
4. Builds the application
5. Reloads PM2 process
6. Cleans up old backups
7. Shows application status

## CI/CD Setup

### 1. GitHub Secrets Configuration

Add the following secrets to your GitHub repository:

- `SERVER_HOST`: Your server IP or domain
- `SERVER_USER`: SSH username
- `SSH_PRIVATE_KEY`: Private SSH key for authentication
- `SERVER_PORT`: SSH port (default: 22)
- `APP_URL`: Your application URL
- `SLACK_WEBHOOK`: (Optional) Slack webhook for notifications
- `SNYK_TOKEN`: (Optional) Snyk token for security scanning

### 2. SSH Key Setup

```bash
# On your local machine, generate SSH key
ssh-keygen -t ed25519 -C "github-actions"

# Copy public key to server
ssh-copy-id -i ~/.ssh/id_ed25519.pub user@your-server

# Copy private key content for GitHub secret
cat ~/.ssh/id_ed25519
```

### 3. Workflow Triggers

- **CI Pipeline** (`ci.yml`): Runs on pull requests and pushes to develop
- **Deploy Pipeline** (`deploy.yml`): Runs on pushes to main branch

## Monitoring and Maintenance

### PM2 Commands

```bash
# View application status
pm2 status

# View logs
pm2 logs saas-idnc
pm2 logs saas-idnc --lines 100

# Monitor resources
pm2 monit

# Restart application
pm2 restart saas-idnc

# Reload application (zero-downtime)
pm2 reload saas-idnc

# Stop application
pm2 stop saas-idnc

# Delete application from PM2
pm2 delete saas-idnc
```

### Nginx Commands

```bash
# Test configuration
sudo nginx -t

# Reload Nginx
sudo systemctl reload nginx

# Restart Nginx
sudo systemctl restart nginx

# View access logs
sudo tail -f /var/log/nginx/saas-idnc-access.log

# View error logs
sudo tail -f /var/log/nginx/saas-idnc-error.log
```

### Health Checks

```bash
# Check application health
curl http://localhost:3000/health

# Check via Nginx
curl https://yourdomain.com/health
```

### Log Management

```bash
# View PM2 logs
pm2 logs saas-idnc --lines 50

# Clear PM2 logs
pm2 flush

# Rotate logs
pm2 install pm2-logrotate
pm2 set pm2-logrotate:max_size 10M
pm2 set pm2-logrotate:retain 7
```

## Troubleshooting

### Application Won't Start

```bash
# Check PM2 logs
pm2 logs saas-idnc --err

# Check if port is already in use
sudo lsof -i :3000

# Restart PM2
pm2 restart saas-idnc
```

### Nginx 502 Bad Gateway

```bash
# Check if application is running
pm2 status

# Check Nginx error logs
sudo tail -f /var/log/nginx/saas-idnc-error.log

# Verify upstream configuration
sudo nginx -t

# Restart both services
pm2 restart saas-idnc
sudo systemctl restart nginx
```

### SSL Certificate Issues

```bash
# Renew certificate manually
sudo certbot renew

# Check certificate status
sudo certbot certificates

# Force renewal
sudo certbot renew --force-renewal
```

### High Memory Usage

```bash
# Check memory usage
pm2 monit

# Restart application
pm2 restart saas-idnc

# Adjust max memory in ecosystem.config.js
# max_memory_restart: '1G'
```

### Database Connection Issues

```bash
# Check environment variables
pm2 env 0

# Update environment variables
pm2 restart saas-idnc --update-env
```

## Performance Optimization

### 1. Enable PM2 Cluster Mode

Already configured in `ecosystem.config.js`:
```javascript
instances: 'max',  // Uses all CPU cores
exec_mode: 'cluster'
```

### 2. Nginx Caching

Static files caching is already configured in `nginx.conf`:
- `_next/static`: 1 year cache
- Images: 30 days cache
- Fonts: 1 year cache

### 3. Database Connection Pooling

Ensure your database connection uses pooling for better performance.

### 4. CDN Integration

Consider using a CDN for static assets:
- Cloudflare
- AWS CloudFront
- Vercel Edge Network

## Backup Strategy

### Automated Backups

```bash
# Create backup script
nano /var/www/saas-idnc/backup.sh
```

```bash
#!/bin/bash
BACKUP_DIR="/var/backups/saas-idnc"
DATE=$(date +%Y%m%d-%H%M%S)

mkdir -p $BACKUP_DIR
tar -czf $BACKUP_DIR/backup-$DATE.tar.gz /var/www/saas-idnc

# Keep only last 7 backups
ls -t $BACKUP_DIR/backup-*.tar.gz | tail -n +8 | xargs -r rm
```

### Setup Cron Job

```bash
# Edit crontab
crontab -e

# Add daily backup at 2 AM
0 2 * * * /var/www/saas-idnc/backup.sh
```

## Security Best Practices

1. **Keep software updated**: Regularly update Node.js, npm, PM2, and Nginx
2. **Use environment variables**: Never commit secrets to repository
3. **Enable firewall**: Use UFW or iptables
4. **Regular security audits**: Run `npm audit` regularly
5. **Monitor logs**: Check for suspicious activity
6. **Use HTTPS only**: Redirect all HTTP to HTTPS
7. **Implement rate limiting**: Configure in Nginx
8. **Regular backups**: Automate backup process

## Support

For issues or questions:
- Check logs: `pm2 logs saas-idnc`
- Review Nginx logs: `/var/log/nginx/`
- GitHub Issues: [Repository Issues](https://github.com/yourusername/saas-idnc/issues)

---

**Last Updated**: November 2024
