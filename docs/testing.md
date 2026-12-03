# Automatiniai testai

Komandos vykdomos projekto šaknyje, įdiegus priklausomybes (`npm run setup`). Testų vykdytojas – Vitest, HTTP užklausoms naudojamas Supertest. Veikiančio aplikacijos serverio įprastiems testams nereikia.

## Testų grupės

| Grupė | Failai po `backend/src/` | Kas iš tikrųjų paleidžiama |
| --- | --- | --- |
| Vienetiniai | `domain/calculateNextMonthlyDate.test.js`, `domain/calculateNextOccurrence.test.js` | Datų funkcijos be HTTP ir DB |
| Vienetiniai | `services/authTokenService.test.js` | Tikras JWT pasirašymas ir tikrinimas |
| Vienetiniai su imituotomis priklausomybėmis | `services/authService.test.js`, `services/userService.test.js`, `middleware/authentication.test.js` | Servisas arba middleware; Mongoose atsakymai imituojami su `vi.spyOn` |
| Modulių integraciniai | `services/transactionService.test.js`, `services/recurringRuleService.test.js`, `services/budgetService.test.js`, `services/reportService.test.js` | Servisų, datų funkcijų ir atminties repository sąveika; nėra HTTP ir tikros MongoDB |
| API integraciniai | `app.test.js`, `security.test.js` | HTTP užklausos į Express su middleware, maršrutais, servisais ir atminties repository |
| MongoDB integracinis | `mongo.integration.test.js` | Servisai, repository, Mongoose modeliai ir tikra atskira MongoDB; nėra naršyklės ar HTTP |

Saugumas yra tikrinama savybė, o ne atskiras integracijos lygis. Saugumo grupę sudaro 4 jau išvardyti failai, todėl jos 16 testų nereikia dar kartą pridėti prie bendro testų skaičiaus.

## Komandos

```powershell
npm run test:unit --prefix backend
npm run test:module --prefix backend
npm run test:api --prefix backend
npm run test:security --prefix backend
npm test --prefix backend -- --reporter=verbose
npm run check
```

`npm run check` papildomai paleidžia frontend funkcijų testus, tikrina frontend su ESLint ir sukuria production build. Naršyklės paspaudimų ši komanda neatlieka.

### Frontend vienetiniai testai

`npm test --prefix frontend` naudoja integruotą Node.js testų vykdytoją, todėl papildomos bibliotekos nereikia. Failas `frontend/src/utils/transactions.test.js` turi 6 scenarijus: datos intervalo abiejų ribų įtraukimas kartu su tipo ir kategorijos filtrais, tušti ir apversti filtrai, vienpusės datos ribos, puslapiavimas po 10 ir puslapio apribojimas sutrumpėjus sąrašui, tuščias puslapis bei kategorijų pasiūlymų deduplikavimas. Tai funkcijų testai, ne React komponentų ar naršyklės E2E testai.

## Kokius rezultatus tikriname

| Scenarijus | Laukiamas rezultatas | Testo vieta |
| --- | --- | --- |
| Įprasta mėnesinė taisyklė nuo 2027-01-31 iki 2027-03-31 | Datos 01-31, 02-28, 03-31; kita data 04-30 | `services/recurringRuleService.test.js` |
| Pakartotas tos pačios datos generavimas | 0 naujų, 1 praleistas dublikatas | `services/recurringRuleService.test.js` |
| Nulinė taisyklės suma | Validacijos klaida, operacija nekuriama | `services/recurringRuleService.test.js` |
| Keliamųjų metų metinis pasikartojimas | 2029–2031 metais 02-28, 2032 metais vėl 02-29 | `domain/calculateNextOccurrence.test.js` |
| Biudžetas 100 €, išlaidos 45 € | Išleista 4500 centų, likutis 5500 centų | `services/budgetService.test.js` |
| Šiandienos pajamos ir būsimos operacijos | Šiandienos pajamos balanse; būsimos sumos tik atskiruose laukuose | `services/reportService.test.js` |
| A klientas bando pakeisti B operaciją | HTTP 404; B suma lieka 2500 centų | `app.test.js`, `security.test.js` |
| A nustatymuose išjungtas savaitinis dažnis | A kūrimas – 400, B kūrimas – 201 | `app.test.js` |
| Viewer skaito ir bando kurti | GET – 200, POST – 403 | `app.test.js` |
| Netinkamas, pasibaigęs ar pakeistas JWT | Atmetamas; API atveju 401 | `security.test.js`, `services/authTokenService.test.js` |
| Per didelė JSON užklausa | HTTP 413 | `security.test.js` |

`test` aprašo scenarijų, o `expect` palygina faktinį rezultatą su laukiamu. `beforeEach` atstato pradinę būseną; `afterEach` atkuria laikrodį ar imituotus metodus. Vienas neatitikęs `expect` reiškia nepraėjusį testą ir nenulinį komandos baigimo kodą.

## MongoDB bandymas

Paleidus Docker Desktop ir paruošus `.env` pagal README:

```powershell
docker compose --profile test run --build --rm integration-test
```

Naudojama tik `budget_tracker_test`. Prieš indeksų kūrimą ir valymą tikrinamas bazės vardas. Scenarijus sukuria A ir B klientus bei po mėnesinę taisyklę, sugeneruoja po 3 operacijas, A taisyklės kitą datą grąžina atgal ir pakartoja generavimą. Laukiama 0 naujų operacijų ir 3 praleistų dublikatų; abiejų klientų sąrašuose lieka tik po 3 jų operacijas. `afterAll` pašalina tik testinę bazę.

Be `TEST_MONGODB_URI` šis scenarijus praleidžiamas. Įprastas `npm test` rezultatas su `1 skipped` neįrodo, kad tikra MongoDB integracija praėjo – ją būtina paleisti atskirai.

