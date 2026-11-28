# Fényes Takarítás

Egyoldalas (single-page) céges weboldal takarítási szolgáltatást nyújtó vállalkozás számára, magyar nyelven, a magyar piacra optimalizálva.

🔗 **Élő oldal:** https://vargagyorgy1204-create.github.io/fenyes/ *(ha a GitHub Pages be van kapcsolva a repóban)*

## Áttekintés

Koncepció weboldal egy fiktív takarítócég számára, "Daylight" arculattal: hideg fehérek, üvegfelületek, fény és "tisztára törlés" mint mozgásmotívum.

### Szekciók

Fejléc, hero, szolgáltatások, előtte/utána csúszka, Rólunk, lépések, vélemények (megállítható futószalag), ajánlatkérő banner, csapat, árajánlatkérő űrlap (demó), lábléc hírlevéllel (demó).

## Technológia

Statikus HTML, CSS és JavaScript, build lépés nélkül.

- A szekciók belépő animációi CSS + `IntersectionObserver` alapúak (`js/script.js`).
- A hero és a fotók parallaxa GSAP + ScrollTrigger; egeres gépeken Lenis simítja a görgetést (`js/motion.js`).
- "Csökkentett mozgás" beállításnál minden statikus, és a külső animációs könyvtárak be sem töltődnek.
- Saját tárhelyű betűtípusok (Newsreader, Hanken Grotesk), Lucide ikonok.

## Projektstruktúra

```
├── index.html
├── css/style.css
├── js/script.js        # menü, belépők, számlálók, vélemények, csúszka, demó űrlapok
├── js/motion.js        # hero és parallax (GSAP), Lenis
├── vendor/             # GSAP, ScrollTrigger, Lenis (saját tárhelyen)
├── fonts/
├── images/             # WebP képek
├── og-image.jpg
└── .gitignore
```

## Futtatás helyben

Nincs szükség telepítésre vagy build folyamatra — az oldal statikus fájlokból áll.

1. Klónozd a repót:
   ```bash
   git clone https://github.com/vargagyorgy1204-create/fenyes.git
   cd fenyes
   ```
2. Nyisd meg az `index.html` fájlt közvetlenül a böngészőben, vagy indíts egy egyszerű helyi szervert:
   ```bash
   python -m http.server 8000
   ```
   majd látogass el a `http://localhost:8000` címre.

## Reszponzivitás

360px-től 1920px-ig tesztelve.

## Licenc

Ez egy demó/portfólió projekt.
