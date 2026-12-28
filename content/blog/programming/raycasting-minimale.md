---
title: "Raycasting Minimale"
date: "2026-12-16T19:54:01+01:00"
tags: ["programming"]
description: "Implementare il raycasting in poche righe di codice"
images: ["/images/programming/raycasting-minimale/cover.png"]
draft: true
---

TODO INTRO

## La mappa

```js
const map = 
  "########",
  "#......#",
  "#..##..#",
  "#......#",
  "########",
];
```

La mappa è un array2d costituita da simboli ASCII: `#` è un muro, `.` è spazio libero. Qui abbiamo una stanza chiusa da muri su tutti i lati, con un piccolo blocco di muro in mezzo: da come si può facilmente intuire è molto semplice alterare la mappa e generare nuovi layout.

Identifichiamo un punto nella mappa con `map[y][x]`, dove:

- **x** è la colonna: quanto sei a destra, partendo da 0.
- **y** è la riga: quanto sei in basso, partendo da 0.

In sostanza l'origine degli assi è in alto a sinistra.

Il giocatore è un punto sulla mappa. `px` e `py` sono la sua posizione: 1.5 vuol dire "al centro del quadretto 1", perché il quadretto 1 va da 1 a 2.

Identifichiamo con `pa` è la direzione in cui guarda (l'angolo). Con 0 guarda verso destra, cioè verso est sulla mappa.


## Field of View

```js
const FOV = Math.PI / 3;   // 60°
```

FOV sta per *field of view*, il campo visivo: quanto è largo lo spicchio di mondo che vedi. Qui è 60 gradi, più o meno come guardare attraverso una finestra. La misura è in radianti.

Adesso dividiamo questi 60 gradi tra tutte le colonne dello schermo, come le stecche di un ventaglio aperto:

```js
const ra = pa - FOV / 2 + FOV * (x / W);
```

Leggila da sinistra a destra:

1. `pa - FOV / 2`: parti dalla direzione in cui guardi e girati di 30 gradi a sinistra. Questa è la stecca più a sinistra.
2. `x / W`: a che punto dello schermo sei, da 0 (bordo sinistro) a 1 (bordo destro). Con uno schermo largo 640, la colonna 320 dà 0.5, cioè “a metà”.
3. `FOV * (x / W)`: aggiungi la stessa percentuale dei 60 gradi. A metà schermo aggiungi 30 gradi e torni a guardare dritto davanti.

Risultato: la colonna di sinistra guarda 30 gradi a sinistra, quella centrale dritto, quella di destra 30 gradi a destra. Ogni colonna ha la sua direzione, `ra` (*ray angle*, angolo del raggio).

## Il raggio che avanza (seno e coseno senza paura)

```js
let d = 0;
while (d < 20) {
  d += 0.01;
  const mx = Math.floor(px + Math.cos(ra) * d);
  const my = Math.floor(py + Math.sin(ra) * d);
  if (map[my][mx] === "#") break;
}
```

Immagina un bastone che si allunga di un centimetro alla volta nella direzione `ra`. A ogni passo controlliamo: la punta del bastone è finita dentro un muro? Se sì, ci fermiamo, e `d` è la lunghezza del bastone, cioè la distanza dal muro.

Il problema è: se il bastone è lungo `d` e punta in diagonale, dove si trova la sua punta sulla mappa? Di quanto si è spostata a destra e di quanto in basso?

Qui entrano **coseno** e **seno**. Dimentica le definizioni di scuola. Per noi sono due traduttori: ricevono una direzione e rispondono a una domanda semplice.

- `Math.cos(angolo)`: “per ogni passo in questa direzione, di quanto mi sposto in **orizzontale**?”
- `Math.sin(angolo)`: “per ogni passo in questa direzione, di quanto mi sposto in **verticale**?”

Qualche esempio rende tutto concreto:

| Direzione | `cos` (orizzontale) | `sin` (verticale) | Cosa vuol dire |
| --- | --- | --- | --- |
| 0°, dritto a destra | 1 | 0 | Tutto il passo va a destra |
| 90°, dritto in basso | 0 | 1 | Tutto il passo va in basso |
| 180°, dritto a sinistra | −1 | 0 | Tutto il passo va a sinistra (il meno vuol dire “indietro”) |
| 45°, in diagonale | 0.71 | 0.71 | Un po' a destra e un po' in basso, in parti uguali |

Nota che “in basso” vuol dire verso le righe più in basso della mappa, perché sul foglio la y cresce scendendo.

Quindi `px + Math.cos(ra) * d` si legge: “parti dalla x del giocatore e aggiungi la parte orizzontale del bastone”. Lo stesso per la y. Ottieni il punto esatto dove si trova la punta, per esempio 3.42 e 1.87.

Ultimo passaggio: `Math.floor` taglia via la parte dopo la virgola. 3.42 diventa 3, 1.87 diventa 1. Così passiamo da “punto preciso” a “in quale quadretto sono”, e possiamo chiedere alla mappa se lì c'è un `#`.

Il bastone si allunga al massimo fino a 20. Nella nostra stanza chiusa sbatte sempre contro un muro molto prima.

## Dalla distanza all'altezza: la prospettiva in una divisione

```js
const h = H / dist;
ctx.fillRect(x, (H - h) / 2, 1, h);
```

Pensa a un palo della luce. Se ci sei vicino, devi alzare la testa per vederne la cima. Se è in fondo alla strada, sta tutto in un angolino del tuo sguardo. La regola è semplice: **a distanza doppia, l'oggetto sembra alto la metà**.

La divisione `H / dist` fa proprio questo. `H` è l'altezza dello schermo; prendiamo 400 pixel:

| Distanza dal muro | Calcolo | Altezza della striscia |
| --- | --- | --- |
| 1 quadretto | 400 ÷ 1 | 400 px, tutto lo schermo |
| 2 quadretti | 400 ÷ 2 | 200 px, metà |
| 4 quadretti | 400 ÷ 4 | 100 px, un quarto |

La seconda riga disegna la striscia. `fillRect` vuole quattro numeri: da dove parte in orizzontale, da dove parte in verticale, quanto è larga, quanto è alta. La larghezza è 1, perché ogni striscia è una sola colonna di pixel.

Il pezzo `(H - h) / 2` serve a centrarla in verticale. Lo spazio che avanza (`H - h`) viene diviso in due parti uguali, una sopra e una sotto. Così tutti i muri hanno il centro all'altezza degli occhi, come nella realtà.

E soffitto e pavimento? Sono il trucco più economico di tutti:

```js
ctx.fillStyle = "#333"; ctx.fillRect(0, 0, W, H / 2);     // soffitto
ctx.fillStyle = "#666"; ctx.fillRect(0, H / 2, W, H / 2); // pavimento
```

Prima di tutto si dipinge la metà alta di grigio scuro e quella bassa di grigio chiaro. Poi le strisce dei muri ci vengono disegnate sopra. Dove il muro è basso (lontano), restano visibili soffitto e pavimento.

## Il fish-eye: perché i muri dritti diventano curvi

```js
const dist = d * Math.cos(ra - pa);   // correzione fish-eye
```

Senza questa riga succede una cosa strana: un muro perfettamente dritto davanti a te appare curvo, gonfio al centro, come visto da uno spioncino. È l'effetto *fish-eye*, occhio di pesce.

**Perché succede.** Mettiti a 2 metri da un muro lungo e dritto. Il raggio che va dritto davanti a te lo colpisce dopo 2 metri. Il raggio che parte 30 gradi più a sinistra va in obliquo, e prima di toccare lo stesso muro percorre circa 2,3 metri. Il programma pensa quindi che quel pezzo di muro sia più lontano, lo disegna più basso, e il muro si incurva ai lati.

**Perché è sbagliato.** Lo schermo è piatto come una finestra. Per l'altezza di un muro non conta quanto è lungo il raggio, ma quanto il muro è *davanti* a te. E il muro sta 2 metri davanti a te in tutti i punti: è dritto.

**Come si corregge.** Immagina di attraversare una stanza in diagonale. Hai fatto 5 passi, ma in avanti sei andato solo di 4: il resto del cammino è andato di lato. Il coseno serve proprio a questo: dato un percorso storto, ti dice quanta parte di quel percorso è andata dritta in avanti.

- `ra - pa` è quanto il raggio è storto rispetto a dove guardi: 0 al centro dello schermo, 30 gradi ai bordi.
- `Math.cos(ra - pa)` vale 1 al centro (nessuna correzione) e circa 0,87 ai bordi.
- `d * Math.cos(ra - pa)` tiene solo la parte “in avanti” del raggio.

Con il nostro muro: il raggio di bordo era lungo 2,3 metri, e 2,3 × 0,87 fa 2. Tutte le colonne ottengono la stessa distanza, quindi la stessa altezza, quindi il muro torna dritto.

Vuoi vederlo con i tuoi occhi? Cambia la riga in `const dist = d;`, riapri la pagina e guarda un muro di fronte.

## Ombreggiatura: più lontano, più scuro

```js
const c = Math.floor(255 / (1 + dist * 0.6));
ctx.fillStyle = `rgb(${c}, ${c * 0.3}, 0)`;
```

Nella nebbia, o in un corridoio poco illuminato, le cose lontane sono più scure. Questo trucco da solo dà un'enorme sensazione di profondità.

I colori sullo schermo si scrivono con tre numeri da 0 a 255: quanto rosso, quanto verde, quanto blu. 255 vuol dire “al massimo”, 0 vuol dire “niente”. La formula parte da 255 e lo divide per un numero che cresce con la distanza:

| Distanza | Valore di `c` | Effetto |
| --- | --- | --- |
| 0 | 255 | Luminoso |
| 1 | 159 | Un po' più scuro |
| 3 | 91 | Scuro |
| 5 | 63 | Quasi in ombra |

Perché `1 +`? Per evitare di dividere per zero quando il muro è attaccato al naso. Il `0.6` decide quanto in fretta scurisce: alzalo e il corridoio diventa più buio, abbassalo e diventa più luminoso.

Infine il colore: tutto il rosso `c`, un po' di verde (`c * 0.3`) e niente blu. Ne esce un arancio-mattone che diventa marrone scuro con la distanza. Cambia quei tre valori e cambi il colore dei muri.

## Tutto insieme: il codice completo

Copia tutto in un file di testo, salvalo come `raycaster.html` e aprilo con il browser. Con le frecce su e giù cammini avanti e indietro, con sinistra e destra giri.

Rispetto ai pezzi visti sopra ci sono tre aggiunte: una tela (`canvas`) su cui disegnare, la lettura dei tasti e un ciclo che ridisegna la scena circa 60 volte al secondo. Quando cammini, il codice controlla il quadretto dove finiresti: se è un muro, non ti muove.

```html
<!DOCTYPE html>
<html>
<body style="margin:0;background:#000">
<canvas id="c" width="640" height="400"></canvas>
<script>
const map = [
  "########",
  "#......#",
  "#..##..#",
  "#......#",
  "########",
];
let px = 1.5, py = 1.5, pa = 0;
const FOV = Math.PI / 3;

function render(ctx, W, H) {
  ctx.fillStyle = "#333"; ctx.fillRect(0, 0, W, H / 2);
  ctx.fillStyle = "#666"; ctx.fillRect(0, H / 2, W, H / 2);
  for (let x = 0; x < W; x++) {
    const ra = pa - FOV / 2 + FOV * (x / W);
    let d = 0;
    while (d < 20) {
      d += 0.01;
      const mx = Math.floor(px + Math.cos(ra) * d);
      const my = Math.floor(py + Math.sin(ra) * d);
      if (map[my][mx] === "#") break;
    }
    const dist = d * Math.cos(ra - pa);
    const h = H / dist;
    const c = Math.floor(255 / (1 + dist * 0.6));
    ctx.fillStyle = `rgb(${c}, ${c * 0.3}, 0)`;
    ctx.fillRect(x, (H - h) / 2, 1, h);
  }
}

const canvas = document.getElementById("c");
const ctx = canvas.getContext("2d");
const keys = {};
addEventListener("keydown", e => keys[e.key] = true);
addEventListener("keyup",   e => keys[e.key] = false);

function loop() {
  if (keys["ArrowLeft"])  pa -= 0.04;
  if (keys["ArrowRight"]) pa += 0.04;
  const step = (keys["ArrowUp"] ? 0.05 : 0) - (keys["ArrowDown"] ? 0.05 : 0);
  const nx = px + Math.cos(pa) * step, ny = py + Math.sin(pa) * step;
  if (map[Math.floor(ny)][Math.floor(nx)] !== "#") { px = nx; py = ny; }
  render(ctx, canvas.width, canvas.height);
  requestAnimationFrame(loop);
}
loop();
</script>
</body>
</html>
```

Nota che anche per camminare si usano coseno e seno, esattamente come per il raggio: avanzare di un passo nella direzione `pa` è lo stesso problema del bastone che si allunga.

## Limiti e prossimi passi

Questo raycaster è volutamente minimo. Ecco cosa gli manca e da dove si può partire per migliorarlo.

- **La mappa deve essere chiusa.** Se togli un `#` dal bordo, un raggio può uscire dal foglio. A quel punto `map[my]` non esiste e il programma va in errore. La soluzione è controllare che `mx` e `my` siano dentro la mappa prima di leggerla.
- **È lento.** Il bastone avanza di 0,01 alla volta: fino a 2000 controlli per ogni colonna. Con una stanza piccola non si nota, con una mappa grande sì. L'algoritmo **DDA** risolve il problema saltando direttamente da un bordo di quadretto al successivo, con pochissimi controlli.
- **I muri sono tutti uguali.** Stessa altezza, stesso colore, nessuna texture. Il passo successivo classico è applicare un'immagine (mattoni, legno) sulle strisce.
- **Non ci sono oggetti né nemici.** In Wolfenstein si chiamano *sprite*: immagini piatte che vengono ingrandite o rimpicciolite con la stessa regola di `H / dist`.

Il bello è che ognuno di questi miglioramenti usa le stesse idee viste qui: un raggio, una distanza, una divisione. Se hai capito questo articolo, hai già in mano tutti gli attrezzi.