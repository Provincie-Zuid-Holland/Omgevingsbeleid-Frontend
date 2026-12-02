import { QueryClient } from '@tanstack/react-query'

import { getPublicationValueListsGetThemaQueryOptions } from '@/api/fetchers'
import { ObjectStatics } from '@/api/fetchers.schemas'
import { Model } from '@/config/objects/types'

export type FormData = Record<string, any>

const EXTRA_FIELDS = [
    'File',
    'File_Ignore',
    'Werkingsgebied_Version',
    'Source_Title',
]

const SELECT_FIELDS = [
    'Documents',
    'Target_Codes',
    'Themas',
    'Hoofdlijnen',
    'Roles',
] as const

const unwrapOption = (item: unknown): unknown =>
    item !== null && typeof item === 'object' && 'value' in item
        ? (item.value ?? item)
        : item

const isVisuallyEmptyRichText = (value: unknown): boolean => {
    if (typeof value !== 'string') return false

    const text = value
        .replace(/<[^>]*>/g, '') // remove HTML tags
        .replace(/&nbsp;/g, ' ')
        .replace(/\u00A0/g, ' ')
        .replace(/\u200B/g, '')
        .trim()

    return text.length === 0
}

export const normalizePayload = async (
    payload: FormData,
    initialData: FormData,
    queryClient: QueryClient
): Promise<FormData> => {
    const cleanedPayload = Object.fromEntries(
        Object.entries(payload).filter(([key]) => key in initialData)
    ) as FormData

    Object.keys(cleanedPayload).forEach(key => {
        const value = cleanedPayload[key]

        if (typeof value === 'string' && isVisuallyEmptyRichText(value)) {
            cleanedPayload[key] = null
        }
    })

    for (const field of SELECT_FIELDS) {
        const value = cleanedPayload[field]

        if (Array.isArray(value)) {
            cleanedPayload[field] = value.map(unwrapOption)
        }
    }

    if (
        Array.isArray(cleanedPayload.Ambtsgebied) &&
        cleanedPayload.Ambtsgebied.includes('true')
    ) {
        cleanedPayload.Gebiedengroep_Code = null
    }

    if ('Roles' in cleanedPayload) {
        cleanedPayload.Role = ''
    }

    if (Array.isArray(cleanedPayload.Themas) && cleanedPayload.Themas.length) {
        const data = await queryClient.ensureQueryData(
            getPublicationValueListsGetThemaQueryOptions()
        )
        const supported = new Set(
            data.themas
                .filter(theme => !theme.deprecated)
                .map(theme => theme.label)
        )
        cleanedPayload.Themas = cleanedPayload.Themas.filter(
            (theme: unknown) =>
                typeof theme === 'string' && supported.has(theme)
        )
    }

    return cleanedPayload
}

export const getInitialData = (model: Model, object?: Record<string, any>) => {
    const fields = [
        ...model.dynamicSections.flatMap(section =>
            section.fields.map(field => field.name)
        ),
        ...EXTRA_FIELDS,
    ]

    const objectData = fields.reduce<FormData>((acc, field) => {
        acc[field] = object?.[field]
        return acc
    }, {})

    if (fields.includes('Ambtsgebied') && object?.Gebiedengroep_Code === null) {
        objectData.Ambtsgebied = ['true']
    }

    if (fields.includes('File_UUID')) {
        objectData.File = null
    }

    return objectData
}

export const getDefaultValues = (object?: Record<string, any>) => ({
    ...(object?.Hierarchy_Statics && {
        Hierarchy_Code: {
            label: object.Hierarchy_Statics.Cached_Title,
            value: object.Hierarchy_Statics.Code,
        },
    }),
    ...(object?.Gebiedengroep_Static && {
        Gebiedengroep_Code: {
            label: object.Gebiedengroep_Static.Cached_Title,
            value: object.Gebiedengroep_Static.Code,
        },
    }),
    ...(object?.Documents_Statics && {
        Documents: object.Documents_Statics.map((item: any) => ({
            label: item.Cached_Title,
            value: item.Code,
        })),
    }),
    ...((object?.Maatregelen_Statics ?? object?.Geo_Statics) && {
        Target_Codes: (object?.Maatregelen_Statics ?? object?.Geo_Statics).map(
            (item: ObjectStatics) => ({
                label: item.Cached_Title,
                objectType: item.Object_Type,
                value: item.Code,
            })
        ),
    }),
    ...(object?.Hoofdlijnen_Statics && {
        Hoofdlijnen: object.Hoofdlijnen_Statics.map((item: any) => ({
            label: `${item.Name} (${item.Type})`,
            value: item.UUID,
        })),
    }),
})
