'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'

import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import CardActions from '@mui/material/CardActions'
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
import Checkbox from '@mui/material/Checkbox'
import Chip from '@mui/material/Chip'
import Divider from '@mui/material/Divider'
import IconButton from '@mui/material/IconButton'
import ListItemText from '@mui/material/ListItemText'
import MenuItem from '@mui/material/MenuItem'
import { TextField, InputAdornment } from '@mui/material'
import CheckSharpIcon from '@mui/icons-material/CheckSharp'
import SearchSharpIcon from '@mui/icons-material/SearchSharp'
import AddIcon from '@mui/icons-material/Add'
import EditIcon from '@mui/icons-material/Edit'
import DeleteIcon from '@mui/icons-material/Delete'
import { Icon } from '@iconify/react/dist/iconify.js'

import CustomTextField from '@/@core/components/mui/TextField'
import { examSetupFormTypes, examSetupTypes } from '@/types/examSetup'
import { useExamSetupStore } from '@/stores/examSetupStore'
import { useExamTypeStore } from '@/stores/examTypeStore'
// ASSUMED stores - adjust names/paths to your project:
//   useSubjectStore: { subject: { id: number; name: string }[]; listOfSubject: () => Promise<void> }
//   useClassStore:   { classes: { id: number; name: string }[]; listOfClass: () => Promise<void> }
import { useSubjectStore } from '@/stores/subjectStore'
import { useClassStore } from '@/stores/classStore'

type ExamSystem = 'SINGLE_EXAM' | 'MULTI_EXAM'

type DistributionRow = { key: number; title: string; mark: string }

type FormState = {
  examSystem: ExamSystem | ''
  examTypeId: number[]
  classId: number | ''
  subjectId: number[]
  totalMarksPerSub: string
}

const emptyForm: FormState = {
  examSystem: '',
  examTypeId: [],
  classId: '',
  subjectId: [],
  totalMarksPerSub: ''
}

const examSystemLabel: Record<ExamSystem, string> = {
  SINGLE_EXAM: 'Single Exam',
  MULTI_EXAM: 'Multi Exam'
}

let rowKey = 0
const newRow = (title = '', mark = ''): DistributionRow => ({ key: ++rowKey, title, mark })

