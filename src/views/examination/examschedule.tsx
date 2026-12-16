'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'

import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Button from '@mui/material/Button'
import ButtonGroup from '@mui/material/ButtonGroup'
import Typography from '@mui/material/Typography'
import Table from '@mui/material/Table'
import TableHead from '@mui/material/TableHead'
import TableBody from '@mui/material/TableBody'
import TableRow from '@mui/material/TableRow'
import TableCell from '@mui/material/TableCell'
import TablePagination from '@mui/material/TablePagination'
import CircularProgress from '@mui/material/CircularProgress'
import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import Grid from '@mui/material/Grid'
import IconButton from '@mui/material/IconButton'
import MenuItem from '@mui/material/MenuItem'
import { TextField, InputAdornment } from '@mui/material'
import CheckSharpIcon from '@mui/icons-material/CheckSharp'
import SearchSharpIcon from '@mui/icons-material/SearchSharp'
import AddSharpIcon from '@mui/icons-material/AddSharp'
import RestartAltIcon from '@mui/icons-material/RestartAlt'
import EditIcon from '@mui/icons-material/Edit'
import DeleteIcon from '@mui/icons-material/Delete'
import { Icon } from '@iconify/react/dist/iconify.js'

import CustomTextField from '@/@core/components/mui/TextField'
import { examScheduleFilterTypes, examScheduleFormTypes, examScheduleTypes } from '@/types/examSchedule'
import { useExamScheduleStore } from '@/stores/examScheduleStore'
import { useClassStore } from '@/stores/classStore'
import { useExamSetupStore } from '@/stores/examSetupStore'
import { useStaffStore } from '@/stores/staffStore'
import { useClassRoomStore } from '@/stores/classRoomStore'

const emptyForm: examScheduleFormTypes = {
  examSetupId: undefined,
  staffId: undefined,
  classRoomId: undefined,
  date: '',
  startTime: '',
  endTime: ''
}

const emptyFilterForm: examScheduleFilterTypes = {
  classId: '',
  classSectionId: '',
  examSetupId: undefined
}
/* ---------- helpers ---------- */

const toDateInput = (value?: string) => (value ? value.slice(0, 10) : '')

const toTimeInput = (value?: string) => {
  if (!value) return ''
  return value.includes('T') ? value.split('T')[1].slice(0, 5) : value.slice(0, 5)
}

