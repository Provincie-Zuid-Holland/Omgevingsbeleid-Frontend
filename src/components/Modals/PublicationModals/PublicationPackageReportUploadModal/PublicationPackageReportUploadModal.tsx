import { useMemo } from 'react'

import {
    Badge,
    Button,
    File,
    formatBytes,
    formatDate,
    FormikFileUpload,
    Text,
} from '@pzh-ui/components'
import { TrashCan } from '@pzh-ui/icons'

import { useQueryClient } from '@tanstack/react-query'
import { Form, Formik, FormikHelpers, FormikProps } from 'formik'
import { useParams } from 'react-router-dom'

import {
    getPublicationActPackagesGetListActPackagesQueryKey,
    getPublicationActReportsGetListActPackageReportsQueryKey,
    getPublicationAnnouncementPackagesGetListAnnouncementPackagesQueryKey,
    getPublicationAnnouncementReportsGetListAnnnouncementPackageReportsQueryKey,
    getPublicationAnnouncementsGetListAnnouncementsQueryKey,
    getPublicationEnvironmentsGetDetailEnvironmentQueryKey,
    getPublicationVersionsGetDetailVersionQueryKey,
    usePublicationActReportsGetListActPackageReports,
    usePublicationAnnouncementReportsGetListAnnnouncementPackageReports,
} from '@/api/fetchers'
import { LoaderSpinner } from '@/components/Loader'
import Modal from '@/components/Modal'
import { ModalFooter } from '@/components/Modal/Modal'
import { useActions } from '@/components/Publications/PublicationPackages/components/actions'
import { getReportStatus } from '@/components/Publications/PublicationPackages/components/utils'
import useModalStore from '@/store/modalStore'
import { parseUtc } from '@/utils/parseUtc'

import { ModalStateMap } from '../../types'

interface PublicationPackageReportFormValues {
    uploaded_files: File[]
}

const PublicationPackageReportUploadModal = () => {
    const queryClient = useQueryClient()

    const { versionUUID } = useParams()

    const setActiveModal = useModalStore(state => state.setActiveModal)
    const modalState = useModalStore(
        state => state.modalStates['publicationPackageReportUpload']
    ) as ModalStateMap['publicationPackageReportUpload']

    const { uploadReports } = useActions(modalState || {})

    const handleSubmit = (
        payload: PublicationPackageReportFormValues,
        helpers: FormikHelpers<PublicationPackageReportFormValues>
    ) => {
        return uploadReports
            .mutateAsync({
                actPackageUuid: modalState.packageUUID,
                announcementPackageUuid: modalState.packageUUID,
                data: payload,
            })
            .then(res => {
                queryClient.invalidateQueries({
                    queryKey:
                        modalState.publicationType === 'act'
                            ? getPublicationActReportsGetListActPackageReportsQueryKey()
                            : getPublicationAnnouncementReportsGetListAnnnouncementPackageReportsQueryKey(),
                })
                queryClient.invalidateQueries({
                    queryKey:
                        modalState.publicationType === 'act'
                            ? getPublicationActPackagesGetListActPackagesQueryKey(
                                  {
                                      version_uuid: versionUUID,
                                      package_type: modalState.packageType,
                                      limit: 3,
                                      sort_column: 'Created_Date',
                                      sort_order: 'DESC',
                                  }
                              )
                            : getPublicationAnnouncementPackagesGetListAnnouncementPackagesQueryKey(
                                  {
                                      announcement_uuid:
                                          modalState.announcementUUID,
                                      package_type: modalState.packageType,
                                      limit: 3,
                                      sort_column: 'Created_Date',
                                      sort_order: 'DESC',
                                  }
                              ),
                })

                if (
                    res.Status === 'valid' &&
                    modalState.packageType === 'publication'
                ) {
                    queryClient.invalidateQueries({
                        queryKey:
                            getPublicationVersionsGetDetailVersionQueryKey(
                                String(versionUUID)
                            ),
                    })
                }

                if (
                    modalState.publicationType === 'announcement' &&
                    res.Status === 'valid' &&
                    modalState.packageType === 'publication'
                ) {
                    queryClient.invalidateQueries({
                        queryKey:
                            getPublicationAnnouncementsGetListAnnouncementsQueryKey(),
                        refetchType: 'all',
                    })
                }

                if (
                    (res.Status === 'valid' ||
                        res.Status === 'failed' ||
                        res.Status === 'aborted') &&
                    modalState.packageType === 'publication'
                ) {
                    queryClient.invalidateQueries({
                        queryKey:
                            getPublicationEnvironmentsGetDetailEnvironmentQueryKey(
                                modalState.environmentUUID
                            ),
                    })
                }

                helpers.resetForm()
            })
    }

    return (
        <Modal id="publicationPackageReportUpload" title="Upload rapporten">
            <Formik<PublicationPackageReportFormValues>
                initialValues={{
                    uploaded_files: [],
                }}
                onSubmit={handleSubmit}>
                {props => <InnerForm {...props} />}
            </Formik>
            <ModalFooter>
                <Button onPress={() => setActiveModal(null)}>Sluiten</Button>
            </ModalFooter>
        </Modal>
    )
}

