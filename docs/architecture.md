# Architektūros dokumentas

**Projektas:** „Budget Tracker“ – kelioms organizacijoms skirta finansų valdymo sistema. Naudotojai registruoja pajamas ir išlaidas, kuria periodinių operacijų taisykles, nustato mėnesio kategorijų biudžetus ir peržiūri ataskaitas. Kiekvienos organizacijos duomenys atskiriami serveryje.

**Etapas:** III laboratorinis darbas. **Dokumento data:** 2026-12-03.

## Projektavimas galutinėje sistemoje

**Naudotojo veiksmas.** Organizacijos A administratorius prisijungia ir sukuria mėnesinę nuomos taisyklę: išlaidos, 650,00 Eur, kategorija „Būstas“, pradžia 2027-01-31. Organizacijos nustatymuose mėnesinis dažnis turi būti leidžiamas. Paspaudus „Generuoti“ iki 2027-03-31 sukuriamos trys operacijos: sausio 31 d., vasario 28 d. ir kovo 31 d. Kita vykdymo data tampa 2027-04-30. Pakartotinis generavimas nesukuria tų pačių operacijų dar kartą.

Pagrindinis modulis šiame veiksme naudoja III etapo sprendimus: prisijungusio naudotojo klientą, jo rolę ir tam klientui leidžiamus periodiškumus. Jei organizacijoje pasirinktas dažnis neleidžiamas, taisyklė nekuriama, grąžinama validacijos klaida.

### Sistemos schema

```mermaid
flowchart TD
    U["Naudotojas"] --> F["React forma"]
    F -->|"JSON ir Bearer JWT"| API["Express API"]
    API --> AUTH["JWT ir aktyvaus naudotojo patikra"]
    AUTH --> ROLE["Admin arba member rolės patikra"]
    ROLE --> S["Periodinių operacijų servisas"]

    S -->|"Kliento nustatymai ir taisyklės"| R["Repository"]
    R --> DB[("MongoDB")]
    DB --> R
    R --> S

    S -->|"Datos ir dažnis"| D["Datų skaičiavimo funkcijos"]
    D -->|"Kita vykdymo data"| S

    S -->|"Naujos operacijos ir kita data"| R
    S -->|"Rezultatas arba validacijos klaida"| API
    API -->|"JSON"| F
```

Užklausos kelias rodomas iš viršaus žemyn. Atsakymas grąžinamas iš serviso per API į sąsają. Autentifikacijos metu vartotojo aktyvumas ir aktuali rolė taip pat tikrinami MongoDB.

| Komponentas schemoje | Atsakomybė šiame scenarijuje | Vieta galutiniame kode |
| --- | --- | --- |
| React forma | Surenka sumą, datas, kategoriją ir dažnį; parodo rezultatą | [RecurringRuleForm.jsx](../frontend/src/components/RecurringRuleForm.jsx), [RecurringPage.jsx](../frontend/src/pages/RecurringPage.jsx) |
| Sąsajos valdiklis ir API klientas | Konvertuoja eurus į centus, siunčia užklausą, atnaujina būseną; prideda JWT | [App.jsx](../frontend/src/App.jsx): `submitRecurringRule`, `generateTransactions`; [api.js](../frontend/src/api.js): `apiRequest` |
| Express API | Susieja endpointus su servisu ir grąžina HTTP rezultatą | [recurringRuleRoutes.js](../backend/src/routes/recurringRuleRoutes.js) |
| Autentifikacija | Patikrina JWT, nustato klientą, MongoDB patikrina vartotojo aktyvumą ir aktualią rolę | [authentication.js](../backend/src/middleware/authentication.js): `authenticateUser` |
| Autorizacija | Leidžia finansinius pakeitimus tik admin ir member | [authorization.js](../backend/src/middleware/authorization.js): `requireFinancialEditor` |
| Pagrindinis servisas | Validuoja įvestį ir kliento dažnius, generuoja operacijas bei tikrina dublikatus | [recurringRuleService.js](../backend/src/services/recurringRuleService.js): `createRecurringRule`, `generateDueTransactions` |
| Datų funkcijos | Apskaičiuoja savaitinę, mėnesinę ar metinę datą, išlaikydamos pradinę mėnesio dieną, kai įmanoma | [calculateNextOccurrence.js](../backend/src/domain/calculateNextOccurrence.js), [calculateNextMonthlyDate.js](../backend/src/domain/calculateNextMonthlyDate.js) |
| Repository | Filtruoja duomenis pagal klientą, skaito ir saugo taisykles bei operacijas | [repository.js](../backend/src/data/repository.js) |
| MongoDB modeliai | Aprašo saugomus laukus ir indeksus | [RecurringRule.js](../backend/src/models/RecurringRule.js), [Transaction.js](../backend/src/models/Transaction.js), [Client.js](../backend/src/models/Client.js) |

