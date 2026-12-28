{{- /* Archetype per i writeup CTF: hugo new --kind ctf blog/ctf/<challenge>.md */ -}}
{{- $slug := .File.ContentBaseName -}}
{{- $dir := strings.TrimPrefix "blog/" (path.Clean (path.Dir .File.Path)) -}}
{{- $area := cond (or (eq $dir "blog") (eq $dir ".")) "ctf" $dir -}}
{{- $imgDir := printf "/images/%s/%s" $area $slug -}}
---
title: "{{ replace $slug "-" " " | title }}"
date: "{{ .Date }}"
tags: ["ctf"]
description: "Writeup della challenge: la vulnerabilità sfruttata in una frase."
images: {{ slice (printf "%s/cover.png" $imgDir) | jsonify }}
draft: true
---

> TODO prima di pubblicare (poi cancella questo blocco):
> - screenshot della flag in `static{{ $imgDir }}/`, `cover.png` 1200x627 per l'Open Graph
> - `title`, `description` e i metadati della challenge qui sotto
> - `draft: true` rimosso

# {{ replace $slug "-" " " | title }} - WEB

- **Platform:** 247ctf
- **Difficoltà:** Moderate (Relativo alla piattaforma)
- **Link:** https://247ctf.com/

## Descrizione

```text
Il testo della challenge, copiato così com'è.
```

Cosa ci viene dato e qual è l'obiettivo.

```php
<?php
  // il sorgente fornito dalla challenge
?>
```

## Analisi

Come si legge il codice: il punto debole, perché è sfruttabile e cosa impedisce la soluzione ovvia.

### Il dettaglio che apre la porta

La spiegazione del meccanismo (type juggling, file descriptor, path traversal, ...), con esempi minimi.

```php
// esempio che isola il comportamento
```

## Soluzione

Lo script o il comando che sfrutta la vulnerabilità, con una riga su come funziona.

```python
# exploit
```

## Risultato

```bash
# output con la flag
```

![FLAG FOUND]({{ $imgDir }}/flag_found.png)

## Approfondimenti

- [Titolo della fonte](https://example.com)
