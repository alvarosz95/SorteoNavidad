# Amigo Secreto Navideño 🎄

Plataforma para que cada integrante de la familia registre sus 3 deseos de regalo (con talla y link opcionales).
Los datos se guardan en **Supabase (Postgres)**.

## Publicar en Vercel
1. Importa este repositorio en Vercel: **Add New → Project**.
2. En el proyecto: pestaña **Storage → Create Database → Supabase** y conéctala al proyecto
   (esto crea las variables `SUPABASE_URL` y `SUPABASE_SERVICE_ROLE_KEY`).
   *Alternativa:* crea el proyecto en supabase.com y agrega esas dos variables a mano en
   **Settings → Environment Variables** (están en Supabase → Project Settings → API).
3. En Supabase: **SQL Editor → New query**, pega el contenido de [`supabase/schema.sql`](supabase/schema.sql) y pulsa **Run**.
4. En Vercel: **Deployments → Redeploy**.

## Consultas SQL útiles (Supabase → SQL Editor)
```sql
-- Todos los deseos, una fila por deseo
select p.nombre, p.apellido, d.orden, d.descripcion, d.talla, d.link
from personas p join deseos d on d.persona_id = p.id
order by p.nombre, d.orden;

-- Cuántas personas se han registrado
select count(*) from personas;

-- Borrar a una persona (sus deseos se borran solos)
delete from personas where id = 'jose perez';
```

## Probar localmente
```bash
npm install -g vercel
vercel link
vercel env pull .env.local
vercel dev
```
Abre http://localhost:3000
