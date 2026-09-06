module.exports = {
  apps: [
    {
      name: "marchecentral",
      script: "npm",
      args: "start",
      cwd: "/opt/marchecentral/app",
      instances: 1,
      exec_mode: "fork",
      env: {
        NODE_ENV: "production",
        PORT: 3000,
      },
      max_memory_restart: "500M",
      autorestart: true,
      watch: false,
    },
  ],
};
