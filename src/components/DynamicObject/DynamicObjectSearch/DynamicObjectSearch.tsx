import { useEffect, useState } from 'react'

import { FieldSelectProps, FormikSelect } from '@pzh-ui/components'
import { MagnifyingGlass } from '@pzh-ui/icons'

import { useFormikContext } from 'formik'
import debounce from 'lodash.debounce'
import { useParams } from 'react-router-dom'

import { searchGetSearch } from '@/api/fetchers'
import {
    RequestData,
    SearchObjectUnionAmbitieBasicBeleidsdoelBasicBeleidskeuzeBasicBeleidsregelBasicDocumentBasicGebiedsprogrammaBasicMaatregelBasicNationaalBelangBasicGebiedengroepBasicGebiedBasicGebiedsaanwijzingBasicProgrammaAlgemeenBasicVerplichtProgrammaBasicVisieAlgemeenBasicWerkingsgebiedBasicWettelijkeTaakBasic,
} from '@/api/fetchers.schemas'
import {
    useInfiniteSelectComponents,
    useInfiniteSelectQuery,
    useStableInfiniteOptions,
} from '@/hooks/useInfiniteSelect'

export type Option = {
    label: React.JSX.Element
    value?: string | number
    object?: SearchObjectUnionAmbitieBasicBeleidsdoelBasicBeleidskeuzeBasicBeleidsregelBasicDocumentBasicGebiedsprogrammaBasicMaatregelBasicNationaalBelangBasicGebiedengroepBasicGebiedBasicGebiedsaanwijzingBasicProgrammaAlgemeenBasicVerplichtProgrammaBasicVisieAlgemeenBasicWerkingsgebiedBasicWettelijkeTaakBasic
}

export interface DynamicObjectSearchProps extends Omit<
    FieldSelectProps,
    'onChange' | 'name'
> {
    /** Gets called when selecting an option */
    onChange?: (object?: Option | Option[] | null) => void
    /** Key of model */
    objectKey?: 'Object_UUID' | 'Object_ID' | 'Object_Code'
    /** Name of field */
    fieldName?: string
    /** Placeholder of field (optional) */
    placeholder?: string
    /** Label of field (optional) */
    label?: string
    /** Exclude items by the selected objectKey (UUID, ID, or code) */
    filter?: number | string | number[] | string[]
    /** Filter params */
    filterParams?: Omit<RequestData, 'query'>
    /** Filter on moduleId */
    filterOnModule?: boolean
    /** Initial options  */
    initialOptions?: Option[]
    /** Number of results to load before a search term is entered */
    initialLimit?: number
    /** Load additional result pages while scrolling */
    infiniteScroll?: boolean
}