**Pasirinkimas ir jo pagrindimas.** Sistema suskaidyta pagal atsakomybes. HTTP kodas neapskaičiuoja datų, o datų funkcijos nežino apie HTTP ar MongoDB. Finansinių servisų duomenų operacijos atliekamos per repository. Tai leidžia datų algoritmą tikrinti atskirai, o tą patį servisą paleisti su atminties saugykla arba MongoDB.

Naudojamos paprastos funkcijos ir moduliai. Klasių hierarchija šiam scenarijui nereikalinga, nes nėra skirtingų objektų tipų, kuriems reikėtų paveldėjimo. Mongoose schemos aprašo duomenis, o nedidelės klaidų klasės leidžia maršrutams atskirti validacijos klaidas. Auth ir user servisai dar naudoja Mongoose tiesiogiai; šiose dalyse repository atskyrimas nėra įgyvendintas taip nuosekliai kaip finansiniuose servisuose.

**Nedidelis pakeitimas ir testas.** Norint pridėti pasikartojimą kas dvi savaites, datų funkcijoje būtų pridėtas naujas dažnis, pridedantis 14 dienų. Taip pat reikėtų atnaujinti leidžiamų dažnių sąrašus servise, nustatymuose, modeliuose ir sąsajoje. Testo įvestis: 2027-01-01, dažnis kas dvi savaites; laukiamas rezultatas – 2027-01-15. Generuojant iki 2027-01-29 būtų laukiamos datos 01-01, 01-15, 01-29. Tai galimo pakeitimo pavyzdys, ne dabartinė funkcija.

Esamo sprendimo veikimą tikrina [recurringRuleService.test.js](../backend/src/services/recurringRuleService.test.js) ir [app.test.js](../backend/src/app.test.js). Pastarajame scenarijus „kliento nustatymas keičia tik jo taisyklių kūrimą“ patikrina pagrindinio modulio sąveiką su SaaS konfigūracija.

## Pagrindinis kokybės atributas

**Atributas ir įgyvendintas sprendimas.** Pagrindinis atributas – patikimumas, konkrečiai finansinių skaičiavimų ir periodinių datų teisingumas. Klaidingas balansas arba pasikartojantis mokėjimas mažintų sistemos naudą.

Įgyvendintos priemonės:

- Sumos saugomos sveikais centais, o netinkamos sumos ir datos atmetamos.
- Mėnesio pabaiga ir keliamieji metai apdorojami atskiromis datų funkcijomis.
- Prieš generuojant tikrinamas kliento, taisyklės ir vykdymo datos derinys. MongoDB turi unikalų dalinį indeksą periodinėms operacijoms.
- Dashboard, ataskaitose ir panaudotame biudžete būsimos operacijos neįtraukiamos į sumas iki šiandien. Šiandienos riba nustatoma pagal `Europe/Vilnius`.
- Automatiniuose testuose lyginamos konkrečios datos, sumos centais ir įrašų skaičius.

**Pakartojamas bandymas.** Patikra vykdyta Windows aplinkoje, naudojant Node.js ir npm; Docker testavimo image naudoja Node.js 22 Alpine, MongoDB – 8.0. Tikros bazės scenarijui naudojama atskira `budget_tracker_test`, kuri po bandymo pašalinama. Įprasti testai naudoja atminties saugyklą arba imituotas modelių priklausomybes. Datoms jautriuose biudžeto ir ataskaitos testuose laikrodis fiksuojamas.

Po [README](../README.md) aprašyto paruošimo projekto kataloge:

```powershell
npm run check
npm run test:module --prefix backend -- --reporter=verbose
docker compose --profile test run --build --rm integration-test
```

