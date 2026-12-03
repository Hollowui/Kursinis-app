# Atitikties patikra – 2026-12-03

Patikrintas esamas kodas, README, testai ir vietiniai II bei III užduočių reikalavimų PDF. Šis dokumentas yra auditas, ne galutinis III etapo architektūros dokumentas ir ne pažadėtas įvertinimas.

## II užduotis

| Kriterijus | Būsena ir įrodymas |
| --- | --- |
| Visas pagrindinis scenarijus, ne vien CRUD | Įgyvendinta: taisyklės įvestis → validacija → generavimas → kitos datos skaičiavimas → operacijų sąrašas. Tikrinami mėnesio galai, dublikatai ir netinkama suma (`recurringRuleService.test.js`, `app.test.js`). |
| Logikos atskyrimas | Įgyvendinti UI, routes, middleware, services, domain, data ir models sluoksniai. Finansiniai servisai naudoja repository. Auth ir user servisai tiesiogiai naudoja modelius – infrastruktūros atskyrimas čia ne toks nuoseklus. `App.jsx` vis dar turi daug būsenos ir veiksmų; vaizdas išskaidytas į puslapius ir komponentus. |
| Bent 3 pagrindinio modulio testai ir bent 1 izoliacijos testas | Įgyvendinta, žr. `docs/testing.md`. Yra įprasto, ribinio, klaidos ir klientų izoliacijos scenarijai su konkrečiais rezultatais. |
| Bent 2 klientai ir serverio izoliacija | Įgyvendinta: demo A ir B klientai, `clientId` iš patikrinto JWT; repository filtruoja pagal klientą. API testai tikrina skaitymą ir svetimo įrašo keitimo draudimą. |
| Viena paleidimo komanda ir README | Dokumentuota: po paruošimo `npm run dev` arba `docker compose up --build`. Yra konfigūracijos pavyzdys, demo naudotojai, testai ir demonstravimo eiga. |

II etapo minimalūs techniniai kriterijai pagrįsti kodu ir testais. PDF aiškiai nereikalauja visų I etape planuotų funkcijų II etapui. GitHub įkėlimas, I etapo patvirtinimas, ankstesnis atsiskaitymas ir gebėjimas paaiškinti kodą yra atskiros pateikimo sąlygos; vien vietinio kodo peržiūra jų nepatvirtina.

## III užduotis

| Kriterijus | Būsena |
| --- | --- |
| Pagrindinis modulis kartu su SaaS sprendimu | Yra: `createRecurringRule` gauna kliento nustatymus ir atmeta jam neleistiną dažnį. `app.test.js` parodo skirtingą A ir B rezultatą. Per gynimą reikia atsekti UI → JWT/role middleware → route → service → repository → MongoDB. |
| Prisijungimas ir rolės | Yra JWT, admin/member/viewer teisių tikrinimas serveryje. MongoDB tikrinamas vartotojo aktyvumas ir aktuali rolė. |
| Kliento konfigūracija | Yra leidžiami dažniai; pakeitimas veikia tik vieną klientą. |
| API be ankstesnės užklausos būsenos | MongoDB režime užklausai pakanka JWT, konfigūracijos ir DB. Atminties testavimo režimas nėra kelių serverių diegimo sprendimas. |
| Konteineriai ir aplinkos kintamieji | Yra `Dockerfile`, `compose.yaml`, healthcheck ir MongoDB volume; paleidimas dokumentuotas. Docker image jau kurtas, tačiau naujausių pakeitimų paleidimą reikia pakartoti prieš gynimą. |
| Pagrindinis atributas – patikimumas | Dalinai: centai, validacija, datų logika, dublikatų patikra ir unikalus MongoDB indeksas; yra automatiniai bandymai. Dar reikia galutiniame dokumente palyginti faktinius rezultatus su I etapo tikslu ir aiškiai paaiškinti neįgyvendintą plano dalį. Vien 60 testų nereiškia, kad visas pirminis tikslas pasiektas. |
| Architektūros dokumentas ir AI panaudojimas | Parengtas `docs/architecture.md` pagal III etapo šabloną: schema, kodo nuorodos, pakeitimai nuo I etapo, kokybės bandymų rezultatai ir AI panaudojimas. README pateikta nuoroda. Dokumente aiškiai įvardyta mažesnė nei pirminiame plane įgyvendinta apimtis. |
| Papildomas atributas – saugumas | Parengtos priemonės ir pakartojami bandymai (`docs/security-testing.md`). Galima pagrįsti kaip antrą atributą; balą lemia atskiras tikslo, sprendimo ir faktiško rezultato paaiškinimas per gynimą. |

## Neįgyvendintos plano dalys ir rastos problemos

1. **Biudžeto būsimų išlaidų problema pataisyta.** `budgetService.js` įtraukia tik pasirinkto mėnesio ir kategorijos išlaidas iki šiandien imtinai pagal `Europe/Vilnius`. Du papildomi testai tikrina šiandienos/būsimų išlaidų atskyrimą, Lietuvos vidurnakčio ribą ir būsimą mėnesį. Po pataisos: 62 testai praėjo, MongoDB testas praleistas; frontend lint ir build praėjo.
2. Nėra finansinio kalendoriaus ir dar nesugeneruotų taisyklių prognozių. Dashboard rodo tik saugykloje jau esančias operacijas.
3. Generavimas inicijuojamas mygtuku/API, nėra kasdienio automatinio proceso.
4. Nėra taisyklės redagavimo ir sustabdymo/atnaujinimo API bei sąsajos. Modelio `active` laukas ir generavimo patikra nėra pilnas valdymo scenarijus.
5. Biudžeto diagramoje nėra I etape numatytos 80 % perspėjimo būsenos; viršijimas žymimas tik kai likutis neigiamas.
6. Vienalaikiai generavimo paleidimai nepatikrinti. Unikalus indeksas saugo nuo dublikatų DB, tačiau lenktynė gali sukelti neapdorotą duplicate-key klaidą. Nuoseklus pakartotinis generavimas yra patikrintas.
7. Testai neapima viso frontend ir visų registracijos/vartotojų scenarijų su tikra DB. MongoDB testas tikrina servisų ir saugojimo integraciją, ne pilną naršyklės → API → MongoDB kelią.
8. Finansiniai API grąžina visą sąrašą; Dashboard ir operacijų istorija turi puslapiavimą sąsajoje. Istorijoje pridėtas datos filtras. Dideliems duomenims vis tiek reikėtų serverio puslapiavimo.

Šios funkcijos nebūtinai visos privalomos III PDF baziniams kriterijams, bet jų negalima laikyti įgyvendintomis ar patikrintomis, jei remiamasi visu I etapo planu. Apimties pakeitimai turi būti aiškiai paaiškinti galutiniame architektūros dokumente.

## Komentarų patikra

`backend/src` ir `frontend/src` nerasta savavališkų TODO, FIXME, HACK ar aiškinamųjų AI pastabų komentaruose. Komentarų šalinimui darbo nebuvo. I etapo dokumento AI panaudojimo skyrius yra atskaitomybės dalis ir nėra šalintina „atsitiktinė pastaba“.
