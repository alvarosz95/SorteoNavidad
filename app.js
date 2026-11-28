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
      buscador.value = `${persona.nombre} ${persona.apellido}`;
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

let personas = [];
const buscador = document.getElementById('buscador');
const contenedor = document.getElementById('tarjetas');

function normalizar(texto) {
  return texto.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
}

function mostrarMensaje(texto) {
  contenedor.innerHTML = '';
  const p = document.createElement('p');
  p.className = 'vacio';
  p.textContent = texto;
  contenedor.appendChild(p);
}

function filtrar() {
  const busqueda = normalizar(buscador.value);

  if (!busqueda) {
    const total = personas.length;
    mostrarMensaje(total === 0
      ? 'Todavía nadie ha escrito sus deseos. ¡Sé el primero! 🎄'
      : `${total} ${total === 1 ? 'persona ha' : 'personas han'} escrito sus deseos. Escribe un nombre para verlos 🎁`);
    return;
  }

  const palabras = busqueda.split(/\s+/);
  const encontradas = personas.filter(persona => {
    const nombreCompleto = normalizar(`${persona.nombre} ${persona.apellido}`);
    return palabras.every(palabra => nombreCompleto.includes(palabra));
  });

  if (encontradas.length === 0) {
    mostrarMensaje('No encontramos a nadie con ese nombre 🎅');
    return;
  }

  contenedor.innerHTML = '';
  encontradas.forEach(persona => contenedor.appendChild(crearTarjeta(persona)));
}

async function cargarTarjetas() {
  try {
    const respuesta = await fetch('/api/deseos');
    const datos = await respuesta.json();
    personas = Array.isArray(datos) ? datos : [];
    filtrar();
  } catch {
    mostrarMensaje('No se pudieron cargar los deseos.');
  }
}

buscador.addEventListener('input', filtrar);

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
