// ---- 1. Crear los tres bloques de deseos ----
const contenedorDeseos = document.getElementById('deseos');

for (let i = 1; i <= 3; i++) {
  contenedorDeseos.insertAdjacentHTML('beforeend', `
    <fieldset class="deseo">
      <legend>Deseo ${i}</legend>
      <input name="descripcion${i}" placeholder="¿Qué te gustaría? Ej: polera de algodón" required maxlength="100">
      <input name="talla${i}" placeholder="Talla o número (opcional): M, 42, 10 años..." maxlength="20">
      <input name="link${i}" type="url" placeholder="Link del producto (opcional)">
    </fieldset>
  `);
}

// ---- 2. Enviar el formulario ----
const formulario = document.getElementById('formulario');
const mensaje = document.getElementById('mensaje');
const boton = formulario.querySelector('button');

formulario.addEventListener('submit', async (evento) => {
  evento.preventDefault();

  const datos = new FormData(formulario);
  const persona = {
    nombre: datos.get('nombre').trim(),
    apellido: datos.get('apellido').trim(),
    deseos: [1, 2, 3].map(i => ({
      descripcion: datos.get(`descripcion${i}`).trim(),
      talla: datos.get(`talla${i}`).trim(),
      link: datos.get(`link${i}`).trim()
    }))
  };

  mensaje.textContent = 'Guardando...';
  boton.disabled = true;

  try {
    const respuesta = await fetch('/api/deseos', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(persona)
    });

    if (respuesta.ok) {
      mensaje.textContent = '¡Tus deseos quedaron guardados! 🎅';
      formulario.reset();
      cargarTarjetas();
    } else {
      const error = await respuesta.json().catch(() => ({}));
      mensaje.textContent = error.error || 'No se pudo guardar. Intenta nuevamente.';
    }
  } catch {
    mensaje.textContent = 'No hay conexión con el servidor. Intenta nuevamente.';
  } finally {
    boton.disabled = false;
  }
});

// ---- 3. Mostrar las tarjetas ----
async function cargarTarjetas() {
  const contenedor = document.getElementById('tarjetas');
  try {
    const respuesta = await fetch('/api/deseos');
    const personas = await respuesta.json();

    contenedor.innerHTML = '';
    if (!Array.isArray(personas) || personas.length === 0) {
      const vacio = document.createElement('p');
      vacio.className = 'vacio';
      vacio.textContent = 'Todavía nadie ha escrito sus deseos. ¡Sé el primero! 🎄';
      contenedor.appendChild(vacio);
      return;
    }
    personas.forEach(persona => contenedor.appendChild(crearTarjeta(persona)));
  } catch {
    contenedor.textContent = 'No se pudieron cargar las tarjetas.';
  }
}

function crearTarjeta(persona) {
  const tarjeta = document.createElement('article');
  tarjeta.className = 'tarjeta';

  const titulo = document.createElement('h3');
  titulo.textContent = `${persona.nombre} ${persona.apellido}`;
  tarjeta.appendChild(titulo);

  const lista = document.createElement('ol');

  persona.deseos.forEach(deseo => {
    const item = document.createElement('li');
    item.textContent = deseo.descripcion;

    if (deseo.talla) {
      const talla = document.createElement('span');
      talla.className = 'talla';
      talla.textContent = `Talla: ${deseo.talla}`;
      item.appendChild(talla);
    }

    if (deseo.link) {
      const enlace = document.createElement('a');
      enlace.href = deseo.link;
      enlace.target = '_blank';
      enlace.rel = 'noopener noreferrer';
      enlace.textContent = 'Ver producto 🔗';
      item.appendChild(enlace);
    }

    lista.appendChild(item);
  });

  tarjeta.appendChild(lista);
  return tarjeta;
}

// ---- 4. Nieve ----
const nieve = document.getElementById('nieve');

for (let i = 0; i < 40; i++) {
  const copo = document.createElement('span');
  copo.className = 'copo';
  copo.textContent = '❄';
  copo.style.left = Math.random() * 100 + 'vw';
  copo.style.animationDuration = 5 + Math.random() * 10 + 's';
  copo.style.animationDelay = Math.random() * -15 + 's';
  copo.style.fontSize = 0.6 + Math.random() * 1.2 + 'rem';
  nieve.appendChild(copo);
}

cargarTarjetas();
