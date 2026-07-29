# PM2 Process Manager

> Keeping Node.js alive in production and utilizing all CPU cores.

If you run `node app.js` in production and it encounters an unhandled exception, the process crashes, the terminal closes, and your website goes down until you manually restart it.

PM2 is a production process manager for Node.js applications with a built-in load balancer. It ensures your application stays online 24/7.

## Key Features
1. **Auto-Restart**: If your app crashes, PM2 restarts it instantly.
2. **Cluster Mode**: Node.js is single-threaded. PM2 can spawn multiple instances of your app (one per CPU core) and load-balance incoming HTTP traffic across them.
3. **Zero-Downtime Reloads**: PM2 can restart your app instances one by one when you deploy new code, ensuring no dropped requests.

## Configuration (`ecosystem.config.js`)

Instead of running PM2 via CLI arguments (`pm2 start app.js -i max`), create an Ecosystem file. This acts as documentation and allows version control of your deployment settings.

```javascript
// ecosystem.config.js
module.exports = {
  apps: [{
    name: "my-express-api",
    script: "./dist/app.js",
    
    // Cluster Mode Configuration
    instances: "max", // Run as many instances as there are CPU cores
    exec_mode: "cluster",
    
    // Auto-restart behavior
    autorestart: true,
    watch: false, // NEVER watch for file changes in production!
    max_memory_restart: "1G", // Restart if an instance leaks memory and exceeds 1GB
    
    // Environment variables
    env_production: {
      NODE_ENV: "production",
      PORT: 3000
    }
  }]
}
```

## Useful PM2 Commands

```bash
# Start the application using the ecosystem file
pm2 start ecosystem.config.js --env production

# List running applications
pm2 ls

# View real-time logs (very useful for debugging)
pm2 logs my-express-api

# Monitor CPU/RAM usage of all instances
pm2 monit

# Zero-downtime reload (waits for connections to close before restarting)
pm2 reload my-express-api
```

## PM2 vs Docker

Do you need PM2 if you use Docker? 
- **In Kubernetes / ECS**: No. Kubernetes manages container restarts and load balances across multiple pods. Running PM2 inside a Docker container in Kubernetes is an anti-pattern.
- **On a single VPS (e.g., DigitalOcean, EC2)**: Yes. Even if you run Node.js inside a Docker container on a single server, PM2 Cluster mode is the easiest way to utilize all CPU cores of that server.

## Interview Questions

1. **Why shouldn't you run `node app.js` in a production environment?** — Because Node.js will crash on unhandled exceptions, resulting in downtime. It also only runs on a single thread, wasting the remaining CPU cores on a multi-core server. Tools like PM2 handle auto-restarts and cluster load balancing.

2. **What is a zero-downtime reload in PM2?** — When you deploy new code, a hard `restart` kills the process immediately, dropping any HTTP requests currently being processed. A `reload` sends a signal to the process to stop accepting new requests, finish processing current requests, and then exit gracefully. PM2 does this one instance at a time, ensuring the app is always available.

## Checklist

- [ ] `ecosystem.config.js` used to define process settings
- [ ] `instances: "max"` and `exec_mode: "cluster"` configured for multi-core servers
- [ ] `max_memory_restart` set to prevent catastrophic memory leaks from bringing down the server
- [ ] `watch: false` strictly enforced in production

## References
- [PM2 Documentation](https://pm2.keymetrics.io/docs/usage/pm2-doc-single-page/)


## Commands & Suggestions

### Installation
```bash
npm install -g pm2
```

### Practical Suggestions
- **Cluster Mode for Zero-Downtime:** Run your API in cluster mode (`pm2 start ecosystem.config.js`) with `instances: "max"`. When deploying new code, use `pm2 reload all` instead of restart. PM2 will gracefully restart workers one by one, ensuring zero downtime for your users.
- **Log Rotation:** PM2 logs can grow infinitely and crash your server by consuming all disk space. Always install the log rotation module: `pm2 install pm2-logrotate`.

