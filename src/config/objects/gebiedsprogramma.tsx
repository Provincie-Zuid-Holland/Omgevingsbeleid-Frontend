import { Hyperlink } from '@pzh-ui/components'
import { LocationDot } from '@pzh-ui/icons'

import { Link } from 'react-router-dom'

import {
    useGebiedsprogrammaEditObjectStatic,
    useGebiedsprogrammaGetListActiveModuleObjects,
    useGebiedsprogrammaGetRelationsList,
    useGebiedsprogrammaListValidLineages,
    useGebiedsprogrammaListValidLineageTree,
    useGebiedsprogrammaPostModulePatchObject,
    useGebiedsprogrammaPostRelationsOverwrite,
    useGebiedsprogrammaViewGetObjectStatic,
    useGebiedsprogrammaViewModuleObjectLatest,
    useGebiedsprogrammaViewObjectLatest,
    useGebiedsprogrammaViewObjectVersion,
    useGetRevisionsGebiedsprogrammaVersion,
} from '@/api/fetchers'
import { generateDynamicSchema } from '@/validation/dynamicObject'
import { schemaDefaults } from '@/validation/zodSchema'

import { DynamicObject, ModelFetchers } from './types'

const fetchers: ModelFetchers = {
    useGetValid: useGebiedsprogrammaListValidLineages,
    useGetValidLineage: useGebiedsprogrammaListValidLineageTree,
    useGetVersion: useGebiedsprogrammaViewObjectVersion,
    useGetLatestLineage: useGebiedsprogrammaViewObjectLatest,
    useGetRevision: useGetRevisionsGebiedsprogrammaVersion,
    useGetRelations: useGebiedsprogrammaGetRelationsList,
    usePutRelations: useGebiedsprogrammaPostRelationsOverwrite,
    useGetLatestLineageInModule: useGebiedsprogrammaViewModuleObjectLatest,
    usePatchObjectInModule: useGebiedsprogrammaPostModulePatchObject,
    usePatchObject: null,
    useDeleteObject: null,
    useGetStatic: useGebiedsprogrammaViewGetObjectStatic,
    usePostStatic: useGebiedsprogrammaEditObjectStatic,
    useGetAcknowledgedRelations: null,
    usePostAcknowledgedRelations: null,
    usePatchAcknowledgedRelations: null,
    usePostObject: null,
    useGetActiveModules: useGebiedsprogrammaGetListActiveModuleObjects,
}

const gebiedsprogramma: DynamicObject = {
    defaults: {
        singular: 'gebiedsprogramma',
        singularReadable: 'gebiedsprogramma',
        singularCapitalize: 'Gebiedsprogramma',
        plural: 'gebiedsprogrammas',
        pluralReadable: "gebiedsprogramma's",
        pluralCapitalize: "Gebiedsprogramma's",
        prefixSingular: 'het',
        prefixPlural: 'de',
        prefixNewObject: 'Nieuw',
        demonstrative: 'dit',
        slugOverview: 'omgevingsprogramma',
        slugOverviewPublic: true,
        description:
            'De ambities geven aan waar de provincie naar wil streven. De ambities komen voort uit het coalitieakkoord en worden vastgesteld in de Omgevingsvisie.',
        icon: LocationDot,
        parentType: 'Programma',
    },
    staticData: [
        'Client_1_UUID',
        'Owner_1_UUID',
        'Owner_2_UUID',
        'Owner_3_UUID',
        'Portfolio_Holder_1_UUID',
    ],
    allowedConnections: [{ type: 'maatregel', key: 'Maatregelen' }],
    connectionsDescription: (
        <>
            Binnen het omgevingsbeleid bestaan koppelingen en relaties. Een
            gebiedsprogramma is veelal gekoppeld met maatregelen. Hieronder een
            overzicht van de maatregelen van dit gebiedsprogramma. Bekijk voor
            het volledige overzicht het{' '}
            <Hyperlink asChild>
                <Link to="/beleidsnetwerk">beleidsnetwerk</Link>
            </Hyperlink>
            .
        </>
    ),
    fetchers,
    dynamicSections: [
        {
            fields: [
                {
                    name: 'Title',
                    label: 'Titel',
                    description:
                        'Formuleer in enkele woorden de titel van het gebiedsprogramma.',
                    type: 'text',
                    required: true,
                    validation: schemaDefaults.title,
                },
                {
                    name: 'Description',
                    label: 'Omschrijving',
                    description:
                        'Een goede beleidstekst is kort, krachtig en actief opgeschreven. Zo weet de lezer direct wat de provincie gaat doen en waarom dit van belang is. Schrijf altijd ‘de provincie’, en niet ‘wij’.',
                    type: 'wysiwyg',
                    customMenuOptions: ['heading'],
                    required: true,
                },
                {
                    name: 'Image',
                    label: 'Afbeelding van het gebied',
                    type: 'image',
                    maxSize: 819200,
                    maxFiles: 1,
                    preview: true,
                    accept: {
                        'image/png': ['.png'],
                        'image/jpeg': ['.jpeg'],
                    },
                    required: true,
                    validation: schemaDefaults.requiredString(),
                },
            ],
        },
    ],
}

gebiedsprogramma.validationSchema = generateDynamicSchema(
    gebiedsprogramma.dynamicSections
)

export default gebiedsprogramma
