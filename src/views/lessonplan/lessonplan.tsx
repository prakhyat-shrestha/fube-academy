'use client'

import { useEffect, useState } from 'react'
import { Typography, MenuItem, Dialog, DialogTitle, DialogContent, DialogActions, IconButton } from '@mui/material'
import Link from 'next/link'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import CustomTextField from '@core/components/mui/TextField'
import Button from '@mui/material/Button'
import SearchSharpIcon from '@mui/icons-material/SearchSharp'
import AddIcon from '@mui/icons-material/Add'
import CloseIcon from '@mui/icons-material/Close'
import EditOutlinedIcon from '@mui/icons-material/EditOutlined'
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined'
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft'
import ChevronRightIcon from '@mui/icons-material/ChevronRight'
import { useLessonPlanStore } from '@/stores/lessonPlanStore'
import { useStaffStore } from '@/stores/staffStore'
import { useLessonStore } from '@/stores/lessonStore'
import { useClassRoutineStore } from '@/stores/classRoutineStore'
import { lessonPlanTypes, WeekDayType } from '@/types/lessonPlan'
import { classRoutineTypes } from '@/types/classRoutine'

const WEEK_DAYS: WeekDayType[] = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY']
const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC']

const getMonday = (d: Date) => {
  const date = new Date(d)
  const day = date.getDay() || 7
  date.setDate(date.getDate() - day + 1)
  date.setHours(0, 0, 0, 0)
  return date
}

const getWeekInfo = (d: Date) => {
  const date = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()))
  const dayNum = date.getUTCDay() || 7
  date.setUTCDate(date.getUTCDate() + 4 - dayNum)
  const yearStart = new Date(Date.UTC(date.getUTCFullYear(), 0, 1))
  const week = Math.ceil(((date.getTime() - yearStart.getTime()) / 86400000 + 1) / 7)
  return { week, year: date.getUTCFullYear() }
}

