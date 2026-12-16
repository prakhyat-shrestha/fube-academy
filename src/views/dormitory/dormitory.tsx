'use client'
import * as React from 'react'
import CustomTextField from '@/@core/components/mui/TextField'
import CheckSharpIcon from '@mui/icons-material/CheckSharp'
import SearchSharpIcon from '@mui/icons-material/SearchSharp'
import ButtonGroup from '@mui/material/ButtonGroup'
import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { Icon } from '@iconify/react/dist/iconify.js'
import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward'
import {
  Button,
  Card,
  CardContent,
  Typography,
  MenuItem,
  Menu,
  CardActions,
  TextField,
  InputAdornment,
  TablePagination
} from '@mui/material'
import { useDormitoryStore } from '@/stores/dormitoryStore'
import { dormitoryFormTypes, dormitoryTypeEnum, dormitoryTypes } from '@/types/dormitory'
import { errorMessage } from '@/views/errorHandling/error'

const DormitoryLayout = () => {
  const textFieldRef = useRef<HTMLInputElement>(null)
  const { dormitory, pagination, listOfDormitory, addDormitory, updateDormitory, deleteDormitory, searchDormitory } =
    useDormitoryStore()

  const initialForm: dormitoryFormTypes = { id: 0, name: '', Type: undefined, address: '', inTake: '', Description: '' }
  const [form, setForm] = useState<dormitoryFormTypes>(initialForm)
  const [search, setSearch] = useState('')
  const [isSearching, setIsSearching] = useState(false)
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null)
  const [selected, setSelected] = useState<dormitoryTypes | null>(null)

  useEffect(() => {
    listOfDormitory(1, pagination.limit)
  }, [])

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

  const handleSave = async () => {
    if (!form.name?.trim() || !form.Type || !form.address?.trim() || !form.inTake?.trim()) {
      errorMessage('Please fill all required fields.')
      return
    }
    if (form.id) {
      await updateDormitory(form.id, form)
    } else {
      await addDormitory(form)
    }
    setForm(initialForm)
  }

  const handleSearch = async () => {
    const q = search.trim()
    if (!q) {
      setIsSearching(false)
      await listOfDormitory(1, pagination.limit)
      return
    }
    setIsSearching(true)
    await searchDormitory(q)
  }

  const handleMenuOpen = (e: React.MouseEvent<HTMLElement>, item: dormitoryTypes) => {
    setAnchorEl(e.currentTarget)
    setSelected(item)
  }

  const handleMenuClose = () => {
    setAnchorEl(null)
  }

  const handleEdit = () => {
    if (selected) {
      setForm({
        id: selected.id,
        name: selected.name,
        Type: selected.Type,
        address: selected.address,
        inTake: selected.inTake,
        Description: selected.Description || ''
      })
    }
    handleMenuClose()
  }

  const handleDelete = async () => {
    handleMenuClose()
    if (selected && window.confirm('Are you sure you want to delete this dormitory?')) {
      await deleteDormitory(selected.id)
    }
  }

  const handlePageChange = (newPage: number) => {
    listOfDormitory(newPage + 1, pagination.limit)
  }

  const handleRowsPerPageChange = (limit: number) => {
    listOfDormitory(1, limit)
  }

  return (
    <>
      <div className='flex '>
        <Typography variant='h6' component='h3'>
          Dormitory List
        </Typography>
        <nav style={{ marginLeft: '63%' }}>
          <Typography variant='h6' component='h3' style={{ display: 'flex', alignItems: 'center' }}>
            <Link href='#' style={{ marginRight: '25px' }}>
              Dashboard
            </Link>
            <span style={{ marginRight: '10px' }}>|</span>
            <Link href='#' style={{ marginRight: '25px' }}>
              Dormitory
            </Link>
            <span style={{ marginRight: '25px' }}>|</span>
            <Link href='#'>Dormitory List</Link>
          </Typography>
        </nav>
      </div>
      <div className='flex' style={{ display: 'flex' }}>
        {/* Add dormitory  first card */}
        <div className='dormitory mt-4'>
          <Card sx={{ width: 280, height: 555 }}>
            <CardContent>
              <Typography variant='h6' component='h3'>
                {form.id ? 'Update Dormitory' : 'Add Dormitory'}
              </Typography>
              <Typography variant='body2' component='div'>
                <CustomTextField
                  fullWidth
                  required
                  label='DORMITORY NAME'
                  value={form.name}
                  onChange={e => setForm({ ...form, name: e.target.value })}
                  style={{ margin: '20px 0 0 0', width: '100%' }}
                />
                <CustomTextField
                  select
                  fullWidth
                  value={form.Type || 'type'}
                  onChange={e =>
                    setForm({
                      ...form,
                      Type: e.target.value === 'type' ? undefined : (e.target.value as dormitoryTypeEnum)
                    })
                  }
                  label='TYPE'
                  required
                  style={{ margin: '20px 0 0 0', width: '100%' }}
                >
                  <CustomTextField placeholder='Search...' style={{ padding: '0 6px 8px 6px', width: '100%' }} />
                  <MenuItem value='type'>
                    <span>Type *</span>
                  </MenuItem>
                  <MenuItem value='BOYS'>
                    <span>Boy</span>
                  </MenuItem>
                  <MenuItem value='GIRLS'>
                    <span>Girl</span>
                  </MenuItem>
                </CustomTextField>
                <CustomTextField
                  label='ADDRESS'
                  required
                  value={form.address}
                  onChange={e => setForm({ ...form, address: e.target.value })}
                  style={{ margin: '20px 0 0 0', width: '100%' }}
                />
                <CustomTextField
                  label='INTAKE'
                  required
                  value={form.inTake}
                  onChange={e => setForm({ ...form, inTake: e.target.value })}
                  style={{ margin: '20px 0 0 0', width: '100%' }}
                />
              </Typography>
              <Typography variant='body2' component='div'>
                <CustomTextField
                  label='DESCRIPTION'
                  multiline
                  rows={3}
                  value={form.Description}
                  onChange={e => setForm({ ...form, Description: e.target.value })}
                  style={{ marginTop: 20, width: '100%' }}
                />
              </Typography>
            </CardContent>
            <CardActions style={{ justifyContent: 'center' }}>
              <Button variant='contained' onClick={handleSave}>
                <CheckSharpIcon style={{ marginRight: 5 }} />
                {form.id ? 'UPDATE DORMITORY' : 'SAVE DORMITORY'}
              </Button>
            </CardActions>
          </Card>
        </div>

        {/* Dormitory  list 2nd card */}
        <div className='dormitoryList mt-4 mx-6' style={{ flex: 1 }}>
          <Card sx={{ width: '102.65%', minHeight: 275 }}>
            <CardContent>
              <div style={{ display: 'flex', alignItems: 'center' }}>
                <Typography variant='h6' component='h3' style={{ flex: 1, marginRight: '12%' }}>
                  Dormitory List
                </Typography>
                <div style={{ flexGrow: 1 }}>
                  <TextField
                    id='standard-search'
                    variant='standard'
                    placeholder='SEARCH'
                    inputRef={textFieldRef}
                    onFocus={handleFocus}
                    onBlur={handleBlur}
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    onKeyDown={e => {
                      if (e.key === 'Enter') handleSearch()
                    }}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position='start'>
                          <SearchSharpIcon />
                        </InputAdornment>
                      )
                    }}
                  />
                </div>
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
              {/* Table */}
              <div style={{ marginTop: '20px' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr>
                      <th
                        style={{
                          padding: '8px',
                          textAlign: 'left',
                          backgroundColor: 'lightgray',
                          borderRadius: '5px 0 0 5px',
                          position: 'relative' // Required for rounded corners
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center' }}>
                          <ArrowDownwardIcon style={{ marginRight: '8px' }} />
                          <span>SL</span>
                        </div>
                      </th>
                      <th
                        style={{
                          padding: '8px',
                          textAlign: 'left',
                          backgroundColor: 'lightgray'
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center' }}>
                          <ArrowDownwardIcon style={{ marginRight: '8px' }} />
                          <span>Dormitory Name</span>
                        </div>
                      </th>
                      <th
                        style={{
                          padding: '8px',
                          textAlign: 'left',
                          backgroundColor: 'lightgray'
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center' }}>
                          <ArrowDownwardIcon style={{ marginRight: '8px' }} />
                          <span>Type</span>
                        </div>
                      </th>
                      <th
                        style={{
                          padding: '8px',
                          textAlign: 'left',
                          backgroundColor: 'lightgray'
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center' }}>
                          <ArrowDownwardIcon style={{ marginRight: '8px' }} />
                          <span>Address</span>
                        </div>
                      </th>
                      <th
                        style={{
                          padding: '8px',
                          textAlign: 'left',
                          backgroundColor: 'lightgray'
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center' }}>
                          <ArrowDownwardIcon style={{ marginRight: '8px' }} />
                          <span>Intake</span>
                        </div>
                      </th>
                      <th
                        style={{
                          padding: '8px',
                          textAlign: 'left',
                          backgroundColor: 'lightgray',
                          borderRadius: '0 5px 5px 0'
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center' }}>
                          <ArrowDownwardIcon style={{ marginRight: '8px' }} />
                          <span>Action</span>
                        </div>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {dormitory.length === 0 ? (
                      <tr style={{ borderBottom: '1px solid #ddd' }}>
                        <td colSpan={6} style={{ padding: '5px 15px 5px 25px', textAlign: 'center' }}>
                          No data found
                        </td>
                      </tr>
                    ) : (
                      dormitory.map((item, index) => (
                        <tr key={item.id} style={{ borderBottom: '1px solid #ddd' }}>
                          <td style={{ padding: '5px 15px 5px 25px' }}>
                            {(pagination.page - 1) * pagination.limit + index + 1}
                          </td>
                          <td style={{ padding: '5px 15px 5px 25px' }}>{item.name}</td>
                          <td style={{ padding: '5px 15px 5px 25px' }}>{item.Type === 'BOYS' ? 'Boy' : 'Girl'}</td>
                          <td style={{ padding: '5px 15px 5px 25px' }}>{item.address}</td>
                          <td style={{ padding: '5px 15px 5px 25px' }}>{item.inTake}</td>
                          <td style={{ padding: '5px 15px 5px 25px' }}>
                            <Button
                              variant='outlined'
                              size='small'
                              style={{ borderRadius: '20px' }}
                              onClick={e => handleMenuOpen(e, item)}
                            >
                              SELECT <ArrowDownwardIcon />
                            </Button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
                <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={handleMenuClose}>
                  <MenuItem onClick={handleEdit}>Edit</MenuItem>
                  <MenuItem onClick={handleDelete}>Delete</MenuItem>
                </Menu>
              </div>
            </CardContent>
            {/* Pagination */}
            {!isSearching && (
              <TablePagination
                component='div'
                count={pagination.total}
                page={Math.max(0, pagination.page - 1)}
                onPageChange={(_, newPage) => handlePageChange(newPage)}
                rowsPerPage={pagination.limit}
                onRowsPerPageChange={e => handleRowsPerPageChange(Number(e.target.value))}
                rowsPerPageOptions={[10, 25, 50, 100]}
              />
            )}
          </Card>
        </div>
      </div>
    </>
  )
}

export default DormitoryLayout
