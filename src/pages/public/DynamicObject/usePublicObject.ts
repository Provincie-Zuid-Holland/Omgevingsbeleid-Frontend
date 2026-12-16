import { isAxiosError } from 'axios'
import { useParams } from 'react-router-dom'

import { Model, ModelReturnType } from '@/config/objects/types'

export default function usePublicObject(model: Model) {
    const { moduleId, uuid, id } = useParams()
    const identifier = id ?? uuid ?? ''
    const byId = /^\d+$/.test(identifier)
    const numericId = Number(identifier)
    const validId = byId && Number.isSafeInteger(numericId) && numericId > 0
    const {
        useGetVersion,
        useGetRevision,
        useGetLatestLineage,
        useGetLatestLineageInModule,
    } = model.fetchers
    const version = useGetVersion?.<ModelReturnType>(identifier, {
        query: { enabled: !!uuid && !byId && !moduleId },
    })
    const requestedRevision = useGetRevision?.<ModelReturnType>(
        Number(moduleId),
        identifier,
        { query: { enabled: !!uuid && !byId && !!moduleId } }
    )
    const requested = moduleId ? requestedRevision : version
    const shouldFetchModule =
        validId && !!moduleId && !!useGetLatestLineageInModule
    const inModule = useGetLatestLineageInModule?.<ModelReturnType>(
        Number(moduleId),
        numericId,
        { query: { enabled: shouldFetchModule } }
    )
    const moduleStatus = isAxiosError(inModule?.error)
        ? inModule.error.response?.status
        : undefined
    const moduleMissing =
        !inModule?.data &&
        (inModule?.isSuccess || moduleStatus === 400 || moduleStatus === 404)
    const isModuleVersion = shouldFetchModule && !moduleMissing
    const objectId = byId ? numericId : requested?.data?.Object_ID
    const latest = useGetLatestLineage?.<ModelReturnType>(objectId!, {
        query: { enabled: byId ? validId && !isModuleVersion : !!objectId },
    })
    const result = isModuleVersion ? inModule : byId ? latest : requested
    const data = byId && !validId ? undefined : result?.data
    return {
        latest: isModuleVersion ? undefined : latest,
        data,
        isLoading: result?.isLoading,
        isError: !data && !result?.isLoading,
        isModuleVersion,
        isNumericId: byId,
    }
}
