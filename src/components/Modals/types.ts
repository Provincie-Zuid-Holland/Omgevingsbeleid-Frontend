import { Editor } from '@tiptap/core'

import {
    AttachmentShort,
    DocumentType,
    Module,
    PackageType,
    ProcedureType,
    Publication,
    PublicationEnvironment,
    PublicationVersionShort,
    ValidateModuleError,
} from '@/api/fetchers.schemas'
import { ModelReturnTypeBasic } from '@/config/objects/types'
import { Error } from '@/utils/handleError'

import { PublicationType } from '../Publications/types'

export type ModalType =
    | 'regulationAdd'
    | 'regulationDelete'
    | 'regulationEdit'
    | 'revision'
    | 'passwordForget'
    | 'passwordReset'
    | 'moduleLock'
    | 'moduleActivate'
    | 'moduleComplete'
    | 'moduleAddObject'
    | 'moduleEditObject'
    | 'moduleDeleteObject'
    | 'moduleScan'
    | 'areaAdd'
    | 'areaEdit'
    | 'objectArea'
    | 'objectAreaAnnotate'
    | 'objectDetails'
    | 'objectAddConnection'
    | 'objectTargetAdd'
    | 'objectGeneralInformation'
    | 'objectRelationAdd'
    | 'objectRelationApproved'
    | 'objectRelationReceived'
    | 'objectRelationSent'
    | 'userAdd'
    | 'userEdit'
    | 'userPasswordReset'
    | 'publicationAdd'
    | 'publicationEdit'
    | 'publicationExportPdf'
    | 'publicationScan'
    | 'publicationVersionAdd'
    | 'publicationVersionEdit'
    | 'publicationPackages'
    | 'publicationVersionAbort'
    | 'publicationAnnouncementPackages'
    | 'publicationAnnouncementUpdate'
    | 'publicationPackageReportUpload'
    | 'publicationAttachmentDelete'
    | 'publicationAttachmentAdd'
    | 'objectRelatedFiles'
    | 'annotationForm'

export interface ModalStateMap {
    moduleEditObject: {
        object: ModelReturnTypeBasic
    }
    moduleDeleteObject: {
        object: ModelReturnTypeBasic
        module: Pick<Module, 'Module_ID' | 'Title'>
    }
    objectArea: {
        moduleId: string
        id: string
        locatie: string
        gebiedsaanwijzingtype: string
        gebiedengroep: string
        label: string
    }
    objectAreaAnnotate: {
        editor: Editor
    }
    publicationAdd: {
        documentType: DocumentType
        procedureType: ProcedureType
        environmentUUID: string
    }
    publicationEdit: { publication: Publication }
    publicationExportPdf: { versionUUID: string }
    publicationScan: {
        errors?: ValidateModuleError[]
        /** When set, the modal runs the act-package validator for this version itself. */
        versionUUID?: string
    }
    publicationVersionAdd: { publication: Publication }
    publicationVersionEdit: {
        publication: Publication
        UUID: string
        isRequired?: boolean
        error?: Error
        readOnly?: boolean
    }
    publicationPackages: {
        publication: Publication
        version: PublicationVersionShort
        announcementUuid: string
    }
    publicationAnnouncementPackages: {
        environment?: PublicationEnvironment
        version: PublicationVersionShort
        announcementUuid: string
    }
    publicationVersionAbort: {
        publication: Publication
        version: PublicationVersionShort
    }
    publicationAnnouncementUpdate: {
        announcementUuid: string
        isLocked?: boolean
        readOnly?: boolean
    }
    publicationPackageReportUpload: {
        publicationType: PublicationType
        publicationUUID: string
        packageUUID: string
        announcementUUID: string
        environmentUUID: string
        packageType: PackageType
    }
    publicationAttachmentDelete: {
        attachment: AttachmentShort
    }
}
