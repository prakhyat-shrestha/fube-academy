'use client'
import {
  Typography,
  MenuItem,
  TextField,
  InputAdornment,
  TableContainer,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  TablePagination,
  IconButton
} from '@mui/material'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import CustomTextField from '@core/components/mui/TextField'
import Button from '@mui/material/Button'
import SearchSharpIcon from '@mui/icons-material/SearchSharp'
import AddSharpIcon from '@mui/icons-material/AddSharp'
import ButtonGroup from '@mui/material/ButtonGroup'
import { useEffect, useRef, useState } from 'react'
import { Icon } from '@iconify/react/dist/iconify.js'
import ClearIcon from '@mui/icons-material/Clear'

import { homeworkFilterTypes, homeworkTypes } from '@/types/homework'

import { useClassStore } from '@/stores/classStore'
import { useHomeworkStore } from '@/stores/homeworkStore'
import { useSubjectStore } from '@/stores/subjectStore'

import HomeworkDialog from './component/homeworkDialogbox'

const formatDate = (date: string) => new Date(date).toISOString().split('T')[0]

const filterInitialForm: Partial<homeworkFilterTypes> = {
  classSectionId: undefined,
  subjectId: undefined,
  assignedDate: '',
  submissionDate: '',
  allocatedMarks: undefined
}

