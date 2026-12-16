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
import Grid from '@mui/material/Grid'
import MenuItem from '@mui/material/MenuItem'
import { TextField, InputAdornment, Alert, Box } from '@mui/material'
import SearchSharpIcon from '@mui/icons-material/SearchSharp'
import AddSharpIcon from '@mui/icons-material/AddSharp'
import RestartAltIcon from '@mui/icons-material/RestartAlt'
import EditIcon from '@mui/icons-material/Edit'
import SaveIcon from '@mui/icons-material/Save'
import CloseIcon from '@mui/icons-material/Close'
import { Icon } from '@iconify/react/dist/iconify.js'

import CustomTextField from '@/@core/components/mui/TextField'
import { useClassStore } from '@/stores/classStore'
import { useExamSetupStore } from '@/stores/examSetupStore'
import { useStaffStore } from '@/stores/staffStore'
import { useClassRoomStore } from '@/stores/classRoomStore'
import { useMarksRegisterStore } from '@/stores/marksRegisterStore'
import { useStudentStore } from '@/stores/studentStores'
import {
  marksRegisterEntryTypes,
  marksRegisterFilterTypes,
  marksRegisterFormTypes,
  marksRegisterRawTypes,
  marksRegisterStudentTypes
} from '@/types/marksRegister'

const emptyEntryRegisterFormTypes: marksRegisterEntryTypes = {
  marksDistributionId: undefined,
  obtainedMarks: undefined
}
const emptyStudentForm: marksRegisterStudentTypes = {
  studentId: undefined,
  teacherRemarks: '',
  entries: [emptyEntryRegisterFormTypes]
}
const emptyForm: marksRegisterFormTypes = {
  examSetupId: undefined,
  student: [emptyStudentForm]
}

const emptyFilterForm: marksRegisterFilterTypes = {
  classId: undefined,
  classSectionId: undefined,
  examSetupId: undefined
}

/* ---------- helpers ---------- */

// a mark is invalid if it is NaN, negative, or above the max for that marks part
const isInvalidMark = (value: number | undefined, max: number | undefined) =>
  value !== undefined && (Number.isNaN(value) || value < 0 || value > Number(max ?? Infinity))