| Sėkmės kriterijus | Faktinis rezultatas | Išvada ir įrodymas |
| --- | --- | --- |
| Bent 40 automatinių testų ir nė vieno nepraėjusio įprastame rinkinyje | 2026-12-03 paskutinė patikra: 62 praėjo, 1 atskiras MongoDB scenarijus praleistas; lint ir build sėkmingi | Skaičiaus kriterijus pasiektas; praleistas DB testas nelaikomas praėjusiu. [Testavimo aprašas](testing.md) |
| Sausio 31 d. mėnesinė taisyklė turi teisingai pereiti vasarį | 2027-01-31, 2027-02-28, 2027-03-31; kita data 2027-04-30 | Kriterijus pasiektas. [Periodinių operacijų testai](../backend/src/services/recurringRuleService.test.js) |
| Pakartotas generavimas nesukuria dublikatų | Atminties teste – 0 naujų ir 1 praleistas dublikatas. Atskirame MongoDB scenarijuje – 0 naujų ir 3 praleisti dublikatai | Nuoseklaus pakartojimo kriterijus pasiektas. [MongoDB testas](../backend/src/mongo.integration.test.js) |
| Tikroje DB klientai išlieka atskirti | Ankstesnis 2026-12-03 MongoDB bandymas: 1/1 praėjo; kiekvienam klientui liko tik jo 3 operacijos. Šio dokumento rengimo metu DB bandymas nekartotas | Gautas atskiras DB integracijos įrodymas; prieš gynimą komandą reikia pakartoti |
| 100 Eur limitas ir 45 Eur išlaidų turi duoti tikslų likutį | 4500 centų panaudota, 5500 centų liko | Kriterijus pasiektas. [Biudžeto testai](../backend/src/services/budgetService.test.js) |
| Būsimos išlaidos neturi mažinti panaudojamo biudžeto | Iki 2026-12-03 įtrauktos 15 ir 20 Eur išlaidos, gruodžio 4 d. 80 Eur neįtraukta: panaudota 35 Eur, liko 65 Eur. Atėjus gruodžio 4 d. Lietuvos laiku – panaudota 115 Eur, likutis −15 Eur | Datos riba ir sumos pasiektos. Tie patys biudžeto testai |
| Netinkama įvestis atmetama | Nulinė suma, neegzistuojanti data ir nepalaikomas dažnis sukelia tikrinamą klaidą | Patikrinti konkretūs atvejai. [Operacijų testai](../backend/src/services/transactionService.test.js), [datų testai](../backend/src/domain/calculateNextOccurrence.test.js) |

**Palyginimas su I etapu.** Patikimumo atributas išlaikytas, tačiau pradinis tikslas apėmė ir kalendorių bei taisyklių sustabdymą. Šios dalys neįgyvendintos, todėl viso pradinio tikslo pasiekimas neteigiamas. Pateikti rezultatai pagrindžia įgyvendintų datų, finansinių sumų, nuoseklaus generavimo ir izoliacijos taisyklių teisingumą. Vienalaikių generavimų bandymo nėra: DB indeksas saugo nuo dublikato, bet lenktynė gali baigtis duplicate-key klaida.

## SaaS veikimas ir paleidimas

**Prisijungimas ir klientų izoliacija.** Prisijungiant tikrinamas slaptažodis naudojant bcrypt maišą. [authTokenService.js](../backend/src/services/authTokenService.js) išduoda HS256 JWT su vartotojo ID, kliento ID ir role; galiojimas – 2 valandos. [authentication.js](../backend/src/middleware/authentication.js) tikrina parašą, galiojimą ir duomenų formą. MongoDB režime papildomai tikrinama, ar vartotojas aktyvus ir jo rolė nepasikeitusi.

Klientas nustatomas iš patikrinto JWT, o ne iš body. [repository.js](../backend/src/data/repository.js) filtruoja sąrašus pagal `clientId`, o keitimo ir trynimo užklausose tikrina ir objekto ID, ir klientą. [app.test.js](../backend/src/app.test.js) patvirtino, kad A sąraše nėra B operacijų, A bandymas keisti B operaciją grąžina 404, o B suma lieka 2500 centų. Atskiro vieno įrašo GET endpointo nėra – skaitymo izoliacija tikrinama per kliento sąrašo užklausą.

**Rolės.** [authorization.js](../backend/src/middleware/authorization.js) finansų keitimą leidžia `admin` ir `member`, organizacijos valdymą – tik `admin`. API testuose member operacijos kūrimas grąžina 201, viewer skaitymas – 200, viewer kūrimas – 403. Member bandymas pakeisti kliento nustatymus ar gauti vartotojų sąrašą grąžina 403. Teisės užtikrinamos serveryje, ne vien slepiant mygtukus.

**Kliento konfigūracija.** A klientui per `PATCH /api/client/settings` palikus tik `monthly`, savaitinės taisyklės kūrimas A grąžina 400. Tokia pati B kliento užklausa grąžina 201. Šį palyginimą automatiškai atlieka [app.test.js](../backend/src/app.test.js). Dažnio tikrinimas atliekamas [recurringRuleService.js](../backend/src/services/recurringRuleService.js), todėl nustatymas keičia tikrą serverio elgesį.

