'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import {
  Box,
  Button,
  Card,
  CardContent,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  IconButton,
  MenuItem,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography
} from '@mui/material'
import SearchSharpIcon from '@mui/icons-material/SearchSharp'
import AddIcon from '@mui/icons-material/Add'
import EditOutlinedIcon from '@mui/icons-material/EditOutlined'
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline'
import CustomTextField from '@/@core/components/mui/TextField'
import { useClassRoutineStore } from '@/stores/classRoutineStore'
import { useClassStore } from '@/stores/classStore'
import { searchClassRoutine } from '@/httpMethod/classRoutine'
import { classRoutineTypes, WeekDays } from '@/types/classRoutine'
import { errorMessage } from '@/views/errorHandling/error'
import { useSubjectStore } from '@/stores/subjectStore'
import { useStaffStore } from '@/stores/staffStore'
import { useClassRoomStore } from '@/stores/classRoomStore'

export interface Option {
  id: number
  label: string
}

// Classes and sections come from useClassStore.
// Feed these from your existing subject, staff, classroom and academic year stores.
interface ClassRoutineLayoutProps {
  subjects?: Option[]
  staffs?: Option[]
  classRooms?: Option[]
}

const WEEK_DAYS: { value: WeekDays; label: string }[] = [
  { value: 'SUNDAY', label: 'Sunday' },
  { value: 'MONDAY', label: 'Monday' },
  { value: 'TUESDAY', label: 'Tuesday' },
  { value: 'WEDNESDAY', label: 'Wednesday' },
  { value: 'THURSDAY', label: 'Thursday' },
  { value: 'FRIDAY', label: 'Friday' },
  { value: 'SATURDAY', label: 'Saturday' }
]

interface RoutineForm {
  dayOfWeek: WeekDays | ''
  startTime: string
  endTime: string
  classRoomId: number | ''
  subjectId: number | ''
  staffId: number | ''
  isActive: boolean
}

const emptyForm: RoutineForm = {
  dayOfWeek: '',
  startTime: '',
  endTime: '',
  classRoomId: '',
  subjectId: '',
  staffId: '',
  isActive: true
}

