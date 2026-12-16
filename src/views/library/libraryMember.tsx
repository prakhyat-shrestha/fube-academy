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

import { memberFilterTypes, memberTypes, memberTypeValues } from '@/types/member'

import { useClassStore } from '@/stores/classStore'
import { useMemberStore } from '@/stores/memberStore'

import MemberDialog from './component/libraryMemberDialogbox'

const memberTypeOptions: memberTypeValues[] = [
  'SUPER_ADMIN',
  'STUDENT',
  'PARENTS',
  'TEACHER',
  'ADMIN',
  'ACCOUNTANT',
  'RECEPTIONIST',
  'LIBRARIAN',
  'DRIVER'
]

const filterInitialForm: Partial<memberFilterTypes> = {
  memberType: undefined,
  classSectionId: undefined,
  studentId: undefined,
  parentId: undefined
}

const MemberListGroup = () => {
  const textFieldRef = useRef<HTMLInputElement>(null)

  const [filters, setFilters] = useState<Partial<memberFilterTypes>>(filterInitialForm)

  const { classes, listOfClass } = useClassStore()
  const { member, isLoading, listOfMember, deleteMember, searchMember, resetFilters, pagination } = useMemberStore()
  const { page, limit, total, totalPages } = pagination

  useEffect(() => {
    listOfClass()
    listOfMember()
  }, [])

  const [searchText, setSearchText] = useState<string>('')
  const [classId, setClassId] = useState<number | string>('')

  // ---- Dialog state (the dialog itself lives in MemberDialog.tsx) ----
  const [open, setOpen] = useState<boolean>(false)
  const [editingMember, setEditingMember] = useState<memberTypes | null>(null)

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
    const res = await searchMember(term)
  }
  const handleClearSearch = async () => {
    setSearchText('')
    await listOfMember(page, limit, filters)
  }

  const handleSearch = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault()
    await listOfMember(page, limit, filters)
  }

  const handleResetFilters = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault()
    setClassId('')
    setFilters(filterInitialForm)
    await resetFilters()
  }

  const handleDeleteMember = async (id: number) => {
    if (!window.confirm('Are you sure you want to delete this member?')) return
    await deleteMember(id)
  }

  const handleOpenAddDialog = () => {
    setEditingMember(null)
    setOpen(true)
  }

  const handleEditMember = (mb: memberTypes) => {
    setEditingMember(mb)
    setOpen(true)
  }

  const handleCloseDialog = () => {
    setOpen(false)
    setEditingMember(null)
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
          Member List
        </Typography>
        <nav style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center' }}>
          <Typography variant='h6' component='h3' style={{ display: 'flex', alignItems: 'center' }}>
            <Link href='#' style={{ marginRight: '35px' }}>
              Dashboard
            </Link>
            <span style={{ marginRight: '10px' }}>|</span>
            <Link href='#' style={{ marginRight: '35px' }}>
              Library
            </Link>
            <span style={{ marginRight: '35px' }}>|</span>
            <Link href='#'>Member List</Link>
          </Typography>
        </nav>
      </div>
      <div className='member mt-4' style={{ flex: 1 }}>
        <Card sx={{ width: '100%', height: '105%' }}>
          <CardContent>
            <div className='container' style={{ display: 'flex', gap: '75.25%' }}>
              <Typography variant='h6' component='h4'>
                Select Criteria
              </Typography>
              <Button variant='contained' startIcon={<AddSharpIcon />} onClick={handleOpenAddDialog}>
                ADD MEMBER
              </Button>
            </div>

            <div className='container' style={{ display: 'flex' }}>
              <CustomTextField
                select
                fullWidth
                label='MEMBER TYPE'
                value={filters.memberType ?? ''}
                onChange={e =>
                  setFilters({
                    ...filters,
                    memberType: e.target.value === '' ? undefined : (e.target.value as memberTypeValues)
                  })
                }
                id='custom-select'
                style={{ margin: '20px 40px 0 0 ', width: '60%' }}
              >
                <MenuItem value=''>
                  <span>All Member Types</span>
                </MenuItem>
                {memberTypeOptions.map(t => (
                  <MenuItem key={t} value={t}>
                    {t}
                  </MenuItem>
                ))}
              </CustomTextField>
              <CustomTextField
                select
                fullWidth
                label='CLASS'
                value={classId}
                onChange={e => {
                  setClassId(e.target.value)
                  setFilters({ ...filters, classSectionId: undefined })
                }}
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
                onChange={e =>
                  setFilters({
                    ...filters,
                    classSectionId: e.target.value === '' ? undefined : Number(e.target.value)
                  })
                }
                disabled={!sections}
                style={{ margin: '20px 0 0 0 ', width: '60%' }}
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
      <div className='memberList mt-7 ' style={{ flex: 1 }}>
        <Card sx={{ width: '100%', height: '105%' }}>
          <CardContent>
            <div style={{ display: 'flex', alignItems: 'center' }}>
              <Typography variant='h6' component='h3' style={{ flex: 1, marginRight: '16%' }}>
                Member List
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
                      <TableCell>Member ID</TableCell>
                      <TableCell>Name</TableCell>
                      <TableCell>Member Type</TableCell>
                      <TableCell>Class</TableCell>
                      <TableCell>Section</TableCell>
                      <TableCell>Created By</TableCell>
                      <TableCell>Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {member.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={8} align='center'>
                          No Data Available in Table
                        </TableCell>
                      </TableRow>
                    ) : (
                      member.map((mb, index) => (
                        <TableRow key={mb.id}>
                          <TableCell>{index + 1}</TableCell>
                          <TableCell>{mb.memberId}</TableCell>
                          <TableCell>{mb.name ?? mb.student?.name ?? mb.parent?.name ?? ''}</TableCell>
                          <TableCell>{mb.memberType}</TableCell>
                          <TableCell>{mb.classSection?.class.name ?? ''}</TableCell>
                          <TableCell>{mb.classSection?.section.name ?? ''}</TableCell>
                          <TableCell>{mb.updated ? mb.updated.name : mb.created.name}</TableCell>
                          <TableCell style={{ whiteSpace: 'nowrap' }}>
                            <Button
                              variant='outlined'
                              size='small'
                              style={{ marginRight: '5px' }}
                              onClick={() => handleEditMember(mb)}
                            >
                              Edit
                            </Button>
                            <Button
                              variant='outlined'
                              size='small'
                              color='error'
                              onClick={() => handleDeleteMember(mb.id)}
                            >
                              Delete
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
                  listOfMember(newPage + 1, limit, filters)
                }}
                onRowsPerPageChange={event => {
                  const newLimit = parseInt(event.target.value, 10)
                  listOfMember(1, newLimit, filters)
                }}
              />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* ---- Add / Edit Member Dialog ---- */}
      <MemberDialog open={open} member={editingMember} onClose={handleCloseDialog} />
    </>
  )
}

export default MemberListGroup