const DynamicObjectSearch = ({
    onChange,
    objectKey = 'Object_UUID',
    fieldName,
    placeholder = 'Zoek op titel van beleidskeuze, maatregel, etc.',
    filter,
    filterParams,
    filterOnModule,
    initialOptions = [],
    initialLimit = 50,
    infiniteScroll = true,
    ...rest
}: DynamicObjectSearchProps) => {
    const { moduleId } = useParams()
    const { setFieldValue } = useFormikContext()

    const [optionsState, setOptionsState] = useState<Option[]>(initialOptions)

    const [selectedOptions, setSelectedOptions] =
        useState<Option[]>(initialOptions)
    const [inputValue, setInputValue] = useState('')
    const [searchTerm, setSearchTerm] = useState('')

    useEffect(() => {
        const timeout = setTimeout(() => setSearchTerm(inputValue), 500)
        return () => clearTimeout(timeout)
    }, [inputValue])

    const toOption = (
        object: SearchObjectUnionAmbitieBasicBeleidsdoelBasicBeleidskeuzeBasicBeleidsregelBasicDocumentBasicGebiedsprogrammaBasicMaatregelBasicNationaalBelangBasicGebiedengroepBasicGebiedBasicGebiedsaanwijzingBasicProgrammaAlgemeenBasicVerplichtProgrammaBasicVisieAlgemeenBasicWerkingsgebiedBasicWettelijkeTaakBasic
    ) => ({
        label: (
            <div className="flex justify-between gap-4">
                <span>
                    {object.Model.Title}

                    {'Module_ID' in object && object.Module_ID && (
                        <span className="italic"> (nog niet vigerend)</span>
                    )}
                </span>
                <span className="capitalize opacity-50">
                    {object.Object_Type.replace('_', ' ')}
                </span>
            </div>
        ),
        value:
            objectKey === 'Object_UUID'
                ? object.Model.UUID
                : objectKey === 'Object_Code'
                  ? object.Model.Code
                  : object.Model.Object_ID,
        object,
    })

    const { data, fetchNextPage, hasNextPage, isFetching } =
        useInfiniteSelectQuery({
            queryKey: [
                'dynamic-object-search',
                searchTerm,
                filterParams,
                filterOnModule ? moduleId : undefined,
                initialLimit,
            ],
            queryFn: (offset, signal) =>
                searchGetSearch(
                    {
                        query: `%${searchTerm}%`,
                        ...filterParams,
                        ...(filterOnModule &&
                            moduleId && { module_id: parseInt(moduleId) }),
                    },
                    { offset, limit: initialLimit },
                    signal
                ),
            enabled:
                infiniteScroll &&
                !rest.isDisabled &&
                !rest.disabled &&
                (!!rest.defaultOptions || !!searchTerm),
        })

    const pagedOptions = useStableInfiniteOptions({
        pages: data?.pages,
        getKey: object => object.Model.UUID as string,
        includeItem: object => {
            if (!filter) return true
            const value =
                objectKey === 'Object_UUID'
                    ? object.Model.UUID
                    : objectKey === 'Object_Code'
                      ? object.Model.Code
                      : object.Model.Object_ID
            return Array.isArray(filter)
                ? !(filter as (string | number)[]).includes(
                      value as string | number
                  )
                : value !== filter
        },
        toOption,
    })

    const infiniteComponents = useInfiniteSelectComponents({
        fetchNextPage,
        hasNextPage: hasNextPage && inputValue === searchTerm,
        isFetchingNextPage: isFetching,
    })

    const loadSuggestions = (
        query: string,
        callback: (options: Option[]) => void
    ) => {
        searchGetSearch(
            {
                query: `%${query}%`,
                ...filterParams,
                ...(filterOnModule &&
                    moduleId && { module_id: parseInt(moduleId) }),
            },
            { limit: query ? 50 : initialLimit }
        )
            .then(data => {
                let filteredObject = data.results

                if (filter) {
                    filteredObject = data.results.filter(object => {
                        const value =
                            objectKey === 'Object_UUID'
                                ? object.Model.UUID
                                : objectKey === 'Object_Code'
                                  ? object.Model.Code
                                  : object.Model.Object_ID
                        return Array.isArray(filter)
                            ? !(filter as (string | number)[]).includes(
                                  value as string | number
                              )
                            : value !== filter
                    })
                }

                const options = filteredObject.map(toOption)

                callback(options)
                setOptionsState([...options, ...optionsState])
            })
            .catch(error => {
                console.error('Error while fetching suggestions:', error)
                callback([])
            })
    }

    const handleSuggestions = debounce(loadSuggestions, 500)

    const handleChange = (val?: Option | Option[] | null) => {
        if (infiniteScroll) {
            setSelectedOptions(Array.isArray(val) ? val : val ? [val] : [])
        }
        setFieldValue(
            fieldName || objectKey,
            rest.isMulti && Array.isArray(val)
                ? val.map(e => e.value)
                : !Array.isArray(val) && val?.value
        )
        onChange?.(val)
    }

    return (
        <FormikSelect
            key={objectKey}
            name={objectKey}
            placeholder={placeholder}
            loadOptions={handleSuggestions}
            onChange={val => handleChange(val as Option)}
            noOptionsMessage={({ inputValue }) =>
                !inputValue
                    ? 'Start met typen om te zoeken'
                    : 'Geen objecten gevonden'
            }
            loadingMessage={() => 'Zoeken...'}
            isAsync
            cacheOptions
            isClearable
            components={{
                DropdownIndicator: () => (
                    <div className="mr-4">
                        <MagnifyingGlass
                            size={18}
                            className="text-pzh-blue-900"
                        />
                    </div>
                ),
            }}
            {...(rest.isMulti && {
                options: optionsState,
            })}
            {...rest}
            {...(infiniteScroll && {
                optimized: false,
                isAsync: false,
                options: [
                    ...(pagedOptions || []),
                    ...selectedOptions.filter(
                        selected =>
                            !pagedOptions?.some(
                                option => option.value === selected.value
                            )
                    ),
                ],
                inputValue,
                filterOption: () => true,
                isLoading: isFetching || inputValue !== searchTerm,
                onInputChange: value => {
                    setInputValue(value)
                    return value
                },
                onMenuScrollToBottom: () => {
                    if (
                        hasNextPage &&
                        !isFetching &&
                        inputValue === searchTerm
                    ) {
                        fetchNextPage()
                    }
                },
                components: {
                    ...infiniteComponents,
                    ...rest.components,
                },
            })}
        />
    )
}

export default DynamicObjectSearch