const ClassRoutineLayout = ({ subjects = [], staffs = [], classRooms = [] }: ClassRoutineLayoutProps) => {
  const { isLoading, addClassRoutine, updateClassRoutine, deleteClassRoutine } = useClassRoutineStore()
  const { classes, listOfClass } = useClassStore()
  const { subject, listOfSubject } = useSubjectStore()
  const { classRoom, listOfClassRoom } = useClassRoomStore()
  const { Staff, listOfStaff } = useStaffStore()

  const [classId, setClassId] = useState<number | ''>('')
  const [classSectionId, setClassSectionId] = useState<number | ''>('')
  // The section the table is currently showing; only changes when Search is clicked
  const [activeSectionId, setActiveSectionId] = useState<number | null>(null)
  const [routines, setRoutines] = useState<classRoutineTypes[]>([])
  const [isSearching, setIsSearching] = useState(false)

  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState<classRoutineTypes | null>(null)
  const [form, setForm] = useState<RoutineForm>(emptyForm)

  // Load all classes (the store default is 10 per page)
  useEffect(() => {
    listOfClass(1, 100)
    listOfSubject(1, 100)
    listOfClassRoom(1, 100)
    listOfStaff(1, 100)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const classOptions = useMemo(
    () => (classes ?? []).filter(c => c.activeStatus).map(c => ({ id: c.id, label: c.name })),
    [classes]
  )

  const subjectOptions = useMemo(() => (subject ?? []).map(s => ({ id: s.id, label: s.name })), [subject])

  const staffOptions = useMemo(() => (Staff ?? []).map(s => ({ id: s.id, label: s.name })), [Staff])

  const classRoomOptions = useMemo(() => (classRoom ?? []).map(c => ({ id: c.id, label: c.roomNumber })), [classRoom])
  // The routine stores classSectionId, so section options use that as their value
  const sectionOptions = useMemo(() => {
    const selectedClass = (classes ?? []).find(c => c.id === classId)
    return (selectedClass?.sections ?? [])
      .filter(s => s.activeStatus)
      .map(s => ({ id: s.classSectionId, label: s.name }))
  }, [classes, classId])

  // Class and section names for the heading above the routine table
  const activeSection = useMemo(() => {
    for (const c of classes ?? []) {
      const s = c.sections.find(sec => sec.classSectionId === activeSectionId)
      if (s) return { className: c.name, sectionName: s.name }
    }
    return null
  }, [classes, activeSectionId])

  // Fetches routines for a section without showing the "Successfully searched" toast.
  // An empty result returns a 400 "Empty Data" from the API, which just means no routines yet.
  const fetchRoutines = async (sectionId: number) => {
    setIsSearching(true)
    try {
      const res = await searchClassRoutine({ classSectionId: sectionId })
      setRoutines(res.data ?? [])
    } catch (err: any) {
      setRoutines([])
      if (err?.message && err.message !== 'Empty Data') errorMessage(err.message)
    } finally {
      setIsSearching(false)
    }
  }

  const handleSearch = async () => {
    if (!classSectionId) {
      errorMessage('Select a class and section first.')
      return
    }
    setActiveSectionId(classSectionId)
    await fetchRoutines(classSectionId)
  }

  useEffect(() => {
    // Reset the section when the class changes
    setClassSectionId('')
  }, [classId])

  const openCreate = () => {
    setEditing(null)
    setForm(emptyForm)
    setDialogOpen(true)
  }

  const openEdit = (routine: classRoutineTypes) => {
    setEditing(routine)
    setForm({
      dayOfWeek: routine.dayOfWeek,
      startTime: routine.startTime,
      endTime: routine.endTime,
      classRoomId: routine.classRoomId,
      subjectId: routine.subjectId,
      staffId: routine.staffId,
      isActive: routine.isActive
    })
    setDialogOpen(true)
  }

  const closeDialog = () => setDialogOpen(false)

  const handleSubmit = async () => {
    const { dayOfWeek, startTime, endTime, classRoomId, subjectId, staffId, isActive } = form
    if (!dayOfWeek || !startTime || !endTime || !classRoomId || !subjectId || !staffId) {
      errorMessage('Fill in all required fields.')
      return
    }
    if (startTime >= endTime) {
      errorMessage('End time must be later than start time.')
      return
    }
    if (!activeSectionId) return

    const payload = {
      dayOfWeek,
      startTime,
      endTime,
      classRoomId: Number(classRoomId),
      subjectId: Number(subjectId),
      staffId: Number(staffId),
      classSectionId: activeSectionId,
      isActive
    }

    const ok = editing ? await updateClassRoutine(editing.id, payload) : await addClassRoutine(payload)
    if (ok) {
      closeDialog()
      await fetchRoutines(activeSectionId)
    }
  }

  const handleDelete = async (routine: classRoutineTypes) => {
    if (
      !window.confirm(`Delete the ${routine.subject?.name ?? 'selected'} period on ${routine.dayOfWeek.toLowerCase()}?`)
    )
      return
    const ok = await deleteClassRoutine(routine.id)
    if (ok && activeSectionId) await fetchRoutines(activeSectionId)
  }

  const setField = <K extends keyof RoutineForm>(key: K, value: RoutineForm[K]) =>
    setForm(prev => ({ ...prev, [key]: value }))

  const renderSelect = (
    label: string,
    value: number | string,
    options: { id: number | string; label: string }[],
    onChange: (value: string) => void,
    placeholder: string,
    required = false
  ) => (
    <CustomTextField
      select
      fullWidth
      required={required}
      label={label}
      value={value}
      onChange={e => onChange(e.target.value)}
      SelectProps={{ displayEmpty: true }}
    >
      <MenuItem value=''>
        <span>{placeholder}</span>
      </MenuItem>
      {options.map(o => (
        <MenuItem key={o.id} value={o.id}>
          <span>{o.label}</span>
        </MenuItem>
      ))}
    </CustomTextField>
  )

  return (
    <>
      <div className='flex'>
        <Typography variant='h6' component='h4'>
          Class Routine Create
        </Typography>
        <nav style={{ marginLeft: 'auto' }}>
          <Typography variant='h6' component='h4' style={{ display: 'flex', alignItems: 'center' }}>
            <Link href='#' style={{ marginRight: '25px' }}>
              Dashboard
            </Link>
            <span style={{ marginRight: '10px' }}>|</span>
            <Link href='#' style={{ marginRight: '25px' }}>
              Admin Section
            </Link>
            <span style={{ marginRight: '25px' }}>|</span>
            <Link href='#'>Class Routine Create</Link>
          </Typography>
        </nav>
      </div>

      <div className='classRoutine mt-4' style={{ flex: 1 }}>
        <Card sx={{ width: '100%' }}>
          <CardContent>
            <div
              className='container'
              style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}
            >
              <Typography variant='h6' component='h4'>
                Select Criteria
              </Typography>
            </div>

            <div className='container' style={{ display: 'flex', alignItems: 'center', gap: '30px' }}>
              <Typography variant='body2' component='div' style={{ width: '100%' }}>
                {renderSelect(
                  'CLASS',
                  classId,
                  classOptions,
                  v => setClassId(v === '' ? '' : Number(v)),
                  'Select Class',
                  true
                )}
              </Typography>

              <Typography variant='body2' component='div' style={{ width: '100%' }}>
                {renderSelect(
                  'SECTION',
                  classSectionId,
                  sectionOptions,
                  v => setClassSectionId(v === '' ? '' : Number(v)),
                  'Select Section',
                  true
                )}
              </Typography>
            </div>

            <div
              className='container mt-6'
              style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'flex-end' }}
            >
              <Button variant='contained' startIcon={<SearchSharpIcon />} onClick={handleSearch} disabled={isSearching}>
                Search
              </Button>
            </div>
          </CardContent>
        </Card>

        {activeSectionId && (
          <Card sx={{ width: '100%', mt: 4 }}>
            <CardContent>
              <div
                className='container'
                style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}
              >
                <Typography variant='h6' component='h4'>
                  {activeSection
                    ? `Routine for Class ${activeSection.className} - Section ${activeSection.sectionName}`
                    : 'Routine'}
                </Typography>
                <Button variant='contained' startIcon={<AddIcon />} onClick={openCreate}>
                  Add routine
                </Button>
              </div>

              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell sx={{ width: 140 }}>Day</TableCell>
                    <TableCell>Periods</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {WEEK_DAYS.map(day => {
                    const entries = routines
                      .filter(r => r.dayOfWeek === day.value)
                      .sort((a, b) => a.startTime.localeCompare(b.startTime))

                    return (
                      <TableRow key={day.value}>
                        <TableCell sx={{ verticalAlign: 'top', fontWeight: 600 }}>{day.label}</TableCell>
                        <TableCell>
                          {entries.length === 0 ? (
                            <Typography variant='body2' color='text.secondary'>
                              No periods
                            </Typography>
                          ) : (
                            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2 }}>
                              {entries.map(r => (
                                <Box
                                  key={r.id}
                                  sx={{
                                    border: 1,
                                    borderColor: 'divider',
                                    borderRadius: 1,
                                    p: 2,
                                    minWidth: 200,
                                    opacity: r.isActive ? 1 : 0.55
                                  }}
                                >
                                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                    <Typography variant='body2' sx={{ fontWeight: 600 }}>
                                      {r.startTime} - {r.endTime}
                                    </Typography>
                                    <Box>
                                      <IconButton size='small' aria-label='Edit period' onClick={() => openEdit(r)}>
                                        <EditOutlinedIcon fontSize='small' />
                                      </IconButton>
                                      <IconButton
                                        size='small'
                                        aria-label='Delete period'
                                        onClick={() => handleDelete(r)}
                                      >
                                        <DeleteOutlineIcon fontSize='small' />
                                      </IconButton>
                                    </Box>
                                  </Box>
                                  <Typography variant='body2'>{r.subject?.name}</Typography>
                                  <Typography variant='caption' component='div' color='text.secondary'>
                                    {r.staff?.name}
                                  </Typography>
                                  <Typography variant='caption' component='div' color='text.secondary'>
                                    Room {r.classRoom?.roomNumber}
                                    {!r.isActive && ' (inactive)'}
                                  </Typography>
                                </Box>
                              ))}
                            </Box>
                          )}
                        </TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        )}
      </div>

      <Dialog open={dialogOpen} onClose={closeDialog} fullWidth maxWidth='sm'>
        <DialogTitle>{editing ? 'Edit routine' : 'Add routine'}</DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 4, pt: 2 }}>
            <Box sx={{ gridColumn: '1 / -1' }}>
              {renderSelect(
                'DAY',
                form.dayOfWeek,
                WEEK_DAYS.map(d => ({ id: d.value, label: d.label })),
                v => setField('dayOfWeek', v as WeekDays | ''),
                'Select Day',
                true
              )}
            </Box>

            <CustomTextField
              label='START TIME'
              type='time'
              required
              fullWidth
              value={form.startTime}
              onChange={e => setField('startTime', e.target.value)}
              InputLabelProps={{ shrink: true }}
            />
            <CustomTextField
              label='END TIME'
              type='time'
              required
              fullWidth
              value={form.endTime}
              onChange={e => setField('endTime', e.target.value)}
              InputLabelProps={{ shrink: true }}
            />

            {renderSelect(
              'SUBJECT',
              form.subjectId,
              subjectOptions,
              v => setField('subjectId', v === '' ? '' : Number(v)),
              'Select Subject',
              true
            )}
            {renderSelect(
              'TEACHER',
              form.staffId,
              staffOptions,
              v => setField('staffId', v === '' ? '' : Number(v)),
              'Select Teacher',
              true
            )}
            {renderSelect(
              'CLASSROOM',
              form.classRoomId,
              classRoomOptions,
              v => setField('classRoomId', v === '' ? '' : Number(v)),
              'Select Classroom',
              true
            )}

            <Box sx={{ gridColumn: '1 / -1' }}>
              <FormControlLabel
                control={<Switch checked={form.isActive} onChange={e => setField('isActive', e.target.checked)} />}
                label='Active'
              />
            </Box>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={closeDialog}>Cancel</Button>
          <Button variant='contained' onClick={handleSubmit} disabled={isLoading}>
            {editing ? 'Save changes' : 'Add routine'}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  )
}

export default ClassRoutineLayout
