import { useMemo } from 'react'

import { Hyperlink, Notification } from '@pzh-ui/components'

import { Link, useParams } from 'react-router-dom'

import { Model, ModelReturnType } from '@/config/objects/types'
import { generateObjectPath } from '@/utils/dynamicObject'

interface ObjectRevisionNotificationProps {
    model: Model
    data: ModelReturnType
    latest: ModelReturnType
    isRevision?: boolean
}

const ObjectRevisionNotification = ({
    model,
    data,
    latest,
    isRevision,
}: ObjectRevisionNotificationProps) => {
    const { moduleId } = useParams()

    const {
        defaults: { demonstrative, slugOverview, singularReadable, plural },
    } = model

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

    if (isRevision && isTerminate) {
        return (
            <Notification className="order-2 mt-4 [&_p]:first-letter:capitalize">
                <>
                    {demonstrative} {singularReadable} komt te vervallen met de
                    module '{latestRevision?.Module_Title}'
                </>
            </Notification>
        )
    }

    return (
        <div className="order-2 mt-4 flex flex-col gap-4">
            {latestRevision?.Module_Status === 'Vastgesteld' &&
                latestRevision?.Module_Object_UUID === data?.UUID && (
                    <Notification className="[&_p]:first-letter:capitalize">
                        {`${demonstrative} ${singularReadable} is vastgesteld, maar nog niet in werking getreden`}
                    </Notification>
                )}
            <Notification>
                {latestRevision?.Module_Object_UUID === data?.UUID ||
                (!moduleId && latest.UUID !== data.UUID) ||
                !!!latestRevision ? (
                    <p>
                        Let op, dit is een{' '}
                        {isRevision ? 'ontwerpversie' : 'verouderde versie'} van{' '}
                        {demonstrative} {singularReadable},{' '}
                        <Hyperlink asChild>
                            <Link
                                to={generateObjectPath(
                                    model.defaults.singular,
                                    latest.UUID
                                )}>
                                bekijk hier de meest actuele versie
                            </Link>
                        </Hyperlink>
                    </p>
                ) : (
                    <p>
                        Deze ontwerpversie is verouderd,{' '}
                        <Hyperlink asChild>
                            <Link
                                to={`/${slugOverview}/${plural}/ontwerpversie/${moduleId}/${latestRevision?.Module_Object_UUID}`}>
                                bekijk de nieuwste ontwerpversie hier
                            </Link>
                        </Hyperlink>
                    </p>
                )}
            </Notification>
        </div>
    )
}

export default ObjectRevisionNotification
