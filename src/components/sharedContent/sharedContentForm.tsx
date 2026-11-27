'use client'
import * as React from 'react'
import { useEffect, useState } from 'react'
import {
  Button,
  Checkbox,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  MenuItem,
  Typography
} from '@mui/material'
import CheckSharpIcon from '@mui/icons-material/CheckSharp'
import CustomTextField from '@core/components/mui/TextField'
import { useClassStore } from '@/stores/classStore'
import { useUserStore } from '@/stores/userStore'
import {
  GroupRoles,
  SendType,
  sharedContentDisplayTypes,
  sharedContentTypes,
  updateSharedContentTypes
} from '@/types/sharedContent'
import { addSharedContent, updateSharedContent } from '@/httpMethod/sharedContent'
import { alertSuccess, errorMessage } from '@/views/errorHandling/error'

const SEND_TYPES: SendType[] = ['GROUP', 'INDIVIDUAL', 'CLASS']
const GROUP_ROLES: GroupRoles[] = ['STUDENT', 'PARENTS', 'TEACHER', 'ADMIN', 'ACCOUNTANT', 'LIBRARIAN', 'DRIVER']

interface ShareFormTypes {
  title: string
  shareDate: string
  validUpTo: string
  description: string
  sendType: SendType | ''
  groupRole: GroupRoles[]
  classId: number | ''
  classSectionId: number | ''
  userIds: number[]
}

// value for <input type='datetime-local'> in the user's local time
const toLocalInput = (date: Date) =>
  new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16)

const getEmptyShareForm = (): ShareFormTypes => ({
  title: '',
  shareDate: toLocalInput(new Date()),
  validUpTo: '',
  description: '',
  sendType: '',
  groupRole: [],
  classId: '',
  classSectionId: '',
  userIds: []
})

// build the form from a saved row (edit mode)
const getFormFromItem = (item: sharedContentDisplayTypes): ShareFormTypes => ({
  title: item.title,
  shareDate: toLocalInput(new Date(item.shareDate)),
  validUpTo: toLocalInput(new Date(item.validUpTo)),
  description: item.description ?? '',
  sendType: item.sendType,
  groupRole: item.groupRole ?? [],
  classId: item.classSection?.class.id ?? '',
  classSectionId: item.classSectionId ?? '',
  userIds: item.userId ? [item.userId] : []
})

interface SharedContentFormProps {
  open: boolean
  onClose: () => void
  // add mode: ids of the selected contents from the content list
  contentListIds?: number[]
  // edit mode: the saved row being edited. When set, the form updates instead of creating
  editingItem?: sharedContentDisplayTypes | null
  // called after a successful add / update
  onSuccess?: () => void
}