**API užklausa.** `POST /api/recurring-rules` gauna JSON body ir Bearer JWT. Vartotojas bei klientas nustatomi iš JWT, aktuali vartotojo būsena ir kliento dažniai skaitomi iš MongoDB, nauja taisyklė įrašoma ten pat. API nereikia ankstesnės prisijungimo užklausos būsenos to paties proceso atmintyje. Kitas serverio procesas su tuo pačiu JWT pasirašymo raktu ir prieiga prie tos pačios bazės gali aptarnauti užklausą. Testams palikta atminties repository realizacija nėra kelių serverių diegimo režimas.

**Vietinis paleidimas.** Paruošimas aprašytas [README Docker skyriuje](../README.md#docker): paleisti Docker Desktop, nukopijuoti `.env.example` į `.env`, nustatyti JWT paslaptį, demonstracinių vartotojų slaptažodį ir MongoDB prisijungimo duomenis. Tada:

```powershell
docker compose up --build -d
```

[compose.yaml](../compose.yaml) perduoda konfigūraciją aplinkos kintamaisiais. Servisai – `app` ir `mongo`; papildomas `integration-test` paleidžiamas tik testavimo profilyje. MongoDB healthcheck leidžia aplikacijai startuoti paruošus bazę. Sąsaja ir API pasiekiamos `http://localhost:3000`. Portas turi būti laisvas; vietinį Node serverį prieš konteinerinį paleidimą reikia sustabdyti.

[Dockerfile](../Dockerfile) atskirai sukompiliuoja frontend ir įdiegia backend priklausomybes. Aplikacija veikia ne root vartotoju. MongoDB duomenys išlieka `mongo_data` volume; `docker compose down` jų nepašalina, o `docker compose down -v` pašalina.

## Architektūros dokumentas ir AI

### Kas pasikeitė nuo I etapo ir kodėl

**Pradinis projektas:** [I etapo aprašas](../Budget%20Tracker%20-%20asmeninių%20finansų%20ir%20biudžeto%20planavimo%20sistema.md), ypač skyriai „Pagrindinis modulis“, „Kokybės atributas“ ir „Pradinė sistemos struktūra“.

| I etapo planas | Galutinis sprendimas | Pakeitimo priežastis ir pasekmė |
| --- | --- | --- |
| Vienas naudotojas be prisijungimo | Organizacijos, registracija, JWT, trys rolės ir vartotojų valdymas | II ir III etapų multitenancy bei prieigos reikalavimai. Kiekvieno finansinio įrašo savininkas yra klientas |
| Datų ir sumų logika atskiruose servisuose | Finansiniai servisai, datų domain funkcijos ir repository | Atskirtos atsakomybės; logiką galima tikrinti be HTTP ir tikros DB |
| React Router ir išorinės diagramų bibliotekos | Puslapiai keičiami `activePage` būsena, biudžeto juostos naudoja HTML `progress` | Paprastesnis prototipo kodas ir mažiau priklausomybių; atskirų puslapių URL nėra |
| Finansinis kalendorius ir prognozės iš taisyklių | Dashboard rodo išsaugotas būsimas operacijas | Sumažinta įgyvendinta apimtis. Nesugeneruotų operacijų prognozės ir kalendorius lieka neįgyvendinti |
| Kasdienis periodinis procesas | Generavimo mygtukas ir API su pasirinkta data | Scenarijus pakartojamas demonstracijoje, tačiau automatinio dienos proceso nėra |
| Taisyklių redagavimas, sustabdymas ir atnaujinimas | Kūrimas, trynimas ir sugeneruotų operacijų šalinimas | Valdymo apimtis mažesnė už planą; `active` laukas dar nesudaro pilnos sustabdymo funkcijos |
| Biudžeto perspėjimas nuo 80 % | Panaudojimo procentas ir raudona viršijimo juosta, kai likutis neigiamas | Bazinis vizualus limitų palyginimas veikia, atskiros 80 % perspėjimo būsenos nėra |
| Patikimumas: bent 40 testų, įskaitant kalendorių | 62 įprasti testai ir atskiras tikros MongoDB scenarijus | Testų skaičius viršytas, bet kalendoriaus ir sustabdymo dalis nepatikrinta, nes neįgyvendinta |

### AI panaudojimas

Kuriant projektą naudotos OpenAI Codex / ChatGPT priemonės. AI buvo kūrimo pagalbininkas; jo panaudojimas savaime neįrodo kodo teisingumo. Visas kodas bei testai buvo pakartotinai tikrinami manęs, netinkami sprendimai ar prastas kodas buvo atmetamas.

| Įrankis ir užduotis | Kas sugeneruota ir panaudota | Ką atmetėte ar perrašėte ir kodėl | Kaip patikrinote |
| --- | --- | --- | --- |
| Codex / ChatGPT – projekto sandara ir backend | Servisų, API, modelių, JWT, rolių ir klientų nustatymų kodas | Pasirinktos paprastos funkcijos, vengta nereikalingų abstrakcijų; ternary išraiškos perrašytos į aiškesnius sakinius | Vienetiniai, modulių bei API testai; atskiras MongoDB bandymas |
| Codex – frontend | Formos, puslapiai, operacijų lentelės, puslapiavimas ir biudžeto juostos | Didelis vaizdo blokas išskaidytas į komponentus; atsisakyta papildomų bibliotekų ir nereikalingų prisijungimo tekstų | ESLint, production build ir naudotojo peržiūra naršyklėje; automatinių naršyklės E2E testų nėra |
| Codex – testai ir klaidų taisymas | Datų, klientų izoliacijos, teisių, biudžetų ir saugumo scenarijai | Po peržiūros būsimos sumos atskirtos nuo dabartinių; pridėtos konkrečios datos ir laukiamos sumos | Paskutinis `npm run check`: 62 testai praėjo, lint ir build sėkmingi |
| Codex / ChatGPT – dokumentacija | Pradinė idėja, README, testavimo aprašas ir šis dokumentas | Faktiniai rezultatai atskirti nuo planų; neįgyvendintos funkcijos nepažymėtos kaip veikiančios | Palyginta su šablonu, esamais failais ir testų išvestimis |

**AI kaip sistemos funkcija.** Pati programa nenaudoja AI modelio. Finansinės sumos, datos, rolės ir validacija nustatomos deterministinėmis programos taisyklėmis.

## Papildomų balų įrodymai

**Antras kokybės atributas – saugumas.** Šio atributo tikslas: užklausos turinys neturi suteikti papildomų teisių ar leisti keisti svetimo kliento duomenų; API turi atmesti netinkamus JWT ir per dideles užklausas.

Sprendimas: centralizuotas autentifikacijos ir autorizacijos middleware, klientu apribotos repository užklausos, JWT parašo ir galiojimo tikrinimas, bcrypt slaptažodžių maišos, HTTP apsaugos antraštės, CORS leidžiama kilmė ir 100 KB JSON riba. Kodo vietos: [app.js](../backend/src/app.js), [authentication.js](../backend/src/middleware/authentication.js), [authorization.js](../backend/src/middleware/authorization.js).

Pakartojimas:

```powershell
npm run test:security --prefix backend -- --reporter=verbose
```

| Sėkmės kriterijus | Faktinis rezultatas 2026-12-03 | Išvada |
| --- | --- | --- |
| Netinkamas ar pasibaigęs JWT atmetamas | API scenarijuose 401; pakeisto JWT tikrinimas išmeta klaidą | Patikrinti JWT atvejai atmetami |
| Viewer negali įgyti admin teisių per body, member negali valdyti organizacijos | 403 | Teisės nustatomos serveryje |
| A negali pakeisti B operacijos | 404, B suma nepasikeičia | Išlaikoma duomenų izoliacija |
| Saugaus atsakymo antraštės ir užklausos dydžio ribojimas | Tikrinamos antraštės yra, nepatikimam origin CORS leidimas nesuteikiamas, per didelis JSON – 413 | Apibrėžti atvejai praėjo |
| Saugumo grupė baigiasi be klaidų | 4 failai, 16/16 testų praėjo | Pakartojamas kriterijus pasiektas |

Išsamūs scenarijai ir ankstesnio Docker bandymo rezultatai pateikti [saugumo testavimo apraše](security-testing.md). Šie testai priklauso bendram rinkiniui ir nepridedami prie jo skaičiaus antrą kartą. Pagrindiniam patikimumo atributui klientų izoliacijos scenarijus pagrindžia teisingą duomenų priklausomybę, o saugumo atributui – neleistinos prieigos blokavimą.

Bandymas patvirtina aprašytas JWT, rolių ir klientų izoliacijos apsaugas. Visapusiškas įsilaužimo testavimas neatliktas. Viešam diegimui papildomai reikalingi HTTPS ir prisijungimo bandymų ribojimas.
