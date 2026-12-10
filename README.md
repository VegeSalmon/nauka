# Nauka

Darmowe quizy i materiały do nauki, robione przy okazji własnej nauki do szkoły.

**Strona:** https://vegesalmon.github.io/nauka/

## Zawartość

| Przedmiot | Materiał | Ścieżka |
|---|---|---|
| Geografia | Rzeki Polski (48 rzek): nauka, klikanie, wpisywanie; sekcje regionalne + wszystkie naraz | [`geografia/rzeki/`](geografia/rzeki/) |
| Biologia | Zmienność i mutacje: ściąga + quiz (26 pytań, błędne wracają) | [`biologia/mutacje/`](biologia/mutacje/) |
| Biologia | Mutacje genowe i choroby genetyczne: ściąga z symulatorem skutków mutacji na kodonach, 31 fiszek, quiz (31 pytań); zespół Downa, fenyloketonuria, albinizm, choroba Huntingtona | [`biologia/mutacje-genowe/`](biologia/mutacje-genowe/) |
| Chemia | Fluorowcopochodne, alkohole, fenole: 6 lekcji, 346 fiszek z powtórkami rozłożonymi w czasie (183 ważne, reszta oznaczona jako mniej ważna), test próbny, atlas 64 związków | [`chemia/pochodne-weglowodorow/`](chemia/pochodne-weglowodorow/) |
| Chemia | Aldehydy i ketony: 5 lekcji, 194 fiszki z powtórkami rozłożonymi w czasie (150 ważnych), dział „Najważniejsze” (22 pytania), pod podręcznik „To jest chemia 2” (doświadczenia 22–27), karty „co powstanie po utlenieniu alkoholu”, test próbny, sprawdzian na kartce w 4 grupach (A–D) z kluczem i punktacją, atlas 28 związków | [`chemia/aldehydy-ketony/`](chemia/aldehydy-ketony/) |
| Geografia | Rzeźba, klimat, wody i Bałtyk (środowisko przyrodnicze Polski): fiszki (87), quiz (48 pytań), układanie po kolei, ściąga ze schematem rzeki; filtr „Na pewno na sprawdzianie” z listą tematów od nauczyciela | [`geografia/srodowisko-polski/`](geografia/srodowisko-polski/) |
| Historia | Totalitaryzmy i Wielki Kryzys (1917–1939): fiszki, quiz z wyjaśnieniami (48 pytań), 83 fiszki, oś czasu, ściąga | [`historia/totalitaryzmy/`](historia/totalitaryzmy/) |

## Zasady

- Każdy materiał to samodzielna strona `index.html` w folderze `przedmiot/temat/`, bez budowania i bez zależności poza fontami Google.
- Materiał trafia tutaj dopiero po sprawdzeniu treści.
- Nie kopiujemy treści z podręczników ani grafik wydawnictw. Źródła danych są podane przy każdym materiale.

## Statystyki

Licznik odwiedzin: [GoatCounter](https://www.goatcounter.com/) (bez ciasteczek i bez danych osobowych). Każda nowa strona dostaje przed `</body>`:

```html
<script data-goatcounter="https://vegesalmon-nauka.goatcounter.com/count" async src="https://gc.zgo.at/count.js"></script>
```

## Zbieranie odpowiedzi

Quizy wysyłają anonimowe odpowiedzi (pytanie, odpowiedź, czy poprawna, która próba, czas) do Workera na Cloudflare z bazą D1. Kod i instrukcja wdrożenia są w [`api/`](api/), a opis dla użytkowników w [`prywatnosc/`](prywatnosc/).

Każdy nowy materiał ładuje wspólny [`track.js`](track.js) i loguje zdarzenia:

```html
<script src="../../track.js"></script>
<script>
  NaukaTrack.init("przedmiot/temat");           // np. "geo/rzeki"
  NaukaTrack.log({t:"answer", r:runda, mo:tryb, se:sekcja, it:pytanie, re:odpowiedź, ok:true, tr:1, rt:1234});
</script>
```

Typy zdarzeń: `answer`, `reveal` (pokazanie dobrej odpowiedzi po 3 pomyłkach), `view` (podgląd w trybie nauki), `round_start`, `round_end`. Domyślnie identyfikator żyje tylko do zamknięcia strony. Stały identyfikator zapisuje się w przeglądarce dopiero po zaznaczeniu zgody (`NaukaTrack.setConsent(true)`). Dane wysyłane są wyłącznie ze strony na github.io.

## Dane

- Rzeki: © współtwórcy [OpenStreetMap](https://www.openstreetmap.org/copyright), licencja ODbL. Pobrane przez Overpass API, zrzutowane do układu PUWG 1992 i uproszczone. Krótkie przerwy (odcinki przez jeziora i zbiorniki) połączone prostymi odcinkami.
- Granice państw i jeziora: [Natural Earth](https://www.naturalearthdata.com/) (domena publiczna).
- Chemia (pochodne węglowodorów): treść, wzory i rysunki własne; zakres i numeracja doświadczeń jak w podręczniku „To jest chemia 2”, zakres podstawowy, rozdz. 7–10.
- Chemia (aldehydy i ketony): treść, wzory i rysunki własne; zakres, nazwy i numeracja doświadczeń jak w podręczniku „To jest chemia 2” (zakres podstawowy), rozdz. 11–12.
- Geografia (środowisko przyrodnicze Polski): treść własnymi słowami; zakres i liczby jak w podręczniku „Oblicza geografii 3”, zakres podstawowy, dział I, tematy 4–8.
- Biologia (mutacje genowe i choroby genetyczne): treść własnymi słowami na podstawie notatek z lekcji, choroby i przykłady uzupełnione z zakresu podstawowego.
- Historia (totalitaryzmy i Wielki Kryzys): treść własnymi słowami; zakres jak w podręczniku „Poznać przeszłość 3”, rozdz. VI.
