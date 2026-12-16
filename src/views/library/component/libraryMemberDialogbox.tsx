'use client'
import { Dialog, DialogTitle, DialogContent, DialogActions, MenuItem } from '@mui/material'
import Button from '@mui/material/Button'
import CustomTextField from '@core/components/mui/TextField'
import { useEffect, useState } from 'react'

import { memberFormTypes, memberTypes, memberTypeValues } from '@/types/member'
import { useMemberStore } from '@/stores/memberStore'
import { useClassStore } from '@/stores/classStore'

interface MemberDialogProps {
  open: boolean
  member: memberTypes | null
  onClose: () => void
}

const memberTypeOptions: memberTypeValues[] = [
  'SUPER_ADMIN',
  'STUDENT',
  'PARENTS',
  'TEACHER',
  'ADMIN',
  'ACCOUNTANT',
  'RECEPTIONIST',
  'LIBRARIAN',
  'DRIVER'
]

const initialForm: memberFormTypes = {
  id: 0,
  memberType: undefined,
  name: '',
  memberId: '',
  classSectionId: undefined,
  studentId: undefined,
  parentId: undefined
}

const MemberDialog = ({ open, member, onClose }: MemberDialogProps) => {
  const { addMember, updateMember, isLoading } = useMemberStore()
  const { classes } = useClassStore()
  const [form, setForm] = useState<memberFormTypes>(initialForm)
  const [classId, setClassId] = useState<number | string>('')

  const isEdit = !!member
  const sections = classes?.find(c => c.id === Number(classId))?.sections || []

  useEffect(() => {
    if (open) {
      setForm(
        member
          ? {
              id: member.id,
              memberType: member.memberType,
              name: member.name ?? '',
              memberId: member.memberId,
              classSectionId: member.classSectionId ?? undefined,
              studentId: member.studentId ?? undefined,
              parentId: member.parentId ?? undefined
            }
          : initialForm
      )
      setClassId(member?.classSection?.class.id ?? '')
    }
  }, [open, member])

  const handleSubmit = async () => {
    if (isEdit) {
      await updateMember(form.id, form)
    } else {
      await addMember(form)
    }
    onClose()
  }

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth='md'>
      <DialogTitle>{isEdit ? 'Edit Member' : 'Add Member'}</DialogTitle>
      <DialogContent>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginTop: '10px' }}>
          <CustomTextField
            select
            fullWidth
            label='MEMBER TYPE*'
            value={form.memberType ?? ''}
            onChange={e => setForm({ ...form, memberType: e.target.value as memberTypeValues })}
          >
            {memberTypeOptions.map(t => (
              <MenuItem key={t} value={t}>
                {t}
              </MenuItem>
            ))}
          </CustomTextField>
          <CustomTextField
            fullWidth
            label='MEMBER ID*'
            value={form.memberId ?? ''}
            onChange={e => setForm({ ...form, memberId: e.target.value })}
          />
          <CustomTextField
            fullWidth
            label='NAME'
            value={form.name ?? ''}
            onChange={e => setForm({ ...form, name: e.target.value })}
          />
          {form.memberType === 'STUDENT' && (
            <>
              <CustomTextField
                select
                fullWidth
                label='CLASS'
                value={classId}
                onChange={e => {
                  setClassId(e.target.value)
                  setForm({ ...form, classSectionId: undefined })
                }}
              >
                {classes?.map(c => (
                  <MenuItem key={c.id} value={c.id}>
                    {c.name}
                  </MenuItem>
                ))}
              </CustomTextField>
              <CustomTextField
                select
                fullWidth
                label='SECTION'
                value={form.classSectionId ?? ''}
                onChange={e => setForm({ ...form, classSectionId: Number(e.target.value) })}
                disabled={!sections}
              >
                {sections?.map(s => (
                  <MenuItem key={s.classSectionId} value={s.classSectionId}>
                    {s.name}
                  </MenuItem>
                ))}
              </CustomTextField>
              <CustomTextField
                fullWidth
                type='number'
                label='STUDENT ID'
                value={form.studentId ?? ''}
                onChange={e => setForm({ ...form, studentId: e.target.value ? Number(e.target.value) : undefined })}
              />
            </>
          )}
          {form.memberType === 'PARENTS' && (
            <CustomTextField
              fullWidth
              type='number'
              label='PARENT ID'
              value={form.parentId ?? ''}
              onChange={e => setForm({ ...form, parentId: e.target.value ? Number(e.target.value) : undefined })}
            />
          )}
        </div>
      </DialogContent>
      <DialogActions>
        <Button variant='outlined' onClick={onClose}>
          CANCEL
        </Button>
        <Button
          variant='contained'
          onClick={handleSubmit}
          disabled={isLoading || !form.memberType || !form.memberId?.trim()}
        >
          {isEdit ? 'UPDATE' : 'SAVE'}
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default MemberDialog
