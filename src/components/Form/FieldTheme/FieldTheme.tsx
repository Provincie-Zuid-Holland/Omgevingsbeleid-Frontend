import {
    FieldSelectProps,
    FormikSelect,
    Notification,
} from '@pzh-ui/components'

import { getIn, useFormikContext } from 'formik'

import { usePublicationValueListsGetThema } from '@/api/fetchers'
import { ModelReturnType } from '@/config/objects/types'

const FieldTheme = ({ ...props }: FieldSelectProps) => {
    const { values } = useFormikContext<ModelReturnType>()

    const { data, isLoading } = usePublicationValueListsGetThema({
        query: {
            select: data =>
                data.themas
                    .filter(theme => !theme.deprecated)
                    .map(theme => ({ label: theme.term, value: theme.label })),
        },
    })

    const selectedThemes: unknown[] = getIn(values, props.name) ?? []
    const unsupportedThemes = data
        ? selectedThemes.filter(theme => {
              const value =
                  theme && typeof theme === 'object' && 'value' in theme
                      ? theme.value
                      : theme
              return !data.some(option => option.value === value)
          })
        : []
    const unsupportedNames = unsupportedThemes.map(theme => {
        if (theme && typeof theme === 'object' && 'value' in theme) {
            return String(
                'label' in theme ? (theme.label ?? theme.value) : theme.value
            )
        }
        return String(theme)
    })

    return (
        <>
            <FormikSelect
                key={props.name + isLoading.toString()}
                {...props}
                options={data}
                isLoading={isLoading}
                closeMenuOnSelect={false}
                hideSelectedOptions={false}
                isMulti
            />
            {!!unsupportedNames.length && (
                <Notification
                    variant="warning"
                    title="Niet ondersteunde thema's gevonden."
                    className="mt-2">
                    <p>
                        De volgende thema('s) zijn toegepast op dit object, maar
                        worden niet meer ondersteund:{' '}
                        {new Intl.ListFormat('nl', {
                            type: 'conjunction',
                        })
                            .formatToParts(unsupportedNames)
                            .map((part, index) =>
                                part.type === 'element' ? (
                                    <b key={index}>{part.value}</b>
                                ) : (
                                    part.value
                                )
                            )}
                        . Zodra dit object wordt opgeslagen, worden deze
                        automatisch verwijderd.
                    </p>
                </Notification>
            )}
        </>
    )
}

export default FieldTheme