const ExamSetupLayout = () => {
  const {
    examSetup,
    isLoading,
    pagination,
    filters,
    listOfExamSetup,
    addExamSetup,
    updateExamSetup,
    deleteExamSetup,
    searchExamSetup
  } = useExamSetupStore()

  const { examType, listOfExamType } = useExamTypeStore()
  const { subject, listOfSubject } = useSubjectStore()
  const { classes, listOfClass } = useClassStore()

  const { page, limit, total } = pagination

  const [form, setForm] = useState<FormState>(emptyForm)
  const [rows, setRows] = useState<DistributionRow[]>([newRow()])
  const [editingId, setEditingId] = useState<number | null>(null)
  const [submitted, setSubmitted] = useState(false)

  const [search, setSearch] = useState('')
  const [searchResults, setSearchResults] = useState<examSetupTypes[] | null>(null)

  const searchRef = useRef(searchExamSetup)
  searchRef.current = searchExamSetup

  // Initial load
  useEffect(() => {
    listOfExamSetup(1, limit)
    listOfExamType(1, 100)
    listOfSubject()
    listOfClass()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Debounced search
  useEffect(() => {
    const q = search.trim()

    if (!q) {
      // search cleared -> restore the normal paginated list
      if (searchResults !== null) {
        setSearchResults(null)
        listOfExamSetup(1, limit)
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

  const list = searchResults ?? examSetup
  const isSearching = searchResults !== null
  const isMulti = form.examSystem === 'MULTI_EXAM'

  /* ---------- derived values / validation ---------- */
  const examMark = Number(form.totalMarksPerSub)
  const distributionTotal = rows.reduce((sum, r) => sum + (Number(r.mark) || 0), 0)

  const errors = {
    examSystem: submitted && form.examSystem === '',
    examTypeId: submitted && form.examTypeId.length === 0,
    classId: submitted && form.classId === '',
    subjectId: submitted && form.subjectId.length === 0,
    totalMarksPerSub: submitted && (form.totalMarksPerSub === '' || Number.isNaN(examMark) || examMark <= 0),
    rows: submitted && isMulti && rows.some(r => !r.title.trim() || r.mark === '' || Number(r.mark) < 0),
    total: submitted && isMulti && distributionTotal !== examMark
  }

  const hasErrors = Object.values(errors).some(Boolean)

  /* ---------- form handlers ---------- */
  const resetForm = () => {
    setForm(emptyForm)
    setRows([newRow()])
    setEditingId(null)
    setSubmitted(false)
  }

  const updateRow = (key: number, field: 'title' | 'mark', value: string) =>
    setRows(prev => prev.map(r => (r.key === key ? { ...r, [field]: value } : r)))

  const addRow = () => setRows(prev => [...prev, newRow()])

  const removeRow = (key: number) => setRows(prev => (prev.length > 1 ? prev.filter(r => r.key !== key) : prev))

  const handleSave = async () => {
    setSubmitted(true)

    // validate with fresh values (state `errors` is computed from the render before setSubmitted)
    const invalid =
      form.examSystem === '' ||
      form.examTypeId.length === 0 ||
      form.classId === '' ||
      form.subjectId.length === 0 ||
      form.totalMarksPerSub === '' ||
      Number.isNaN(examMark) ||
      examMark <= 0 ||
      (isMulti &&
        (rows.some(r => !r.title.trim() || r.mark === '' || Number(r.mark) < 0) || distributionTotal !== examMark))

    if (invalid) return

    const payload = {
      examSystem: form.examSystem as ExamSystem,
      examTypeId: form.examTypeId,
      classId: form.classId as number,
      subjectId: form.subjectId,
      totalMarksPerSub: examMark,
      ...(isMulti && {
        examTitle: rows.map(r => r.title.trim()),
        examMarks: rows.map(r => Number(r.mark))
      })
    } as examSetupFormTypes

    if (editingId) await updateExamSetup(editingId, payload)
    else await addExamSetup(payload)

    resetForm()
  }

  /* ---------- row actions ---------- */
  const handleEdit = (row: examSetupTypes) => {
    setEditingId(row.id)
    setForm({
      examSystem: row.examSystem,
      examTypeId: [row.examTypeId],
      classId: row.classSection?.class?.id ?? '',
      subjectId: [row.subjectId],
      totalMarksPerSub: String(row.totalMarksPerSub ?? '')
    })
    setRows(
      row.marksDistribution?.length
        ? row.marksDistribution.map(d => newRow(d.examTitle, String(d.examMarks)))
        : [newRow()]
    )
    setSubmitted(false)
  }

  const handleDelete = async (row: examSetupTypes) => {
    if (!window.confirm(`Delete exam setup for "${row.examType?.examName}" - ${row.subject?.name}?`)) return
    await deleteExamSetup(row.id)
    if (editingId === row.id) resetForm()
  }

  return (
    <>
      {/* Header + breadcrumb */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
        <Typography variant='h6' component='h3'>
          Exam Setup
        </Typography>
        <nav>
          <Typography variant='body1' component='div' style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <Link href='#'>Dashboard</Link>
            <span>|</span>
            <Link href='#'>Examination</Link>
            <span>|</span>
            <Link href='#'>Exam Setup</Link>
          </Typography>
        </nav>
      </div>

      <div style={{ display: 'flex', gap: 24, alignItems: 'flex-start', flexWrap: 'wrap' }} className='mt-4'>
        {/* ---------- Add / Edit card ---------- */}
        <Card sx={{ width: 340, flexShrink: 0 }}>
          <CardContent>
            <Typography variant='h6' component='h3'>
              {editingId ? 'Edit Exam' : 'Add Exam'}
            </Typography>

            {/* Exam system */}
            <CustomTextField
              select
              required
              fullWidth
              label='EXAM SYSTEM'
              value={form.examSystem}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                setForm(prev => ({ ...prev, examSystem: e.target.value as ExamSystem }))
              }
              error={errors.examSystem}
              helperText={errors.examSystem ? 'Select an exam system' : ''}
              SelectProps={{ displayEmpty: true }}
              style={{ marginTop: 20 }}
            >
              <MenuItem value='' disabled>
                Select exam system
              </MenuItem>
              <MenuItem value='SINGLE_EXAM'>{examSystemLabel.SINGLE_EXAM}</MenuItem>
              <MenuItem value='MULTI_EXAM'>{examSystemLabel.MULTI_EXAM}</MenuItem>
            </CustomTextField>

            {/* Exam type (multi) */}
            <CustomTextField
              select
              required
              fullWidth
              label='EXAM TYPE'
              value={form.examTypeId}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                setForm(prev => ({ ...prev, examTypeId: e.target.value as unknown as number[] }))
              }
              error={errors.examTypeId}
              helperText={errors.examTypeId ? 'Select at least one exam type' : ''}
              SelectProps={{
                multiple: true,
                displayEmpty: true,
                renderValue: selected => {
                  const ids = selected as number[]
                  if (ids.length === 0) return 'Select exam type'
                  return (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                      {ids.map(id => (
                        <Chip key={id} size='small' label={examType.find(t => t.id === id)?.examName ?? id} />
                      ))}
                    </div>
                  )
                }
              }}
              style={{ marginTop: 20 }}
            >
              {examType.map(t => (
                <MenuItem key={t.id} value={t.id}>
                  <Checkbox checked={form.examTypeId.includes(t.id)} />
                  <ListItemText primary={t.examName} />
                </MenuItem>
              ))}
            </CustomTextField>

            {/* Class */}
            <CustomTextField
              select
              required
              fullWidth
              label='CLASS'
              value={form.classId}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                setForm(prev => ({ ...prev, classId: e.target.value === '' ? '' : Number(e.target.value) }))
              }
              error={errors.classId}
              helperText={errors.classId ? 'Select a class' : ''}
              SelectProps={{ displayEmpty: true }}
              style={{ marginTop: 20 }}
            >
              <MenuItem value='' disabled>
                Select class
              </MenuItem>
              {classes?.map(c => (
                <MenuItem key={c.id} value={c.id}>
                  {c.name}
                </MenuItem>
              ))}
            </CustomTextField>

            {/* Subject (multi) */}
            <CustomTextField
              select
              required
              fullWidth
              label='SUBJECT'
              value={form.subjectId}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                setForm(prev => ({ ...prev, subjectId: e.target.value as unknown as number[] }))
              }
              error={errors.subjectId}
              helperText={errors.subjectId ? 'Select at least one subject' : ''}
              SelectProps={{
                multiple: true,
                displayEmpty: true,
                renderValue: selected => {
                  const ids = selected as number[]
                  if (ids.length === 0) return 'Select subject'
                  return (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                      {ids.map(id => (
                        <Chip key={id} size='small' label={subject.find(s => s.id === id)?.name ?? id} />
                      ))}
                    </div>
                  )
                }
              }}
              style={{ marginTop: 20 }}
            >
              {subject.map(s => (
                <MenuItem key={s.id} value={s.id}>
                  <Checkbox checked={form.subjectId.includes(s.id)} />
                  <ListItemText primary={s.name} />
                </MenuItem>
              ))}
            </CustomTextField>

            {/* Exam mark */}
            <CustomTextField
              required
              fullWidth
              type='number'
              label='EXAM MARK'
              value={form.totalMarksPerSub}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                setForm(prev => ({ ...prev, totalMarksPerSub: e.target.value }))
              }
              error={errors.totalMarksPerSub}
              helperText={errors.totalMarksPerSub ? 'Enter a valid exam mark' : ''}
              inputProps={{ min: 0 }}
              style={{ marginTop: 20 }}
            />

            {/* Mark distributions (multi exam only) */}
            {isMulti && (
              <div style={{ marginTop: 20 }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Typography variant='subtitle1' component='span' sx={{ fontWeight: 700 }}>
                    Add Mark Distributions
                  </Typography>
                  <IconButton color='primary' size='small' onClick={addRow} title='Add distribution'>
                    <AddIcon />
                  </IconButton>
                </div>

                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr 90px 40px',
                    gap: 8,
                    marginTop: 16,
                    alignItems: 'center'
                  }}
                >
                  <Typography variant='caption' sx={{ fontWeight: 700 }}>
                    EXAM TITLE
                  </Typography>
                  <Typography variant='caption' sx={{ fontWeight: 700 }}>
                    EXAM MARK
                  </Typography>
                  <Typography variant='caption' sx={{ fontWeight: 700 }} align='center'>
                    ACTION
                  </Typography>
                </div>
                <Divider sx={{ mt: 1, mb: 2 }} />

                {rows.map(r => (
                  <div
                    key={r.key}
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '1fr 90px 40px',
                      gap: 8,
                      alignItems: 'center',
                      marginBottom: 12
                    }}
                  >
                    <CustomTextField
                      value={r.title}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) => updateRow(r.key, 'title', e.target.value)}
                      error={submitted && !r.title.trim()}
                    />
                    <CustomTextField
                      type='number'
                      value={r.mark}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) => updateRow(r.key, 'mark', e.target.value)}
                      error={submitted && (r.mark === '' || Number(r.mark) < 0)}
                      inputProps={{ min: 0 }}
                    />
                    <IconButton
                      color='error'
                      size='small'
                      title='Remove'
                      disabled={rows.length === 1}
                      onClick={() => removeRow(r.key)}
                    >
                      <DeleteIcon fontSize='small' />
                    </IconButton>
                  </div>
                ))}

                <Divider sx={{ mb: 2 }} />

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
                  <Typography variant='h6' component='h3'>
                    Total
                  </Typography>
                  <CustomTextField
                    value={distributionTotal}
                    InputProps={{ readOnly: true }}
                    error={errors.total}
                    helperText={errors.total ? 'Total must equal the exam mark' : ''}
                    style={{ width: '60%' }}
                  />
                </div>
              </div>
            )}
          </CardContent>

          <CardActions style={{ justifyContent: 'center', gap: 8, paddingBottom: 16 }}>
            <Button variant='contained' onClick={handleSave} disabled={isLoading}>
              {isLoading ? (
                <CircularProgress size={18} sx={{ mr: 1 }} color='inherit' />
              ) : (
                <CheckSharpIcon sx={{ mr: 1 }} />
              )}
              {editingId ? 'UPDATE' : 'SAVE'}
            </Button>
            {editingId && (
              <Button variant='outlined' color='secondary' onClick={resetForm}>
                CANCEL
              </Button>
            )}
          </CardActions>
        </Card>

        {/* ---------- List card ---------- */}
        <Card sx={{ flex: 1, minWidth: 320 }}>
          <CardContent>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
              <Typography variant='h6' component='h3' style={{ flex: 1 }}>
                Exam List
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
                    <TableCell>Exam Title</TableCell>
                    <TableCell>Exam System</TableCell>
                    <TableCell>Class</TableCell>
                    <TableCell>Section</TableCell>
                    <TableCell>Subject</TableCell>
                    <TableCell>Total Mark</TableCell>
                    <TableCell>Mark Distribution</TableCell>
                    <TableCell align='right'>Action</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {isLoading && list.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={9} align='center'>
                        <CircularProgress size={24} />
                      </TableCell>
                    </TableRow>
                  ) : list.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={9} align='center'>
                        {isSearching ? 'No exam setup matches your search.' : 'No data available.'}
                      </TableCell>
                    </TableRow>
                  ) : (
                    list.map((row, index) => (
                      <TableRow key={row.id} hover selected={row.id === editingId}>
                        <TableCell>{isSearching ? index + 1 : (page - 1) * limit + index + 1}</TableCell>
                        <TableCell>{row.examType?.examName ?? '-'}</TableCell>
                        <TableCell>{examSystemLabel[row.examSystem] ?? row.examSystem}</TableCell>
                        <TableCell>{row.classSection?.class?.name ?? '-'}</TableCell>
                        <TableCell>{row.classSection?.section?.name ?? '-'}</TableCell>
                        <TableCell>{row.subject?.name ?? '-'}</TableCell>
                        <TableCell>{row.totalMarksPerSub}</TableCell>
                        <TableCell>
                          {row.marksDistribution?.length ? (
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                              {row.marksDistribution.map(d => (
                                <Chip
                                  key={d.id}
                                  size='small'
                                  variant='outlined'
                                  label={`${d.examTitle}: ${d.examMarks}`}
                                />
                              ))}
                            </div>
                          ) : (
                            '-'
                          )}
                        </TableCell>
                        <TableCell align='right'>
                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 4 }}>
                            <IconButton size='small' color='primary' title='Edit' onClick={() => handleEdit(row)}>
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

          {/* Pagination (hidden while showing search results) */}
          {!isSearching && (
            <TablePagination
              rowsPerPageOptions={[10, 25, 50, 100]}
              component='div'
              count={total}
              rowsPerPage={limit}
              page={page - 1}
              onPageChange={(event, newPage) => {
                listOfExamSetup(newPage + 1, limit, filters)
              }}
              onRowsPerPageChange={event => {
                const newLimit = parseInt(event.target.value, 10)
                listOfExamSetup(1, newLimit, filters)
              }}
            />
          )}
        </Card>
      </div>
    </>
  )
}

export default ExamSetupLayout