const InnerForm = ({
    values,
    setFieldValue,
    isSubmitting,
}: FormikProps<PublicationPackageReportFormValues>) => {
    const modalState = useModalStore(
        state => state.modalStates['publicationPackageReportUpload']
    ) as ModalStateMap['publicationPackageReportUpload']

    const { data: actReports } =
        usePublicationActReportsGetListActPackageReports(
            {
                act_package_uuid: modalState.packageUUID,
            },
            {
                query: {
                    enabled: modalState.publicationType === 'act',
                },
            }
        )

    const { data: announcementReports } =
        usePublicationAnnouncementReportsGetListAnnnouncementPackageReports(
            {
                announcement_package_uuid: modalState.packageUUID,
            },
            {
                query: {
                    enabled: modalState.publicationType === 'announcement',
                },
            }
        )

    const reports =
        modalState.publicationType === 'act' ? actReports : announcementReports

    const removeFile = (file: File) => () => {
        const newFiles = [...values.uploaded_files]
        newFiles.splice(newFiles.indexOf(file), 1)

        setFieldValue('uploaded_files', newFiles)
    }

    const count = useMemo(
        () => values.uploaded_files.length,
        [values.uploaded_files]
    )

    return (
        <Form>
            <FormikFileUpload
                name="uploaded_files"
                hideDescription
                hideIcon
                hideSelectedFiles
                className="py-24"
                accept={{ '*': [] }}
            />
            {!!values.uploaded_files.length && (
                <div className="mt-6 rounded border border-pzh-gray-300 p-4">
                    <Text bold color="text-pzh-blue-500 mb-2">
                        Geselecteerde bestanden
                    </Text>
                    <ul className="flex flex-col gap-2">
                        {values.uploaded_files.map((file, index) => (
                            <li
                                key={file.path || `file-${index}`}
                                className="pzh-form-input overflow-hidden border-pzh-gray-200">
                                <div className="flex items-center justify-between gap-2 px-4">
                                    <Text
                                        bold
                                        color="text-pzh-blue-500"
                                        className="truncate">
                                        {file.path}
                                    </Text>
                                    <div className="flex items-center">
                                        <Text
                                            as="span"
                                            size="s"
                                            color="text-pzh-gray-600"
                                            className="whitespace-nowrap">
                                            {formatBytes(file.size)}
                                        </Text>
                                        <Button
                                            variant="default"
                                            onPress={removeFile(file)}
                                            aria-label="Verwijderen">
                                            {!isSubmitting ? (
                                                <TrashCan
                                                    size={16}
                                                    className="-mt-0.5 ml-4 text-pzh-red-500"
                                                />
                                            ) : (
                                                <LoaderSpinner className="-mt-0.5 ml-4 text-pzh-blue-500" />
                                            )}
                                        </Button>
                                    </div>
                                </div>
                            </li>
                        ))}
                    </ul>
                    <Button
                        type="submit"
                        variant="cta"
                        className="mt-4"
                        isDisabled={isSubmitting}
                        isLoading={isSubmitting}>
                        {count} {count > 1 ? 'Bestanden' : 'Bestand'} uploaden
                    </Button>
                </div>
            )}
            {!!reports?.results.length && (
                <div className="mt-6 rounded border border-pzh-gray-300 p-4">
                    <Text bold color="text-pzh-blue-500 mb-2">
                        Laatst geüploade rapporten
                    </Text>
                    <ul className="flex flex-col gap-2">
                        {reports.results.map(file => {
                            const status = getReportStatus(file.Report_Status)

                            return (
                                <li
                                    key={file.UUID}
                                    className="pzh-form-input overflow-hidden border-pzh-gray-200">
                                    <div className="flex items-center justify-between gap-2 px-4">
                                        <Text
                                            bold
                                            color="text-pzh-blue-500"
                                            className="truncate">
                                            {file.Filename}
                                        </Text>
                                        <div className="flex items-center gap-4">
                                            <Text
                                                as="span"
                                                size="s"
                                                color="text-pzh-gray-600"
                                                className="whitespace-nowrap">
                                                {formatDate(
                                                    parseUtc(file.Created_Date),
                                                    "dd-MM-yyyy 'om' kk:mm"
                                                )}
                                            </Text>
                                            {status && (
                                                <Badge
                                                    className="-mt-1"
                                                    upperCase={false}
                                                    {...status}
                                                />
                                            )}
                                        </div>
                                    </div>
                                </li>
                            )
                        })}
                    </ul>
                </div>
            )}
        </Form>
    )
}

export default PublicationPackageReportUploadModal
