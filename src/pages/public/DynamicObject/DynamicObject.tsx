import { useCallback, useEffect, useMemo, useState } from 'react'

import { Heading, Notification } from '@pzh-ui/components'

import classNames from 'clsx'
import { Helmet } from 'react-helmet-async'
import { useParams } from 'react-router-dom'
import { useShallow } from 'zustand/react/shallow'

import { PublicModuleObjectRevision } from '@/api/fetchers.schemas'
import Breadcrumbs from '@/components/Breadcrumbs'
import { Container } from '@/components/Container'
import ObjectArea from '@/components/DynamicObject/ObjectArea'
import ObjectConnectionsPublic from '@/components/DynamicObject/ObjectConnectionsPublic'
import ObjectContent from '@/components/DynamicObject/ObjectContent'
import ObjectRelatedFilesPublic from '@/components/DynamicObject/ObjectRelatedFilesPublic'
import ObjectRevisionNotification from '@/components/DynamicObject/ObjectRevisionNotification'
import Sidebar from '@/components/DynamicObject/ObjectSidebar'
import { LoaderContent } from '@/components/Loader'
import RevisionModal from '@/components/Modals/RevisionModal'
import { Model, ModelReturnType } from '@/config/objects/types'
import useModalStore from '@/store/modalStore'
import useRevisionStore from '@/store/revisionStore'
import {
    generateObjectPath,
    getObjectRevisionBannerText,
} from '@/utils/dynamicObject'

import NotFoundPage from '../NotFoundPage'
import TargetCodesList from './TargetCodesList'
import usePublicObject from './usePublicObject'

interface DynamicObjectProps {
    model: Model
    isRevision?: boolean
}