const HomeworkListGroup = () => {
  const router = useRouter()
  const textFieldRef = useRef<HTMLInputElement>(null)

  const [filters, setFilters] = useState<Partial<homeworkFilterTypes>>(filterInitialForm)

  const { classes, listOfClass } = useClassStore()
  const { subject, listOfSubject } = useSubjectStore()
  const { homework, isLoading, listOfHomework, deleteHomework, searchHomework, resetFilters, pagination } =
    useHomeworkStore()
  const { page, limit, total, totalPages } = pagination

  useEffect(() => {
    listOfClass()
    listOfSubject()
    listOfHomework()
  }, [])

  const [searchText, setSearchText] = useState<string>('')
  const [classId, setClassId] = useState<number | string>('Select Class')

  // ---- Dialog state (the dialog itself lives in HomeworkDialog.tsx) ----
  const [open, setOpen] = useState<boolean>(false)
  const [editingHomework, setEditingHomework] = useState<homeworkTypes | null>(null)

  const sections = classes?.find(c => c.id === Number(classId))?.sections || []

  const handleSearchTextKeyDown = async (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      handleSearchText()
    }
  }
  const handleSearchText = async () => {
    const term = searchText.trim()
    if (!term) {
      handleClearSearch()
      return
    }
    const res = await searchHomework(term)
  }
  const handleClearSearch = async () => {
    setSearchText('')
    await listOfHomework(page, limit, filters)
  }

  const handleSearch = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault()
    await listOfHomework(page, limit, filters)
  }

  const handleResetFilters = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault()
    setClassId('Select Class')
    setFilters(filterInitialForm)
    await resetFilters()
  }

  const handleDeleteHomework = async (id: number) => {
    if (!window.confirm('Are you sure you want to delete this homework?')) return
    await deleteHomework(id)
  }

  const handleOpenAddDialog = () => {
    setEditingHomework(null)
    setOpen(true)
  }

  const handleEditHomework = (hw: homeworkTypes) => {
    setEditingHomework(hw)
    setOpen(true)
  }

  const handleCloseDialog = () => {
    setOpen(false)
    setEditingHomework(null)
  }

  // sends the homeworkId to the evaluation page: /evaluateHomework/[homeworkId]
  const handleEvaluateHomework = (id: number) => {
    router.push(`/evaluateHomework/?id=${id}`)
  }

  const handleFocus = () => {
    if (textFieldRef.current) {
      textFieldRef.current.placeholder = ''
    }
  }

  const handleBlur = () => {
    if (textFieldRef.current && textFieldRef.current.value === '') {
      textFieldRef.current.placeholder = 'SEARCH'
    }
  }

  return (
    <>
      <div className='flex'>
        <Typography variant='h6' component='h3'>
          Homework List
        </Typography>
        <nav style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center' }}>
          <Typography variant='h6' component='h3' style={{ display: 'flex', alignItems: 'center' }}>
            <Link href='#' style={{ marginRight: '35px' }}>
              Dashboard
            </Link>
            <span style={{ marginRight: '10px' }}>|</span>
            <Link href='#' style={{ marginRight: '35px' }}>
              Homework
            </Link>
            <span style={{ marginRight: '35px' }}>|</span>
            <Link href='#'>Homework List</Link>
          </Typography>
        </nav>
      </div>
      <div className='homeWork mt-4' style={{ flex: 1 }}>
        <Card sx={{ width: '100%', height: '105%' }}>
          <CardContent>
            <div className='container' style={{ display: 'flex', gap: '75.25%' }}>
              <Typography variant='h6' component='h4'>
                Select Criteria
              </Typography>
              <Button variant='contained' startIcon={<AddSharpIcon />} onClick={handleOpenAddDialog}>
                ADD HOMEWORK
              </Button>
            </div>

            <div className='container' style={{ display: 'flex' }}>
              <CustomTextField
                select
                fullWidth
                label='CLASS*'
                value={classId}
                onChange={e => setClassId(e.target.value)}
                id='custom-select'
                style={{ margin: '20px 40px 0 0 ', width: '60%' }}
              >
                <MenuItem value=''>
                  <span>All Classes</span>
                </MenuItem>
                {classes?.map(c => (
                  <MenuItem key={c.id} value={c.id}>
                    {c.name}
                  </MenuItem>
                ))}
              </CustomTextField>
              <CustomTextField
                select
                fullWidth
                label='Section'
                value={filters.classSectionId ?? ''}
                onChange={e => setFilters({ ...filters, classSectionId: Number(e.target.value) })}
                disabled={!sections}
                style={{ margin: '20px 40px 0 0 ', width: '60%' }}
              >
                <MenuItem value=''>
                  <span>All Sections</span>
                </MenuItem>
                {sections?.map(s => (
                  <MenuItem key={s.classSectionId} value={s.classSectionId}>
                    {s.name}
                  </MenuItem>
                ))}
              </CustomTextField>
              <CustomTextField
                select
                fullWidth
                value={filters.subjectId ?? ''}
                label='SUBJECT*'
                onChange={e => setFilters({ ...filters, subjectId: Number(e.target.value) })}
                id='custom-select'
                style={{ margin: '20px 40px 0 0 ', width: '60%' }}
              >
                <MenuItem value=''>
                  <span style={{ fontStyle: 'normal' }}>List of Subjects</span>
                </MenuItem>
                {subject?.map(s => (
                  <MenuItem key={s.id} value={s.id}>
                    {s.name}
                  </MenuItem>
                ))}
              </CustomTextField>
              <CustomTextField
                fullWidth
                value={filters.submissionDate ?? ''}
                label='SUBMISSION DATE'
                type='date'
                onChange={e => setFilters({ ...filters, submissionDate: e.target.value })}
                id='custom-select'
                style={{ marginTop: '20px', width: '60%' }}
              ></CustomTextField>
            </div>
            <div
              className='container mt-6'
              style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'flex-end' }}
            >
              <Button variant='contained' startIcon={<SearchSharpIcon />} onClick={handleSearch}>
                SEARCH
              </Button>
              <Button variant='outlined' onClick={handleResetFilters} style={{ marginLeft: '10px' }}>
                RESET
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
      {/* ---- Table Section ----*/}
      <div className='homeWorkList mt-7 ' style={{ flex: 1 }}>
        <Card sx={{ width: '100%', height: '105%' }}>
          <CardContent>
            <div style={{ display: 'flex', alignItems: 'center' }}>
              <Typography variant='h6' component='h3' style={{ flex: 1, marginRight: '16%' }}>
                Homework List
              </Typography>
              <div style={{ flexGrow: 1 }}>
                <TextField
                  id='standard-search'
                  variant='standard'
                  placeholder='QUICK SEARCH'
                  value={searchText}
                  onChange={e => setSearchText(e.target.value)}
                  onKeyDown={handleSearchTextKeyDown}
                  inputRef={textFieldRef}
                  onFocus={handleFocus}
                  onBlur={handleBlur}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position='start'>
                        <IconButton size='small' onClick={handleSearchText} disabled={isLoading} title='Search'>
                          <SearchSharpIcon />
                        </IconButton>
                      </InputAdornment>
                    ),
                    endAdornment: searchText ? (
                      <InputAdornment position='end'>
                        <IconButton size='small' onClick={handleClearSearch} title='Clear search'>
                          <ClearIcon fontSize='small' />
                        </IconButton>
                      </InputAdornment>
                    ) : null
                  }}
                />
              </div>
              {/*---------- Button Group Section ----------- */}
              <div style={{ display: 'flex', justifyContent: 'center' }}>
                <ButtonGroup
                  variant='outlined'
                  aria-label='Basic button group'
                  sx={{
                    '& .MuiButton-root': {
                      fontSize: '1.2rem',
                      padding: '4px 8px',
                      backgroundColor: 'transparent',
                      borderColor: 'currentColor',
                      color: 'currentColor',
                      '&:hover': {
                        backgroundColor: 'rgba(0, 0, 0, 0.08)',
                        borderColor: 'currentColor'
                      },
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
                    <Icon
                      icon='mdi:table'
                      style={{
                        fontSize: '1.3rem'
                      }}
                    />
                  </Button>
                </ButtonGroup>
              </div>
            </div>
            {/*--------- Table section --------*/}
            <div style={{ marginTop: '20px' }}>
              <TableContainer sx={{ maxHeight: 440 }}>
                <Table stickyHeader aria-label='sticky table' style={{ width: '100%' }}>
                  <TableHead>
                    <TableRow>
                      <TableCell>Si</TableCell>
                      <TableCell>Class</TableCell>
                      <TableCell>Section</TableCell>
                      <TableCell>Subject</TableCell>
                      <TableCell>Marks</TableCell>
                      <TableCell>Homework Date</TableCell>
                      <TableCell>Submission Date</TableCell>
                      <TableCell>Evaluation Date</TableCell>
                      <TableCell>Created By</TableCell>
                      <TableCell>Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {homework.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={10} align='center'>
                          No Data Available in Table
                        </TableCell>
                      </TableRow>
                    ) : (
                      homework.map((hw, index) => (
                        <TableRow key={hw.id}>
                          <TableCell>{index + 1}</TableCell>
                          <TableCell>{hw.classSection.class.name}</TableCell>
                          <TableCell>{hw.classSection.section.name}</TableCell>
                          <TableCell>{hw.subject.name}</TableCell>
                          <TableCell>{hw.allocatedMarks}</TableCell>
                          <TableCell>{formatDate(hw.assignedDate)}</TableCell>
                          <TableCell>{formatDate(hw.submissionDate)}</TableCell>
                          <TableCell>
                            {hw.evaluation.length > 0
                              ? formatDate(
                                  hw.evaluation[0].updatedAt ? hw.evaluation[0].updatedAt : hw.evaluation[0].createdAt
                                )
                              : ''}
                          </TableCell>
                          <TableCell>{hw.updated ? hw.updated.name : hw.created.name}</TableCell>
                          <TableCell style={{ whiteSpace: 'nowrap' }}>
                            <Button
                              variant='outlined'
                              size='small'
                              style={{ marginRight: '5px' }}
                              onClick={() => handleEditHomework(hw)}
                            >
                              Edit
                            </Button>
                            <Button
                              variant='outlined'
                              size='small'
                              color='error'
                              style={{ marginRight: '5px' }}
                              onClick={() => handleDeleteHomework(hw.id)}
                            >
                              Delete
                            </Button>
                            <Button
                              variant='outlined'
                              size='small'
                              color='success'
                              onClick={() => handleEvaluateHomework(hw.id)}
                            >
                              Evaluate
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
              <TablePagination
                rowsPerPageOptions={[10, 25, 50, 100]}
                component='div'
                count={total}
                rowsPerPage={limit}
                page={page - 1}
                onPageChange={(event, newPage) => {
                  listOfHomework(newPage + 1, limit, filters)
                }}
                onRowsPerPageChange={event => {
                  const newLimit = parseInt(event.target.value, 10)
                  listOfHomework(1, newLimit, filters)
                }}
              />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* ---- Add / Edit Homework Dialog ---- */}
      <HomeworkDialog open={open} homework={editingHomework} onClose={handleCloseDialog} />
    </>
  )
}

export default HomeworkListGroup
