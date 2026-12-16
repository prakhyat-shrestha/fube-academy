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
import FormControlLabel from '@mui/material/FormControlLabel'
import IconButton from '@mui/material/IconButton'
import { TextField, InputAdornment, Radio, RadioGroup } from '@mui/material'
import CheckSharpIcon from '@mui/icons-material/CheckSharp'
import SearchSharpIcon from '@mui/icons-material/SearchSharp'
import AddSharpIcon from '@mui/icons-material/AddSharp'
import SettingsIcon from '@mui/icons-material/Settings'
import EditIcon from '@mui/icons-material/Edit'
import DeleteIcon from '@mui/icons-material/Delete'
import { Icon } from '@iconify/react/dist/iconify.js'

import CustomTextField from '@/@core/components/mui/TextField'
import { examTypeFormTypes, examTypeTypes } from '@/types/examType'
import { useExamTypeStore } from '@/stores/examTypeStore'

type FormState = {
  examName: string
  averagePassingExamination: boolean
  averageMark: string
}

const emptyForm: FormState = { examName: '', averagePassingExamination: false, averageMark: '' }

const ExamTypeLayout = () => {
  const {
    examType,
    isLoading,
    pagination,
    filters,
    listOfExamType,
    addExamType,
    updateExamType,
    deleteExamType,
    searchExamType
  } = useExamTypeStore()

  const { page, limit, total } = pagination

  const [form, setForm] = useState<FormState>(emptyForm)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [submitted, setSubmitted] = useState(false)

  const [search, setSearch] = useState('')
  const [searchResults, setSearchResults] = useState<examTypeTypes[] | null>(null)

  const searchRef = useRef(searchExamType)
  searchRef.current = searchExamType

  // Initial load
  useEffect(() => {
    listOfExamType(1, limit)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Debounced search
  useEffect(() => {
    const q = search.trim()

    if (!q) {
      // search cleared -> restore the normal paginated list
      if (searchResults !== null) {
        setSearchResults(null)
        listOfExamType(1, limit)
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

  const rows = searchResults ?? examType
  const isSearching = searchResults !== null

  /* ---------- validation ---------- */
  const nameError = submitted && !form.examName.trim()
  const markInvalid =
    form.averagePassingExamination &&
    (form.averageMark === '' || Number.isNaN(Number(form.averageMark)) || Number(form.averageMark) < 0)
  const markError = submitted && markInvalid

  /* ---------- form handlers ---------- */
  const resetForm = () => {
    setForm(emptyForm)
    setEditingId(null)
    setSubmitted(false)
  }

  const handleSave = async () => {
    setSubmitted(true)
    if (!form.examName.trim() || markInvalid) return

    const payload = {
      examName: form.examName.trim(),
      averagePassingExamination: form.averagePassingExamination,
      averageMark: form.averagePassingExamination ? Number(form.averageMark) : 0
    } as examTypeFormTypes

    if (editingId) await updateExamType(editingId, payload)
    else await addExamType(payload)

    resetForm()
  }

  /* ---------- row actions ---------- */
  const handleEdit = (row: examTypeTypes) => {
    setEditingId(row.id)
    setForm({
      examName: row.examName,
      averagePassingExamination: row.averagePassingExamination,
      averageMark: row.averagePassingExamination ? String(row.averageMark ?? '') : ''
    })
    setSubmitted(false)
  }

  const handleDelete = async (row: examTypeTypes) => {
    if (!window.confirm(`Delete "${row.examName}"?`)) return
    await deleteExamType(row.id)
    if (editingId === row.id) resetForm()
  }

  return (
    <>
      {/* Header + breadcrumb */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
        <Typography variant='h6' component='h3'>
          Exam Type
        </Typography>
        <nav>
          <Typography variant='body1' component='div' style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <Link href='#'>Dashboard</Link>
            <span>|</span>
            <Link href='#'>Examination</Link>
            <span>|</span>
            <Link href='#'>Exam Type</Link>
          </Typography>
        </nav>
      </div>

      <div style={{ display: 'flex', gap: 24, alignItems: 'flex-start', flexWrap: 'wrap' }} className='mt-4'>
        {/* ---------- Add / Edit card ---------- */}
        <Card sx={{ width: 300, flexShrink: 0 }}>
          <CardContent>
            <Typography variant='h6' component='h3'>
              {editingId ? 'Edit Exam Type' : 'Add Exam Type'}
            </Typography>

            <CustomTextField
              required
              fullWidth
              label='NAME'
              value={form.examName}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                setForm(prev => ({ ...prev, examName: e.target.value }))
              }
              error={nameError}
              helperText={nameError ? 'Name is required' : ''}
              style={{ marginTop: 20 }}
            />

            <div style={{ marginTop: 16 }}>
              <Typography variant='body1' component='div'>
                Average Passing Examination
              </Typography>
              <RadioGroup
                row
                name='averagePassingExamination'
                value={form.averagePassingExamination ? 'yes' : 'no'}
                onChange={e => {
                  const isYes = e.target.value === 'yes'
                  setForm(prev => ({
                    ...prev,
                    averagePassingExamination: isYes,
                    averageMark: isYes ? prev.averageMark : ''
                  }))
                }}
              >
                <FormControlLabel value='yes' control={<Radio />} label='Yes' />
                <FormControlLabel value='no' control={<Radio />} label='No' />
              </RadioGroup>
            </div>

            {form.averagePassingExamination && (
              <CustomTextField
                required
                fullWidth
                type='number'
                label='AVERAGE MARKS'
                value={form.averageMark}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  setForm(prev => ({ ...prev, averageMark: e.target.value }))
                }
                error={markError}
                helperText={markError ? 'Enter a valid average mark' : ''}
                inputProps={{ min: 0 }}
                style={{ marginTop: 12 }}
              />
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
            {/* <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 10 }}>
              <Button variant='contained' href='/examsetup' startIcon={<AddSharpIcon />}>
                EXAM SETUP
              </Button>
            </div> */}

            <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
              <Typography variant='h6' component='h3' style={{ flex: 1 }}>
                Exam Type List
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
                    <TableCell>Exam Name</TableCell>
                    <TableCell>Is Average Passing Exam</TableCell>
                    <TableCell>Average Mark</TableCell>
                    <TableCell align='right'>Action</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {isLoading && rows.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} align='center'>
                        <CircularProgress size={24} />
                      </TableCell>
                    </TableRow>
                  ) : rows.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} align='center'>
                        {isSearching ? 'No exam type matches your search.' : 'No exam type added yet.'}
                      </TableCell>
                    </TableRow>
                  ) : (
                    rows.map((row, index) => (
                      <TableRow key={row.id} hover selected={row.id === editingId}>
                        <TableCell>{isSearching ? index + 1 : (page - 1) * limit + index + 1}</TableCell>
                        <TableCell>{row.examName}</TableCell>
                        <TableCell>{row.averagePassingExamination ? 'Yes' : 'No'}</TableCell>
                        <TableCell>{row.averagePassingExamination ? row.averageMark : '-'}</TableCell>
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
                listOfExamType(newPage + 1, limit, filters)
              }}
              onRowsPerPageChange={event => {
                const newLimit = parseInt(event.target.value, 10)
                listOfExamType(1, newLimit, filters)
              }}
            />
          )}
        </Card>
      </div>
    </>
  )
}

export default ExamTypeLayout
