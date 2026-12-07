<img src="https://www.zuid-holland.nl/publish/pages/28722/pzh-basislogo-rgb_export-figma.svg" alt="Logo van de provincie Zuid-Holland" width="220">

# Omgevingsbeleid front-end

Provincie Zuid-Holland heeft haar beleid eenvoudiger, transparanter en toegankelijker gemaakt. Via deze webapplicatie kan je al het Omgevingsbeleid van de provincie Zuid-Holland inzien. Denk bijvoorbeeld aan de provinciale ambities voor een duurzame economie, de regelgeving rondom gevaarlijke gassen of aan de maatregelen die de provincie neemt om natuur te herstellen.

Zo wordt voor iedereen zichtbaar waar de provincie aan wil werken en wat binnen de provinciegrenzen is toegestaan. Daarnaast kan het Omgevingsbeleid digitaal worden aangepast zodat het altijd up-to-date is. [Open Omgevingsbeleid](https://omgevingsbeleid.zuid-holland.nl/)

De provincie slaat het beleid op in een database om het makkelijker actueel te houden en wijzigingen efficiënter te verwerken. Het doel is om beleid in samenhang te kunnen ontwikkelen en bij publicatie aan te sluiten op de Standaard Officiële Publicaties (STOP). [Lees meer over STOP](https://www.koopoverheid.nl/standaarden/stop-standaard)

## Lokaal ontwikkelen

### Benodigdheden

- [Git](https://git-scm.com/)
- Node.js in de versie uit [.nvmrc](.nvmrc)
- Yarn in de versie uit [package.json](package.json). Activeer Yarn met `corepack enable` als je Corepack gebruikt.

### Installeren en starten

1. Kloon de repository en installeer de pakketten.

    ```sh
    git clone https://github.com/Provincie-Zuid-Holland/Omgevingsbeleid-Frontend.git
    cd Omgevingsbeleid-Frontend
    yarn install
    ```

2. Maak bij een nieuwe installatie een lokaal configuratiebestand aan.

    ```sh
    cp .env.example .env
    ```

    Gebruik [`.env.example`](.env.example) als overzicht van de beschikbare variabelen. Kies met `VITE_API_ENV` een omgeving (`dev`, `test`, `acc` of `prod`) en vul de bijbehorende `VITE_API_URL_*` in. Voor de kaartlagen stel je ook `VITE_GEOSERVER_API_URL` in. Met `VITE_ENABLE_AXE=true` zie je tijdens het ontwikkelen toegankelijkheidsmeldingen in de browserconsole.

3. Start de ontwikkelserver.

    ```sh
    yarn dev
    ```

    Open [http://localhost:3000](http://localhost:3000/). Vite verwerkt wijzigingen terwijl de server draait.

## Commando’s

| Commando                   | Wat het doet                                                                 |
| -------------------------- | ---------------------------------------------------------------------------- |
| `yarn dev` of `yarn start` | Start Vite en werkt de Tailwind-stijlen bij wanneer bestanden veranderen.    |
| `yarn test`                | Start Vitest in interactieve modus.                                          |
| `yarn test:run`            | Voert de tests één keer uit.                                                 |
| `yarn lint`                | Controleert de code met Oxlint.                                              |
| `yarn typecheck`           | Controleert de TypeScript-types zonder uitvoerbestanden te schrijven.        |
| `yarn format:check`        | Controleert de opmaak met Prettier.                                          |
| `yarn build`               | Bouwt de applicatie voor productie. De uitvoer staat in `build/`.            |
| `yarn preview`             | Start een lokale preview van de productiebuild. Voer eerst `yarn build` uit. |
| `yarn generate-types`      | Genereert API-code en TypeScript-modellen met Orval.                         |

## Mappen structuur

| Map                                                                                          | Inhoud                                                  |
| -------------------------------------------------------------------------------------------- | ------------------------------------------------------- |
| [`src/App/`](src/App/) en [`src/pages/`](src/pages/)                                         | Hoofdcomponent, routing en pagina’s.                    |
| [`src/components/`](src/components/) en [`src/templates/`](src/templates/)                   | Herbruikbare interfacecomponenten en sjablonen.         |
| [`src/api/`](src/api/) en [`src/mocks/`](src/mocks/)                                         | API-clients, gegenereerde code en testgegevens.         |
| [`src/config/`](src/config/) en [`src/validation/`](src/validation/)                         | Configuratie voor beleidsobjecten en validatieschema’s. |
| [`src/context/`](src/context/), [`src/hooks/`](src/hooks/) en [`src/store/`](src/store/)     | React-context, hooks en applicatiestatus.               |
| [`src/constants/`](src/constants/), [`src/types/`](src/types/) en [`src/utils/`](src/utils/) | Constanten, TypeScript-types en hulpfuncties.           |
| [`src/css/`](src/css/), [`src/fonts/`](src/fonts/) en [`src/images/`](src/images/)           | Stijlen, lettertypen en afbeeldingen.                   |

### API

[`instance.ts`](src/api/instance.ts) configureert Axios voor de Omgevingsbeleid-API. [`axiosGeoJSON.ts`](src/api/axiosGeoJSON.ts) maakt verbinding met GeoServer en [`axiosLocatieserver.ts`](src/api/axiosLocatieserver.ts) met de PDOK Locatieserver.

Met `yarn generate-types` leest Orval `/openapi.json` van de API-omgeving die je in `.env` hebt ingesteld. Het genereert onder meer `fetchers.ts` en `fetchers.schemas.ts` in `src/api/`. Zie [de Orval-configuratie](orval.config.ts) en [de API-documentatie](https://api-obzh.azurewebsites.net/docs).

### Stijlen en tests

De applicatie gebruikt Tailwind CSS en Sass. De belangrijkste stijlbestanden zijn [`tailwind.src.css`](src/css/tailwind.src.css) en [`styles.scss`](src/css/styles.scss). De tests gebruiken Vitest en React Testing Library.

## Bijdragen

De provincie Zuid-Holland ontwikkelt en onderhoudt deze code samen met de ontwikkelgemeenschap en streeft ernaar te voldoen aan de [Standard for Public Code](https://standard.publiccode.net/). Wil je bijdragen? Lees de [richtlijnen voor bijdragen](CONTRIBUTING.md).

## Licentie

De code valt onder de [European Union Public Licence (EUPL), versie 1.2](LICENSE.md).
