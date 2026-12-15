import { Hyperlink } from '@pzh-ui/components'
import { AngleDown, CalendarCheck } from '@pzh-ui/icons'
import { Text } from '@pzh-ui/react'

import { Link } from 'react-router-dom'

import {
    useBeleidsuitwerkingEditObjectStatic,
    useBeleidsuitwerkingGetListActiveModuleObjects,
    useBeleidsuitwerkingGetRelationsList,
    useBeleidsuitwerkingListValidLineages,
    useBeleidsuitwerkingListValidLineageTree,
    useBeleidsuitwerkingPostModulePatchObject,
    useBeleidsuitwerkingPostRelationsOverwrite,
    useBeleidsuitwerkingViewGetObjectStatic,
    useBeleidsuitwerkingViewModuleObjectLatest,
    useBeleidsuitwerkingViewObjectLatest,
    useBeleidsuitwerkingViewObjectVersion,
    useGetRevisionsBeleidsuitwerkingVersion,
} from '@/api/fetchers'
import { measuresOverview } from '@/constants/measures'
import nsobImage from '@/images/nsob-rollen.png'
import { generateDynamicSchema } from '@/validation/dynamicObject'
import { schemaDefaults } from '@/validation/zodSchema'

import { DynamicObject, ModelFetchers } from './types'

const fetchers: ModelFetchers = {
    useGetValid: useBeleidsuitwerkingListValidLineages,
    useGetValidLineage: useBeleidsuitwerkingListValidLineageTree,
    useGetVersion: useBeleidsuitwerkingViewObjectVersion,
    useGetLatestLineage: useBeleidsuitwerkingViewObjectLatest,
    useGetRevision: useGetRevisionsBeleidsuitwerkingVersion,
    useGetRelations: useBeleidsuitwerkingGetRelationsList,
    usePutRelations: useBeleidsuitwerkingPostRelationsOverwrite,
    useGetLatestLineageInModule: useBeleidsuitwerkingViewModuleObjectLatest,
    usePatchObjectInModule: useBeleidsuitwerkingPostModulePatchObject,
    usePatchObject: null,
    useDeleteObject: null,
    useGetStatic: useBeleidsuitwerkingViewGetObjectStatic,
    usePostStatic: useBeleidsuitwerkingEditObjectStatic,
    useGetAcknowledgedRelations: null,
    usePostAcknowledgedRelations: null,
    usePatchAcknowledgedRelations: null,
    usePostObject: null,
    useGetActiveModules: useBeleidsuitwerkingGetListActiveModuleObjects,
}

