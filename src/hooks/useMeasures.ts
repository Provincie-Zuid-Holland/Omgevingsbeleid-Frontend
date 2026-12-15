import { keepPreviousData } from '@tanstack/react-query'

import { useObjectsDoListAllLatest } from '@/api/fetchers'
import { measuresOverview } from '@/constants/measures'
import { generateObjectPath } from '@/utils/dynamicObject'

export default function useMeasures(page: number, limit: number) {
    return useObjectsDoListAllLatest(
        {
            object_types: measuresOverview.objectTypes,
            limit,
            offset: (page - 1) * limit,
            sort_column: 'Title',
            sort_order: 'ASC',
        },
        {
            query: {
                placeholderData: keepPreviousData,
                select: ({ results, total }) => ({
                    total,
                    results: results.map(({ Model, Object_Type }) => ({
                        Title: Model.Title,
                        UUID: Model.UUID,
                        label: Object_Type,
                        to: generateObjectPath(
                            Object_Type === 'beleidsuitwerking'
                                ? 'beleidsuitwerking'
                                : 'maatregel',
                            Model.UUID
                        ),
                    })),
                }),
            },
        }
    )
}