const ExamScheduleLayout = () => {
  const {
    examSchedule,
    isLoading,
    pagination,
    resetFilters,
    listOfExamSchedule,
    addExamSchedule,
    updateExamSchedule,
    deleteExamSchedule,
    searchExamSchedule
  } = useExamScheduleStore()

  const { examSetup, listOfExamSetup } = useExamSetupStore()
  const { Staff, listOfStaff } = useStaffStore()
  const { classRoom, listOfClassRoom } = useClassRoomStore()
  const { classes, listOfClass } = useClassStore()

  const { page, limit, total } = pagination

  /* ---------- text search ---------- */
  const [search, setSearch] = useState('')
  const [isSearched, setIsSearched] = useState<boolean>(false)
  const [searchResults, setSearchResults] = useState<examScheduleTypes[] | null>(null)
  const searchRef = useRef(searchExamSchedule)
  searchRef.current = searchExamSchedule

  /* ---------- add / edit dialog ---------- */
  const [dialogOpen, setDialogOpen] = useState(false)

  const [form, setForm] = useState<examScheduleFormTypes>(emptyForm)
  const [filtered, setFilter] = useState<examScheduleFilterTypes>(emptyFilterForm)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [submitted, setSubmitted] = useState(false)

  // Initial load
  useEffect(() => {
    listOfExamSchedule(1, limit)
    listOfExamSetup(1, 100)
    listOfStaff()
    listOfClassRoom()
    listOfClass()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [listOfExamSetup, listOfClass, listOfClassRoom, listOfExamSchedule, listOfStaff])

  const sections = classes?.find(c => c.id === Number(filtered.classId))?.sections || []
  const examSetupFiltered = examSetup?.filter(es => es.classSectionId === Number(filtered.classSectionId))
  console.log('exam setup filtered', examSetupFiltered)
  console.log('exam setup ', examSetup)
  // Debounced search
  useEffect(() => {
    const q = search.trim()

    if (!q) {
      if (searchResults !== null) {
        setSearchResults(null)
        listOfExamSchedule(1, limit)
      }
      return
    }

    const t = setTimeout(async () => {
      const data = await searchRef.current(q)
      setSearchResults(data ?? [])
    }, 400)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search])

  /* ---------- criteria handlers ---------- */
  const handleSearch = async () => {
    // load everything so criteria can be applied on the client
    await listOfExamSchedule(1, Math.max(total, 10), filtered)
    setIsSearched(true)
  }

  const handleReset = async () => {
    await resetFilters()
    setFilter(emptyFilterForm)
    setIsSearched(false)
  }

  /* ---------- dialog handlers ---------- */
  const openAdd = () => {
    setEditingId(null)
    setForm(emptyForm)
    setFilter(emptyFilterForm)
    setSubmitted(false)
    setDialogOpen(true)
  }

  const openEdit = (row: examScheduleTypes) => {
    setEditingId(row.id)
    setForm({
      examSetupId: row.examSetupId,
      staffId: row.staff?.id ?? row.staffId,
      classRoomId: row.classRoom?.id ?? row.classRoomId,
      date: toDateInput(row.date),
      startTime: toTimeInput(row.startTime),
      endTime: toTimeInput(row.endTime)
    })
    setSubmitted(false)
    setDialogOpen(true)
  }
  const closeDialog = () => {
    setDialogOpen(false)
    setEditingId(null)
    setForm(emptyForm)
    setSubmitted(false)
    setFilter(emptyFilterForm)
  }
  const timeError = form.startTime !== '' && form.endTime !== '' && form.endTime <= form.startTime

  const handleSave = async () => {
    setSubmitted(true)

    const payload = {
      examSetupId: form.examSetupId,
      staffId: form.staffId,
      classRoomId: form.classRoomId,
      date: form.date,
      startTime: form.startTime,
      endTime: form.endTime
    } as examScheduleFormTypes

    if (editingId) await updateExamSchedule(editingId, payload)
    else await addExamSchedule(payload)

    closeDialog()
  }

  const handleDelete = async (row: examScheduleTypes) => {
    const label = `${row.examSetup?.examType?.examName ?? 'exam'} - ${row.examSetup?.subject?.name ?? ''}`
    if (!window.confirm(`Delete schedule for "${label}"?`)) return
    await deleteExamSchedule(row.id)
  }

  // const numberValue = (e: React.ChangeEvent<HTMLInputElement>): Id =>
  //   e.target.value === '' ? '' : Number(e.target.value)

  return (
    <>
      {/* Header + breadcrumb */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
        <Typography variant='h6' component='h3'>
          Exam Schedule
        </Typography>
        <nav>
          <Typography variant='body1' component='div' style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <Link href='#'>Dashboard</Link>
            <span>|</span>
            <Link href='#'>Examination</Link>
            <span>|</span>
            <Link href='#'>Exam Schedule</Link>
          </Typography>
        </nav>
      </div>

      {/* ---------- Select criteria card ---------- */}
      <Card className='mt-4'>
        <CardContent>
          <div
            style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}
          >
            <Typography variant='h6' component='h4'>
              Select Criteria
            </Typography>
            <Button variant='contained' startIcon={<AddSharpIcon />} onClick={openAdd}>
              ADD EXAM SCHEDULE
            </Button>
          </div>

          <Grid container spacing={4} sx={{ mt: 1 }}>
            <Grid item xs={12} md={4}>
              <CustomTextField
                select
                fullWidth
                label='CLASS'
                value={filtered.classId ?? ''}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  setFilter({ ...filtered, classId: Number(e.target.value) })
                }
                SelectProps={{ displayEmpty: true }}
              >
                <MenuItem value=''>Select class</MenuItem>
                {(classes ?? []).map(cls => (
                  <MenuItem key={cls.id} value={cls.id}>
                    {cls.name}
                  </MenuItem>
                ))}
              </CustomTextField>
            </Grid>
            <Grid item xs={12} md={4}>
              <CustomTextField
                select
                fullWidth
                label='SECTION'
                value={filtered.classSectionId ?? ''}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  setFilter({ ...filtered, classSectionId: Number(e.target.value) })
                }
                disabled={!sections}
                SelectProps={{ displayEmpty: true }}
              >
                <MenuItem value=''>Select section</MenuItem>
                {sections.map(sec => (
                  <MenuItem key={sec.id} value={sec.id}>
                    {sec.name}
                  </MenuItem>
                ))}
              </CustomTextField>
            </Grid>
            <Grid item xs={12} md={4}>
              <CustomTextField
                select
                fullWidth
                label='EXAM'
                value={filtered.examSetupId ?? ''}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  setFilter({ ...filtered, examSetupId: Number(e.target.value) })
                }
                SelectProps={{ displayEmpty: true }}
                disabled={!examSetupFiltered}
              >
                <MenuItem value=''>Select exam</MenuItem>
                {(examSetupFiltered ?? []).map(es => (
                  <MenuItem key={es.id} value={es.id}>
                    {es.examType.examName}-{es.classSection.class.name}-{es.classSection.section.name ?? '-'}-
                    {es.subject.name ?? '-'}
                  </MenuItem>
                ))}
              </CustomTextField>
            </Grid>
          </Grid>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 24 }}>
            <Button variant='outlined' color='secondary' startIcon={<RestartAltIcon />} onClick={handleReset}>
              RESET
            </Button>
            <Button variant='contained' startIcon={<SearchSharpIcon />} onClick={handleSearch} disabled={isLoading}>
              SEARCH
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* ---------- List card ---------- */}
      {isSearched && (
        <Card className='mt-4'>
          <CardContent>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
              <Typography variant='h6' component='h3' style={{ flex: 1 }}>
                Exam Schedule List
              </Typography>

              <TextField
                variant='standard'
                placeholder='SEARCH'
                value={search}
                onChange={e => setSearch(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position='start'>
                      <SearchSharpIcon />
                    </InputAdornment>
                  )
                }}
              />

              <ButtonGroup
                variant='outlined'
                aria-label='Table actions'
                sx={{
                  '& .MuiButton-root': {
                    fontSize: '1.2rem',
                    padding: '4px 8px',
                    backgroundColor: 'transparent',
                    borderColor: 'currentColor',
                    color: 'currentColor',
                    boxShadow: 'none',
                    '&:hover': { backgroundColor: 'action.hover', borderColor: 'currentColor' }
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
                <Button title='Column visibility'>
                  <Icon icon='mdi:table' style={{ fontSize: '1.3rem' }} />
                </Button>
              </ButtonGroup>
            </div>

            {/* Table */}
            <div style={{ marginTop: 20, overflowX: 'auto' }}>
              <Table size='small'>
                <TableHead>
                  <TableRow sx={{ backgroundColor: 'action.hover' }}>
                    <TableCell>SL</TableCell>
                    <TableCell>Exam</TableCell>
                    <TableCell>Class</TableCell>
                    <TableCell>Section</TableCell>
                    <TableCell>Subject</TableCell>
                    <TableCell>Date</TableCell>
                    <TableCell>Start Time</TableCell>
                    <TableCell>End Time</TableCell>
                    <TableCell>Teacher</TableCell>
                    <TableCell>Room</TableCell>
                    <TableCell align='right'>Action</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {isSearched && isLoading ? (
                    <TableRow>
                      <TableCell colSpan={11} align='center'>
                        <CircularProgress size={24} />
                      </TableCell>
                    </TableRow>
                  ) : isSearched && examSchedule.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={11} align='center'>
                        {'No data available.'}
                      </TableCell>
                    </TableRow>
                  ) : (
                    examSchedule.map((row, index) => (
                      <TableRow key={row.id}>
                        <TableCell>{index + 1}</TableCell>
                        <TableCell>{row.examSetup?.examType?.examName ?? '-'}</TableCell>
                        <TableCell>{row.examSetup?.classSection?.class?.name ?? '-'}</TableCell>
                        <TableCell>{row.examSetup?.classSection?.section?.name ?? '-'}</TableCell>
                        <TableCell>{row.examSetup?.subject?.name ?? '-'}</TableCell>
                        <TableCell>{toDateInput(row.date) || '-'}</TableCell>
                        <TableCell>{toTimeInput(row.startTime) || '-'}</TableCell>
                        <TableCell>{toTimeInput(row.endTime) || '-'}</TableCell>
                        <TableCell>{row.staff.name}</TableCell>
                        <TableCell>{row.classRoom.roomNumber}</TableCell>
                        <TableCell align='right'>
                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 4 }}>
                            <IconButton size='small' color='primary' title='Edit' onClick={() => openEdit(row)}>
                              <EditIcon fontSize='small' />
                            </IconButton>
                            <IconButton size='small' color='error' title='Delete' onClick={() => handleDelete(row)}>
                              <DeleteIcon fontSize='small' />
                            </IconButton>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>

          {/* Pagination: local when criteria are applied, server-side otherwise, hidden while text-searching */}
          {
            <TablePagination
              rowsPerPageOptions={[10, 25, 50, 100]}
              component='div'
              count={total}
              rowsPerPage={limit}
              page={page - 1}
              onPageChange={(event, newPage) => listOfExamSchedule(newPage + 1, limit, filtered)}
              onRowsPerPageChange={event => {
                const newLimit = parseInt(event.target.value, 10)
                listOfExamSchedule(1, newLimit, filtered)
              }}
            />
          }
        </Card>
      )}

      {/* ---------- Add / Edit dialog ---------- */}
      <Dialog open={dialogOpen} onClose={closeDialog} fullWidth maxWidth='md'>
        <DialogTitle>{editingId ? 'Edit Exam Schedule' : 'Add Exam Schedule'}</DialogTitle>
        <DialogContent>
          <Grid container spacing={3} sx={{ mt: 0 }}>
            <Grid item xs={12} sm={6} md={3}>
              <CustomTextField
                select
                required
                fullWidth
                label='CLASS'
                value={filtered.classId ?? ''}
                onChange={e => setFilter({ ...filtered, classId: Number(e.target.value) })}
                SelectProps={{ displayEmpty: true }}
              >
                <MenuItem value=''>Select class</MenuItem>
                {classes?.map(cls => (
                  <MenuItem key={cls.id} value={cls.id}>
                    {cls.name}
                  </MenuItem>
                ))}
              </CustomTextField>
            </Grid>

            <Grid item xs={12} sm={6} md={3}>
              <CustomTextField
                select
                required
                fullWidth
                label='SECTION'
                value={filtered.classSectionId ?? ''}
                disabled={!sections}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  setFilter(prev => ({ ...prev, classSectionId: Number(e.target.value) }))
                }
                SelectProps={{ displayEmpty: true }}
              >
                <MenuItem value='' disabled>
                  Select section
                </MenuItem>
                {sections.map(sec => (
                  <MenuItem key={sec.id} value={sec.id}>
                    {sec.name}
                  </MenuItem>
                ))}
              </CustomTextField>
            </Grid>

            <Grid item xs={12} sm={6} md={3}>
              <CustomTextField
                select
                required
                fullWidth
                label='EXAM'
                value={form.examSetupId ?? undefined}
                disabled={!examSetupFiltered}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  setForm(prev => ({ ...prev, examSetupId: Number(e.target.value) }))
                }
                SelectProps={{ displayEmpty: true }}
              >
                <MenuItem value='' disabled>
                  Select exam
                </MenuItem>
                {(examSetupFiltered ?? []).map(es => (
                  <MenuItem key={es.id} value={es.id}>
                    {es.classSection.class.name}-{es.classSection.section.name}-{es.subject.name}
                  </MenuItem>
                ))}
              </CustomTextField>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <CustomTextField
                select
                required
                fullWidth
                label='Invigilator'
                value={form.staffId ?? undefined}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  setForm(prev => ({ ...prev, staffId: Number(e.target.value) }))
                }
                SelectProps={{ displayEmpty: true }}
              >
                <MenuItem value='' disabled>
                  Select Staff
                </MenuItem>
                {Staff.map(s => (
                  <MenuItem key={s.id} value={s.id}>
                    {s.name}
                  </MenuItem>
                ))}
              </CustomTextField>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <CustomTextField
                select
                required
                fullWidth
                label='ROOM'
                value={form.classRoomId ?? undefined}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  setForm(prev => ({ ...prev, classRoomId: Number(e.target.value) }))
                }
                SelectProps={{ displayEmpty: true }}
              >
                <MenuItem value='' disabled>
                  Select room
                </MenuItem>
                {classRoom.map(c => (
                  <MenuItem key={c.id} value={c.id}>
                    {c.roomNumber}
                  </MenuItem>
                ))}
              </CustomTextField>
            </Grid>

            <Grid item xs={12} sm={6} md={3}>
              <CustomTextField
                required
                fullWidth
                type='date'
                label='DATE'
                value={form.date}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  setForm(prev => ({ ...prev, date: e.target.value }))
                }
                error={submitted && !form.date}
                helperText={submitted && !form.date ? 'Select a date' : ''}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>

            <Grid item xs={12} sm={6} md={3}>
              <CustomTextField
                required
                fullWidth
                type='time'
                label='START TIME'
                value={form.startTime}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  setForm(prev => ({ ...prev, startTime: e.target.value }))
                }
                error={submitted && !form.startTime}
                helperText={submitted && !form.startTime ? 'Select start time' : ''}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>

            <Grid item xs={12} sm={6} md={3}>
              <CustomTextField
                required
                fullWidth
                type='time'
                label='END TIME'
                value={form.endTime}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  setForm(prev => ({ ...prev, endTime: e.target.value }))
                }
                error={(submitted && !form.endTime) || timeError}
                helperText={
                  timeError ? 'End time must be after start time' : submitted && !form.endTime ? 'Select end time' : ''
                }
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ px: 6, pb: 5 }}>
          <Button variant='outlined' color='secondary' onClick={closeDialog}>
            CANCEL
          </Button>
          <Button variant='contained' onClick={handleSave} disabled={isLoading}>
            {isLoading ? (
              <CircularProgress size={18} sx={{ mr: 1 }} color='inherit' />
            ) : (
              <CheckSharpIcon sx={{ mr: 1 }} />
            )}
            {editingId ? 'UPDATE' : 'SAVE'}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  )
}

export default ExamScheduleLayout
