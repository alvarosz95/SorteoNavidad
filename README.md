# Amigo Secreto Navideño 🎄

Plataforma para que cada integrante de la familia registre sus 3 deseos de regalo (con talla y link opcionales).

## Publicar en Vercel
1. Sube esta carpeta a un repositorio de GitHub.
2. En Vercel: **Add New → Project** e importa el repositorio.
3. En el proyecto: pestaña **Storage** → crea **Upstash for Redis** (plan gratuito) y conéctalo al proyecto.
4. **Deployments → Redeploy** para que tome las variables de la base de datos.

## Probar localmente
```bash
npm install -g vercel
vercel link
vercel env pull .env.local
vercel dev
```
Abre http://localhost:3000
