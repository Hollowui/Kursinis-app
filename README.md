# Budget Tracker SaaS prototipas

III laboratorinio [architektūros dokumentas](docs/architecture.md) aprašo sistemos sandarą, SaaS veikimą, kokybės atributų bandymus, pakeitimus nuo I etapo ir AI panaudojimą.

Tai asmeninių finansų valdymo prototipas, kuriame vieną sistemą naudoja kelios atskiros organizacijos (klientai). Vartotojas prisijungia el. paštu ir slaptažodžiu, o backend pagal pasirašytą JWT žetoną nustato jo klientą bei rolę. Vieno kliento vartotojas negali matyti ar keisti kito kliento duomenų.

Pagrindinis scenarijus leidžia kurti pajamas, išlaidas ir periodinių operacijų taisykles. Sistema iki pasirinktos datos sugeneruoja periodines operacijas, apskaičiuoja kitą vykdymo datą ir nekuria dublikatų.

## Reikalingi įrankiai

- Node.js 22 arba naujesnė LTS versija (projektas patikrintas su Node.js 24.13.0).
- npm 10 arba naujesnė versija (projektas patikrintas su npm 11.6.2).
- MongoDB Community Server vietiniam paleidimui arba Docker Desktop su Compose konteineriniam paleidimui.
- Moderni naršyklė.

Express API ir sukompiliuotas frontend pateikiami adresu `http://localhost:3000`.

## Aplinkos nustatymai

Nukopijuokite `.env.example` į `.env` ir pakeiskite pavyzdines reikšmes:

```env
MONGODB_URI=mongodb://127.0.0.1:27017/budget_tracker
JWT_SECRET=replace-with-a-long-random-secret
DEMO_USER_PASSWORD=replace-with-demo-password
CORS_ORIGIN=http://localhost:3000
```

- `MONGODB_URI` nurodo MongoDB duomenų bazę.
- `JWT_SECRET` naudojamas prisijungimo žetonams pasirašyti. Realiame projekte tai turi būti ilga ir slapta reikšmė.
- `DEMO_USER_PASSWORD` yra visų automatiškai sukuriamų demonstracinių vartotojų slaptažodis.
- `CORS_ORIGIN` nurodo naršyklės adresą, kuriam leidžiama kreiptis į API iš kitos kilmės.

`.env` failas nėra keliamas į Git. `.env.example` turi tik reikalingų kintamųjų pavadinimus ir saugias pavyzdines reikšmes.

## Paruošimas ir paleidimas

Pirmą kartą projekto šakniniame kataloge įdiekite backend ir frontend priklausomybes:

`npm run setup`

Įsitikinkite, kad MongoDB paslauga veikia, tada paleiskite visą projektą:

`npm run dev`

Atidarykite `http://localhost:3000`. Serverį sustabdysite su `Ctrl+C`.

## Vartotojai, klientai ir rolės

Pirmą kartą prisijungus prie tuščios MongoDB duomenų bazės automatiškai sukuriami du klientai ir trys vartotojai:

- `admin-a@budget.local` – Kliento A administratorius.
- `viewer-a@budget.local` – Kliento A peržiūros vartotojas.
- `admin-b@budget.local` – Kliento B administratorius.

Visų vartotojų pradinis slaptažodis paimamas iš `DEMO_USER_PASSWORD`.

Prisijungimo lange galima užregistruoti ir naują organizaciją. Registracijos metu sukuriamas naujas klientas bei pirmasis jo vartotojas su `admin` role. El. paštas turi būti unikalus, o slaptažodis – 8–72 simbolių. Sėkmingai užsiregistravęs vartotojas prijungiamas automatiškai.

Sistema turi tris roles:

- `admin` valdo finansus, organizacijos nustatymus ir jos vartotojus;
- `member` kuria, redaguoja bei trina operacijas ir periodines taisykles;
- `viewer` gali tik peržiūrėti savo organizacijos duomenis.

Administratorius nustatymų puslapyje arba per API gali sukurti kitą vartotoją, pakeisti jo rolę arba jį išjungti. Sistema neleidžia išjungti ar pažeminti paskutinio aktyvaus organizacijos administratoriaus. Pakeitus vartotojo rolę arba jį išjungus, ankstesnis JWT MongoDB režime nebepriimamas; reikia prisijungti iš naujo.