const SharedContentForm = ({
  open,
  onClose,
  contentListIds = [],
  editingItem = null,
  onSuccess
}: SharedContentFormProps) => {
  const isEdit = !!editingItem

  const [shareForm, setShareForm] = useState<ShareFormTypes>(getEmptyShareForm())
  const [isSubmitting, setIsSubmitting] = useState(false)

  // only used to fill the class / section and user dropdowns
  const { listOfClass, classes } = useClassStore()
  const { listOfUser, users } = useUserStore()

  // load dropdown data and reset the form every time the dialog opens
  useEffect(() => {
    if (!open) return
    listOfClass(1, 100)
    listOfUser(1, 100)
    setShareForm(editingItem ? getFormFromItem(editingItem) : getEmptyShareForm())
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, editingItem])

  const selectedClass = (classes ?? []).find(c => c.id === shareForm.classId)

  const handleClose = () => {
    if (isSubmitting) return
    onClose()
  }

  const handleSendTypeChange = (value: SendType) => {
    // clear the fields that belong to the other send types
    setShareForm(prev => ({ ...prev, sendType: value, groupRole: [], classId: '', classSectionId: '', userIds: [] }))
  }

  const handleSubmit = async () => {
    const { title, shareDate, validUpTo, description, sendType, groupRole, classSectionId, userIds } = shareForm

    if (!title.trim()) return alert('Please enter title')
    if (!shareDate) return alert('Please select share date')
    if (!validUpTo) return alert('Please select valid up to date')
    if (new Date(validUpTo) < new Date(shareDate)) return alert('Valid up to must be after share date')
    if (!sendType) return alert('Please select send type')
    if (sendType === 'GROUP' && groupRole.length === 0) return alert('Please select at least one role')
    if (sendType === 'CLASS' && !classSectionId) return alert('Please select class and section')
    if (sendType === 'INDIVIDUAL' && userIds.length === 0) return alert('Please select at least one user')

    setIsSubmitting(true)
    try {
      if (isEdit && editingItem) {
        // a saved row holds single ids
        const payload: updateSharedContentTypes = {
          title: title.trim(),
          shareDate: new Date(shareDate).toISOString(),
          validUpTo: new Date(validUpTo).toISOString(),
          description: description.trim(),
          sendType,
          groupRole: sendType === 'GROUP' ? groupRole : [],
          userId: sendType === 'INDIVIDUAL' ? userIds[0] : null,
          classSectionId: sendType === 'CLASS' && classSectionId !== '' ? classSectionId : undefined
        }
        await updateSharedContent(editingItem.id, payload)
        alertSuccess('Shared content updated successfully.')
      } else {
        // one request: the backend creates one row per selected content (and per user for INDIVIDUAL)
        const payload: sharedContentTypes = {
          title: title.trim(),
          shareDate: new Date(shareDate).toISOString(),
          validUpTo: new Date(validUpTo).toISOString(),
          description: description.trim() || undefined,
          sendType,
          contentListId: contentListIds,
          groupRole: sendType === 'GROUP' ? groupRole : undefined,
          userId: sendType === 'INDIVIDUAL' ? userIds : undefined,
          classSectionId: sendType === 'CLASS' && classSectionId !== '' ? classSectionId : undefined
        }
        await addSharedContent(payload)
        alertSuccess('Content shared successfully.')
      }
      onSuccess?.()
      onClose()
    } catch (err: any) {
      errorMessage(err?.message || 'Something went wrong')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Dialog open={open} onClose={handleClose} fullWidth maxWidth='sm'>
      <DialogTitle>{isEdit ? 'Edit Shared Content' : `Share Content (${contentListIds.length} selected)`}</DialogTitle>
      <DialogContent>
        {/* edit mode: the content of a saved row cannot be changed, so just show it */}
        {isEdit && editingItem?.contentList?.url && (
          <Typography variant='body2' style={{ marginTop: '10px', wordBreak: 'break-all' }}>
            Content: {editingItem.contentList.url}
          </Typography>
        )}

        <CustomTextField
          fullWidth
          label='TITLE*'
          id='share-title'
          value={shareForm.title}
          onChange={(e: any) => setShareForm(prev => ({ ...prev, title: e.target.value }))}
          style={{ marginTop: '10px', width: '100%' }}
        />
        <div style={{ display: 'flex', gap: '16px', marginTop: '20px' }}>
          <CustomTextField
            fullWidth
            type='datetime-local'
            label='SHARE DATE*'
            id='share-date'
            value={shareForm.shareDate}
            onChange={(e: any) => setShareForm(prev => ({ ...prev, shareDate: e.target.value }))}
            InputLabelProps={{ shrink: true }}
          />
          <CustomTextField
            fullWidth
            type='datetime-local'
            label='VALID UP TO*'
            id='share-valid-up-to'
            value={shareForm.validUpTo}
            onChange={(e: any) => setShareForm(prev => ({ ...prev, validUpTo: e.target.value }))}
            InputLabelProps={{ shrink: true }}
          />
        </div>
        <CustomTextField
          fullWidth
          multiline
          rows={3}
          label='DESCRIPTION'
          id='share-description'
          value={shareForm.description}
          onChange={(e: any) => setShareForm(prev => ({ ...prev, description: e.target.value }))}
          style={{ marginTop: '20px', width: '100%' }}
        />
        <CustomTextField
          select
          fullWidth
          label='SEND TYPE*'
          id='share-send-type'
          value={shareForm.sendType}
          onChange={(e: any) => handleSendTypeChange(e.target.value as SendType)}
          style={{ marginTop: '20px', width: '100%' }}
        >
          {SEND_TYPES.map(type => (
            <MenuItem key={type} value={type}>
              {type}
            </MenuItem>
          ))}
        </CustomTextField>

        {/* GROUP: one or more roles */}
        {shareForm.sendType === 'GROUP' && (
          <CustomTextField
            select
            fullWidth
            label='ROLES*'
            id='share-group-role'
            value={shareForm.groupRole}
            onChange={(e: any) => {
              const value = e.target.value
              setShareForm(prev => ({
                ...prev,
                groupRole: (typeof value === 'string' ? value.split(',') : value) as GroupRoles[]
              }))
            }}
            SelectProps={{
              multiple: true,
              renderValue: (selected: any) => (selected as string[]).join(', ')
            }}
            style={{ marginTop: '20px', width: '100%' }}
          >
            {GROUP_ROLES.map(role => (
              <MenuItem key={role} value={role}>
                <Checkbox size='small' checked={shareForm.groupRole.includes(role)} />
                {role}
              </MenuItem>
            ))}
          </CustomTextField>
        )}

        {/* CLASS: class then section */}
        {shareForm.sendType === 'CLASS' && (
          <div style={{ display: 'flex', gap: '16px', marginTop: '20px' }}>
            <CustomTextField
              select
              fullWidth
              label='CLASS*'
              id='share-class'
              value={shareForm.classId}
              onChange={(e: any) =>
                setShareForm(prev => ({ ...prev, classId: Number(e.target.value), classSectionId: '' }))
              }
            >
              {(classes ?? []).map(c => (
                <MenuItem key={c.id} value={c.id}>
                  {c.name}
                </MenuItem>
              ))}
            </CustomTextField>
            <CustomTextField
              select
              fullWidth
              label='SECTION*'
              id='share-section'
              value={shareForm.classSectionId}
              onChange={(e: any) => setShareForm(prev => ({ ...prev, classSectionId: Number(e.target.value) }))}
              disabled={!selectedClass}
            >
              {(selectedClass?.sections ?? []).map(s => (
                <MenuItem key={s.classSectionId} value={s.classSectionId}>
                  {s.name}
                </MenuItem>
              ))}
            </CustomTextField>
          </div>
        )}

        {/* INDIVIDUAL: one or more users (add) / exactly one user (edit, a saved row has a single user) */}
        {shareForm.sendType === 'INDIVIDUAL' &&
          (isEdit ? (
            <CustomTextField
              select
              fullWidth
              label='USER*'
              id='share-user'
              value={shareForm.userIds[0] ?? ''}
              onChange={(e: any) => setShareForm(prev => ({ ...prev, userIds: [Number(e.target.value)] }))}
              style={{ marginTop: '20px', width: '100%' }}
            >
              {(users ?? []).map(u => (
                <MenuItem key={u.id} value={u.id}>
                  {u.name}
                </MenuItem>
              ))}
            </CustomTextField>
          ) : (
            <CustomTextField
              select
              fullWidth
              label='USERS*'
              id='share-users'
              value={shareForm.userIds}
              onChange={(e: any) => {
                const value = e.target.value
                setShareForm(prev => ({
                  ...prev,
                  userIds: (typeof value === 'string' ? value.split(',').map(Number) : value) as number[]
                }))
              }}
              SelectProps={{
                multiple: true,
                renderValue: (selected: any) =>
                  (users ?? [])
                    .filter(u => (selected as number[]).includes(u.id))
                    .map(u => u.name)
                    .join(', ')
              }}
              style={{ marginTop: '20px', width: '100%' }}
            >
              {(users ?? []).map(u => (
                <MenuItem key={u.id} value={u.id}>
                  <Checkbox size='small' checked={shareForm.userIds.includes(u.id)} />
                  {u.name}
                </MenuItem>
              ))}
            </CustomTextField>
          ))}
      </DialogContent>
      <DialogActions style={{ justifyContent: 'center', paddingBottom: '20px' }}>
        <Button variant='contained' onClick={handleSubmit} disabled={isSubmitting}>
          <CheckSharpIcon style={{ marginRight: 5 }} />
          {isEdit ? 'UPDATE' : 'SHARE'}
        </Button>
        <Button variant='outlined' color='secondary' onClick={handleClose} disabled={isSubmitting}>
          Cancel
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default SharedContentForm