const DynamicObject = ({
    model,
    isRevision: revisionRoute,
}: DynamicObjectProps) => {
    const { moduleId } = useParams()
    const {
        data: loadedObject,
        latest: latestData,
        isLoading,
        isError,
        isModuleFallback,
        isNumericId,
    } = usePublicObject(model)
    const data = loadedObject ?? {}
    const isRevision = isNumericId ? isModuleFallback : revisionRoute

    const { setInitialObject, setRevisionFrom, setRevisionTo } =
        useRevisionStore(
            useShallow(state => ({
                setInitialObject: state.setInitialObject,
                setRevisionFrom: state.setRevisionFrom,
                setRevisionTo: state.setRevisionTo,
            }))
        )
    const setActiveModal = useModalStore(state => state.setActiveModal)

    const [revisionModalOpen, setRevisionModalOpen] = useState(false)

    const {
        singularCapitalize,
        pluralCapitalize,
        plural,
        slugOverview,
        slugOverviewPublic,
        singular,
        hideBreadcrumbs,
        hideSidebar,
        publicOverview,
        descriptionTitle,
        showTargetCodesList,
    } = model.defaults
    const { useGetValidLineage } = model.fetchers
    const {
        data: latest,
        isLoading: latestIsLoading,
        isError: latestIsError,
    } = latestData || {}
    const showSidebar = !hideSidebar && !model.defaults.atemporal
    const { data: revisions, isPending: revisionsLoading } =
        useGetValidLineage?.<{ results?: ModelReturnType[] }>(
            data!.Object_ID!,
            {
                limit: 100,
            },
            {
                query: {
                    enabled:
                        showSidebar && !isModuleFallback && !!data?.Object_ID,
                    select: (e: { results: ModelReturnType[] }) => {
                        if (isRevision) {
                            return {
                                ...e,
                                results: [
                                    { ...data, isRevision: true },
                                    ...e.results,
                                ],
                            }
                        }

                        return e
                    },
                },
            }
        ) || {}

    const latestRevision = useMemo(
        () =>
            latest?.Public_Revisions?.find(
                revision => revision.Module_ID === parseInt(moduleId || '')
            ),
        [latest, moduleId]
    )

    const isTerminate = useMemo(
        () => isRevision && latestRevision?.Action === 'Terminate',
        [isRevision, latestRevision]
    )

    const getRevisionText = useCallback(
        (revision: PublicModuleObjectRevision) =>
            getObjectRevisionBannerText(revision, singular),
        [singular]
    )

    const breadcrumbPaths = [
        { name: 'Omgevingsbeleid', to: '/' },
        {
            name: slugOverview || '',
            to: slugOverviewPublic ? `/${slugOverview}` : '/',
        },
        ...(publicOverview === 'parent'
            ? []
            : [
                  publicOverview ?? {
                      name: pluralCapitalize,
                      to: `/${slugOverview}/${plural}`,
                  },
              ]),
        ...(isRevision
            ? [
                  {
                      name: 'Ontwerpversie',
                      to:
                          !latestIsError && latest?.UUID
                              ? generateObjectPath(singular, latest?.UUID)
                              : `/${slugOverview}/${plural}`,
                  },
              ]
            : []),
        { name: data?.Title || '' },
    ]

    /**
     * Set initial object which can be used in the revision modal
     */
    const initialObject = isRevision ? loadedObject : latest
    useEffect(() => {
        setInitialObject(initialObject)
        setRevisionFrom(initialObject)
        setRevisionTo(undefined)
    }, [initialObject, setInitialObject, setRevisionFrom, setRevisionTo])

    if (isLoading) return <LoaderContent />

    if (isError) return <NotFoundPage />

    return (
        <>
            <Helmet title={data?.Title}>
                {data.Description && (
                    <>
                        <meta
                            name="description"
                            content={
                                data.Description?.substring(0, 100).replace(
                                    '<p>',
                                    ''
                                ) + '...'
                            }
                        />
                        <meta
                            name="og:description"
                            content={
                                data.Description?.substring(0, 100).replace(
                                    '<p>',
                                    ''
                                ) + '...'
                            }
                        />
                    </>
                )}
            </Helmet>

            <Container
                className={classNames('pb-16', {
                    'pt-10': hideBreadcrumbs,
                    'pt-4': !hideBreadcrumbs,
                })}>
                {!hideBreadcrumbs && (
                    <div className="col-span-6 mb-8">
                        <Breadcrumbs items={breadcrumbPaths} />
                    </div>
                )}

                <div
                    className={classNames(
                        'order-2 col-span-6 mt-6 flex flex-col xl:col-span-4 xl:mt-0',
                        { 'xl:col-start-2': !showSidebar }
                    )}>
                    <Heading
                        level="1"
                        size="xxl"
                        className="order-2 mt-4 mb-2 md:order-3 md:mb-4">
                        {data?.Title}
                    </Heading>

                    {!latestIsLoading &&
                        latest &&
                        (data?.UUID !== latest.UUID || isRevision) && (
                            <ObjectRevisionNotification
                                model={model}
                                data={data}
                                latest={latest}
                                isRevision={isRevision}
                            />
                        )}

                    {data?.UUID === latest?.UUID &&
                        !!latest?.Public_Revisions?.length &&
                        latest.Public_Revisions.map(revision => (
                            <Notification
                                key={revision.Module_Object_UUID}
                                className="order-2 mt-4">
                                {getRevisionText(revision)}
                            </Notification>
                        ))}

                    {!model.defaults.hideTypeHeading && (
                        <Heading level="2" size="m" className="order-1">
                            {singularCapitalize}
                        </Heading>
                    )}

                    <div
                        className={classNames('order-4', {
                            'line-through': isTerminate,
                        })}>
                        <ObjectContent
                            data={data || {}}
                            customTitle={
                                descriptionTitle
                                    ? { Description: descriptionTitle }
                                    : undefined
                            }
                        />
                    </div>

                    {'Gebiedengroep_Static' in data && (
                        <div
                            className={classNames('order-7', {
                                'line-through': isTerminate,
                            })}>
                            <ObjectArea
                                model={model}
                                objectTitle={data.Title}
                                area={data.Gebiedengroep_Static}
                            />
                        </div>
                    )}

                    {showTargetCodesList && (
                        <TargetCodesList
                            data={data}
                            title={`Onderdelen in ${model.defaults.demonstrative} ${model.defaults.demonstrativeSingular}`}
                            className={classNames('order-8', {
                                'line-through': isTerminate,
                            })}
                        />
                    )}

                    {!showTargetCodesList && !!model.allowedConnections && (
                        <div
                            className={classNames('order-8', {
                                'line-through': isTerminate,
                                'mt-4 md:mt-8': 'Gebiedengroep_Static' in data,
                            })}>
                            <ObjectConnectionsPublic
                                model={model}
                                data={data || {}}
                            />
                        </div>
                    )}

                    {!!model.hasRelatedFiles && (
                        <div
                            className={classNames('order-9', {
                                'mt-4 md:mt-8': true,
                                'line-through': isTerminate,
                            })}>
                            <ObjectRelatedFilesPublic data={data || {}} />
                        </div>
                    )}
                </div>

                {showSidebar && (
                    <div className="order-1 col-span-6 xl:col-span-2">
                        <Sidebar
                            revisions={revisions?.results}
                            revisionsLoading={
                                !isModuleFallback && revisionsLoading
                            }
                            model={model}
                            handleModal={() => setActiveModal('revision')}
                            isRevision={isRevision}
                            {...data}
                        />
                    </div>
                )}
            </Container>

            {showSidebar &&
                !!revisions?.results &&
                revisions.results.length > 1 && (
                    <RevisionModal
                        model={model}
                        revisions={revisions?.results}
                        isOpen={revisionModalOpen}
                        onClose={() => setRevisionModalOpen(false)}
                        latestUUID={latest?.UUID}
                        moduleId={moduleId ? parseInt(moduleId) : undefined}
                    />
                )}
        </>
    )
}

export default DynamicObject