Kliento ID nepriimamas iš frontend formos ar užklausos body. Backend jį paima tik iš patikrinto JWT žetono. Taip tas pats API saugiai aptarnauja kelis klientus.

## Kliento nustatymai

Kiekvienas klientas turi atskirą leidžiamų periodinių taisyklių dažnių sąrašą:

- kas savaitę;
- kas mėnesį;
- kas metus.

Administratoriaus pakeitimai galioja tik jo klientui. Pavyzdžiui, Klientas A gali išjungti savaitines taisykles, o Klientas B ir toliau gali jas naudoti. Sistema neleidžia išjungti visų dažnių.

## Duomenų ir logikos sluoksniai

Pagrindinė logika atskirta nuo vartotojo sąsajos ir duomenų saugojimo:

```text
React frontend
      ↓
Express maršrutai ir middleware
      ↓
Servisai (verslo taisyklės)
      ↓
Repository
      ↓
MongoDB / Mongoose
```

`authentication` middleware patikrina JWT žetoną ir nustato vartotoją. `authorization` middleware patikrina rolę. Servisai vykdo validaciją ir verslo taisykles. Finansinių duomenų operacijos atliekamos per repository; registracijos ir vartotojų servisai šiuo metu kreipiasi į Mongoose modelius tiesiogiai.

MongoDB režime API kiekvienai užklausai gauna vartotojo informaciją iš JWT ir patikrina aktyvumą bei rolę duomenų bazėje. Finansiniai duomenys ir kliento nustatymai skaitomi iš MongoDB. Ankstesnės užklausos sesijos serverio proceso atmintyje nereikia; kitas procesas su tuo pačiu `JWT_SECRET` ir ta pačia baze galėtų aptarnauti užklausą.

## Sąsajos puslapiai ir datų reikšmė

- **Dashboard:** balansas iki šiandien, šio mėnesio suvestinė iki šiandien ir atskiras būsimų operacijų sąrašas. Abi lentelės puslapiuojamos po 5 įrašus. Sumos skaičiuojamos iš visų atitinkamų įrašų.
- **Operacijos:** rankinis kūrimas, redagavimas, filtravimas pagal tipą, kategoriją ir datų intervalą (abi datos įtraukiamos), pavienis bei masinis trynimas. Istorija rodoma po 10 įrašų. Viršutinė varnelė pažymi tik dabartinį puslapį; pažymėjimai išlieka keičiant puslapį, bet išvalomi pakeitus filtrus.
- **Biudžetai:** pasirinkto mėnesio kategorijos limitas, išlaidos iki šiandien imtinai, likutis ir panaudojimo juosta. Būsimos išlaidos dar neįtraukiamos. Mygtukas „Redaguoti“ užpildo kategoriją bei limitą; redaguojant keičiama suma, o kategorija užrakinta. „Atšaukti“ arba mėnesio pakeitimas grąžina naujo biudžeto formą. Kategorijų laukams siūlomi esami operacijų, taisyklių ir užkrautų biudžetų pavadinimai; galima įrašyti ir naują. Skirtingi pavadinimai, pvz., „Maistas“ ir „Maisto prekės“, nėra automatiškai sujungiami.
- **Periodinės operacijos:** taisyklės kūrimas, generavimas iki pasirinktos datos, taisyklės arba jos operacijų trynimas. Sukurti taisyklę ir sugeneruoti operacijas yra du atskiri veiksmai. Ištrynus taisyklės operacijas, kita data grąžinama į pradžios datą, todėl jas galima sugeneruoti iš naujo.
- **Ataskaitos:** pasirinkto mėnesio sumos iki šiandien ir atskirai būsimos pajamos bei išlaidos. Kategorijų išlaidų lentelėje būsimos operacijos neįtraukiamos.
- **Nustatymai:** klientui leidžiami dažniai ir administratoriui skirtas vartotojų valdymas.

Dashboard ir ataskaitos šiandienos datą nustato pagal `Europe/Vilnius`. Operacijos laikomos praėjusiomis pagal datą; atskiro mokėjimo patvirtinimo ar banko integracijos nėra. Dashboard rodo tik jau išsaugotas operacijas, o ne iš taisyklių apskaičiuotas dar nesugeneruotas prognozes. Puslapiavimas yra sąsajoje – API kol kas grąžina visą kliento operacijų sąrašą.

