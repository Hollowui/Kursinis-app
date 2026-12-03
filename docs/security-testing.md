# SaaS saugumo testavimas

## Tikslas

Patikrinti, kad API nepasitiki kliento ar rolės reikšmėmis iš užklausos body, atmeta netinkamus JWT ir neleidžia vienos organizacijos vartotojui skaityti arba keisti kitos organizacijos duomenų.

Tai yra automatinė svarbiausių SaaS prieigos taisyklių patikra, o ne pilnas profesionalus įsilaužimo testas.

## Sėkmės kriterijai

- Pasibaigęs, pakeistas arba neleistinos rolės JWT grąžina `401`.
- `viewer` negali kurti ar keisti finansinių duomenų ir gauna `403`.
- `member` gali valdyti finansinius duomenis, bet negali valdyti organizacijos ir gauna `403`.
- Bandymas pakeisti kito kliento objektą grąžina `404`, o objektas lieka nepakeistas.
- `clientId` ir `role` reikšmės iš body nesuteikia papildomų teisių.
- Išjungto arba pakeistos rolės vartotojo senas JWT atmetamas.
- API nesiunčia `X-Powered-By` ir grąžina pagrindines naršyklės saugumo antraštes.
- Nepatikimai svetainei CORS prieiga nesuteikiama.
- Didesnė nei 100 KB JSON užklausa atmetama su `413`.

## Pakartojamas bandymas

Projekto šakniniame kataloge paleisti:

```powershell
npm test --prefix backend -- src/security.test.js src/middleware/authentication.test.js src/services/authTokenService.test.js src/services/authService.test.js
```

Viso projekto regresinė patikra:

```powershell
npm run check
```

Production priklausomybių auditas:

```powershell
npm audit --omit=dev --prefix backend
npm audit --omit=dev --prefix frontend
```

## Faktinis rezultatas

Bandymas atliktas 2026-12-03:

```text
Test Files  4 passed (4)
Tests       16 passed (16)
```

Visa regresinė patikra:

```text
Test Files  12 passed (12)
Tests       59 passed (59)
Frontend lint ir production build - sėkmingi
```

Production priklausomybių auditas:

```text
Backend:  found 0 vulnerabilities
Frontend: found 0 vulnerabilities
```

Veikiančiame Docker konteineryje papildomai gauti šie rezultatai:

```text
GET /api/health                 -> 200
X-Content-Type-Options          -> nosniff
X-Frame-Options                 -> DENY
Referrer-Policy                 -> no-referrer
Nepatikimo origin CORS antraštė -> nėra
110 KB JSON užklausa            -> 413
```

Visi apibrėžti saugumo kriterijai pasiekti. Testai konkrečiai patvirtina JWT, rolių, kliento izoliacijos, registracijos, CORS, HTTP antraščių ir užklausos dydžio apsaugas.

## Ribojimai

- Testai nepakeičia išorinio penetracinio testavimo.
- Lokali HTTP aplinka nenaudoja TLS; realiame debesies diegime HTTPS turėtų užbaigti reverse proxy arba debesies platforma.
- Prisijungimo užklausų ribojimą produkcijoje geriausia vykdyti bendroje saugykloje arba API gateway, kad keli aplikacijos konteineriai taikytų tą patį limitą.
- Priklausomybių pažeidžiamumų auditas turi būti kartojamas po kiekvieno priklausomybių atnaujinimo.
