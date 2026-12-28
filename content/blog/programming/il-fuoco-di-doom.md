---
title: "Come funziona il fuoco di DOOM?"
date: "2026-11-30T17:50:28+01:00"
tags: ["programming"]
description: "Come funziona l'effetto fuoco di DOOM su PlayStation. Un semplice algoritmo per creare fiamme credibili a partire da una semplice riga di pixel."
images: ["/images/programming/il-fuoco-di-doom/cover.png"]
aliases: ["/come-funziona-il-fuoco-di-doom/"]
---

![La riga chiave dell'algoritmo sopra il fuoco di DOOM](/images/programming/il-fuoco-di-doom/cover.png)

In un mondo in cui gli LLM vomitano migliaia di righe di codice al minuto, credo che ogni tanto un informatico debba rallentare e tornare alla semplicità.

Non tutto deve essere utile, scalabile o production-ready. A volte basta la curiosità di capire come funziona qualcosa, anche solo per il piacere di farlo.

DOOM, in questo senso, è un pozzo senza fondo: un concentrato di ingegno e ottimizzazione a basso livello da cui c'è sempre qualcosa da imparare.

Oggi voglio mostrare quella che per me è una piccola perla: l'effetto dell'animazione del fuoco di DOOM nella versione PlayStation. Ci sono particolarmente affezionato perché è tanto d'impatto quanto semplice e poi, diciamolo, il fuoco di DOOM è sempre stato figo.

L'algoritmo è noto ed è stato analizzato molte volte. Una delle analisi più famose è [How DOOM fire was done](https://fabiensanglard.net/doom_fire_psx/) di Fabien Sanglard: il codice di questo articolo parte dal suo, con qualche piccola modifica.

## La palette di colori

Il fuoco è una griglia di dimensioni `W * H`. Ogni cella contiene un valore di intensità che va da 0 (freddo) a 36 (caldo infernale). Abbiamo dunque una palette di 37 colori che dovrebbero andare dal nero al bianco, passando però dal rosso al giallo.

Per ottenere questa palette dobbiamo generare 37 colori (da 0 a 36):

```js
MAX = 36
const palette = Array.from({ length: MAX + 1 }, (_, i) => {
  const t = i / MAX;
  return [
    clamp(t * 3 * 255),
    clamp((t - 0.33) * 2 * 255),
    clamp((t - 0.75) * 4 * 255)
  ];
});
```

`t = i / MAX` serve a normalizzare la scala di valori, la funzione `clamp()` limita un valore a un intervallo compreso tra 0 e 255, evitando che i canali RGB scendano sotto 0 o superino 255 ed è chiamata una volta per canale RGB. I "magic numbers" non sono altro che numeri per disegnare una particolare transizione cromatica: la generazione di questa palette è esclusivamente estetica, non fa parte dell'algoritmo di per sé ma aveva senso mostrarla, secondo me.

Quello che si ottiene è una palette del genere:

{{< figure src="/images/programming/il-fuoco-di-doom/palette.png" alt="Palette" width="420" >}}

Quindi da questo momento possiamo colorare una cella con uno specifico colore `i` accedendo all'array `palette[i]`.

## Setup della griglia

All'inizio tutti i valori della griglia valgono 0 (nero), tranne l'ultima.

L'ultima riga è composta solo da 36 (bianco): questa riga non verrà mai aggiornata e rappresenta la "fonte" di calore.

```javascript
const W = 320, H = 168, MAX = 36;
const fire = new Uint8Array(W * H); // tutto a 0
fire.fill(MAX, (H - 1) * W);        // ultima riga al massimo
```

Se questa notazione confonde: le celle stanno in un array monodimensionale con l'indice 0 in alto a sinistra. La cella (x, y) è all'indice `y * W + x`, quindi la cella subito sopra è all'indice `(y - 1) * W + x`, cioè `W` posizioni prima.

## L'algoritmo del fuoco

A ogni frame la funzione `doFire()` applica una regola, `spreadFire()`, a tutte le celle tranne quelle della prima riga. Il fuoco si anima in base a come è scritta questa regola: vediamola in tre step.

### Step 1: il calore sale

La regola è molto semplice: ogni cella passa il suo valore alla cella sopra, togliendo 1.

```js
function spreadFire(src) {
  fire[src - W] = Math.max(fire[src] - 1, 0);
}

function doFire() {
  for (let x = 0; x < W; x++)
    for (let y = 1; y < H; y++)
      spreadFire(y * W + x);
}
```

{{< figure src="/images/programming/il-fuoco-di-doom/step-1.gif" alt="Step 1: il calore sale in modo uniforme e si sfuma fino a 0" class="pixel" >}}

Fin qui, niente d'interessante. Il valore scende fino a 0 e il colore sfuma nel nero.

### Step 2: il raffreddamento casuale

Il primo trucco è rendere casuale il raffreddamento: a ogni passaggio la cella perde 0 oppure 1, a caso.

```js
function spreadFire(src) {
  const rand = Math.round(Math.random() * 3);
  fire[src - W] = Math.max(fire[src] - (rand & 1), 0);
}
```

`rand` vale da 0 a 3 e `rand & 1` è una mask al bit più basso (quello più a destra), quindi metà delle volte la cella non si raffredda.

Con questa piccola modifica, ogni colonna arriva a un'altezza diversa e cambia a ogni frame, rendendo il fuoco "tremolante".

{{< figure src="/images/programming/il-fuoco-di-doom/step-2.gif" alt="Step 2: con il raffreddamento casuale il fuoco inizia a tremolare" class="pixel" >}}


### Step 3: fiamme laterali

Il calore non sale solo in verticale, ma può finire anche in una colonna adiacente. Riutilizziamo lo stesso numero casuale e la regola decide sia il raffreddamento sia la colonna di destinazione:

```js
function spreadFire(src) {
  const pixel = fire[src];
  if (pixel === 0) {
    fire[src - W] = 0;
    return;
  }
  const rand = Math.round(Math.random() * 3);
  const dst = src - rand + 1;
  fire[dst - W] = pixel - (rand & 1);
}
```

Il controllo su `pixel === 0` evita che una cella spenta scenda a −1: in pratica fa lo stesso lavoro del `Math.max(..., 0)` degli step precedenti.

Lo spostamento è `1 - rand`: togliere 1 all'indice sposta il calore di una colonna a sinistra, aggiungerlo di una a destra.

I valori di `rand` però non sono equiprobabili: 0 e 3 escono con probabilità 1/6, 1 e 2 con 1/3. Questa cosa è dovuta a `Math.round`: arrotondando all'intero più vicino, gli estremi 0 e 3 raccolgono solo mezzo intervallo ciascuno.

Ma il dettaglio più figo è un altro: lo spostamento va da −2 a +1, quindi due colonne a sinistra contro una sola a destra. In media il calore si sposta di mezza colonna a sinistra a ogni riga, e il fuoco "pende" come se ci fosse una leggera brezza.

{{< figure src="/images/programming/il-fuoco-di-doom/step-3.gif" alt="Step 3: con lo spostamento laterale compaiono le fiamme, inclinate verso sinistra" class="pixel" >}}

Bellissimo!


## Il codice completo

Dal momento che era off-topic, nei passi precedenti ho evitato di includere il disegno del frame, ma è abbastanza semplice: a ogni frame `doFire()` aggiorna la griglia, ogni cella diventa il suo colore della palette e il risultato finisce su un canvas 2D grande quanto la griglia.

Di seguito il codice completo da aprire nel browser:

```html
<canvas id="doom-fire" width="320" height="168"
        style="width:100%; image-rendering:pixelated; background:#000"></canvas>
<script>

const W = 320, H = 168, MAX = 36;
const fire = new Uint8Array(W * H);
fire.fill(MAX, (H - 1) * W);

// Generazione della palette
const clamp = v => Math.max(0, Math.min(255, v));
const palette = Array.from({ length: MAX + 1 }, (_, i) => {
  const t = i / MAX;
  return [clamp(t * 3 * 255), clamp((t - 0.33) * 2 * 255), clamp((t - 0.75) * 4 * 255)];
});

// Funzione che applica le regole per la diffusione del fuoco
function spreadFire(src) {
  const pixel = fire[src];
  if (pixel === 0) {
    fire[src - W] = 0;
    return;
  }
  const rand = Math.round(Math.random() * 3);
  const dst = src - rand + 1;
  fire[dst - W] = pixel - (rand & 1);
}

// Chiama la funzione per ogni cella
function doFire() {
  for (let x = 0; x < W; x++)
    for (let y = 1; y < H; y++)
      spreadFire(y * W + x);
}

// Rendering
const ctx = document.getElementById('doom-fire').getContext('2d');
const img = ctx.createImageData(W, H);

function frame() {
  requestAnimationFrame(frame);
  doFire();
  for (let i = 0; i < fire.length; i++) {
    const [r, g, b] = palette[fire[i]];
    img.data[i * 4] = r;
    img.data[i * 4 + 1] = g;
    img.data[i * 4 + 2] = b;
    img.data[i * 4 + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
}
requestAnimationFrame(frame);
</script>
```

## Conclusione

Tutto qui: un array, una sottrazione e un numero casuale. Nessuna simulazione fisica, nessuna particella, eppure il risultato è molto credibile. È il tipo di soluzione che nasce quando le risorse sono poche e l'ingegno è alle stelle.

Invito caldamente (eheh) a copiare il codice e modificarlo, cambiando la palette, il numero di colori o sperimentando altre piccole regole. È incredibile quanto cambi tutto con così poco.