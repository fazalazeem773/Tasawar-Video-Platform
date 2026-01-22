# Tasawar Enterprise Deployment Guide

This guide covers deploying Tasawar as an enterprise application for global users.

## Table of Contents
1. [Prerequisites](#prerequisites)
2. [Option 1: Docker Deployment](#option-1-docker-deployment)
3. [Option 2: AWS Deployment](#option-2-aws-deployment)
4. [Option 3: DigitalOcean Deployment](#option-3-digitalocean-deployment)
5. [Database Setup](#database-setup)
6. [Video Storage (S3)](#video-storage-s3)
7. [CDN Setup](#cdn-setup)
8. [Domain & SSL](#domain--ssl)
9. [Monitoring & Logging](#monitoring--logging)
10. [Scaling Considerations](#scaling-considerations)

---

## Prerequisites

- Domain name (e.g., tasawar.com)
- SSL certificate (free via Let's Encrypt)
- MongoDB Atlas account or managed MongoDB
- AWS account (for S3 and CloudFront) or alternative cloud storage
- Docker installed (for containerized deployment)

---

## Option 1: Docker Deployment

### Quick Start

1. **Clone and Configure**
   ```bash
   cd tasawar

   # Create environment file
   cp server/.env.production .env

   # Edit .env with your production values
   ```

2. **Set Environment Variables**
   ```bash
   # .env file
   MONGO_ROOT_USERNAME=admin
   MONGO_ROOT_PASSWORD=your-secure-password
   JWT_SECRET=your-super-secure-jwt-secret-min-32-chars
   STORAGE_MODE=s3  # or 'local' for testing
   AWS_REGION=us-east-1
   AWS_ACCESS_KEY_ID=your-access-key
   AWS_SECRET_ACCESS_KEY=your-secret-key
   AWS_S3_BUCKET=tasawar-media
   CDN_URL=https://your-cloudfront-domain.cloudfront.net
   ```

3. **Build and Run**
   ```bash
   # Build images
   docker-compose build

   # Start all services
   docker-compose up -d

   # View logs
   docker-compose logs -f
   ```

4. **Access Application**
   - Frontend: http://your-server-ip
   - API: http://your-server-ip/api

### Production Docker Tips
- Use Docker Swarm or Kubernetes for orchestration
- Set up container health checks
- Use volume mounts for persistent data
- Configure log rotation

---

## Option 2: AWS Deployment

### Architecture
```
Users → CloudFront (CDN) → ALB → ECS/EC2 → MongoDB Atlas
                ↓
            S3 (Videos)
```

### Step 1: Create VPC and Subnets
```bash
# Using AWS CLI
aws ec2 create-vpc --cidr-block 10.0.0.0/16
```

### Step 2: Set Up ECS Cluster

1. Create ECS cluster via AWS Console
2. Create task definitions for backend and frontend
3. Create services with load balancer

### Step 3: Create Application Load Balancer

1. Create ALB in public subnets
2. Configure target groups for backend (port 5000)
3. Set up listener rules

### Step 4: Database (MongoDB Atlas)

1. Create MongoDB Atlas cluster (M10+ for production)
2. Enable network peering with AWS VPC
3. Create database user and get connection string

### Step 5: S3 and CloudFront

See [Video Storage](#video-storage-s3) and [CDN Setup](#cdn-setup) sections.

### Estimated AWS Costs (Monthly)
- EC2 (t3.medium x 2): ~$60
- ALB: ~$20
- S3 (100GB): ~$3
- CloudFront (1TB transfer): ~$85
- MongoDB Atlas (M10): ~$57
- **Total: ~$225/month**

---

## Option 3: DigitalOcean Deployment

### Using App Platform

1. **Create DigitalOcean Account**
   - Sign up at digitalocean.com

2. **Create Managed Database**
   ```bash
   # Create MongoDB cluster
   doctl databases create tasawar-db --engine mongodb --region nyc1 --size db-s-1vcpu-1gb
   ```

3. **Deploy with App Platform**
   - Connect GitHub repository
   - Configure build settings
   - Set environment variables

4. **Add Spaces for Storage**
   - Create DigitalOcean Space for video storage
   - Configure CDN endpoint

### Estimated DigitalOcean Costs (Monthly)
- App Platform (Basic): ~$12
- Managed MongoDB: ~$15
- Spaces (250GB + CDN): ~$7
- **Total: ~$34/month** (great for starting)

---

## Database Setup

### MongoDB Atlas (Recommended)

1. **Create Account**
   - Go to [mongodb.com/atlas](https://mongodb.com/atlas)
   - Sign up for free tier

2. **Create Cluster**
   - Choose M10 or higher for production
   - Select region closest to your users
   - Enable backups

3. **Configure Network Access**
   - Add IP whitelist or use VPC peering
   - For testing, allow 0.0.0.0/0 (not recommended for production)

4. **Create Database User**
   - Create user with readWrite role
   - Use strong password

5. **Get Connection String**
   ```
   mongodb+srv://username:password@cluster.mongodb.net/tasawar?retryWrites=true&w=majority
   ```

### Database Indexes (Important for Performance)

```javascript
// Run these in MongoDB shell or Compass
db.videos.createIndex({ title: "text", description: "text", tags: "text" });
db.videos.createIndex({ uploader: 1, createdAt: -1 });
db.videos.createIndex({ status: 1, createdAt: -1 });
db.videos.createIndex({ views: -1 });

db.users.createIndex({ email: 1 }, { unique: true });
db.users.createIndex({ username: 1 }, { unique: true });

db.comments.createIndex({ video: 1, createdAt: -1 });
db.notifications.createIndex({ recipient: 1, read: 1, createdAt: -1 });
```

---

## Video Storage (S3)

### AWS S3 Setup

1. **Create S3 Bucket**
   ```bash
   aws s3 mb s3://tasawar-media --region us-east-1
   ```

2. **Configure Bucket Policy**
   ```json
   {
     "Version": "2012-10-17",
     "Statement": [
       {
         "Sid": "PublicRead",
         "Effect": "Allow",
         "Principal": "*",
         "Action": "s3:GetObject",
         "Resource": "arn:aws:s3:::tasawar-media/videos/*"
       }
     ]
   }
   ```

3. **Enable CORS**
   ```json
   [
     {
       "AllowedHeaders": ["*"],
       "AllowedMethods": ["GET", "PUT", "POST"],
       "AllowedOrigins": ["https://tasawar.com"],
       "ExposeHeaders": ["ETag"]
     }
   ]
   ```

4. **Create IAM User**
   - Create user with S3 access
   - Attach `AmazonS3FullAccess` policy (or custom limited policy)
   - Generate access keys

### Folder Structure
```
tasawar-media/
├── videos/          # Uploaded videos
├── thumbnails/      # Video thumbnails
├── avatars/         # User avatars
└── banners/         # Channel banners
```

---

## CDN Setup

### AWS CloudFront

1. **Create Distribution**
   - Origin: Your S3 bucket
   - Enable caching
   - Set price class based on user regions

2. **Configure Cache Behavior**
   ```
   Path Pattern: videos/*
   TTL: 86400 (1 day)
   Compress Objects: Yes
   ```

3. **Enable HTTPS**
   - Request SSL certificate via ACM
   - Attach to CloudFront distribution

4. **Update Environment**
   ```
   CDN_URL=https://dxxxxxxxxx.cloudfront.net
   ```

### Benefits
- 50-70% faster video loading
- Reduced bandwidth costs
- Global edge locations
- DDoS protection

---

## Domain & SSL

### Domain Setup

1. **Purchase Domain**
   - Namecheap, GoDaddy, or Route 53

2. **Configure DNS**
   ```
   A     @       → Your server IP
   A     www     → Your server IP
   CNAME api     → Your server IP
   ```

### SSL with Let's Encrypt

1. **Install Certbot**
   ```bash
   sudo apt install certbot python3-certbot-nginx
   ```

2. **Obtain Certificate**
   ```bash
   sudo certbot --nginx -d tasawar.com -d www.tasawar.com
   ```

3. **Auto-Renewal**
   ```bash
   sudo certbot renew --dry-run
   ```

---

## Monitoring & Logging

### Application Monitoring

1. **Health Endpoint**
   - `/api/health` provides server status
   - Use uptime monitoring (UptimeRobot, Pingdom)

2. **Error Tracking**
   - Integrate Sentry for error tracking
   ```bash
   npm install @sentry/node
   ```

3. **Metrics**
   - Use Prometheus + Grafana
   - Or AWS CloudWatch

### Log Management

1. **Structured Logging**
   ```bash
   npm install winston
   ```

2. **Log Aggregation**
   - ELK Stack (Elasticsearch, Logstash, Kibana)
   - Or AWS CloudWatch Logs

---

## Scaling Considerations

### Horizontal Scaling

1. **Backend**
   - Run multiple server instances behind load balancer
   - Use Redis for session management
   - Stateless design allows easy scaling

2. **Database**
   - MongoDB Atlas auto-scales
   - Use read replicas for high read loads

3. **Video Processing**
   - Use queue system (Bull + Redis) for video transcoding
   - Consider AWS MediaConvert for large scale

### Performance Optimization

1. **Caching Strategy**
   ```
   - Redis for API responses
   - CloudFront for static assets
   - Browser caching headers
   ```

2. **Database Optimization**
   ```
   - Proper indexing
   - Pagination for large datasets
   - Aggregation pipelines
   ```

3. **Video Delivery**
   ```
   - Adaptive bitrate streaming (HLS)
   - Multiple quality versions
   - Lazy loading thumbnails
   ```

---

## Quick Start Checklist

- [ ] Set up MongoDB Atlas cluster
- [ ] Create AWS account and S3 bucket
- [ ] Configure CloudFront CDN
- [ ] Purchase domain name
- [ ] Set up SSL certificate
- [ ] Deploy with Docker or cloud platform
- [ ] Configure environment variables
- [ ] Set up monitoring and alerts
- [ ] Test all features
- [ ] Go live!

---

## Support

For issues and questions:
- Create GitHub issue
- Email: support@tasawar.com

## Security Notes

- Never commit `.env` files
- Rotate JWT secrets periodically
- Keep dependencies updated
- Enable MongoDB authentication
- Use HTTPS everywhere
- Implement proper CORS policies
