# Boiska do koszykówki w Polsce — Geoportal

> *Thematic Web Geoportal — Basketball Courts in Poland (static React + Vite + native Leaflet app using real OpenStreetMap data and official Polish GUGiK WMS orthophoto imagery).*

🔗 **Wersja demonstracyjna (Live Demo):** _[uzupełnij link po wdrożeniu na GitHub Pages lub Vercel]_

---

## O projekcie

**Boiska do koszykówki w Polsce** to tematyczny geoportal internetowy prezentujący ponad **8 100 rzeczywistych boisk do koszykówki** na terenie całej Polski pobranych z bazy **OpenStreetMap**. Aplikacja pozwala przeglądać lokalizacje obiektów na tle mapy podkładowej OpenStreetMap lub oficjalnej ortofotomapy lotniczej GUGiK, filtrować boiska po nawierzchni, oświetleniu, dostępności oraz nazwie/miejscowości, a także wyznaczać trasę dojazdu w Google Maps.

---

## Realizacja wymagań projektowych

- [x] **Tematyczny geoportal webowy** — dedykowany interfejs kartograficzny (*Boiska do koszykówki w Polsce*).
- [x] **Dwie rastrowe warstwy podkładowe** — **OpenStreetMap** (TMS, domyślna) oraz **Ortofotomapa GUGiK** (oficjalna usługa WMS `PZGIK/ORTO/WMS/StandardResolution`, warstwa `Raster`, WMS 1.3.0).
- [x] **Warstwa wektorowa GeoJSON** — `8 121` oczyszczonych punktów boisk (`public/data/courts.geojson`) z autorską symbolizacją `L.divIcon` według typu nawierzchni i oświetlenia, etykietami (*tooltips*) oraz kartami informacyjnymi (*popups*) z linkami do Google Maps i OSM.
- [x] **Natywna kontrolka warstw** — `L.control.layers` umożliwiająca przełączanie podkładów rastrowych oraz włączanie/wyłączanie warstwy punktowej boisk.
- [x] **Wtyczka klastrująca** — `Leaflet.markercluster` (`chunkedLoading: true`) z trzystopniową, koszykarską symbolizacją klastrów (`< 20`, `20–99`, `100+`).
- [x] **Publikacja jako strona statyczna** — pełna kompatybilność z **GitHub Pages** (gotowy workflow GitHub Actions) oraz **Vercel** dzięki konfiguracji `base: './'`.

---

## Główne funkcjonalności

- **8 121 rzeczywistych boisk z OpenStreetMap** — dane obejmują węzły (`node`), poligony (`way`) i relacje (`relation`) sprowadzone do centroidów punktowych.
- **Licznik obiektów na żywo** — bieżąca liczba pasujących boisk w aktualnym zasięgu widoku mapy (*W widocznym obszarze*) oraz względem całego zbioru (*Pasujące boiska*).
- **Panel filtrów i wyszukiwarka** — filtrowanie po nazwie lub mieście, 5 kategoriach nawierzchni (`Tartan / poliuretan`, `Asfalt`, `Beton / kostka`, `Inna`, `Brak danych`), oświetleniu (*Tylko z oświetleniem*) i dostępności (*Tylko ogólnodostępne*).
- **Geolokalizacja i reset widoku** — przycisk *Moja lokalizacja* (z pulsującym znacznikiem użytkownika, okręgiem dokładności i walidacją granic Polski) oraz przycisk *Cała Polska*.
- **Zwijana legenda mapy** — kolory nawierzchni, oznaczenie boisk z oświetleniem oraz progi wielkości klastrów.
- **Dwujęzyczny interfejs (`PL / EN`)** — domyślny język polski z natychmiastowym przełącznikiem na angielski w nagłówku (zapisywanym w `localStorage`), synchronizującym także wszystkie kontrolki, etykiety i dymki Leaflet bez przeładowania mapy.
- **Responsywny interfejs mobilny** — wysuwany panel filtrów (*drawer*) z tłem i obsługą klawisza `Escape` oraz automatycznie zwijane kontrolki na ekranach `<= 768px`.

---

## Pozyskiwanie i przetwarzanie danych (`scripts/fetch-courts.mjs`)

Skrypt `npm run fetch:courts` (czysty Node.js ES module bez dodatkowych bibliotek) pobiera aktualne dane z **Overpass API**:

