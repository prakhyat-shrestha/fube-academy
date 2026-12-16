'use client'
import { Typography, MenuItem, IconButton, Dialog, DialogTitle, DialogContent, DialogActions } from '@mui/material'
import CustomTextField from '@core/components/mui/TextField'
import Button from '@mui/material/Button'
import CloseIcon from '@mui/icons-material/Close'
import AttachFileIcon from '@mui/icons-material/AttachFile'
import ClearIcon from '@mui/icons-material/Clear'
import { useEffect, useState } from 'react'

import { homeworkFormTypes, homeworkTypes } from '@/types/homework'

import { useClassStore } from '@/stores/classStore'
import { useHomeworkStore } from '@/stores/homeworkStore'
import { useSubjectStore } from '@/stores/subjectStore'

const today = () => new Date().toISOString().split('T')[0]
const formatDate = (date: string) => new Date(date).toISOString().split('T')[0]

const homeworkInitialForm: Partial<homeworkFormTypes> = {
  classSectionId: undefined,
  subjectId: undefined,
  assignedDate: today(),
  submissionDate: '',
  allocatedMarks: undefined,
  description: '',
  attachedFile: null
}

type FormErrors = Partial<Record<keyof homeworkFormTypes, string>>

interface HomeworkDialogProps {
  open: boolean
  homework: homeworkTypes | null // null -> add mode, homework -> edit mode
  onClose: () => void
}