Dabartiniai ribojimai ir atitiktis kriterijams aprašyti [projekto patikroje](docs/requirements-review.md).

Repository vis dar turi atminties saugyklos realizaciją, kuri naudojama automatiniuose testuose. Pilnam prisijungimo scenarijui naršyklėje šiuo etapu reikalinga MongoDB, nes vartotojų slaptažodžių maišos saugomos duomenų bazėje.

## Demonstravimo žingsniai

1. Registracijos lange sukurkite naują organizaciją arba prisijunkite kaip `admin-a@budget.local`, naudodami `DEMO_USER_PASSWORD` reikšmę.
2. Sukurkite mėnesinę taisyklę, kurios pradžios data yra `2026-10-31`.
3. Generavimo datą nustatykite į `2026-11-30` ir spauskite **Generuoti**. Bus sukurtos spalio 31 d. ir lapkričio 30 d. operacijos.
4. Dar kartą spauskite **Generuoti**. Dublikatų neatsiras.
5. Kliento nustatymuose išjunkite savaitines taisykles ir parodykite, kad Klientas A nebegali jų kurti.
6. Atsijunkite ir prisijunkite kaip `admin-b@budget.local`. Kliento A duomenų nematysite, o savaitinė taisyklė Klientui B liks leidžiama.
7. Prisijunkite kaip `viewer-a@budget.local`. Duomenys bus matomi, tačiau kūrimo, redagavimo ir trynimo veiksmai nebus leidžiami.

## Testai ir patikros

Testų rūšys, jų failai, tikslūs laukiami rezultatai ir paleidimo komandos pateikti [testavimo apraše](docs/testing.md). Tai nėra visos sistemos naršyklės E2E testai.

| Grupė | Komanda projekto šaknyje |
| --- | --- |
| Vienetiniai (funkcijos ir imituojamos priklausomybės) | `npm run test:unit --prefix backend` |
| Modulių integraciniai (servisai ir atminties repository) | `npm run test:module --prefix backend` |
| API integraciniai (Supertest ir Express, atminties saugykla) | `npm run test:api --prefix backend` |
| Saugumo (vienetinių ir API scenarijų poaibis) | `npm run test:security --prefix backend` |
| Tikra MongoDB integracija | `docker compose --profile test run --build --rm integration-test` |

Išsamiems scenarijų pavadinimams prie npm komandos pridėkite `-- --reporter=verbose`. Kodo padengimas: `npm run test:coverage --prefix backend`; HTML rezultatas – `backend/coverage/index.html`. 

Backend testai:

`npm test`

Visa automatinė patikra – backend testai, frontend filtravimo ir puslapiavimo testai, lint ir production build:

`npm run check`

Testai tikrina periodinių datų skaičiavimą, įvesties validaciją, dublikatų prevenciją, operacijų valdymą, klientų duomenų izoliaciją, JWT autentifikaciją, trijų rolių teises, vartotojų valdymą, mėnesio biudžetus, ataskaitas ir atskirus klientų nustatymus.

### Integracinis testas su atskira MongoDB baze

Tikras MongoDB scenarijus naudoja tik `budget_tracker_test` bazę. Jis sukuria du klientus, abiem sugeneruoja periodines operacijas, pakartoja generavimą, patikrina dublikatų nebuvimą ir klientų duomenų izoliaciją. Testo pabaigoje pašalinama tik `budget_tracker_test` bazė.

Paprasčiausia testą paleisti per Docker:

`docker compose --profile test run --build --rm integration-test`

## API santrauka

Vieši endpoint'ai:

- `POST /api/auth/login` – prisijungimas ir JWT žetono gavimas.
- `POST /api/auth/register` – naujos organizacijos ir jos administratoriaus registracija.
- `GET /api/health` – serverio būsenos patikra.

Autentifikuoti endpoint'ai:

