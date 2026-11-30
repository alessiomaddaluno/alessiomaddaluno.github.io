// Aggiunge un pulsante "Copia" a ogni blocco di codice evidenziato.
// I numeri di riga (.ln) vengono esclusi dal testo copiato.
document.querySelectorAll('.highlight').forEach((block) => {
  const code = block.querySelector('pre code');
  if (!code) return;

  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'copy-code';
  button.textContent = 'Copia';
  button.setAttribute('aria-label', 'Copia il codice negli appunti');

  let timer;
  const flash = (label) => {
    button.textContent = label;
    clearTimeout(timer);
    timer = setTimeout(() => (button.textContent = 'Copia'), 1500);
  };

  button.addEventListener('click', async () => {
    const clone = code.cloneNode(true);
    clone.querySelectorAll('.ln').forEach((ln) => ln.remove());
    const text = clone.textContent.replace(/\n$/, '');
    try {
      await navigator.clipboard.writeText(text);
      flash('Copiato!');
    } catch {
      flash('Errore');
    }
  });

  block.appendChild(button);
});
