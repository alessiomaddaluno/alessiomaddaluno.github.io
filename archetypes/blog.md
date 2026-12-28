{{- /* Archetype per i post del blog: hugo new blog/<area>/<mio-post>.md */ -}}
{{- $slug := .File.ContentBaseName -}}
{{- $dir := strings.TrimPrefix "blog/" (path.Clean (path.Dir .File.Path)) -}}
{{- $area := cond (or (eq $dir "blog") (eq $dir ".")) "" $dir -}}
{{- $imgDir := cond (eq $area "") (printf "/images/%s" $slug) (printf "/images/%s/%s" $area $slug) -}}
{{- $tagMap := dict
      "cve" (slice "cybersecurity" "cve")
      "ctf" (slice "ctf")
      "cybersecurity" (slice "cybersecurity")
      "programming" (slice "programming")
      "reverse-engineering" (slice "reverse engineering") -}}
{{- $tags := or (index $tagMap $area) (slice (replace $area "-" " ")) -}}
---
title: "{{ replace $slug "-" " " | title }}"
date: "{{ .Date }}"
tags: {{ $tags | jsonify }}
description: "Una o due frasi: cosa si impara leggendo il post. Finisce nei meta tag e nell'anteprima social."
images: {{ slice (printf "%s/cover.png" $imgDir) | jsonify }}
draft: true
---

> TODO prima di pubblicare (poi cancella questo blocco):
> - immagini in `static{{ $imgDir }}/` — `cover.png` 1200x627 per l'Open Graph, `header.png` per l'apertura del post
> - `description` compilata, `title` definitivo, `tags` verificati
> - `draft: true` rimosso

![Testo alternativo che descrive l'immagine]({{ $imgDir }}/header.png)

L'attacco: in due o tre frasi cosa è successo, di cosa si parla e perché vale la pena leggere oltre. Date, numeri e nomi propri in **grassetto**.

# Contesto

Quello che serve sapere prima: come funziona il pezzo di sistema coinvolto, spiegato a chi non lo conosce.

```c
// il codice rilevante, con i commenti che guidano la lettura
```

# Il problema

Il punto esatto in cui le cose si rompono, un passo alla volta.

## Un dettaglio che merita un sottotitolo

Testo.

{{ printf "{{< figure src=\"%s/schema.png\" alt=\"Descrizione dello schema\" >}}" $imgDir | safeHTML }}

# Conclusione

Cosa resta: la lezione generale, la mitigazione, il consiglio pratico.

## Approfondimenti

- [Titolo della fonte](https://example.com)