- `GET /api/transactions` – prisijungusio vartotojo kliento operacijos.
- `POST /api/transactions` – nauja rankinė operacija (`admin` arba `member`).
- `PATCH /api/transactions/:transactionId` – operacijos pakeitimas (`admin` arba `member`).
- `DELETE /api/transactions/:transactionId` – operacijos ištrynimas (`admin` arba `member`).
- `DELETE /api/transactions/bulk` – kelių operacijų ištrynimas (`admin` arba `member`).
- `GET /api/recurring-rules` – kliento periodinės taisyklės.
- `POST /api/recurring-rules` – nauja taisyklė (`admin` arba `member`).
- `POST /api/recurring-rules/generate` – operacijų generavimas iki `throughDate` (`admin` arba `member`).
- `DELETE /api/recurring-rules/:ruleId/transactions` – taisyklės sugeneruotų operacijų ištrynimas (`admin` arba `member`).
- `DELETE /api/recurring-rules/:ruleId` – periodinės taisyklės ištrynimas (`admin` arba `member`).
- `GET /api/budgets?month=YYYY-MM` – mėnesio kategorijų biudžetai, išlaidos ir likučiai.
- `PUT /api/budgets` – kategorijos mėnesio biudžeto sukūrimas arba atnaujinimas (`admin` arba `member`).
- `DELETE /api/budgets/:budgetId` – biudžeto pašalinimas (`admin` arba `member`).
- `GET /api/reports/monthly?month=YYYY-MM` – pajamų, išlaidų, balanso ir kategorijų mėnesio suvestinė.
- `GET /api/client/settings` – prisijungusio vartotojo kliento nustatymai.
- `PATCH /api/client/settings` – kliento nustatymų pakeitimas (tik administratoriui).
- `GET /api/users` – organizacijos vartotojų sąrašas (tik administratoriui).
- `POST /api/users` – naujas organizacijos vartotojas (tik administratoriui).
- `PATCH /api/users/:userId` – vartotojo rolės arba aktyvumo pakeitimas (tik administratoriui).

Autentifikuotose užklausose siunčiama antraštė:

```http
Authorization: Bearer <JWT_TOKEN>
```

Frontend šią antraštę prideda automatiškai po sėkmingo prisijungimo.

## Docker

Docker aplinką sudaro du servisai:

- `app` – Node.js backend ir sukompiliuotas React frontend;
- `mongo` – MongoDB 8 su išliekančiu `mongo_data` volume.

Testavimo profilyje papildomai naudojamas laikinas `integration-test` konteineris. Jis įdiegia backend testavimo priklausomybes, paleidžia MongoDB integracinį scenarijų ir po testo yra pašalinamas.

MongoDB portas nėra atveriamas už Docker tinklo ribų. Aplikacija pasiekiama adresu `http://localhost:3000`. Compose palaukia MongoDB healthcheck rezultato ir tik tada paleidžia aplikaciją.

### Paruošimas

Įdiekite ir paleiskite [Docker Desktop for Windows](https://docs.docker.com/desktop/setup/install/windows-install/).

Nukopijuokite `.env.example` į `.env` ir pakeiskite visas `replace-with-...` reikšmes. Docker režimui papildomai reikalingi:

```env
MONGO_ROOT_USERNAME=budget_admin
MONGO_ROOT_PASSWORD=replace-with-local-mongo-password
```

MongoDB slaptažodžiui šiame lokaliame prototipe naudokite raides, skaičius, brūkšnelį arba pabraukimą, kad jo nereikėtų papildomai URL koduoti.

### Paleidimas

Sukurti image ir paleisti abu servisus:

`docker compose up --build`

Paleisti fone:

`docker compose up --build -d`

Patikrinti servisų būseną:

`docker compose ps`

Peržiūrėti aplikacijos žurnalą:

`docker compose logs -f app`

Sustabdyti ir pašalinti konteinerius, išsaugant MongoDB duomenis:

`docker compose down`

Komanda `docker compose down -v` papildomai ištrina `mongo_data` volume ir visus jame esančius projekto duomenis, todėl ją naudokite tik tada, kai tikrai norite pradėti su tuščia duomenų baze.

### Image sandara

`Dockerfile` naudoja kelis etapus. Pirmame sukompiliuojamas frontend, antrame įdiegiamos tik backend production priklausomybės, o galutiniame image paliekami tik paleidimui reikalingi failai. Aplikacija konteineryje veikia ne `root` vartotoju, turi tik skaitymui skirtą failų sistemą ir neturi nereikalingų Linux teisių.
