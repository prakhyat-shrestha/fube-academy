'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'

import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Button from '@mui/material/Button'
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
import Checkbox from '@mui/material/Checkbox'
import { TextField, InputAdornment } from '@mui/material'
import CheckSharpIcon from '@mui/icons-material/CheckSharp'
import SearchSharpIcon from '@mui/icons-material/SearchSharp'
import AddSharpIcon from '@mui/icons-material/AddSharp'
import RestartAltIcon from '@mui/icons-material/RestartAlt'
import DeleteIcon from '@mui/icons-material/Delete'

import CustomTextField from '@/@core/components/mui/TextField'
import { examAttendanceTypes } from '@/types/examAttendance'
import { useExamAttendanceStore } from '@/stores/examAttendanceStore'
import { useClassStore } from '@/stores/classStore'
import { useExamSetupStore } from '@/stores/examSetupStore'
import { useStudentStore } from '@/stores/studentStores' // ASSUMPTION: adjust to your real student store
import { errorMessage } from '@/views/errorHandling/error'

interface CriteriaTypes {
  classId: number | ''
  classSectionId: number | ''
  examSetupId: number | ''
}

const emptyCriteria: CriteriaTypes = { classId: '', classSectionId: '', examSetupId: '' }

const ExamAttendanceLayout = () => {
  const {
    examAttendance,
    isLoading,
    pagination,
    listOfExamAttendance,
    addExamAttendance,
    updateExamAttendance,
    deleteExamAttendance,
    searchExamAttendance,
    resetFilters
  } = useExamAttendanceStore()

  const { classes, listOfClass } = useClassStore()
  const { examSetup, listOfExamSetup } = useExamSetupStore()
  // ASSUMPTION: store exposes `student` (array) and `listOfStudent`
  const { student: students, listOfStudent } = useStudentStore()

  const { page, limit, total } = pagination

  const [criteria, setCriteria] = useState<CriteriaTypes>(emptyCriteria)
  const [isSearched, setIsSearched] = useState(false)

  // local attendance edits on the list: studentId -> present?
  const [edits, setEdits] = useState<Record<number, boolean>>({})

  // text search
  const [search, setSearch] = useState('')
  const [isTextSearching, setIsTextSearching] = useState(false)
  const searchRef = useRef(searchExamAttendance)
  searchRef.current = searchExamAttendance

  // create dialog
  const [dialogOpen, setDialogOpen] = useState(false)
  const [createAttendance, setCreateAttendance] = useState<Record<number, boolean>>({})

  /* ---------- initial load ---------- */
  useEffect(() => {
    listOfClass()
    listOfExamSetup(1, 100)
    listOfStudent()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  /* ---------- derived data ---------- */
  const sections = classes?.find(c => c.id === Number(criteria.classId))?.sections ?? []

  const examSetupFiltered = (examSetup ?? []).filter(es => es.classSectionId === Number(criteria.classSectionId))

  // students of the selected class section (ASSUMPTION: student has classSectionId)
  const sectionStudents = (students ?? []).filter(s => s.classSectionId === Number(criteria.classSectionId))

  const examLabel = (es: (typeof examSetupFiltered)[number]) => `${es.examType.examName} - ${es.subject.name}`

  const isPresent = (row: examAttendanceTypes) => edits[row.studentId] ?? row.attendance
  const hasChanges = examAttendance.some(r => edits[r.studentId] !== undefined && edits[r.studentId] !== r.attendance)

  /* ---------- debounced text search ---------- */
  useEffect(() => {
    if (!isSearched) return
    const q = search.trim()

    if (!q) {
      if (isTextSearching) {
        setIsTextSearching(false)
        listOfExamAttendance(1, limit, { examSetupId: Number(criteria.examSetupId) })
      }
      return
    }

    const t = setTimeout(async () => {
      setIsTextSearching(true)
      await searchRef.current(q, Number(criteria.examSetupId))
    }, 400)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search])

  /* ---------- criteria handlers ---------- */
  const handleSearch = async () => {
    if (criteria.examSetupId === '') {
      errorMessage('Please select class, section and exam.')
      return
    }
    setSearch('')
    setIsTextSearching(false)
    setEdits({})
    await listOfExamAttendance(1, limit, { examSetupId: Number(criteria.examSetupId) })
    setIsSearched(true)
  }

  const handleReset = async () => {
    await resetFilters()
    setCriteria(emptyCriteria)
    setEdits({})
    setSearch('')
    setIsSearched(false)
  }

  /* ---------- list actions ---------- */
  const handleUpdate = async () => {
    await updateExamAttendance({
      examSetupId: Number(criteria.examSetupId),
      studentId: examAttendance.map(r => r.studentId),
      attendance: examAttendance.map(r => isPresent(r))
    })
    setEdits({})
  }

  const handleDelete = async (row: examAttendanceTypes) => {
    if (!window.confirm(`Delete attendance of "${row.student?.name}"?`)) return
    await deleteExamAttendance(row.id)
  }

  /* ---------- create dialog ---------- */
  const openCreate = () => {
    if (criteria.examSetupId === '') {
      errorMessage('Please select class, section and exam first.')
      return
    }
    // everyone present by default
    setCreateAttendance(Object.fromEntries(sectionStudents.map(s => [s.id, true])))
    setDialogOpen(true)
  }

  const closeDialog = () => {
    setDialogOpen(false)
    setCreateAttendance({})
  }

  const handleCreate = async () => {
    await addExamAttendance({
      examSetupId: Number(criteria.examSetupId),
      studentId: sectionStudents.map(s => s.id),
      attendance: sectionStudents.map(s => createAttendance[s.id] ?? true)
    })
    closeDialog()
    setIsSearched(true)
  }

  return (
    <>
      {/* Header + breadcrumb */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
        <Typography variant='h6' component='h3'>
          Exam Attendance
        </Typography>
        <nav>
          <Typography variant='body1' component='div' style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <Link href='#'>Dashboard</Link>
            <span>|</span>
            <Link href='#'>Examination</Link>
            <span>|</span>
            <Link href='#'>Exam Attendance</Link>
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
            <Button variant='contained' startIcon={<AddSharpIcon />} onClick={openCreate}>
              ATTENDANCE CREATE
            </Button>
          </div>

          <Grid container spacing={4} sx={{ mt: 1 }}>
            <Grid item xs={12} md={4}>
              <CustomTextField
                select
                fullWidth
                label='CLASS'
                value={criteria.classId}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  setCriteria({
                    classId: e.target.value === '' ? '' : Number(e.target.value),
                    classSectionId: '',
                    examSetupId: ''
                  })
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
                value={criteria.classSectionId}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  setCriteria({
                    ...criteria,
                    classSectionId: e.target.value === '' ? '' : Number(e.target.value),
                    examSetupId: ''
                  })
                }
                disabled={!sections.length}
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
                value={criteria.examSetupId}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  setCriteria({ ...criteria, examSetupId: e.target.value === '' ? '' : Number(e.target.value) })
                }
                disabled={!examSetupFiltered.length}
                SelectProps={{ displayEmpty: true }}
              >
                <MenuItem value=''>Select exam</MenuItem>
                {examSetupFiltered.map(es => (
                  <MenuItem key={es.id} value={es.id}>
                    {examLabel(es)}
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
                Exam Attendance List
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

              <Button
                variant='contained'
                onClick={handleUpdate}
                disabled={isLoading || !hasChanges}
                startIcon={<CheckSharpIcon />}
              >
                UPDATE ATTENDANCE
              </Button>
            </div>

            <div style={{ marginTop: 20, overflowX: 'auto' }}>
              <Table size='small'>
                <TableHead>
                  <TableRow sx={{ backgroundColor: 'action.hover' }}>
                    <TableCell>SL</TableCell>
                    <TableCell>Roll No</TableCell>
                    <TableCell>IEMIS Number</TableCell>
                    <TableCell>Student</TableCell>
                    <TableCell>Exam</TableCell>
                    <TableCell>Class</TableCell>
                    <TableCell>Section</TableCell>
                    <TableCell>Subject</TableCell>
                    <TableCell align='center'>Present</TableCell>
                    <TableCell align='right'>Action</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {isLoading ? (
                    <TableRow>
                      <TableCell colSpan={10} align='center'>
                        <CircularProgress size={24} />
                      </TableCell>
                    </TableRow>
                  ) : examAttendance.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={10} align='center'>
                        No data available.
                      </TableCell>
                    </TableRow>
                  ) : (
                    examAttendance.map((row, index) => (
                      <TableRow key={row.id}>
                        <TableCell>{index + 1}</TableCell>
                        <TableCell>{row.student?.rollNumber ?? '-'}</TableCell>
                        <TableCell>{row.student?.IEMISNumber ?? '-'}</TableCell>
                        <TableCell>{row.student?.name ?? '-'}</TableCell>
                        <TableCell>{row.examSetup?.examType?.examName ?? '-'}</TableCell>
                        <TableCell>{row.examSetup?.classSection?.class?.name ?? '-'}</TableCell>
                        <TableCell>{row.examSetup?.classSection?.section?.name ?? '-'}</TableCell>
                        <TableCell>{row.examSetup?.subject?.name ?? '-'}</TableCell>
                        <TableCell align='center'>
                          <Checkbox
                            checked={isPresent(row)}
                            onChange={e => setEdits(prev => ({ ...prev, [row.studentId]: e.target.checked }))}
                          />
                        </TableCell>
                        <TableCell align='right'>
                          <IconButton size='small' color='error' title='Delete' onClick={() => handleDelete(row)}>
                            <DeleteIcon fontSize='small' />
                          </IconButton>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>

          <TablePagination
            rowsPerPageOptions={[10, 25, 50, 100]}
            component='div'
            count={total}
            rowsPerPage={limit}
            page={page - 1}
            onPageChange={(_, newPage) =>
              listOfExamAttendance(newPage + 1, limit, { examSetupId: Number(criteria.examSetupId) })
            }
            onRowsPerPageChange={event =>
              listOfExamAttendance(1, parseInt(event.target.value, 10), { examSetupId: Number(criteria.examSetupId) })
            }
          />
        </Card>
      )}

      {/* ---------- Create dialog ---------- */}
      <Dialog open={dialogOpen} onClose={closeDialog} fullWidth maxWidth='md'>
        <DialogTitle>
          Create Exam Attendance
          {criteria.examSetupId !== '' &&
            (() => {
              const es = examSetupFiltered.find(e => e.id === criteria.examSetupId)
              return es ? ` - ${examLabel(es)}` : ''
            })()}
        </DialogTitle>
        <DialogContent>
          <Table size='small' sx={{ mt: 2 }}>
            <TableHead>
              <TableRow sx={{ backgroundColor: 'action.hover' }}>
                <TableCell>SL</TableCell>
                <TableCell>Roll No</TableCell>
                <TableCell>Student</TableCell>
                <TableCell align='center'>Present</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {sectionStudents.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} align='center'>
                    No students found for this section.
                  </TableCell>
                </TableRow>
              ) : (
                sectionStudents.map((s, i) => (
                  <TableRow key={s.id}>
                    <TableCell>{i + 1}</TableCell>
                    <TableCell>{s.rollNumber ?? '-'}</TableCell>
                    <TableCell>{s.name}</TableCell>
                    <TableCell align='center'>
                      <Checkbox
                        checked={createAttendance[s.id] ?? true}
                        onChange={e => setCreateAttendance(prev => ({ ...prev, [s.id]: e.target.checked }))}
                      />
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </DialogContent>
        <DialogActions sx={{ px: 6, pb: 5 }}>
          <Button variant='outlined' color='secondary' onClick={closeDialog}>
            CANCEL
          </Button>
          <Button variant='contained' onClick={handleCreate} disabled={isLoading || !sectionStudents.length}>
            {isLoading ? (
              <CircularProgress size={18} sx={{ mr: 1 }} color='inherit' />
            ) : (
              <CheckSharpIcon sx={{ mr: 1 }} />
            )}
            SAVE
          </Button>
        </DialogActions>
      </Dialog>
    </>
  )
}

export default ExamAttendanceLayout
