import { Heading, ListLink } from '@pzh-ui/components'

import { Link, useParams } from 'react-router-dom'

import { ObjectStatics, VerplichtProgrammaFull } from '@/api/fetchers.schemas'
import * as models from '@/config/objects'
import { ModelType } from '@/config/objects/types'
import { generateObjectPath } from '@/utils/dynamicObject'
import { sortByFields } from '@/utils/sortByFields'

interface TargetCodesListProps {
    data: Pick<VerplichtProgrammaFull, 'Target_Codes_Statics' | 'Maatregelen'>
    title: string
    className: string
}

const TargetCodeLink = ({
    Object_Type,
    Object_ID,
    Cached_Title,
}: ObjectStatics) => {
    const { moduleId } = useParams()
    const type = Object_Type as ModelType
    if (!models[type]?.defaults.slugOverview) return <span>{Cached_Title}</span>

    return (
        <ListLink asChild>
            <Link
                to={generateObjectPath(
                    type,
                    moduleId
                        ? `ontwerpversie/${moduleId}/${Object_ID}`
                        : String(Object_ID)
                )}>
                <p>
                    {Cached_Title}{' '}
                    <span className="relative -top-0.5 ml-1 text-sm font-normal text-pzh-gray-600 italic">
                        {Object_Type}
                    </span>
                </p>
            </Link>
        </ListLink>
    )
}

export default function TargetCodesList({
    data,
    title,
    className,
}: TargetCodesListProps) {
    const targetCodes = data.Target_Codes_Statics
    const items = targetCodes?.length
        ? sortByFields(targetCodes, [item => item.Cached_Title]).map(item => (
              <li className="py-0.5" key={item.Code}>
                  <TargetCodeLink {...item} />
              </li>
          ))
        : sortByFields(data.Maatregelen ?? [], [
              item => item.Object?.Title,
          ]).flatMap(({ Object: item }) =>
              item?.UUID
                  ? [
                        <li className="py-0.5" key={item.UUID}>
                            <ListLink asChild>
                                <Link
                                    to={generateObjectPath(
                                        'maatregel',
                                        item.UUID
                                    )}>
                                    <p>
                                        {item.Title}{' '}
                                        <span className="relative -top-0.5 ml-1 text-sm font-normal text-pzh-gray-600 italic">
                                            {item.Object_Type}
                                        </span>
                                    </p>
                                </Link>
                            </ListLink>
                        </li>,
                    ]
                  : []
          )

    if (!items.length) return null

    return (
        <div className={className}>
            <Heading size="m" level="2" className="mb-3">
                {title}
            </Heading>
            <ul className="mt-2">{items}</ul>
        </div>
    )
}
