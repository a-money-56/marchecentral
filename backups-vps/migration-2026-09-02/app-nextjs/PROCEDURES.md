# Procédures de secours - Marché Central VPS

## 🚨 En cas de site inaccessible

### Vérification rapide
```bash
pm2 status
sudo systemctl status nginx
pm2 logs marchecentral --lines 50