1. **Zapytanie Overpass QL**: `nwr["leisure"="pitch"]["sport"~"basketball"]` dla obszaru Polski (`ISO3166-1="PL"`, `admin_level="2"`) z opcją `out tags center;`.
2. **Odporność na błędy i limity**: automatyczna rotacja pomiędzy 4 publicznymi serwerami lustrzanymi Overpass (`overpass-api.de`, `overpass.private.coffee`, `overpass.kumi.systems`, `maps.mail.ru`) z mechanizmem ponowień (*backoff*) oraz automatycznym trybem zapasowym podzielonym na 16 województw (`admin_level="4"`).
3. **Czyszczenie i normalizacja**:
   - walidacja współrzędnych w granicach Polski (`lat 48.9–55.0`, `lon 14.0–24.3`),
   - deduplikacja po identyfikatorze OSM (`<type>/<id>`),
   - zaokrąglenie współrzędnych `[lon, lat]` do 5 miejsc po przecinku i zapis zminifikowanego pliku `public/data/courts.geojson` (~1,75 MB).

| Atrybut | Typ | Opis / wartości |
| --- | --- | --- |
| `id` | `string` | Identyfikator elementu OSM (`node/...`, `way/...`, `relation/...`) |
| `name` | `string \| null` | Nazwa boiska z tagu `name` |
| `city` | `string \| null` | Miejscowość z tagu `addr:city` |
| `surface` | `enum` | `tartan`, `asphalt`, `concrete`, `wood`, `other`, `unknown` |
| `lit` | `enum` | `yes`, `no`, `unknown` |
| `access` | `enum` | `public`, `restricted`, `unknown` |
| `multiSport` | `boolean` | `true` dla boisk wielofunkcyjnych (np. Orlik) |
| `hoops` | `number \| null` | Liczba koszy z tagu `hoops` |

---

## Stack technologiczny

- **React 18** + **Vite 6** (statyczna aplikacja SPA, bez frameworka CSS)
- **Leaflet 1.9** (natywne API przez `useRef` / `useEffect`, pełna zgodność z `React.StrictMode`)
- **Leaflet.markercluster 1.5** (wydajne grupowanie ponad 8 tys. markerów)
- **Vitest 3** (testy jednostkowe i walidacja integralności zbioru GeoJSON)
- **ESLint 9** (kontrola jakości kodu JS/JSX)

---

## Szybki start i dostępne komendy

Wymagany **Node.js >= 20** oraz **npm**.

```bash
# 1. Instalacja zależności
npm install

# 2. Uruchomienie serwera deweloperskiego
npm run dev
```

| Komenda | Opis |
| --- | --- |
| `npm run dev` | Uruchamia lokalny serwer deweloperski Vite z HMR |
| `npm run build` | Tworzy produkcyjny pakiet statyczny w katalogu `dist/` |
| `npm run preview` | Podgląd zbudowanej wersji produkcyjnej lokalnie |
| `npm run lint` | Sprawdza kod za pomocą ESLint |
| `npm test` | Uruchamia testy jednostkowe i integralności danych (Vitest) |
| `npm run test:watch` | Uruchamia Vitest w trybie obserwacji |
| `npm run fetch:courts` | Pobiera świeże dane boisk z Overpass API i generuje `public/data/courts.geojson` |

---

## Wdrożenie (GitHub Pages i Vercel)

Konfiguracja `base: './'` w `vite.config.js` oraz ścieżki oparte o `import.meta.env.BASE_URL` gwarantują, że ten sam build produkcyjny działa poprawnie zarówno w podkatalogu `/<nazwa-repozytorium>/` (GitHub Pages), jak i w katalogu głównym domeny (Vercel).

### GitHub Pages (GitHub Actions)
Repozytorium zawiera gotowy workflow [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml), który przy każdym wypchnięciu zmian na gałąź `main` uruchamia `npm ci`, `npm run lint`, `npm test`, `npm run build` i publikuje zawartość `dist/`.

1. Wypchnij repozytorium na GitHub (gałąź `main`).
2. Otwórz **Settings → Pages** w repozytorium na GitHubie.
3. W sekcji **Build and deployment → Source** wybierz **GitHub Actions**.
4. Po zakończeniu działania workflow *Deploy Geoportal to GitHub Pages* aplikacja będzie dostępna pod adresem `https://<użytkownik>.github.io/<nazwa-repozytorium>/`.

### Vercel (Zero-Config)
1. Zaloguj się do [vercel.com](https://vercel.com) i kliknij **Add New… → Project**.
2. Zaimportuj repozytorium GitHub.
3. Vercel automatycznie wykryje **Vite** (`Build Command: npm run build`, `Output Directory: dist`).
4. Kliknij **Deploy** — aplikacja będzie dostępna pod wygenerowanym adresem `*.vercel.app`.

---

## Źródła danych i licencje (Attributions)

- **Dane wektorowe i podkład mapowy:** © [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors (licencja ODbL).
- **Ortofotomapa lotnicza WMS:** © [Główny Urząd Geodezji i Kartografii (GUGiK) — Geoportal.gov.pl](https://www.geoportal.gov.pl/).