const MarksRegisterLayout = () => {
  const {
    marksRegister,
    isLoading,
    pagination,
    resetFilters,
    listOfMarksRegister,
    addMarksRegister,
    updateMarksRegister,
    searchMarksRegister
  } = useMarksRegisterStore()
  const partTitles = marksRegister[0]?.marksEntries.map(ob => ob.marksDistribution.examTitle) ?? []

  const { student, listOfStudent } = useStudentStore()
  const { examSetup, listOfExamSetup } = useExamSetupStore()
  const { listOfStaff } = useStaffStore()
  const { listOfClassRoom } = useClassRoomStore()
  const { classes, listOfClass } = useClassStore()

  const { page, limit, total } = pagination

  /* ---------- state ---------- */
  const [search, setSearch] = useState('')
  const [isSearched, setIsSearched] = useState<boolean>(false)
  const [isAddMarks, setIsAddMarks] = useState<boolean>(false)
  const [isEditing, setIsEditing] = useState<boolean>(false) // true = bulk edit of already-saved marks
  const [searchResults, setSearchResults] = useState<marksRegisterRawTypes[] | null>(null)
  const searchRef = useRef(searchMarksRegister)
  searchRef.current = searchMarksRegister

  const [form, setForm] = useState<marksRegisterFormTypes>(emptyForm)
  const [filters, setFilter] = useState<marksRegisterFilterTypes>(emptyFilterForm)
  const [submitted, setSubmitted] = useState(false)

  // Initial load
  useEffect(() => {
    listOfMarksRegister(1, limit)
    listOfExamSetup(1, 100)
    listOfStaff()
    listOfClassRoom()
    listOfClass()
    listOfStudent()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [listOfExamSetup, listOfClass, listOfClassRoom, listOfMarksRegister, listOfStaff, listOfStudent])

  /* ---------- derived data ---------- */
  const sections = classes?.find(c => c.id === Number(filters.classId))?.sections ?? []
  const examSetupFiltered = filters.classSectionId
    ? (examSetup?.filter(es => es.classSectionId === Number(filters.classSectionId)) ?? [])
    : []

  // marks parts (table columns): always taken from the selected exam
  const distribution = examSetupFiltered.find(es => es.id === filters.examSetupId)?.marksDistribution ?? []

  // saved registers of the selected exam (these are the rows for bulk edit)
  const rowsForExam = marksRegister.filter(r => r.examSetupId === filters.examSetupId)

  // rows shown in the form: every saved student when editing, the whole section when adding
  const studentInClassSection = (student ?? []).filter(s => s.classSectionId === Number(filters.classSectionId))
  const studentRows = isEditing ? rowsForExam.map(r => r.student) : studentInClassSection

  // add mode: one blank row per student, one entry per marks part
  useEffect(() => {
    if (isAddMarks && !isEditing && filters.examSetupId) {
      setForm({
        examSetupId: filters.examSetupId,
        student: studentInClassSection.map(s => ({
          studentId: s.id,
          teacherRemarks: '',
          entries: distribution.map(d => ({ marksDistributionId: d.id, obtainedMarks: undefined }))
        }))
      })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAddMarks, isEditing, filters.examSetupId, filters.classSectionId, student?.length, distribution.length])

  // Debounced search
  useEffect(() => {
    const q = search.trim()

    if (!q) {
      if (searchResults !== null) {
        setSearchResults(null)
        listOfMarksRegister(1, limit)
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
    await listOfMarksRegister(1, Math.max(total, 10), filters)
    setIsSearched(true)
    setIsAddMarks(false)
    setIsEditing(false)
  }

  const handleAddMarksButton = () => {
    setIsSearched(false)
    setIsAddMarks(true)
    setIsEditing(false)
    setSubmitted(false)
    setForm(emptyForm)
  }

  const handleReset = async () => {
    await resetFilters()
    setFilter(emptyFilterForm)
    setIsSearched(false)
    setIsAddMarks(false)
    setIsEditing(false)
    setSubmitted(false)
    setForm(emptyForm)
  }

  /* ---------- add / edit handlers ---------- */

  // bulk edit: load ALL saved students of the selected exam into one form
  const openEditAll = () => {
    setIsEditing(true)
    setIsSearched(false) // hide the list
    setIsAddMarks(true) // show the form
    setSubmitted(false)
    setForm({
      examSetupId: filters.examSetupId,
      student: rowsForExam.map(r => ({
        studentId: r.studentId,
        teacherRemarks: r.teacherRemarks,
        entries: distribution.map(d => ({
          marksDistributionId: d.id,
          obtainedMarks: r.marksEntries.find(me => me.marksDistribution.id === d.id)
            ? Number(r.marksEntries.find(me => me.marksDistribution.id === d.id)?.obtainedMarks)
            : undefined
        }))
      }))
    })
  }

  const handleMarkChange = (si: number, di: number, value: string) =>
    setForm(prev => ({
      ...prev,
      student: prev.student.map((s, i) =>
        i === si
          ? {
              ...s,
              entries: s.entries.map((e, j) =>
                j === di ? { ...e, obtainedMarks: value === '' ? undefined : Number(value) } : e
              )
            }
          : s
      )
    }))

  const handleRemarkChange = (si: number, value: string) =>
    setForm(prev => ({
      ...prev,
      student: prev.student.map((s, i) => (i === si ? { ...s, teacherRemarks: value } : s))
    }))

  const hasErrors = form.student.some(s =>
    s.entries.some((e, j) => isInvalidMark(e.obtainedMarks, distribution[j]?.examMarks))
  )

  const closeAddMarks = () => {
    setIsAddMarks(false)
    setIsEditing(false)
    setForm(emptyForm)
    setSubmitted(false)
  }

  const handleSaveMarks = async () => {
    setSubmitted(true)

    // only students with at least one mark entered, and only their entered marks
    const students = form.student
      .map(s => ({ ...s, entries: s.entries.filter(e => e.obtainedMarks !== undefined) }))
      .filter(s => s.entries.length > 0)

    if (form.examSetupId && !hasErrors && students.length > 0) {
      const payload: marksRegisterFormTypes = { examSetupId: form.examSetupId, student: students }

      // ONE request for all students, for both add and update
      if (isEditing) await updateMarksRegister(payload)
      else await addMarksRegister(payload)

      closeAddMarks()
      await listOfMarksRegister(1, limit, filters)
      setIsSearched(true)
    }
  }

  return (
    <>
      {/* Header + breadcrumb */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
        <Typography variant='h6' component='h3'>
          Marks Register
        </Typography>
        <nav>
          <Typography variant='body1' component='div' style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <Link href='#'>Dashboard</Link>
            <span>|</span>
            <Link href='#'>Examination</Link>
            <span>|</span>
            <Link href='#'>Register Marks</Link>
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
            <Button variant='contained' startIcon={<AddSharpIcon />} onClick={handleAddMarksButton}>
              ADD Marks
            </Button>
          </div>

          <Grid container spacing={4} sx={{ mt: 1 }}>
            <Grid item xs={12} md={4}>
              <CustomTextField
                select
                fullWidth
                label='CLASS'
                value={filters.classId ?? ''}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  setFilter({ ...filters, classId: Number(e.target.value) })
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
                value={filters.classSectionId ?? ''}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  setFilter({ ...filters, classSectionId: Number(e.target.value) })
                }
                disabled={!sections}
                SelectProps={{ displayEmpty: true }}
              >
                <MenuItem value=''>Select section</MenuItem>
                {sections.map(sec => (
                  <MenuItem key={sec.id} value={sec.classSectionId}>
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
                value={filters.examSetupId ?? ''}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  setFilter({ ...filters, examSetupId: Number(e.target.value) })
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
            <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
              <Button
                variant='contained'
                startIcon={<EditIcon />}
                onClick={openEditAll}
                disabled={!filters.examSetupId || rowsForExam.length === 0}
              >
                EDIT MARKS
              </Button>
            </Box>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
              <Typography variant='h6' component='h3' style={{ flex: 1 }}>
                Marks Register List
              </Typography>

              {/* bulk edit: all students of the selected exam at once */}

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
                    <TableCell>STUDENT NAME</TableCell>
                    <TableCell>EMIS NO</TableCell>
                    <TableCell>ROLL NO.</TableCell>
                    <TableCell>CLASS(SECTION)</TableCell>
                    {partTitles.map(title => (
                      <TableCell key={title}> {title}</TableCell>
                    ))}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {isSearched && isLoading ? (
                    <TableRow>
                      <TableCell colSpan={10} align='center'>
                        <CircularProgress size={24} />
                      </TableCell>
                    </TableRow>
                  ) : isSearched && marksRegister.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={10} align='center'>
                        {'No data available.'}
                      </TableCell>
                    </TableRow>
                  ) : (
                    marksRegister.map((row, index) => (
                      <TableRow key={row.id}>
                        <TableCell>{index + 1}</TableCell>
                        <TableCell>{row.student.name ?? '-'}</TableCell>
                        <TableCell>{row.student.IEMISNumber ?? '-'}</TableCell>
                        <TableCell>{row.student.rollNumber ?? '-'}</TableCell>
                        <TableCell>
                          {row.examSetup.classSection.class.name ?? '-'}-
                          {row.examSetup.classSection.section.name ?? '-'}
                        </TableCell>
                        {row.marksEntries.map(m => (
                          <TableCell key={m.id}>{m.obtainedMarks}</TableCell>
                        ))}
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
            onPageChange={(event, newPage) => listOfMarksRegister(newPage + 1, limit, filters)}
            onRowsPerPageChange={event => {
              const newLimit = parseInt(event.target.value, 10)
              listOfMarksRegister(1, newLimit, filters)
            }}
          />
        </Card>
      )}

      {/* ---------- Add / Edit Marks Register ---------- */}
      {isAddMarks && (
        <Card className='mt-4'>
          <CardContent>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: 8
              }}
            >
              <Typography variant='h6' component='h4'>
                {isEditing ? 'Edit Marks Register' : 'Add Marks Register'}
              </Typography>
            </div>

            {!filters.examSetupId ? (
              <Alert severity='info' sx={{ mt: 3 }}>
                Select Class, Section and Exam above to enter marks.
              </Alert>
            ) : distribution.length === 0 ? (
              <Alert severity='warning' sx={{ mt: 3 }}>
                No marks distribution is set up for this exam.
              </Alert>
            ) : studentRows.length === 0 ? (
              <Alert severity='warning' sx={{ mt: 3 }}>
                No students found for this exam.
              </Alert>
            ) : (
              <div style={{ marginTop: 20, overflowX: 'auto' }}>
                <Table size='small'>
                  <TableHead>
                    <TableRow sx={{ backgroundColor: 'action.hover' }}>
                      <TableCell>SL</TableCell>
                      <TableCell>STUDENT NAME</TableCell>
                      <TableCell>EMIS NO</TableCell>
                      <TableCell>ROLL NO.</TableCell>
                      {distribution.map(d => (
                        <TableCell key={d.id}>
                          {d.examTitle} ({d.examMarks})
                        </TableCell>
                      ))}
                      <TableCell>REMARKS</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {studentRows.map((s, si) => (
                      <TableRow key={s.id}>
                        <TableCell>{si + 1}</TableCell>
                        <TableCell>{s.name}</TableCell>
                        <TableCell>{s.IEMISNumber}</TableCell>
                        <TableCell>{s.rollNumber}</TableCell>

                        {/* one input per marks part */}
                        {distribution.map((d, di) => (
                          <TableCell key={d.id} sx={{ minWidth: 110 }}>
                            <TextField
                              type='number'
                              size='small'
                              value={form.student[si]?.entries[di]?.obtainedMarks ?? ''}
                              onChange={e => handleMarkChange(si, di, e.target.value)}
                              error={isInvalidMark(form.student[si]?.entries[di]?.obtainedMarks, d.examMarks)}
                              helperText={
                                isInvalidMark(form.student[si]?.entries[di]?.obtainedMarks, d.examMarks)
                                  ? `0 - ${d.examMarks}`
                                  : ''
                              }
                              inputProps={{ min: 0, max: d.examMarks, step: 'any' }}
                            />
                          </TableCell>
                        ))}

                        <TableCell sx={{ minWidth: 200 }}>
                          <TextField
                            size='small'
                            fullWidth
                            placeholder='Teacher remarks'
                            value={form.student[si]?.teacherRemarks ?? ''}
                            onChange={e => handleRemarkChange(si, e.target.value)}
                          />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}

            {submitted && hasErrors && (
              <Alert severity='error' sx={{ mt: 3 }}>
                Some marks are outside the allowed range. Please fix them before saving.
              </Alert>
            )}

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 24 }}>
              <Button variant='outlined' color='secondary' startIcon={<CloseIcon />} onClick={closeAddMarks}>
                CANCEL
              </Button>
              <Button
                variant='contained'
                startIcon={isLoading ? <CircularProgress size={16} color='inherit' /> : <SaveIcon />}
                onClick={handleSaveMarks}
                disabled={isLoading || form.student.length === 0}
              >
                {isEditing ? 'UPDATE' : 'SAVE'}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </>
  )
}

export default MarksRegisterLayout