const beleidsuitwerking: DynamicObject = {
    defaults: {
        singular: 'beleidsuitwerking',
        singularReadable: 'beleidsuitwerking',
        singularCapitalize: 'Beleidsuitwerking',
        plural: 'beleidsuitwerkingen',
        pluralReadable: 'beleidsuitwerkingen',
        pluralCapitalize: 'Beleidsuitwerkingen',
        prefixSingular: 'de',
        prefixPlural: 'de',
        prefixNewObject: 'Nieuwe',
        demonstrative: 'deze',
        slugOverview: 'omgevingsprogramma',
        slugOverviewPublic: true,
        publicOverview: measuresOverview,
        description:
            'De beleidsuitwerkingen geven aan wat de provincie gaat doen om de keuzes uit te voeren. De beleidsuitwerkingen zijn een uitwerking van de beleidskeuzes en komen voort uit het Omgevingsprogramma.',
        icon: CalendarCheck,
        parentType: 'Programma',
    },
    staticData: [
        'Client_1_UUID',
        'Owner_1_UUID',
        'Owner_2_UUID',
        'Owner_3_UUID',
        'Portfolio_Holder_1_UUID',
    ],
    allowedConnections: [
        { type: 'beleidskeuze', key: 'Beleidskeuzes' },
        { type: 'gebiedsprogramma', key: 'Gebiedsprogrammas' },
    ],
    connectionsDescription: object => (
        <>
            Deze beleidsuitwerking hoort bij de beleidskeuze '{object}'. Een
            beleidsuitwerking beschrijft wat de provincie doet om de
            beleidskeuze tot uitvoering te brengen. Daarnaast kan deze
            beleidsuitwerking ook uitvoering geven aan andere beleidskeuzes.
            Bekijk voor het volledige overzicht het{' '}
            <Hyperlink asChild>
                <Link to="/beleidsnetwerk">beleidsnetwerk</Link>
            </Hyperlink>
            .
        </>
    ),
    fetchers,
    dynamicSections: [
        {
            description:
                'Een beleidsuitwerking beschrijft aan de hand van prestaties/acties/handelingen (output) hoe de provincie de beleidskeuze tot uitvoering brengt. De output draagt bij aan het beoogde effect en dient daarmee een doel. In de beleidsuitwerking werkt Gedeputeerde Staten uit hoe zij de gekozen rolneming invullen. Een beleidsuitwerking richt zich op de korte termijn (zo’n 3 jaar).',
            notification: {
                title: 'Tips voor het schrijven van beleid',
                children: (
                    <>
                        <ul>
                            <li>
                                Schrijf actief, dus hoe je de beleidsuitwerking
                                uitvoert. Niet hoe je de beleidsuitwerking zou
                                kunnen uitvoeren.
                            </li>
                            <li>
                                Schrijf vanuit ‘de provincie’, gebruik dus géén
                                we/wij. Spreek verder over de provincie in
                                ze/zij of haar.
                            </li>
                            <li>
                                Schrijf zo veel mogelijk tijdloos. Gebruik dus
                                zo min mogelijk jaartallen zodat het beleid
                                niet, om deze reden, hoeft te worden herzien.
                                Lange termijn doelstellingen kunnen wel, maar
                                voorkom herhaling van het beleidsdoel.
                            </li>
                            <li>
                                Klik op het ‘i’ icoon voor toelichting over het
                                invullen van het veld.
                            </li>
                        </ul>
                        <i>
                            Let op! Het monitoren en evalueren van beleid is
                            geen beleidsuitwerking. Monitoren en evalueren van
                            een beleidsuitwerking/programmatische aanpak gebeurt
                            in de beleidscyclus. Deze handeling heeft geen
                            (directe) externe werking. De LTA biedt ruimte om
                            trajecten weer te geven waarin beleidsmatige sturing
                            wordt uitgewerkt of onderzocht.
                        </i>
                    </>
                ),
            },
            fields: [
                {
                    name: 'Title',
                    label: 'Titel',
                    description:
                        'Gebruik in de titel ten minste één werkwoord. Het gekozen werkwoord zegt over het algemeen iets over de rolkeuze uit het NSOB-kwadrant. ',
                    placeholder:
                        "Bijv. 'Samenwerken aan regionale energiestrategieën'",
                    type: 'text',
                    required: true,
                    validation: schemaDefaults.title,
                },
                {
                    name: 'Description',
                    label: 'Wat gaat de provincie doen?',
                    description: (
                        <>
                            Benoem hier <u>puntsgewijs</u> <b>wat</b> de
                            prestaties/acties/handelingen (output) zijn die wij
                            als provincie verrichten en <b>hoe</b> er invulling
                            aan wordt gegeven. Een output/prestatie is de
                            telbare eigen inzet die een effect tot gevolg heeft.
                            Benoem hierbij geen geldbedragen. (Gebruik geen
                            namen van collega’s of afdelingen.)
                            <br />
                            <br />
                            Gebruik ieder van deze punten voor de gelijknamige
                            tweede W vraag (Wat gaat de provincie doen?) in de
                            begroting.
                        </>
                    ),
                    type: 'wysiwyg',
                    required: true,
                    hasAreaSelect: true,
                    customMenuOptions: ['heading', 'image', 'table'],
                    imageOptions: {
                        options: {
                            allowBase64: true,
                            inline: true,
                        },
                        uploadOptions: {
                            maxSize: 819200,
                        },
                    },
                },
                {
                    name: 'Roles',
                    label: 'Sturingsstijl',
                    description:
                        'Kies de rol die je inneemt met deze beleidsuitwerking, dit kunnen meerdere rollen zijn.',
                    notification: {
                        title: 'Overzicht sturingsstijlen',
                        className: 'prose-img:my-0 mt-2',
                        children: (
                            <>
                                <Text size="s">
                                    De provinciale belangen en opgaven zijn de
                                    basis voor de provinciale rolneming. De
                                    sturing kan variëren van het bieden van
                                    eigen initiatiefruimte voor partners,
                                    samenwerken, maken van afspraken tot
                                    afdwingen. Het uitgangspunt is daarbij om
                                    bewust te kiezen voor de sturingsstijl die
                                    het meeste bijdraagt aan de betreffende
                                    opgave. In onderstaande figuur zijn de
                                    rollen overzichtelijk weergegeven. Zie voor
                                    verdere uitwerking hoofdstuk
                                    ‘Sturingsfilosofie Provincie Zuid-Holland’
                                    uit de Omgevingsvisie.
                                </Text>
                                <img
                                    src={nsobImage}
                                    alt="Overzicht van NSOB rollen"
                                    className="rounded-lg border border-pzh-gray-300"
                                />
                            </>
                        ),
                    },
                    placeholder: 'Kies één of meerdere rollen',
                    type: 'roles',
                    required: true,
                    isSearchable: false,
                    isMulti: true,
                    options: [
                        {
                            label: (
                                <span className="inline-block text-s leading-snug">
                                    <b>Presterende provincie:</b> waar
                                    overheidsinvesteringen onmisbaar zijn, zelf
                                    prestaties leveren.
                                </span>
                            ),
                            value: 'Presterende provincie: waar overheidsinvesteringen onmisbaar zijn, zelf prestaties leveren.',
                        },
                        {
                            label: (
                                <span className="inline-block text-s leading-snug">
                                    <b>Samenwerkende provincie:</b> waar (meer)
                                    regie nodig is, netwerkend werken.
                                </span>
                            ),
                            value: 'Samenwerkende provincie: waar (meer) regie nodig is, netwerkend werken.',
                        },
                        {
                            label: (
                                <span className="inline-block text-s leading-snug">
                                    <b>Rechtmatige provincie:</b> waar normerend
                                    optreden noodzakelijk is, wettelijke
                                    bevoegdheden inzetten.
                                </span>
                            ),
                            value: 'Rechtmatige provincie: waar normerend optreden noodzakelijk is, wettelijke bevoegdheden inzetten.',
                        },
                        {
                            label: (
                                <span className="inline-block text-s leading-snug">
                                    <b>Responsieve provincie:</b> zoveel
                                    mogelijk overlaten aan initiatieven uit de
                                    samenleving.
                                </span>
                            ),
                            value: 'Responsieve provincie: zoveel mogelijk overlaten aan initiatieven uit de samenleving.',
                        },
                    ],
                    validation: schemaDefaults.requiredOptions,
                },
                {
                    name: 'Effect',
                    label: 'Nadere uitwerking',
                    description:
                        'Werk, aan de hand van prestaties, acties en handelingen, uit hoe je invulling geeft aan de genoemde sturingsstijl(en). Benut hiervoor het hoofdstuk ‘Sturingsfilosofie Provincie Zuid-Holland’ uit de Omgevingsvisie.',
                    notification: {
                        title: 'Overzicht beleidsinstrumenten',
                        children: (
                            <>
                                <Text size="s">
                                    Welke van de onderstaande zes typen
                                    beleidsinstrumenten zet je in om het doel te
                                    bereiken en werk uit waarom er is gekozen
                                    voor dit instrument. Geef per doel aan
                                    welk(e) type(n) instrument je inzet
                                </Text>
                                <ul>
                                    <li>
                                        Regelgeving (zoals verordening,
                                        beleidsregels, beleidstoetsing)
                                    </li>
                                    <li>
                                        Financiering (zoals subsidie,
                                        opdrachten, inkoop en cofinanciering)
                                    </li>
                                    <li>
                                        Kennis en informatie opbouwen en delen
                                        (zoals monitoren, kennis opbouw en
                                        delen, voorlichting)
                                    </li>
                                    <li>
                                        Samenwerken (zoals netwerken bouwen,
                                        lobby’s organiseren en laten uitvoeren,
                                        regisseren en faciliteren)
                                    </li>
                                    <li>
                                        Zelf uitvoeren (zoals toezicht houden,
                                        projectbesluit, onderhoud uitvoeren,
                                        aanleg)
                                    </li>
                                    <li>Overig</li>
                                </ul>
                            </>
                        ),
                    },
                    type: 'wysiwyg',
                    hasAreaSelect: true,
                    customMenuOptions: ['heading', 'image', 'table'],
                    imageOptions: {
                        options: {
                            allowBase64: true,
                            inline: true,
                        },
                        uploadOptions: {
                            maxSize: 819200,
                        },
                    },
                },
                {
                    name: 'Ambtsgebied',
                    label: 'Selecteer de gebiedengroep',
                    description: (
                        <>
                            Is op deze beleidsuitwerking het ambtsgebied van
                            toepassing of een specifieke gebiedengroep? Heeft
                            jouw beleidsuitwerking nog geen geschikt gebied, of
                            moet het huidige gebied aangepast worden? Neem dan
                            contact op via{' '}
                            <a
                                href="mailto:omgevingsbeleid@pzh.nl"
                                className="underline">
                                omgevingsbeleid@pzh.nl
                            </a>
                            .
                        </>
                    ),
                    type: 'checkbox',
                    options: [
                        {
                            label: 'Op deze beleidsuitwerking is het ambtsgebied van toepassing',
                            value: 'true',
                        },
                    ],
                },
                {
                    name: 'Gebiedengroep_Code',
                    label: 'Gebiedengroep',
                    type: 'search',
                    placeholder: 'Selecteer een gebiedengroep',
                    filterParams: {
                        object_types: ['gebiedengroep'],
                    },
                    objectKey: 'Object_Code',
                    components: {
                        DropdownIndicator: () => (
                            <div className="mr-4">
                                <AngleDown className="text-pzh-blue-900" />
                            </div>
                        ),
                    },
                    conditionalField: 'Ambtsgebied',
                },
                {
                    name: 'Hierarchy_Code',
                    label: 'Koppel aan beleidskeuze',
                    description:
                        'Geef aan uit welke beleidskeuze deze beleidsuitwerking voortkomt.',
                    type: 'search',
                    required: true,
                    objectKey: 'Object_Code',
                    filterParams: {
                        object_types: ['beleidskeuze'],
                    },
                    placeholder: 'Kies de beleidskeuze',
                    components: {
                        DropdownIndicator: () => (
                            <div className="mr-4">
                                <AngleDown className="text-pzh-blue-900" />
                            </div>
                        ),
                    },
                },
                {
                    name: 'Themas',
                    label: "Thema's",
                    description:
                        "Om de beleidsuitwerking beter vindbaar te maken in de landelijke voorziening kun je de beleidsuitwerking voorzien van één of meerdere thema's.",
                    type: 'theme',
                    placeholder: 'Kies één of meerdere thema’s',
                    components: {
                        DropdownIndicator: () => (
                            <div className="mr-4">
                                <AngleDown className="text-pzh-blue-900" />
                            </div>
                        ),
                    },
                },
                {
                    name: 'Hoofdlijnen',
                    label: 'Hoofdlijnen',
                    description: (
                        <>
                            Om de beleidsuitwerking beter vindbaar te maken door
                            middel van annotaties in de landelijke voorziening
                            kun je de beleidsuitwerking voorzien van één of
                            meerdere hoofdlijnen. Indien een nieuwe hoofdlijn
                            gewenst is, neem dan contact op met{' '}
                            <a
                                href="mailto:teamomgevingsbeleid@pzh.nl"
                                className="underline">
                                teamomgevingsbeleid@pzh.nl
                            </a>
                            .
                        </>
                    ),
                    type: 'annotation',
                    placeholder: 'Kies één of meerdere hoofdlijnen',
                    components: {
                        DropdownIndicator: () => (
                            <div className="mr-4">
                                <AngleDown className="text-pzh-blue-900" />
                            </div>
                        ),
                    },
                },
                {
                    name: 'Documents',
                    fieldName: 'Documents',
                    label: 'Documenten',
                    description:
                        'Dienen er bijlagen mee gepubliceerd te worden, voeg ze dan hier toe. Deze bijlagen volgen de besluitvorming van de herziening. Dit kan alleen in overleg met team omgevingsbeleid.',
                    type: 'search',
                    filterParams: {
                        object_types: ['document'],
                    },
                    objectKey: 'Object_Code',
                    isMulti: true,
                    closeMenuOnSelect: false,
                    placeholder: 'Kies een of meerdere documenten',
                    components: {
                        DropdownIndicator: () => (
                            <div className="mr-4">
                                <AngleDown className="text-pzh-blue-900" />
                            </div>
                        ),
                    },
                    validation: schemaDefaults.options,
                },
            ],
        },
    ],
}

beleidsuitwerking.validationSchema = generateDynamicSchema(
    beleidsuitwerking.dynamicSections
)

export default beleidsuitwerking