const toYMD = (d: Date) => {
  const mm = String(d.getMonth() + 1).padStart(2, '0')
  const dd = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${mm}-${dd}`
}

const toLabel = (d: Date) =>
  `${String(d.getDate()).padStart(2, '0')}-${MONTHS[d.getMonth()]}-${String(d.getFullYear()).slice(2)}`

const getFileName = (file: string | File | null) => (file ? String(file).split('/').pop() : '')

// base url of the backend that serves the uploads folder
const getFileUrl = (file: string | File | null) => `${process.env.NEXT_PUBLIC_API_URL || ''}/${String(file)}`

interface CellTypes {
  routine: classRoutineTypes
  date: Date
}

interface DialogTypes {
  open: boolean
  mode: 'add' | 'edit' | 'view'
  cell: CellTypes | null
  plan: lessonPlanTypes | null
}

const emptyForm = { lessonId: 0, topicId: 0, descriptionId: 0, notes: '', file: null as File | null }

const LessonPlanLayout = () => {
  const { addLessonPlan, updateLessonPlan, deleteLessonPlan, searchLessonPlan, isLoading } = useLessonPlanStore()
  const { Staff, listOfStaff } = useStaffStore()
  const { lesson, listOfLesson } = useLessonStore()
  const { searchClassRoutine } = useClassRoutineStore()

  const [staffId, setStaffId] = useState<number | ''>('')
  const [weekStart, setWeekStart] = useState<Date>(getMonday(new Date()))
  const [routines, setRoutines] = useState<classRoutineTypes[]>([])
  const [plans, setPlans] = useState<lessonPlanTypes[]>([])
  const [searched, setSearched] = useState(false)
  const [dialog, setDialog] = useState<DialogTypes>({ open: false, mode: 'add', cell: null, plan: null })
  const [deleteTarget, setDeleteTarget] = useState<lessonPlanTypes | null>(null)
  const [form, setForm] = useState(emptyForm)

  useEffect(() => {
    listOfStaff()
    listOfLesson()
  }, [])

  const { week, year } = getWeekInfo(weekStart)

  const weekDates = WEEK_DAYS.map((_, i) => {
    const d = new Date(weekStart)
    d.setDate(weekStart.getDate() + i)
    return d
  })

  const fetchData = async () => {
    if (!staffId) return
    const [routineRes, planRes] = await Promise.all([searchClassRoutine({ staffId }), searchLessonPlan(staffId)])
    setRoutines(routineRes || [])
    setPlans(planRes || [])
    setSearched(true)
  }

  const changeWeek = (step: number) => {
    const d = new Date(weekStart)
    d.setDate(d.getDate() + step * 7)
    setWeekStart(d)
  }

  // routines grouped by weekday column, sorted by start time
  const routinesByDay = WEEK_DAYS.map(day =>
    routines.filter(r => r.dayOfWeek === day).sort((a, b) => a.startTime.localeCompare(b.startTime))
  )
  const rowCount = Math.max(0, ...routinesByDay.map(r => r.length))

  // a plan belongs to a cell when it is for that routine on that exact date
  const findPlan = (cell: CellTypes) =>
    plans.find(p => p.classRoutineId === cell.routine.id && p.date.slice(0, 10) === toYMD(cell.date)) || null

  const openDialog = (mode: DialogTypes['mode'], cell: CellTypes, plan: lessonPlanTypes | null) => {
    setForm(
      plan
        ? {
            lessonId: plan.lessonId,
            topicId: plan.topicId,
            descriptionId: plan.descriptionId,
            notes: plan.notes || '',
            file: null
          }
        : emptyForm
    )
    setDialog({ open: true, mode, cell, plan })
  }

  const closeDialog = () => setDialog({ open: false, mode: 'add', cell: null, plan: null })

  const lessonOptions = lesson
  const selectedLesson = lessonOptions.find(l => l.id === form.lessonId)
  const selectedTopic = selectedLesson?.topic.find(t => t.id === form.topicId)

  const handleSave = async () => {
    if (!dialog.cell || !staffId) return
    const { routine, date } = dialog.cell
    const payload: Partial<lessonPlanTypes> = {
      lessonId: form.lessonId,
      topicId: form.topicId,
      descriptionId: form.descriptionId,
      notes: form.notes,
      staffId,
      date: `${toYMD(date)}T00:00:00.000Z`,
      classRoutineId: routine.id,
      file: form.file
    }
    if (dialog.mode === 'edit' && dialog.plan) {
      await updateLessonPlan(dialog.plan.id, payload)
    } else {
      await addLessonPlan(payload)
    }
    closeDialog()
    await fetchData()
  }

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return
    await deleteLessonPlan(deleteTarget.id)
    setDeleteTarget(null)
    await fetchData()
  }

  const viewPlan = dialog.mode === 'view' ? dialog.plan : null

  return (
    <>
      <div className='flex'>
        <Typography variant='h6' component='h3'>
          Lesson Plan Create
        </Typography>
        <nav style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center' }}>
          <Typography variant='h6' component='h3' style={{ display: 'flex', alignItems: 'center' }}>
            <Link href='#' style={{ marginRight: '35px' }}>
              Dashboard
            </Link>
            <span style={{ marginRight: '10px' }}>|</span>
            <Link href='#' style={{ marginRight: '35px' }}>
              Lesson Plan
            </Link>
            <span style={{ marginRight: '35px' }}>|</span>
            <Link href='#'>Lesson Plan Create</Link>
          </Typography>
        </nav>
      </div>
      <div className='lessonPlanCreate mt-4' style={{ flex: 1 }}>
        <Card sx={{ width: '100%' }}>
          <CardContent>
            <div className='container' style={{ display: 'flex', gap: '75.25%' }}>
              <Typography variant='h6' component='h4'>
                Select Criteria
              </Typography>
            </div>

            <div className='container' style={{ display: 'flex' }}>
              <CustomTextField
                select
                fullWidth
                value={staffId}
                onChange={e => setStaffId(Number(e.target.value))}
                label='TEACHER*'
                id='custom-select'
                SelectProps={{ displayEmpty: true }}
                style={{ marginTop: '20px', width: '100%' }}
              >
                <MenuItem value='' disabled>
                  <span style={{ fontStyle: 'normal' }}>Select Teacher *</span>
                </MenuItem>
                {Staff.map(s => (
                  <MenuItem key={s.id} value={s.id}>
                    <span style={{ fontStyle: 'normal' }}>{s.name}</span>
                  </MenuItem>
                ))}
              </CustomTextField>
            </div>
            <div
              className='container mt-6'
              style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'flex-end' }}
            >
              <Button
                variant='contained'
                startIcon={<SearchSharpIcon />}
                disabled={!staffId || isLoading}
                onClick={fetchData}
              >
                SEARCH
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {searched && (
        <div className='lessonPlanTimetable mt-4' style={{ flex: 1 }}>
          <Card sx={{ width: '100%' }}>
            <CardContent>
              <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px' }}>
                <IconButton size='small' color='primary' onClick={() => changeWeek(-1)}>
                  <ChevronLeftIcon />
                </IconButton>
                <Typography variant='h6' component='h4'>
                  <span style={{ color: '#1976d2' }}>Week {week}</span> |{' '}
                  <span style={{ color: '#c026d3' }}>{year}</span>
                </Typography>
                <IconButton size='small' color='primary' onClick={() => changeWeek(1)}>
                  <ChevronRightIcon />
                </IconButton>
              </div>

              <div style={{ overflowX: 'auto', marginTop: '16px' }}>
                <div style={{ minWidth: '1000px' }}>
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(6, 1fr)',
                      background: 'var(--mui-palette-action-hover)',
                      padding: '8px 4px'
                    }}
                  >
                    {WEEK_DAYS.map((day, i) => (
                      <div key={day} style={{ padding: '4px 10px' }}>
                        <Typography variant='caption' display='block'>
                          {day}
                        </Typography>
                        <Typography variant='caption' display='block'>
                          {toLabel(weekDates[i])}
                        </Typography>
                      </div>
                    ))}
                  </div>

                  {Array.from({ length: rowCount }).map((_, rowIndex) => (
                    <div
                      key={rowIndex}
                      style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(6, 1fr)',
                        borderBottom: '1px solid var(--mui-palette-divider)'
                      }}
                    >
                      {WEEK_DAYS.map((day, dayIndex) => {
                        const routine = routinesByDay[dayIndex][rowIndex]
                        if (!routine) return <div key={day} />
                        const cell: CellTypes = { routine, date: weekDates[dayIndex] }
                        const plan = findPlan(cell)
                        return (
                          <div key={day} style={{ padding: '12px 10px' }}>
                            <Typography variant='body2'>
                              {routine.startTime} - {routine.endTime}
                            </Typography>
                            <Typography variant='body2'>
                              <b>{routine.subject?.name}</b>
                            </Typography>
                            <Typography variant='body2'>
                              {routine.classSection?.class.name} ( {routine.classSection?.section.name} )
                            </Typography>

                            {plan && (
                              <div
                                style={{
                                  marginTop: '8px',
                                  padding: '6px 8px',
                                  borderLeft: '3px solid #7c3aed',
                                  background: 'var(--mui-palette-action-hover)',
                                  borderRadius: '4px'
                                }}
                              >
                                <Typography variant='caption' display='block' noWrap title={plan.lesson?.lessonName}>
                                  <b>Lesson:</b> {plan.lesson?.lessonName}
                                </Typography>
                                <Typography variant='caption' display='block' noWrap title={plan.topic?.topicName}>
                                  <b>Topic:</b> {plan.topic?.topicName}
                                </Typography>
                              </div>
                            )}

                            <div style={{ display: 'flex', gap: '8px', marginTop: '8px' }}>
                              {plan ? (
                                <>
                                  <IconButton
                                    size='small'
                                    color='primary'
                                    sx={{ border: '1px solid', borderRadius: 1 }}
                                    onClick={() => openDialog('view', cell, plan)}
                                  >
                                    <VisibilityOutlinedIcon fontSize='small' />
                                  </IconButton>
                                  <IconButton
                                    size='small'
                                    color='primary'
                                    sx={{ border: '1px solid', borderRadius: 1 }}
                                    onClick={() => setDeleteTarget(plan)}
                                  >
                                    <CloseIcon fontSize='small' />
                                  </IconButton>
                                  <IconButton
                                    size='small'
                                    color='primary'
                                    sx={{ border: '1px solid', borderRadius: 1 }}
                                    onClick={() => openDialog('edit', cell, plan)}
                                  >
                                    <EditOutlinedIcon fontSize='small' />
                                  </IconButton>
                                </>
                              ) : (
                                <IconButton
                                  size='small'
                                  color='primary'
                                  sx={{ border: '1px solid', borderRadius: 1 }}
                                  onClick={() => openDialog('add', cell, null)}
                                >
                                  <AddIcon fontSize='small' />
                                </IconButton>
                              )}
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  ))}

                  {rowCount === 0 && (
                    <Typography variant='body2' sx={{ p: 4, textAlign: 'center' }}>
                      No class routine found for this teacher.
                    </Typography>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Add / Edit dialog */}
      <Dialog open={dialog.open && dialog.mode !== 'view'} onClose={closeDialog} fullWidth maxWidth='sm'>
        <DialogTitle>
          {dialog.mode === 'edit' ? 'Edit' : 'Add'} Lesson Plan
          {dialog.cell && (
            <Typography variant='body2'>
              {toLabel(dialog.cell.date)} | {dialog.cell.routine.startTime} - {dialog.cell.routine.endTime}
            </Typography>
          )}
        </DialogTitle>
        <DialogContent>
          <CustomTextField
            select
            fullWidth
            label='SELECT LESSON*'
            value={form.lessonId || ''}
            onChange={e => setForm({ ...form, lessonId: Number(e.target.value), topicId: 0, descriptionId: 0 })}
            style={{ marginTop: '12px' }}
          >
            {lessonOptions.map(l => (
              <MenuItem key={l.id} value={l.id}>
                {l.lessonName}
              </MenuItem>
            ))}
          </CustomTextField>

          <CustomTextField
            select
            fullWidth
            label='SELECT TOPIC*'
            value={form.topicId || ''}
            disabled={!form.lessonId}
            onChange={e => {
              const topicId = Number(e.target.value)
              const topic = selectedLesson?.topic.find(t => t.id === topicId)
              setForm({ ...form, topicId, descriptionId: topic?.description?.id ?? 0 })
            }}
            style={{ marginTop: '16px' }}
          >
            {selectedLesson?.topic.map(t => (
              <MenuItem key={t.id} value={t.id}>
                {t.topicName}
              </MenuItem>
            ))}
          </CustomTextField>

          {/* <CustomTextField
            fullWidth
            label='SUB TOPIC*'
            value={selectedTopic?.description?.description || ''}
            disabled
            style={{ marginTop: '16px' }}
          /> */}

          <div style={{ marginTop: '16px' }}>
            <Button variant='outlined' component='label'>
              Browse
              <input type='file' hidden onChange={e => setForm({ ...form, file: e.target.files?.[0] || null })} />
            </Button>
            <Typography variant='caption' sx={{ ml: 2 }}>
              {form.file?.name || getFileName(dialog.plan?.file ?? null) || 'No file chosen'}
            </Typography>
          </div>

          <CustomTextField
            fullWidth
            multiline
            rows={3}
            label='NOTE'
            value={form.notes}
            onChange={e => setForm({ ...form, notes: e.target.value })}
            style={{ marginTop: '16px' }}
          />
        </DialogContent>
        <DialogActions>
          <Button variant='outlined' onClick={closeDialog}>
            CANCEL
          </Button>
          <Button
            variant='contained'
            onClick={handleSave}
            disabled={isLoading || !form.lessonId || !form.topicId || !form.descriptionId}
          >
            {dialog.mode === 'edit' ? 'UPDATE INFORMATION' : 'SAVE INFORMATION'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* View dialog */}
      <Dialog open={dialog.open && dialog.mode === 'view'} onClose={closeDialog} fullWidth maxWidth='sm'>
        <DialogTitle>
          View Lesson Plan
          {dialog.cell && (
            <Typography variant='body2'>
              {toLabel(dialog.cell.date)} | {dialog.cell.routine.startTime} - {dialog.cell.routine.endTime}
            </Typography>
          )}
        </DialogTitle>
        <DialogContent>
          {viewPlan && dialog.cell && (
            <div style={{ display: 'grid', gridTemplateColumns: '130px 1fr', rowGap: '12px', marginTop: '8px' }}>
              <Typography variant='body2'>
                <b>Teacher</b>
              </Typography>
              <Typography variant='body2'>{viewPlan.staff?.name || '-'}</Typography>

              <Typography variant='body2'>
                <b>Class</b>
              </Typography>
              <Typography variant='body2'>
                {dialog.cell.routine.classSection?.class.name} ( {dialog.cell.routine.classSection?.section.name} )
              </Typography>

              <Typography variant='body2'>
                <b>Subject</b>
              </Typography>
              <Typography variant='body2'>{dialog.cell.routine.subject?.name || '-'}</Typography>

              <Typography variant='body2'>
                <b>Lesson</b>
              </Typography>
              <Typography variant='body2'>{viewPlan.lesson?.lessonName || '-'}</Typography>

              <Typography variant='body2'>
                <b>Topic</b>
              </Typography>
              <Typography variant='body2'>{viewPlan.topic?.topicName || '-'}</Typography>

              {/* <Typography variant='body2'>
                <b>Sub Topic</b>
              </Typography>
              <Typography variant='body2'>{viewPlan.description?.description || '-'}</Typography> */}

              <Typography variant='body2'>
                <b>File</b>
              </Typography>
              <Typography variant='body2'>
                {viewPlan.file ? (
                  <a href={getFileUrl(viewPlan.file)} target='_blank' rel='noopener noreferrer'>
                    {getFileName(viewPlan.file)}
                  </a>
                ) : (
                  '-'
                )}
              </Typography>

              <Typography variant='body2'>
                <b>Note</b>
              </Typography>
              <Typography variant='body2' sx={{ whiteSpace: 'pre-wrap' }}>
                {viewPlan.notes || '-'}
              </Typography>
            </div>
          )}
        </DialogContent>
        <DialogActions>
          <Button variant='outlined' onClick={closeDialog}>
            CLOSE
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete confirmation */}
      <Dialog open={!!deleteTarget} onClose={() => setDeleteTarget(null)} fullWidth maxWidth='xs'>
        <DialogTitle>Delete Lesson Plan</DialogTitle>
        <DialogContent>
          <Typography variant='body2'>
            Are you sure you want to delete the lesson plan for {deleteTarget?.lesson?.lessonName} (
            {deleteTarget?.topic?.topicName}) on {deleteTarget ? toLabel(new Date(deleteTarget.date)) : ''}?
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button variant='outlined' onClick={() => setDeleteTarget(null)}>
            CANCEL
          </Button>
          <Button variant='contained' color='error' onClick={handleConfirmDelete} disabled={isLoading}>
            DELETE
          </Button>
        </DialogActions>
      </Dialog>
    </>
  )
}

export default LessonPlanLayout
