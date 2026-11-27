'use client'
import { useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import { Typography, MenuItem, TextField, InputAdornment, Chip, Box, LinearProgress } from '@mui/material'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Button from '@mui/material/Button'
import ButtonGroup from '@mui/material/ButtonGroup'
import CustomTextField from '@core/components/mui/TextField'
import SearchSharpIcon from '@mui/icons-material/SearchSharp'
import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward'
import ArrowBackIcon from '@mui/icons-material/ArrowBack'
import ArrowForwardIcon from '@mui/icons-material/ArrowForward'
import { Icon } from '@iconify/react/dist/iconify.js'

import { useStaffStore } from '@/stores/staffStore'
import { useClassStore } from '@/stores/classStore' // assumed path/name
import { useSubjectStore } from '@/stores/subjectStore' // assumed path/name
import { useLessonStore } from '@/stores/lessonStore'
import { lessonTypes } from '@/types/lesson'
import { errorMessage } from '@/views/errorHandling/error'

const ROWS_PER_PAGE = 10

const thStyle = (extra: React.CSSProperties = {}): React.CSSProperties => ({
  padding: '8px',
  textAlign: 'left',
  backgroundColor: 'lightgray',
  ...extra
})

type LessonStatus = 'COMPLETED' | 'PARTIAL_COMPLETED' | 'INCOMPLETE'

const LESSON_STATUS_META: Record<LessonStatus, { label: string; color: 'success' | 'info' | 'warning' }> = {
  COMPLETED: { label: 'Completed', color: 'success' },
  PARTIAL_COMPLETED: { label: 'Partial Completed', color: 'info' },
  INCOMPLETE: { label: 'Incomplete', color: 'warning' }
}

const doneCount = (l: lessonTypes) => l.topic.filter(t => t.status === 'COMPLETED').length

// derived from the topics, nothing is stored on the lesson
const getLessonStatus = (l: lessonTypes): LessonStatus => {
  const done = doneCount(l)
  if (l.topic.length === 0 || done === 0) return 'INCOMPLETE'
  return done === l.topic.length ? 'COMPLETED' : 'PARTIAL_COMPLETED'
}

const getProgress = (l: lessonTypes) => (l.topic.length === 0 ? 0 : Math.round((doneCount(l) / l.topic.length) * 100))

// latest completed date among the topics
const getLastCompletedDate = (l: lessonTypes): string | null =>
  l.topic
    .map(t => t.completedDate)
    .filter((d): d is string => !!d)
    .sort()
    .pop() ?? null

// timeZone UTC so '2026-11-11T00:00:00.000Z' never shifts to the previous day
const formatDate = (d: string | null) => (d ? new Date(d).toLocaleDateString('en-GB', { timeZone: 'UTC' }) : '—')

const LessonPlanOverviewLayout = () => {
  const textFieldRef = useRef<HTMLInputElement>(null)

  const { classes, listOfClass } = useClassStore()
  const { subject, listOfSubject } = useSubjectStore()
  const { Staff, listOfStaff } = useStaffStore()
  const { lesson, isLoading, listOfLesson } = useLessonStore()

  // ---------- Filters ----------
  const [staffId, setStaffId] = useState<number | ''>('')
  const [classId, setClassId] = useState<number | ''>('')
  const [classSectionId, setClassSectionId] = useState<number | ''>('')
  const [subjectId, setSubjectId] = useState<number | ''>('')
  const [applied, setApplied] = useState<{ staffId: number; classSectionId: number; subjectId: number } | null>(null)
  const [quickSearch, setQuickSearch] = useState('')
  const [page, setPage] = useState(1)

  useEffect(() => {
    listOfClass()
    listOfSubject()
    listOfStaff()
    listOfLesson()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const sectionsOf = (id: number | '') => classes?.find(c => c.id === id)?.sections ?? []

  // ---------- Search ----------
  const handleSearch = () => {
    if (staffId === '' || classId === '' || classSectionId === '' || subjectId === '') {
      errorMessage('Please select teacher, class, section and subject.')
      return
    }
    setApplied({ staffId, classSectionId, subjectId })
    setQuickSearch('')
    setPage(1)
  }

  // lessons that match the applied filters
  const filtered = useMemo(() => {
    if (!applied) return []
    return lesson.filter(
      l =>
        l.staffId === applied.staffId &&
        l.classSectionId === applied.classSectionId &&
        l.subjectId === applied.subjectId
    )
  }, [lesson, applied])

  // summary cards use the filtered lessons (not the quick search)
  const summary = useMemo(() => {
    const totalTopics = filtered.reduce((n, l) => n + l.topic.length, 0)
    const doneTopics = filtered.reduce((n, l) => n + doneCount(l), 0)

    return {
      lessons: filtered.length,
      completed: filtered.filter(l => getLessonStatus(l) === 'COMPLETED').length,
      partial: filtered.filter(l => getLessonStatus(l) === 'PARTIAL_COMPLETED').length,
      incomplete: filtered.filter(l => getLessonStatus(l) === 'INCOMPLETE').length,
      totalTopics,
      doneTopics,
      percent: totalTopics === 0 ? 0 : Math.round((doneTopics / totalTopics) * 100)
    }
  }, [filtered])

  const rows = useMemo(() => {
    const q = quickSearch.trim().toLowerCase()
    if (!q) return filtered

    return filtered.filter(
      l =>
        l.lessonName.toLowerCase().includes(q) ||
        LESSON_STATUS_META[getLessonStatus(l)].label.toLowerCase().includes(q) ||
        l.topic.some(t => t.topicName.toLowerCase().includes(q) || (t.description ?? '').toLowerCase().includes(q))
    )
  }, [filtered, quickSearch])

  const totalPages = Math.max(Math.ceil(rows.length / ROWS_PER_PAGE), 1)
  const pageRows = rows.slice((page - 1) * ROWS_PER_PAGE, page * ROWS_PER_PAGE)
  const from = rows.length === 0 ? 0 : (page - 1) * ROWS_PER_PAGE + 1
  const to = Math.min(page * ROWS_PER_PAGE, rows.length)

  // ---------- Quick search placeholder behaviour ----------
  const handleFocus = () => {
    if (textFieldRef.current) textFieldRef.current.placeholder = ''
  }
  const handleBlur = () => {
    if (textFieldRef.current && textFieldRef.current.value === '') textFieldRef.current.placeholder = 'QUICK SEARCH'
  }

  const summaryCards: { label: string; value: string | number; color: string }[] = [
    { label: 'Total Lessons', value: summary.lessons, color: 'text.primary' },
    { label: 'Completed', value: summary.completed, color: 'success.main' },
    { label: 'Partial Completed', value: summary.partial, color: 'info.main' },
    { label: 'Incomplete', value: summary.incomplete, color: 'warning.main' },
    {
      label: 'Topics Done',
      value: `${summary.doneTopics}/${summary.totalTopics} (${summary.percent}%)`,
      color: 'text.primary'
    }
  ]

  return (
    <>
      <div className='flex'>
        <Typography variant='h6' component='h3'>
          Lesson Plan Overview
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
            <Link href='#'>Lesson Plan Overview</Link>
          </Typography>
        </nav>
      </div>

      {/* ---- Filter section ---- */}
      <div className='lessonPlanOverView mt-4' style={{ flex: 1 }}>
        <Card sx={{ width: '100%' }}>
          <CardContent>
            <div className='container' style={{ display: 'flex', gap: '40px' }}>
              <CustomTextField
                select
                fullWidth
                label='TEACHER *'
                value={staffId}
                onChange={e => setStaffId(Number(e.target.value))}
              >
                {Staff.map(s => (
                  <MenuItem key={s.id} value={s.id}>
                    {s.name}
                  </MenuItem>
                ))}
              </CustomTextField>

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

            <div
              className='container mt-6'
              style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'flex-end' }}
            >
              <Button variant='contained' startIcon={<SearchSharpIcon />} onClick={handleSearch}>
                SEARCH
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* ---- Summary cards (after search) ---- */}
      {applied && (
        <div className='mt-7' style={{ display: 'flex', gap: '20px' }}>
          {summaryCards.map(c => (
            <Card key={c.label} sx={{ flex: 1 }}>
              <CardContent>
                <Typography variant='body2' color='text.secondary'>
                  {c.label}
                </Typography>
                <Typography variant='h5' sx={{ color: c.color, fontWeight: 600 }}>
                  {c.value}
                </Typography>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* ---- Table section ---- */}
      <div className='lessonPlanOverViewList mt-7' style={{ flex: 1 }}>
        <Card sx={{ width: '100%' }}>
          <CardContent>
            <div style={{ display: 'flex', alignItems: 'center' }}>
              <Typography variant='h6' component='h3' style={{ flex: 1, marginRight: '16%' }}>
                Lesson Plan Overview List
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
                    {['Lesson', 'Topics', 'Progress', 'Last Completed', 'Status'].map((h, i, arr) => (
                      <th
                        key={h}
                        style={thStyle({
                          borderRadius: i === 0 ? '5px 0 0 5px' : i === arr.length - 1 ? '0 5px 5px 0' : undefined
                        })}
                      >
                        <div style={{ display: 'flex', alignItems: 'center' }}>
                          <ArrowDownwardIcon style={{ marginRight: '8px' }} />
                          <span>{h}</span>
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {pageRows.length === 0 ? (
                    <tr style={{ borderBottom: '1px solid #ddd' }}>
                      <td colSpan={5} style={{ padding: '8px', textAlign: 'center' }}>
                        {isLoading
                          ? 'Loading...'
                          : applied
                            ? 'No Data Available in Table'
                            : 'Select teacher, class, section and subject, then press Search'}
                      </td>
                    </tr>
                  ) : (
                    pageRows.map(l => {
                      const status = getLessonStatus(l)

                      return (
                        <tr key={l.id} style={{ borderBottom: '1px solid #ddd', verticalAlign: 'top' }}>
                          <td style={{ padding: '12px 8px', fontWeight: 600 }}>{l.lessonName}</td>

                          {/* topics with their own status */}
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
                                      display: 'flex',
                                      alignItems: 'center',
                                      gap: '8px',
                                      borderTop: i === 0 ? 'none' : '1px solid #ddd'
                                    }}
                                  >
                                    <Typography variant='body2' sx={{ flex: 1 }}>
                                      {i + 1}. {t.topicName}
                                    </Typography>
                                    <Chip
                                      size='small'
                                      label={t.status === 'COMPLETED' ? 'Completed' : 'Incomplete'}
                                      color={t.status === 'COMPLETED' ? 'success' : 'warning'}
                                      variant='tonal'
                                    />
                                  </Box>
                                ))}
                              </Box>
                            )}
                          </td>

                          {/* progress */}
                          <td style={{ padding: '12px 8px', minWidth: '160px' }}>
                            <LinearProgress
                              variant='determinate'
                              value={getProgress(l)}
                              color={LESSON_STATUS_META[status].color}
                              sx={{ height: 8, borderRadius: 4 }}
                            />
                            <Typography variant='caption' color='text.secondary'>
                              {doneCount(l)}/{l.topic.length} topics ({getProgress(l)}%)
                            </Typography>
                          </td>

                          <td style={{ padding: '12px 8px' }}>{formatDate(getLastCompletedDate(l))}</td>

                          <td style={{ padding: '12px 8px' }}>
                            <Chip
                              size='small'
                              label={LESSON_STATUS_META[status].label}
                              color={LESSON_STATUS_META[status].color}
                              variant='tonal'
                            />
                          </td>
                        </tr>
                      )
                    })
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
    </>
  )
}

export default LessonPlanOverviewLayout
