// Ramo de girasoles que se va formando. Clic para repetirlo.
(() => {
  const lienzo = document.createElement('canvas');
  lienzo.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;background:#000;z-index:2147483647';
  document.body.appendChild(lienzo);
  const vista = lienzo.getContext('2d');
  const arte = document.createElement('canvas'); // aquí se pinta el ramo oculto
  arte.width = 600; arte.height = 750;
  const c = arte.getContext('2d', { willReadFrequently: true });

  const pasos = []; // cada paso: { dura, dibuja(t) } con t de 0 a 1
  const paso = (dura, dibuja) => pasos.push({ dura, dibuja });

  function relleno(ruta, color, borde) {
    const p = new Path2D(ruta);
    c.fillStyle = color;
    c.shadowColor = 'rgba(0,0,0,.5)';
    c.shadowBlur = 9;
    c.fill(p);
    c.shadowBlur = 0;
    if (borde) { c.strokeStyle = borde; c.lineWidth = 1.5; c.stroke(p); }
  }

  const forma = (l, a) =>
    `M0 0 C ${a} ${-l * .25} ${a * .8} ${-l * .75} 0 ${-l} C ${-a * .8} ${-l * .75} ${-a} ${-l * .25} 0 0Z`;

  // Dibuja en una posición, con giro y escala
  function en(x, y, grados, escala, fn) {
    c.save();
    c.translate(x, y);
    c.rotate(grados * Math.PI / 180);
    c.scale(escala, escala);
    fn();
    c.restore();
  }

  function punto(x, y, r, color) {
    c.fillStyle = color;
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.fill();
  }

  const soles = [[220, 110, 72], [380, 110, 72], [125, 245, 70], [475, 245, 70], [300, 215, 90], [200, 355, 72], [400, 355, 72]];

  // 1. Tallos juntos, como en un ramo amarrado
  soles.forEach(([x, y], i) => paso(1, () => {
    const cuello = 275 + i * 7;
    c.strokeStyle = i % 2 ? '#2f7d32' : '#56a046';
    c.lineWidth = 8;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(x, y);
    c.quadraticCurveTo(cuello, 430, cuello, 530);
    c.lineTo(300 + (cuello - 300) * 1.7, 740);
    c.stroke();
  }));

  // 2. Hojas
  [[-65, 210], [-35, 190], [35, 190], [65, 210], [-90, 180], [90, 180]]
    .forEach(([ang, l], i) => paso(1, t =>
      en(300, 455, ang, t, () => relleno(forma(l, 34), i % 2 ? '#2f6b2c' : '#4a8a3a'))));

  // 3. Follaje que rellena los huecos
  paso(1, () => {
    [[150, 200], [450, 200], [105, 300], [495, 300], [230, 80], [370, 80], [300, 200],
     [240, 390], [360, 390], [120, 230], [480, 230], [300, 420]].forEach(([x, y]) => {
      const ang = Math.atan2(y - 480, x - 300) * 180 / Math.PI + 90;
      en(300 + (x - 300) * .55, 480 + (y - 480) * .55, ang, 1, () => {
        relleno(forma(Math.hypot(x - 300, y - 480) * .6, 36), '#2e6b34');
        c.strokeStyle = '#6fae5c';
        c.lineWidth = 2;
        c.stroke(new Path2D(`M0 0 L0 ${-Math.hypot(x - 300, y - 480) * .5}`));
      });
    });
  });

  // 4. Girasoles: pétalos, centro y semillas
  soles.forEach(([x, y, r]) => {
    [['#e8960c', 0, 1.15], ['#ffc821', 10, 1]].forEach(([color, giro, k]) => {
      for (let a = 0; a < 360; a += 20)
        paso(55, t => en(x, y, a + giro, t, () => {
          const g = c.createLinearGradient(0, 0, 0, -r * k);
          g.addColorStop(.25, '#b85c00');
          g.addColorStop(.6, color);
          g.addColorStop(1, '#ffe36b');
          relleno(forma(r * k, r * .2), g);
          c.strokeStyle = 'rgba(160,85,0,.55)';
          c.lineWidth = 1.5;
          c.stroke(new Path2D(`M0 ${-r * .4} L0 ${-r * k * .85}`));
        }));
    });
    paso(300, t => en(x, y, 0, t, () => punto(0, 0, r * .43, '#4a2a12')));
    paso(900, t => {
      for (let i = 1; i < 90 * t; i++) {
        const a = i * 2.39996, d = r * .042 * Math.sqrt(i);
        punto(x + Math.cos(a) * d, y + Math.sin(a) * d, 2.2, i > 55 ? '#c9822b' : '#8a5320');
      }
    });
  });

  // Gran lazo dorado
  paso(1, () => {
    const g = c.createLinearGradient(180, 470, 420, 700);
    [[0, '#a8743f'], [.25, '#f6d3a0'], [.5, '#c8935a'], [.75, '#f9dcae'], [1, '#a8743f']]
      .forEach(([p, col]) => g.addColorStop(p, col));
    relleno('M295 530 L215 700 L238 690 L255 722 L315 540Z', g);
    relleno('M305 530 L385 700 L362 690 L345 722 L285 540Z', g);
    relleno('M300 530 C230 450 170 455 180 505 C185 565 250 570 300 540Z', g);
    relleno('M300 530 C370 450 430 455 420 505 C415 565 350 570 300 540Z', g);
    relleno('M280 515 Q300 505 320 515 L318 552 Q300 562 282 552Z', g);
  });

  // Se pinta el ramo y se convierte en miles de puntitos
  pasos.forEach(p => p.dibuja(1));
  const datos = c.getImageData(0, 0, 600, 750).data;
  const puntos = [];
  for (let y = 0; y < 750; y += 2.5) {
    for (let x = 0; x < 600; x += 2.5) {
      const i = (Math.floor(y) * 600 + Math.floor(x)) * 4;
      if (datos[i + 3] < 128) continue;
      const luz = .92 + Math.random() * .22;
      puntos.push({
        x, y,
        x0: x + (Math.random() - .5) * 250,
        y0: y + 80 + Math.random() * 200,
        espera: (750 - y) * 7 + Math.random() * 500, // se forma de abajo hacia arriba
        color: `rgb(${datos[i] * luz},${datos[i + 1] * luz},${datos[i + 2] * luz})`
      });
    }
  }

  const plumas = Array.from({ length: 18 }, () => [Math.random() * 600, Math.random() * 750, Math.random() * 6]);

  let inicio;
  function animar(ahora) {
    inicio ??= ahora;
    const t = ahora - inicio;
    lienzo.width = innerWidth;
    lienzo.height = innerHeight;
    const e = Math.min(innerWidth / 600, innerHeight / 750);
    vista.translate((innerWidth - 600 * e) / 2, (innerHeight - 750 * e) / 2);
    vista.scale(e, e);

    const halo = vista.createRadialGradient(300, 260, 20, 300, 260, 370);
    halo.addColorStop(0, 'rgba(255,190,110,.2)');
    halo.addColorStop(1, 'rgba(0,0,0,0)');
    vista.fillStyle = halo;
    vista.fillRect(0, 0, 600, 750);

    // al terminar de formarse, las flores se definen suavemente
    vista.globalAlpha = Math.min(Math.max((t - 5200) / 1500, 0), .65);
    vista.drawImage(arte, 0, 0);

    for (const p of puntos) {
      const u = Math.min(Math.max((t - p.espera) / 1200, 0), 1);
      if (!u) continue;
      const k = 1 - (1 - u) ** 3;
      vista.globalAlpha = u;
      vista.fillStyle = p.color;
      vista.fillRect(p.x0 + (p.x - p.x0) * k, p.y0 + (p.y - p.y0) * k, 1.9, 1.9);
    }

    // plumitas blancas flotando
    vista.globalAlpha = .7;
    vista.fillStyle = '#fff';
    for (const [x, y, f] of plumas) {
      vista.beginPath();
      vista.ellipse(x + Math.sin(t / 900 + f) * 20, (y + t * .02) % 750, 9, 2.5, f + t / 1500, 0, 7);
      vista.fill();
    }
    requestAnimationFrame(animar);
  }

  lienzo.onclick = () => { inicio = undefined; };
  requestAnimationFrame(animar);
})();
