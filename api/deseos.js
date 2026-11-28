import { Redis } from '@upstash/redis';

const redis = new Redis({
  url: process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL,
  token: process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN
});

const CLAVE = 'amigo-secreto-2026';

function texto(valor, maximo) {
  return typeof valor === 'string' ? valor.trim().slice(0, maximo) : '';
}

function linkValido(valor) {
  const link = texto(valor, 500);
  if (!link) return '';
  try {
    const url = new URL(link);
    return url.protocol === 'http:' || url.protocol === 'https:' ? url.href : '';
  } catch {
    return '';
  }
}

// Quita acentos y espacios extra para que "José Pérez" y "jose perez" sean la misma persona
function crearId(nombre, apellido) {
  return `${nombre} ${apellido}`
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/\s+/g, ' ')
    .toLowerCase();
}

export default async function handler(req, res) {
  try {
    if (req.method === 'GET') {
      const datos = (await redis.hgetall(CLAVE)) || {};
      const personas = Object.values(datos)
        .sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));
      return res.status(200).json(personas);
    }

    if (req.method === 'POST') {
      const nombre = texto(req.body?.nombre, 40);
      const apellido = texto(req.body?.apellido, 40);

      const deseosRecibidos = Array.isArray(req.body?.deseos) ? req.body.deseos.slice(0, 3) : [];
      const deseos = deseosRecibidos.map(d => ({
        descripcion: texto(d?.descripcion, 100),
        talla: texto(d?.talla, 20),
        link: linkValido(d?.link)
      }));

      if (!nombre || !apellido || deseos.length !== 3 || deseos.some(d => !d.descripcion)) {
        return res.status(400).json({ error: 'Completa tu nombre, apellido y los tres deseos.' });
      }

      await redis.hset(CLAVE, { [crearId(nombre, apellido)]: { nombre, apellido, deseos } });
      return res.status(201).json({ ok: true });
    }

    res.setHeader('Allow', 'GET, POST');
    return res.status(405).json({ error: 'Método no permitido' });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: 'Error del servidor. Revisa la conexión con la base de datos.' });
  }
}