const HomeworkDialog = ({ open, homework, onClose }: HomeworkDialogProps) => {
  const [form, setForm] = useState<Partial<homeworkFormTypes>>(homeworkInitialForm)
  const [dialogClassId, setDialogClassId] = useState<number | string>('')
  const [errors, setErrors] = useState<FormErrors>({})

  const { classes } = useClassStore()
  const { subject } = useSubjectStore()
  const { isLoading, addHomework, updateHomework } = useHomeworkStore()

  const editingId = homework?.id ?? null
  const dialogSections = classes?.find(c => c.id === Number(dialogClassId))?.sections || []

  // fill the form every time the dialog opens (add -> empty, edit -> homework values)
  useEffect(() => {
    if (!open) return
    if (homework) {
      setForm({
        classSectionId: homework.classSectionId,
        subjectId: homework.subjectId,
        assignedDate: formatDate(homework.assignedDate),
        submissionDate: formatDate(homework.submissionDate),
        allocatedMarks: homework.allocatedMarks,
        description: homework.description,
        attachedFile: homework.attachedFile
      })
      setDialogClassId(homework.classSection?.class?.id ?? '')
    } else {
      setForm({ ...homeworkInitialForm, assignedDate: today() })
      setDialogClassId('')
    }
    setErrors({})
  }, [open, homework])

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) setForm({ ...form, attachedFile: file })
    e.target.value = ''
  }

  const validateForm = () => {
    const newErrors: FormErrors = {}
    if (!dialogClassId) newErrors.classSectionId = 'Class is required'
    else if (!form.classSectionId) newErrors.classSectionId = 'Section is required'
    if (!form.subjectId) newErrors.subjectId = 'Subject is required'
    if (!form.assignedDate) newErrors.assignedDate = 'Homework date is required'
    if (!form.submissionDate) newErrors.submissionDate = 'Submission date is required'
    else if (form.assignedDate && form.submissionDate < form.assignedDate)
      newErrors.submissionDate = 'Submission date cannot be before homework date'
    if (form.allocatedMarks === undefined || Number.isNaN(form.allocatedMarks) || form.allocatedMarks < 0)
      newErrors.allocatedMarks = 'Enter valid marks'
    if (!form.description?.trim()) newErrors.description = 'Description is required'

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmitHomework = async (e?: React.FormEvent) => {
    e?.preventDefault()
    if (!validateForm()) return

    if (editingId) {
      await updateHomework(editingId, form as homeworkFormTypes)
    } else {
      await addHomework(form as homeworkFormTypes)
    }
    onClose()
  }

  const attachedFileName =
    form.attachedFile instanceof File
      ? form.attachedFile.name
      : typeof form.attachedFile === 'string' && form.attachedFile
        ? form.attachedFile.split('/').pop()
        : ''

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth='md'>
      <form onSubmit={handleSubmitHomework} noValidate>
        <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          {editingId ? 'Edit Homework' : 'Add Homework'}
          <IconButton size='small' onClick={onClose} title='Close'>
            <CloseIcon />
          </IconButton>
        </DialogTitle>

        <DialogContent dividers>
          <div style={{ display: 'flex', gap: '20px', marginTop: '8px' }}>
            <CustomTextField
              select
              fullWidth
              label='CLASS*'
              value={dialogClassId}
              onChange={e => {
                setDialogClassId(e.target.value)
                setForm({ ...form, classSectionId: undefined })
              }}
              error={!!errors.classSectionId && !dialogClassId}
              helperText={!dialogClassId ? errors.classSectionId : ''}
            >
              <MenuItem value=''>
                <span>Select Class</span>
              </MenuItem>
              {classes?.map(c => (
                <MenuItem key={c.id} value={c.id}>
                  {c.name}
                </MenuItem>
              ))}
            </CustomTextField>
            <CustomTextField
              select
              fullWidth
              label='SECTION*'
              value={form.classSectionId ?? ''}
              onChange={e => setForm({ ...form, classSectionId: Number(e.target.value) })}
              disabled={!dialogClassId}
              error={!!errors.classSectionId && !!dialogClassId}
              helperText={dialogClassId ? errors.classSectionId : ''}
            >
              <MenuItem value=''>
                <span>Select Section</span>
              </MenuItem>
              {dialogSections?.map(s => (
                <MenuItem key={s.classSectionId} value={s.classSectionId}>
                  {s.name}
                </MenuItem>
              ))}
            </CustomTextField>
            <CustomTextField
              select
              fullWidth
              label='SUBJECT*'
              value={form.subjectId ?? ''}
              onChange={e => setForm({ ...form, subjectId: Number(e.target.value) })}
              error={!!errors.subjectId}
              helperText={errors.subjectId}
            >
              <MenuItem value=''>
                <span>Select Subject</span>
              </MenuItem>
              {subject?.map(s => (
                <MenuItem key={s.id} value={s.id}>
                  {s.name}
                </MenuItem>
              ))}
            </CustomTextField>
          </div>

          <div style={{ display: 'flex', gap: '20px', marginTop: '20px' }}>
            <CustomTextField
              fullWidth
              type='date'
              label='HOMEWORK DATE*'
              value={form.assignedDate ?? ''}
              onChange={e => setForm({ ...form, assignedDate: e.target.value })}
              error={!!errors.assignedDate}
              helperText={errors.assignedDate}
            />
            <CustomTextField
              fullWidth
              type='date'
              label='SUBMISSION DATE*'
              value={form.submissionDate ?? ''}
              onChange={e => setForm({ ...form, submissionDate: e.target.value })}
              //   slotProps={{ htmlInput: { min: form.assignedDate || undefined } }}
              error={!!errors.submissionDate}
              helperText={errors.submissionDate}
            />
            <CustomTextField
              fullWidth
              type='number'
              label='MARKS*'
              value={form.allocatedMarks ?? ''}
              onChange={e =>
                setForm({
                  ...form,
                  allocatedMarks: e.target.value === '' ? undefined : Number(e.target.value)
                })
              }
              //   slotProps={{ htmlInput: { min: 0 } }}
              error={!!errors.allocatedMarks}
              helperText={errors.allocatedMarks}
            />
          </div>

          <div style={{ marginTop: '20px' }}>
            <CustomTextField
              fullWidth
              multiline
              minRows={4}
              label='DESCRIPTION*'
              value={form.description ?? ''}
              onChange={e => setForm({ ...form, description: e.target.value })}
              error={!!errors.description}
              helperText={errors.description}
            />
          </div>

          <div style={{ marginTop: '20px', display: 'flex', alignItems: 'center', gap: '12px' }}>
            <Button component='label' variant='outlined' startIcon={<AttachFileIcon />}>
              {attachedFileName ? 'CHANGE FILE' : 'ATTACH FILE'}
              <input hidden type='file' accept='.pdf,.doc,.docx,.png,.jpg,.jpeg' onChange={handleFileChange} />
            </Button>
            {attachedFileName && (
              <>
                <Typography variant='body2'>{attachedFileName}</Typography>
                <IconButton size='small' title='Remove file' onClick={() => setForm({ ...form, attachedFile: null })}>
                  <ClearIcon fontSize='small' />
                </IconButton>
              </>
            )}
          </div>
        </DialogContent>

        <DialogActions sx={{ p: 3 }}>
          <Button variant='outlined' onClick={onClose} disabled={isLoading}>
            CANCEL
          </Button>
          <Button type='submit' variant='contained' disabled={isLoading}>
            {editingId ? 'UPDATE' : 'SAVE'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  )
}

export default HomeworkDialog
