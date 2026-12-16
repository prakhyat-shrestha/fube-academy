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
import { useDormitoryRoomStore } from '@/stores/dormitoryRoomStore'
import { useDormitoryStore } from '@/stores/dormitoryStore'
import { useRoomTypeStore } from '@/stores/roomTypeStore'
import { dormitoryRoomFormTypes, dormitoryRoomTypes } from '@/types/dormitoryRoom'
import { errorMessage } from '@/views/errorHandling/error'

const DormitoryRoomsLayout = () => {
  const textFieldRef = useRef<HTMLInputElement>(null)
  const {
    dormitoryRoom,
    pagination,
    listOfDormitoryRoom,
    addDormitoryRoom,
    updateDormitoryRoom,
    deleteDormitoryRoom,
    searchDormitoryRoom
  } = useDormitoryRoomStore()
  const { dormitory, listOfDormitory } = useDormitoryStore()
  const { roomType, listOfRoomType } = useRoomTypeStore()

  const initialForm: dormitoryRoomFormTypes = {
    id: 0,
    dormitoryId: undefined,
    roomNumber: '',
    roomTypeId: undefined,
    numberOfBed: '',
    costPerBed: '',
    description: ''
  }
  const [form, setForm] = useState<dormitoryRoomFormTypes>(initialForm)
  const [search, setSearch] = useState('')
  const [isSearching, setIsSearching] = useState(false)
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null)
  const [selected, setSelected] = useState<dormitoryRoomTypes | null>(null)

  useEffect(() => {
    listOfDormitoryRoom(1, pagination.limit)
    // load dropdown options
    listOfDormitory(1, 100, {})
    listOfRoomType(1, 100, {})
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
    if (
      !form.dormitoryId ||
      !form.roomTypeId ||
      !form.roomNumber?.trim() ||
      !form.numberOfBed?.trim() ||
      !form.costPerBed?.trim()
    ) {
      errorMessage('Please fill all required fields.')
      return
    }
    if (form.id) {
      await updateDormitoryRoom(form.id, form)
    } else {
      await addDormitoryRoom(form)
    }
    setForm(initialForm)
  }

  const handleSearch = async () => {
    const q = search.trim()
    if (!q) {
      setIsSearching(false)
      await listOfDormitoryRoom(1, pagination.limit)
      return
    }
    setIsSearching(true)
    await searchDormitoryRoom(q)
  }

  const handleMenuOpen = (e: React.MouseEvent<HTMLElement>, item: dormitoryRoomTypes) => {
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
        dormitoryId: selected.dormitoryId,
        roomNumber: selected.roomNumber,
        roomTypeId: selected.roomTypeId,
        numberOfBed: selected.numberOfBed,
        costPerBed: selected.costPerBed,
        description: selected.description || ''
      })
    }
    handleMenuClose()
  }

  const handleDelete = async () => {
    handleMenuClose()
    if (selected && window.confirm('Are you sure you want to delete this room?')) {
      await deleteDormitoryRoom(selected.id)
    }
  }

  const handlePageChange = (newPage: number) => {
    listOfDormitoryRoom(newPage + 1, pagination.limit)
  }

  const handleRowsPerPageChange = (limit: number) => {
    listOfDormitoryRoom(1, limit)
  }

  return (
    <>
      <div className='flex '>
        <Typography variant='h6' component='h3'>
          Dormitory Rooms
        </Typography>
        <nav style={{ marginLeft: '60%' }}>
          <Typography variant='h6' component='h3' style={{ display: 'flex', alignItems: 'center' }}>
            <Link href='#' style={{ marginRight: '25px' }}>
              Dashboard
            </Link>
            <span style={{ marginRight: '10px' }}>|</span>
            <Link href='#' style={{ marginRight: '25px' }}>
              Dormitory
            </Link>
            <span style={{ marginRight: '25px' }}>|</span>
            <Link href='#'>Dormitory Rooms</Link>
          </Typography>
        </nav>
      </div>
      <div className='flex' style={{ display: 'flex' }}>
        {/* Add dormitory rooms first card */}
        <div className='dormitoryRooms mt-4'>
          <Card sx={{ width: 280, height: 630 }}>
            <CardContent>
              <Typography variant='h6' component='h3'>
                {form.id ? 'Update Dormitory Rooms' : 'Add Dormitory Rooms'}
              </Typography>
              <Typography variant='body2' component='div'>
                <CustomTextField
                  select
                  fullWidth
                  required
                  value={form.dormitoryId || 'dormitory'}
                  onChange={e =>
                    setForm({
                      ...form,
                      dormitoryId: e.target.value === 'dormitory' ? undefined : Number(e.target.value)
                    })
                  }
                  label='DORMITORY'
                  id='custom-select'
                  style={{ margin: '20px 0 0 0', width: '100%' }}
                >
                  <CustomTextField placeholder='Search...' style={{ padding: '0 6px 8px 6px', width: '100%' }} />
                  <MenuItem value='dormitory'>
                    <span style={{ fontStyle: 'normal' }}>Select Dormitory *</span>
                  </MenuItem>
                  {dormitory.map(item => (
                    <MenuItem key={item.id} value={item.id}>
                      <span>{item.name}</span>
                    </MenuItem>
                  ))}
                </CustomTextField>
                <CustomTextField
                  label='ROOM NUMBER'
                  required
                  value={form.roomNumber}
                  onChange={e => setForm({ ...form, roomNumber: e.target.value })}
                  style={{ margin: '20px 0 0 0', width: '100%' }}
                />
                <CustomTextField
                  select
                  fullWidth
                  value={form.roomTypeId || 'roomtype'}
                  onChange={e =>
                    setForm({
                      ...form,
                      roomTypeId: e.target.value === 'roomtype' ? undefined : Number(e.target.value)
                    })
                  }
                  label='TYPE'
                  required
                  style={{ margin: '20px 0 0 0', width: '100%' }}
                >
                  <CustomTextField placeholder='Search...' style={{ padding: '0 6px 8px 6px', width: '100%' }} />
                  <MenuItem value='roomtype'>
                    <span>Room Type *</span>
                  </MenuItem>
                  {roomType.map(item => (
                    <MenuItem key={item.id} value={item.id}>
                      <span>{item.roomType}</span>
                    </MenuItem>
                  ))}
                </CustomTextField>
                <CustomTextField
                  label='NUMBER OF BED'
                  required
                  value={form.numberOfBed}
                  onChange={e => setForm({ ...form, numberOfBed: e.target.value })}
                  style={{ margin: '20px 0 0 0', width: '100%' }}
                />
                <CustomTextField
                  label='COST PER BED'
                  required
                  value={form.costPerBed}
                  onChange={e => setForm({ ...form, costPerBed: e.target.value })}
                  style={{ margin: '20px 0 0 0', width: '100%' }}
                />
              </Typography>
              <Typography variant='body2' component='div'>
                <CustomTextField
                  label='DESCRIPTION'
                  multiline
                  rows={3}
                  value={form.description}
                  onChange={e => setForm({ ...form, description: e.target.value })}
                  style={{ marginTop: 20, width: '100%' }}
                />
              </Typography>
            </CardContent>
            <CardActions style={{ justifyContent: 'center' }}>
              <Button variant='contained' onClick={handleSave}>
                <CheckSharpIcon style={{ marginRight: 5 }} />
                {form.id ? 'UPDATE ROOM' : 'SAVE ROOM'}
              </Button>
            </CardActions>
          </Card>
        </div>

        {/* Dormitory Room list 2nd card */}
        <div className='dormitoryRoomList mt-4 mx-6' style={{ flex: 1 }}>
          <Card sx={{ width: '102.65%', minHeight: 275 }}>
            <CardContent>
              <div style={{ display: 'flex', alignItems: 'center' }}>
                <Typography variant='h6' component='h3' style={{ flex: 1, marginRight: '12%' }}>
                  Dormitory Rooms List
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
                          <span>Dormitory</span>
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
                          <span>Room Number</span>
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
                          <span>Room Type</span>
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
                          <span>NO.OF Bed</span>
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
                          <span>Cost Per Bed(Rs)</span>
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
                    {dormitoryRoom.length === 0 ? (
                      <tr style={{ borderBottom: '1px solid #ddd' }}>
                        <td colSpan={7} style={{ padding: '5px 15px 5px 25px', textAlign: 'center' }}>
                          No data found
                        </td>
                      </tr>
                    ) : (
                      dormitoryRoom.map((item, index) => (
                        <tr key={item.id} style={{ borderBottom: '1px solid #ddd' }}>
                          <td style={{ padding: '5px 15px 5px 25px' }}>
                            {(pagination.page - 1) * pagination.limit + index + 1}
                          </td>
                          <td style={{ padding: '5px 15px 5px 25px' }}>{item.dormitory?.name}</td>
                          <td style={{ padding: '5px 15px 5px 25px' }}>{item.roomNumber}</td>
                          <td style={{ padding: '5px 15px 5px 25px' }}>{item.roomType?.roomType}</td>
                          <td style={{ padding: '5px 15px 5px 25px' }}>{item.numberOfBed}</td>
                          <td style={{ padding: '5px 15px 5px 25px' }}>{item.costPerBed}</td>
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

export default DormitoryRoomsLayout
