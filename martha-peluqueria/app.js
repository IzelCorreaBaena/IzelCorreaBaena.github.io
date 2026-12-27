const TEL = '34636230119';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

/* Carta de tonos: cambia la foto y el color de la portada */
$$('input[name=tono]').forEach(r => r.addEventListener('change', () => {
  document.documentElement.dataset.tono = r.value;
  $$('.foto img').forEach(i => { i.hidden = i.dataset.foto !== r.value; });
}));

/* Formulario: el mensaje de WhatsApp se va escribiendo solo */
const form = $('#form');
const lista = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' y ' + a.at(-1);
const datos = () => {
  const d = new FormData(form);
  return { nombre: d.get('nombre').trim(), servicios: d.getAll('servicio'), zona: d.get('zona'), cuando: d.get('cuando').trim() };
};
const mensaje = () => {
  const { nombre, servicios, zona, cuando } = datos();
  let t = nombre ? `Hola Martha, soy ${nombre}.` : 'Hola Martha.';
  t += servicios.length ? ` Quería cita a domicilio para: ${lista(servicios.map(s => s.toLowerCase()))}.` : ' Quería cita a domicilio.';
  if (zona) t += ` Estoy en ${zona}.`;
  if (cuando) t += ` Me vendría bien: ${cuando.replace(/\.$/, '')}.`;
  return t;
};
const pinta = () => { $('#burbuja').textContent = mensaje(); };
const falla = (campo, err, mal) => { $(err).hidden = !mal; campo.setAttribute('aria-invalid', mal); return mal; };

form.addEventListener('input', () => {
  pinta();
  const d = datos();
  if (d.nombre) falla($('#nombre'), '#err-nombre', false);
  if (d.servicios.length) $('#err-serv').hidden = true;
});
form.addEventListener('submit', e => {
  e.preventDefault();
  const d = datos();
  const sinNombre = falla($('#nombre'), '#err-nombre', !d.nombre);
  const sinServ = !d.servicios.length;
  $('#err-serv').hidden = !sinServ;
  if (sinNombre) return $('#nombre').focus();
  if (sinServ) return $('#chips input').focus();
  const url = `https://wa.me/${TEL}?text=${encodeURIComponent(mensaje())}`;
  const v = window.open(url, '_blank');
  if (v) v.opener = null; else location.href = url;
});

/* Los botones "Pedir…" marcan el servicio y bajan al formulario */
$$('[data-pide]').forEach(b => b.addEventListener('click', () => {
  $(`#chips input[value="${b.dataset.pide}"]`).checked = true;
  $('#err-serv').hidden = true;
  pinta();
  $('#cita').scrollIntoView();
  $('#nombre').focus({ preventScroll: true });
}));

/* Mapa: elegir municipio rellena el formulario, y al revés */
const munis = $$('.muni');
const [vx, vy] = ['cx', 'cy'].map(a => +$('.salida circle').getAttribute(a));
const elige = nombre => {
  let m = null;
  munis.forEach(p => {
    const si = p.dataset.n === nombre;
    p.classList.toggle('sel', si);
    p.setAttribute('aria-pressed', si);
    if (si) m = p;
  });
  $('#zona').value = nombre;
  $('#isla-btn').hidden = !m;
  $('#isla-sel').textContent = m ? `Voy a ${nombre}.` : 'Toca tu municipio en el mapa.';
  if (m && m.dataset.n !== 'Santa Lucía (Vecindario)') {
    const x = +m.dataset.x, y = +m.dataset.y;
    $('#ruta').setAttribute('d', `M${vx} ${vy}Q${(vx + x) / 2 + (y - vy) * .15} ${(vy + y) / 2 - (x - vx) * .15} ${x} ${y}`);
  } else $('#ruta').setAttribute('d', '');
  pinta();
};
munis.forEach(p => {
  p.addEventListener('click', () => elige(p.dataset.n));
  p.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); elige(p.dataset.n); } });
});
$('#zona').addEventListener('change', e => elige(e.target.value));

elige($('#zona').value);

/* Barra fija del móvil: se esconde cuando ya hay botones de contacto a la vista */
const vistos = new Set();
const ojo = new IntersectionObserver(es => {
  es.forEach(e => vistos[e.isIntersecting ? 'add' : 'delete'](e.target));
  $('#barra').classList.toggle('fuera', vistos.size > 0);
});
[$('.acciones'), $('#cita')].forEach(x => ojo.observe(x));
