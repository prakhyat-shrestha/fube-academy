'use client'
import { useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import {
  Typography,
  MenuItem,
  TextField,
  InputAdornment,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  IconButton,
  FormControlLabel,
  Switch,
  Chip,
  Box
} from '@mui/material'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Button from '@mui/material/Button'
import ButtonGroup from '@mui/material/ButtonGroup'
import CustomTextField from '@core/components/mui/TextField'
import SearchSharpIcon from '@mui/icons-material/SearchSharp'
import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward'
import ArrowBackIcon from '@mui/icons-material/ArrowBack'
import ArrowForwardIcon from '@mui/icons-material/ArrowForward'
import AddIcon from '@mui/icons-material/Add'
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline'
import EditOutlinedIcon from '@mui/icons-material/EditOutlined'
import { Icon } from '@iconify/react/dist/iconify.js'

import { useStaffStore } from '@/stores/staffStore'
import { useClassStore } from '@/stores/classStore' // assumed path/name
import { useSubjectStore } from '@/stores/subjectStore' // assumed path/name
import { useLessonStore } from '@/stores/lessonStore'
import { lessonTypes, Status } from '@/types/lesson'
import { errorMessage } from '@/views/errorHandling/error'

interface TopicRowInput {
  topicName: string
  description: string
}

const emptyTopic = (): TopicRowInput => ({ topicName: '', description: '' })

const ROWS_PER_PAGE = 10

const thStyle = (extra: React.CSSProperties = {}): React.CSSProperties => ({
  padding: '8px',
  textAlign: 'left',
  backgroundColor: 'lightgray',
  ...extra
})

const STATUS_OPTIONS: { value: Status; label: string; color: 'success' | 'info' | 'warning' }[] = [
  { value: 'COMPLETED', label: 'Completed', color: 'success' },
  { value: 'PARTIAL_COMPLETED', label: 'Partial Completed', color: 'info' },
  { value: 'INCOMPLETE', label: 'Incomplete', color: 'warning' }
]

const getStatusMeta = (s: Status) => STATUS_OPTIONS.find(o => o.value === s) ?? STATUS_OPTIONS[2]

// timeZone UTC so '2026-11-11T00:00:00.000Z' never shifts to the previous day
const formatDate = (d: string | null) => (d ? new Date(d).toLocaleDateString('en-GB', { timeZone: 'UTC' }) : '—')

const TopicOverviewLayout = () => {
  const textFieldRef = useRef<HTMLInputElement>(null)

  const { classes, listOfClass } = useClassStore()
  const { subject, listOfSubject } = useSubjectStore()
  const { lesson, isLoading, listOfLesson, addLesson, updateLesson, deleteLesson } = useLessonStore()

  // ---------- Filters ----------
  const [classId, setClassId] = useState<number | ''>('')
  const [classSectionId, setClassSectionId] = useState<number | ''>('')
  const [subjectId, setSubjectId] = useState<number | ''>('')
  const [applied, setApplied] = useState<{ classSectionId: number; subjectId: number } | null>(null)
  const [quickSearch, setQuickSearch] = useState('')
  const [page, setPage] = useState(1)
  const { Staff, listOfStaff } = useStaffStore()
  const [completedDate, setCompletedDate] = useState('')
  const [staffId, setStaffId] = useState<number | ''>('')

  // ---------- Add / Edit dialog ----------
  const [open, setOpen] = useState(false)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [dClassId, setDClassId] = useState<number | ''>('')
  const [dClassSectionId, setDClassSectionId] = useState<number | ''>('')
  const [dSubjectId, setDSubjectId] = useState<number | ''>('')
  const [lessonName, setLessonName] = useState('')
  const [status, setStatus] = useState<Status>('INCOMPLETE')
  const [topics, setTopics] = useState<TopicRowInput[]>([emptyTopic()])

  // ---------- Delete dialog ----------
  const [deleteTarget, setDeleteTarget] = useState<lessonTypes | null>(null)

  useEffect(() => {
    listOfClass()
    listOfSubject()
    listOfLesson()
    listOfStaff()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const sectionsOf = (id: number | '') => classes?.find(c => c.id === id)?.sections ?? []

  // ---------- Search ----------
  const handleSearch = () => {
    if (classId === '' || classSectionId === '' || subjectId === '') {
      errorMessage('Please select class, section and subject.')
      return
    }
    setApplied({ classSectionId, subjectId })
    setPage(1)
  }

  // One entry per lesson (topics stay nested inside it)
  const rows = useMemo(() => {
    if (!applied) return []
    const q = quickSearch.trim().toLowerCase()

    return lesson
      .filter(l => l.classSectionId === applied.classSectionId && l.subjectId === applied.subjectId)
      .filter(
        l =>
          !q ||
          l.lessonName.toLowerCase().includes(q) ||
          (l.staff?.name ?? '').toLowerCase().includes(q) ||
          l.topic.some(
            t => t.topicName.toLowerCase().includes(q) || (t.description?.description ?? '').toLowerCase().includes(q)
          )
      )
  }, [lesson, applied, quickSearch])

  const totalPages = Math.max(Math.ceil(rows.length / ROWS_PER_PAGE), 1)
  const pageRows = rows.slice((page - 1) * ROWS_PER_PAGE, page * ROWS_PER_PAGE)
  const from = rows.length === 0 ? 0 : (page - 1) * ROWS_PER_PAGE + 1
  const to = Math.min(page * ROWS_PER_PAGE, rows.length)

  // ---------- Dialog handlers ----------
  const openAddDialog = () => {
    setEditingId(null)
    // pre-fill from the current filters
    setDClassId(classId)
    setDClassSectionId(classSectionId)
    setDSubjectId(subjectId)
    setLessonName('')
    setStatus('INCOMPLETE')
    setTopics([emptyTopic()])
    setOpen(true)
    setCompletedDate('')
    setStaffId('')
  }

  const openEditDialog = (l: lessonTypes) => {
    setEditingId(l.id)
    setDClassId(l.classSection.class.id)
    setDClassSectionId(l.classSectionId)
    setDSubjectId(l.subjectId)
    setLessonName(l.lessonName)
    setStatus(l.status)
    setTopics(
      l.topic.length > 0
        ? l.topic.map(t => ({ topicName: t.topicName, description: t.description?.description ?? '' }))
        : [emptyTopic()]
    )
    setOpen(true)
    setCompletedDate(l.completedDate ? l.completedDate.slice(0, 10) : '')
    setStaffId(l.staffId ?? '')
  }

  const updateTopic = (i: number, key: keyof TopicRowInput, value: string) =>
    setTopics(prev => prev.map((t, idx) => (idx === i ? { ...t, [key]: value } : t)))

  const removeTopic = (i: number) =>
    setTopics(prev => (prev.length === 1 ? [emptyTopic()] : prev.filter((_, idx) => idx !== i)))

  const handleSubmit = async () => {
    if (!lessonName.trim()) return errorMessage('Lesson name is required.')
    if (dClassSectionId === '' || dSubjectId === '') return errorMessage('Select class, section and subject.')

    const filled = topics.filter(t => t.topicName.trim())
    const isIncomplete = status === 'INCOMPLETE'

    const payload = {
      lessonName: lessonName.trim(),
      classSectionId: dClassSectionId,
      subjectId: dSubjectId,
      status,
      completedDate: isIncomplete || !completedDate ? null : completedDate,
      staffId: isIncomplete || staffId === '' ? null : staffId,
      topicName: filled.map(t => t.topicName.trim()),
      description: filled.map(t => t.description.trim())
    }

    if (editingId !== null) await updateLesson(editingId, payload)
    else await addLesson(payload)

    setOpen(false)
  }

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return
    await deleteLesson(deleteTarget.id)
    setDeleteTarget(null)
    // step back a page if the last row on this page was deleted
    if (pageRows.length === 1 && page > 1) setPage(p => p - 1)
  }

  // ---------- Quick search placeholder behaviour ----------
  const handleFocus = () => {
    if (textFieldRef.current) textFieldRef.current.placeholder = ''
  }
  const handleBlur = () => {
    if (textFieldRef.current && textFieldRef.current.value === '') textFieldRef.current.placeholder = 'QUICK SEARCH'
  }

  return (
    <>
      <div className='flex'>
        <Typography variant='h6' component='h3'>
          Topic Overview
        </Typography>
        <nav style={{ marginLeft: 'auto' }}>
          <Typography variant='h6' component='h3' style={{ display: 'flex', alignItems: 'center' }}>
            <Link href='#' style={{ marginRight: '35px' }}>
              Dashboard
            </Link>
            <span style={{ marginRight: '10px' }}>|</span>
            <Link href='#' style={{ marginRight: '35px' }}>
              Lesson Plan
            </Link>
            <span style={{ marginRight: '35px' }}>|</span>
            <Link href='#'>Topic Overview </Link>
          </Typography>
        </nav>
      </div>

      {/* ---- Filter section ---- */}
      <div className='flex mt-4' style={{ flex: 1 }}>
        <Card sx={{ width: '100%' }}>
          <CardContent>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '50px' }}>
              <CustomTextField
                select
                fullWidth
                label='CLASS *'
                value={classId}
                onChange={e => {
                  setClassId(Number(e.target.value))
                  setClassSectionId('')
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
                label='SECTION *'
                value={classSectionId}
                disabled={classId === ''}
                onChange={e => setClassSectionId(Number(e.target.value))}
              >
                {sectionsOf(classId).map(s => (
                  <MenuItem key={s.classSectionId} value={s.classSectionId}>
                    {s.name}
                  </MenuItem>
                ))}
              </CustomTextField>

              <CustomTextField
                select
                fullWidth
                label='SUBJECT *'
                value={subjectId}
                onChange={e => setSubjectId(Number(e.target.value))}
              >
                {subject.map(s => (
                  <MenuItem key={s.id} value={s.id}>
                    {s.name}
                  </MenuItem>
                ))}
              </CustomTextField>
            </div>

            <div className='mt-6' style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
              <Button variant='outlined' startIcon={<AddIcon />} onClick={openAddDialog}>
                ADD LESSON
              </Button>
              <Button variant='contained' startIcon={<SearchSharpIcon />} onClick={handleSearch}>
                SEARCH
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* ---- Table section ---- */}
      <div className='topicOverViewList mt-7' style={{ flex: 1 }}>
        <Card sx={{ width: '100%' }}>
          <CardContent>
            <div style={{ display: 'flex', alignItems: 'center' }}>
              <Typography variant='h6' component='h3' style={{ flex: 1, marginRight: '16%' }}>
                Topic Overview List
              </Typography>
              <div style={{ flexGrow: 1 }}>
                <TextField
                  variant='standard'
                  placeholder='QUICK SEARCH'
                  value={quickSearch}
                  onChange={e => {
                    setQuickSearch(e.target.value)
                    setPage(1)
                  }}
                  inputRef={textFieldRef}
                  onFocus={handleFocus}
                  onBlur={handleBlur}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position='start'>
                        <SearchSharpIcon />
                      </InputAdornment>
                    )
                  }}
                />
              </div>
              <ButtonGroup
                variant='outlined'
                sx={{
                  '& .MuiButton-root': {
                    fontSize: '1.2rem',
                    padding: '4px 8px',
                    backgroundColor: 'transparent',
                    borderColor: 'currentColor',
                    color: 'currentColor',
                    '&:hover': { backgroundColor: 'rgba(0, 0, 0, 0.08)', borderColor: 'currentColor' },
                    boxShadow: 'none'
                  }
                }}
              >
                <Button title='Copy Table'>
                  <Icon icon='material-symbols:file-copy-outline-sharp' />
                </Button>
                <Button title='Export to Excel'>
                  <Icon icon='mdi:file-excel-outline' />
                </Button>
                <Button title='Export to CSV'>
                  <Icon icon='mdi:file-document-outline' />
                </Button>
                <Button title='Export to PDF'>
                  <Icon icon='mdi:file-pdf-outline' />
                </Button>
                <Button title='Print'>
                  <Icon icon='fa:print' style={{ fontSize: '1rem' }} />
                </Button>
                <Button title='Action'>
                  <Icon icon='mdi:table' style={{ fontSize: '1.3rem' }} />
                </Button>
              </ButtonGroup>
            </div>

            <div style={{ marginTop: '20px' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr>
                    {['Lesson', 'Topics', 'Subject', 'Completed Date', 'Teacher', 'Status', 'Action'].map(
                      (h, i, arr) => (
                        <th
                          key={h}
                          style={thStyle({
                            borderRadius: i === 0 ? '5px 0 0 5px' : i === arr.length - 1 ? '0 5px 5px 0' : undefined
                          })}
                        >
                          <div style={{ display: 'flex', alignItems: 'center' }}>
                            {h !== 'Action' && <ArrowDownwardIcon style={{ marginRight: '8px' }} />}
                            <span>{h}</span>
                          </div>
                        </th>
                      )
                    )}
                  </tr>
                </thead>
                <tbody>
                  {pageRows.length === 0 ? (
                    <tr style={{ borderBottom: '1px solid #ddd' }}>
                      <td colSpan={7} style={{ padding: '8px', textAlign: 'center' }}>
                        {isLoading
                          ? 'Loading...'
                          : applied
                            ? 'No Data Available in Table'
                            : 'Select class, section and subject, then press Search'}
                      </td>
                    </tr>
                  ) : (
                    pageRows.map(l => (
                      <tr key={l.id} style={{ borderBottom: '1px solid #ddd', verticalAlign: 'top' }}>
                        {/* Lesson shown once */}
                        <td style={{ padding: '12px 8px', fontWeight: 600 }}>{l.lessonName}</td>

                        {/* All topics of this lesson in one box */}
                        <td style={{ padding: '12px 8px' }}>
                          {l.topic.length === 0 ? (
                            '—'
                          ) : (
                            <Box sx={{ border: '1px solid #ddd', borderRadius: '6px', overflow: 'hidden' }}>
                              {l.topic.map((t, i) => (
                                <Box
                                  key={t.id}
                                  sx={{
                                    padding: '6px 10px',
                                    borderTop: i === 0 ? 'none' : '1px solid #ddd'
                                  }}
                                >
                                  <Typography variant='body2' sx={{ fontWeight: 500 }}>
                                    {i + 1}. {t.topicName}
                                  </Typography>
                                  {t.description?.description && (
                                    <Typography variant='caption' color='text.secondary'>
                                      {t.description.description}
                                    </Typography>
                                  )}
                                </Box>
                              ))}
                            </Box>
                          )}
                        </td>

                        {/* Subject shown once */}
                        <td style={{ padding: '12px 8px' }}>{l.subject.name}</td>
                        <td style={{ padding: '12px 8px' }}>{formatDate(l.completedDate)}</td>
                        <td style={{ padding: '12px 8px' }}>{l.staff?.name ?? '—'}</td>
                        <td style={{ padding: '12px 8px' }}>
                          <Chip
                            size='small'
                            label={getStatusMeta(l.status).label}
                            color={getStatusMeta(l.status).color}
                            variant='tonal'
                          />
                        </td>

                        <td style={{ padding: '8px', whiteSpace: 'nowrap' }}>
                          <IconButton size='small' title='Edit' onClick={() => openEditDialog(l)}>
                            <EditOutlinedIcon fontSize='small' />
                          </IconButton>
                          <IconButton size='small' title='Delete' color='error' onClick={() => setDeleteTarget(l)}>
                            <DeleteOutlineIcon fontSize='small' />
                          </IconButton>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>

          {/* Pagination */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px' }}>
            <Typography variant='body2' style={{ marginLeft: '16px' }}>
              Showing {from} to {to} of {rows.length} entries
            </Typography>
            <div style={{ display: 'flex', alignItems: 'center' }}>
              <Button
                size='small'
                disabled={page <= 1}
                onClick={() => setPage(p => p - 1)}
                style={{ padding: '4px 8px', width: '30px', minWidth: 'auto', border: 'none' }}
              >
                <ArrowBackIcon style={{ transform: 'scale(0.8)' }} />
              </Button>
              <Typography variant='body2'>
                {page} / {totalPages}
              </Typography>
              <Button
                size='small'
                disabled={page >= totalPages}
                onClick={() => setPage(p => p + 1)}
                style={{ padding: '4px 8px', width: '30px', minWidth: 'auto', border: 'none' }}
              >
                <ArrowForwardIcon style={{ transform: 'scale(0.8)' }} />
              </Button>
            </div>
          </div>
        </Card>
      </div>

      {/* ---- Add / Edit Lesson dialog ---- */}
      <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth='md'>
        <DialogTitle>{editingId !== null ? 'Edit Lesson' : 'Add Lesson'}</DialogTitle>
        <DialogContent>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', paddingTop: '8px' }}>
            <div style={{ display: 'flex', gap: '20px' }}>
              <CustomTextField
                select
                fullWidth
                label='CLASS *'
                value={dClassId}
                onChange={e => {
                  setDClassId(Number(e.target.value))
                  setDClassSectionId('')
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
                label='SECTION *'
                value={dClassSectionId}
                disabled={dClassId === ''}
                onChange={e => setDClassSectionId(Number(e.target.value))}
              >
                {sectionsOf(dClassId).map(s => (
                  <MenuItem key={s.classSectionId} value={s.classSectionId}>
                    {s.name}
                  </MenuItem>
                ))}
              </CustomTextField>
              <CustomTextField
                select
                fullWidth
                label='SUBJECT *'
                value={dSubjectId}
                onChange={e => setDSubjectId(Number(e.target.value))}
              >
                {subject.map(s => (
                  <MenuItem key={s.id} value={s.id}>
                    {s.name}
                  </MenuItem>
                ))}
              </CustomTextField>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
              <CustomTextField
                fullWidth
                label='LESSON NAME *'
                value={lessonName}
                onChange={e => setLessonName(e.target.value)}
              />

              {status !== 'INCOMPLETE' && (
                <div style={{ display: 'flex', gap: '20px' }}>
                  <CustomTextField
                    fullWidth
                    type='date'
                    label='COMPLETED DATE'
                    value={completedDate}
                    onChange={e => setCompletedDate(e.target.value)}
                    InputLabelProps={{ shrink: true }}
                  />
                  <CustomTextField
                    select
                    fullWidth
                    label='TEACHER'
                    value={staffId}
                    onChange={e => setStaffId(Number(e.target.value))}
                  >
                    {Staff.map(s => (
                      <MenuItem key={s.id} value={s.id}>
                        {s.name}
                      </MenuItem>
                    ))}
                  </CustomTextField>
                </div>
              )}
              <CustomTextField
                select
                fullWidth
                label='STATUS *'
                value={status}
                onChange={e => setStatus(e.target.value as Status)}
              >
                {STATUS_OPTIONS.map(o => (
                  <MenuItem key={o.value} value={o.value}>
                    {o.label}
                  </MenuItem>
                ))}
              </CustomTextField>
            </div>

            <Typography variant='subtitle1'>Topics</Typography>
            {topics.map((t, i) => (
              <div key={i} style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
                <CustomTextField
                  fullWidth
                  label={`TOPIC ${i + 1}`}
                  value={t.topicName}
                  onChange={e => updateTopic(i, 'topicName', e.target.value)}
                />
                <CustomTextField
                  fullWidth
                  label='DESCRIPTION'
                  value={t.description}
                  onChange={e => updateTopic(i, 'description', e.target.value)}
                />
                <IconButton onClick={() => removeTopic(i)} title='Remove topic' sx={{ mt: 5 }}>
                  <DeleteOutlineIcon />
                </IconButton>
              </div>
            ))}
            <div>
              <Button startIcon={<AddIcon />} onClick={() => setTopics(prev => [...prev, emptyTopic()])}>
                Add Topic
              </Button>
            </div>
          </div>
        </DialogContent>
        <DialogActions sx={{ padding: '16px 24px' }}>
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button variant='contained' onClick={handleSubmit} disabled={isLoading}>
            {editingId !== null ? 'Update' : 'Save'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* ---- Delete confirmation dialog ---- */}
      <Dialog open={deleteTarget !== null} onClose={() => setDeleteTarget(null)}>
        <DialogTitle>Delete Lesson</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to delete <b>{deleteTarget?.lessonName}</b>
            {deleteTarget && deleteTarget.topic.length > 0 ? ` and its ${deleteTarget.topic.length} topic(s)` : ''}?
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={{ padding: '16px 24px' }}>
          <Button onClick={() => setDeleteTarget(null)}>Cancel</Button>
          <Button variant='contained' color='error' onClick={handleConfirmDelete} disabled={isLoading}>
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </>
  )
}

export default TopicOverviewLayout
