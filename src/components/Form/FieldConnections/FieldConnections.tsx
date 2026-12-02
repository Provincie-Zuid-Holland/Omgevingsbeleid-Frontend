import { useState } from 'react'

import { Button, FieldLabel } from '@pzh-ui/components'
import { MagnifyingGlass, TrashCan } from '@pzh-ui/icons'

import { ErrorMessage, Formik, useFormikContext } from 'formik'

import DynamicObjectSearch, {
    Option,
} from '@/components/DynamicObject/DynamicObjectSearch'
import Modal from '@/components/Modal'
import * as models from '@/config/objects'
import { Model, ModelType } from '@/config/objects/types'
import { DynamicField } from '@/config/types'
import useModalStore from '@/store/modalStore'

type Props = Omit<Extract<DynamicField, { type: 'connections' }>, 'type'> & {
    disabled?: boolean
    model: Model
}

type SelectedItem = {
    value: string
    label: React.ReactNode
    objectType?: string
}

const FieldConnections = ({
    name,
    model,
    searchDescription,
    label,
    description,
    required,
    disabled,
    defaultValue,
    filterParams,
    filterOnModule,
    placeholder,
}: Props) => {
    const {
        singularReadable,
        prefixSingular,
        demonstrative,
        demonstrativeSingular,
    } = model.defaults
    const getTypeLabel = (type: string) =>
        models[type as ModelType]?.defaults.singularReadable ||
        type.replaceAll('_', ' ')
    const { values, setFieldValue, setFieldTouched } =
        useFormikContext<Record<string, unknown>>()
    const setActiveModal = useModalStore(state => state.setActiveModal)
    const isOpen = useModalStore(
        state => state.activeModal === 'objectTargetAdd'
    )
    const [menuPortalTarget, setMenuPortalTarget] =
        useState<HTMLDivElement | null>(null)
    const [selected, setSelected] = useState<Option | null>(null)
    const [addedOptions, setAddedOptions] = useState<SelectedItem[]>([])

    const options = [
        ...(Array.isArray(defaultValue) ? defaultValue : []),
        ...addedOptions,
    ] as SelectedItem[]
    const rawItems = values[name] as (string | SelectedItem)[] | undefined
    const items: SelectedItem[] = (rawItems || []).map(item => {
        const code = typeof item === 'string' ? item : item.value
        return (
            options.find(option => option.value === code) ||
            (typeof item === 'string' ? { value: code, label: code } : item)
        )
    })
    const close = () => {
        setActiveModal(null)
        setSelected(null)
    }
    const update = (next: SelectedItem[]) => {
        if (disabled) return
        setFieldValue(
            name,
            next.map(item => item.value)
        )
        setFieldTouched(name, true, false)
    }
    const add = () => {
        if (disabled || !selected || typeof selected.value !== 'string') return
        const object = selected.object
        const item = {
            value: selected.value,
            label: object
                ? `${object.Model.Title} (${getTypeLabel(object.Object_Type)})`
                : selected.label,
        }
        setAddedOptions(previous => [...previous, item])
        update([...items, item])
        close()
    }

    return (
        <>
            <FieldLabel
                name={name}
                label={label}
                description={description}
                required={required}
            />
            <div id={name} className="mt-4">
                <h3 className="text-s">Onderdelen</h3>
                {items.length ? (
                    <ul>
                        {items.map(item => (
                            <li
                                key={item.value}
                                className="flex items-center justify-between gap-4 border-b border-pzh-gray-300 p-2 pr-1 text-s">
                                <span>
                                    {item.label}
                                    {item.objectType &&
                                        ` (${getTypeLabel(item.objectType)})`}
                                </span>
                                <button
                                    type="button"
                                    disabled={disabled}
                                    aria-label={`Verwijder ${typeof item.label === 'string' ? item.label : item.value}`}
                                    className="shrink-0 p-1 text-pzh-red-500 disabled:opacity-50"
                                    onClick={() =>
                                        update(
                                            items.filter(
                                                other =>
                                                    other.value !== item.value
                                            )
                                        )
                                    }>
                                    <TrashCan size={14} />
                                </button>
                            </li>
                        ))}
                    </ul>
                ) : (
                    <p className="text-s text-pzh-blue-900 italic">
                        Er zijn nog geen onderdelen gekoppeld aan{' '}
                        {demonstrative || prefixSingular}{' '}
                        {demonstrativeSingular || singularReadable}.
                    </p>
                )}
                <ErrorMessage
                    name={name}
                    component="p"
                    className="mt-2 text-pzh-red-500"
                />
                <Button
                    className="mt-4"
                    size="small"
                    isDisabled={disabled}
                    onPress={() => {
                        setSelected(null)
                        setActiveModal('objectTargetAdd')
                    }}>
                    Onderdeel toevoegen
                </Button>
            </div>
            <Modal
                id="objectTargetAdd"
                title="Onderdeel toevoegen"
                size="m"
                onClose={close}
                description={
                    <p>
                        Aan {singularReadable}{' '}
                        <strong>{String(values.Title || 'Naamloos')}</strong>
                    </p>
                }>
                {isOpen && (
                    <Formik initialValues={{ Object_Code: '' }} onSubmit={add}>
                        <div ref={setMenuPortalTarget} className="mt-4">
                            <DynamicObjectSearch
                                objectKey="Object_Code"
                                // Keep the menu inside the modal's focus scope while escaping its scrolling layout.
                                menuPortalTarget={menuPortalTarget}
                                menuPosition="fixed"
                                menuPlacement="auto"
                                styles={{
                                    menuPortal: base => ({
                                        ...base,
                                        zIndex: 101,
                                    }),
                                }}
                                label="Onderdeel"
                                description={searchDescription}
                                placeholder={placeholder}
                                filter={items.map(item => item.value)}
                                filterParams={filterParams}
                                filterOnModule={filterOnModule}
                                isMulti={false}
                                disabled={disabled}
                                components={{
                                    DropdownIndicator: () => (
                                        <MagnifyingGlass
                                            className="mr-4 text-pzh-blue-900"
                                            size={20}
                                        />
                                    ),
                                }}
                                onChange={option =>
                                    setSelected(
                                        !Array.isArray(option)
                                            ? option || null
                                            : null
                                    )
                                }
                            />
                            <div className="mt-6 flex items-center justify-between gap-4">
                                <Button
                                    type="button"
                                    variant="link"
                                    onPress={close}>
                                    Annuleren
                                </Button>
                                <Button
                                    type="button"
                                    variant="cta"
                                    isDisabled={disabled || !selected}
                                    onPress={add}>
                                    Toevoegen
                                </Button>
                            </div>
                        </div>
                    </Formik>
                )}
            </Modal>
        </>
    )
}

export default FieldConnections
