'use client'
import * as React from 'react'
import Card from '@mui/material/Card'
import CardActions from '@mui/material/CardActions'
import CardContent from '@mui/material/CardContent'
import Button from '@mui/material/Button'
import CustomTextField from '@/@core/components/mui/TextField'
import { Typography, MenuItem } from '@mui/material'
import CheckSharpIcon from '@mui/icons-material/CheckSharp'
import { TextField, InputAdornment, TablePagination } from '@mui/material'
import SearchSharpIcon from '@mui/icons-material/SearchSharp'
import ButtonGroup from '@mui/material/ButtonGroup'
import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { Icon } from '@iconify/react/dist/iconify.js'
import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward'
import { useAssignVehicleStore } from '@/stores/assignVehicleStore'
import { useRouteStore } from '@/stores/routeStore'
import { useVehicleStore } from '@/stores/vehicleStore'
import { assignVehicleTypes } from '@/types/assignVehicle'
import { errorMessage } from '@/views/errorHandling/error'

const initialForm: Partial<assignVehicleTypes> = { id: 0, routeId: undefined, vehicleId: undefined }

const AssignVehicleList = () => {
  const textFieldRef = useRef<HTMLInputElement>(null)
  const {
    assignVehicle,
    pagination,
    listOfAssignVehicle,
    addAssignVehicle,
    updateAssignVehicle,
    deleteAssignVehicle,
    searchAssignVehicle
  } = useAssignVehicleStore()
  const { route, listOfRoute } = useRouteStore()
  const { vehicle, listOfVehicle } = useVehicleStore()

  const [form, setForm] = useState<Partial<assignVehicleTypes>>(initialForm)
  const [search, setSearch] = useState('')
  const [searchResults, setSearchResults] = useState<assignVehicleTypes[]>([])
  const isSearching = search.trim() !== ''
  const rows = isSearching ? searchResults : assignVehicle

  // dropdown data (routes and vehicles)
  useEffect(() => {
    listOfRoute(1, 100)
    listOfVehicle(1, 100)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // initial load + search (debounced). Empty search -> normal list
  useEffect(() => {
    const t = setTimeout(async () => {
      if (isSearching) {
        const res = await searchAssignVehicle(search.trim())
        setSearchResults(res || [])
      } else {
        setSearchResults([])
        listOfAssignVehicle(1)
      }
    }, 400)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search])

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

  const handlePageChange = (newPage: number) => {
    listOfAssignVehicle(newPage + 1, pagination.limit)
  }

  const handleRowsPerPageChange = (newLimit: number) => {
    listOfAssignVehicle(1, newLimit)
  }

  // keep search results fresh after save / delete
  const refreshSearch = async () => {
    if (isSearching) {
      const res = await searchAssignVehicle(search.trim())
      setSearchResults(res || [])
    }
  }

  const handleReset = () => setForm(initialForm)

  const handleEdit = (item: assignVehicleTypes) => {
    setForm({ id: item.id, routeId: item.routeId, vehicleId: item.vehicleId })
  }

  const handleDelete = async (id: number) => {
    if (!window.confirm('Are you sure you want to delete this assigned vehicle?')) return
    await deleteAssignVehicle(id)
    await refreshSearch()
  }

  const handleSave = async () => {
    if (!form.routeId || !form.vehicleId) {
      errorMessage('Route and vehicle are required.')
      return
    }
    if (form.id) await updateAssignVehicle(form.id, form)
    else await addAssignVehicle(form)
    await refreshSearch()
    handleReset()
  }

  return (
    <>
      <div className='flex '>
        <Typography variant='h6' component='h3'>
          Assign Vehicle
        </Typography>
        <nav style={{ marginLeft: '67%' }}>
          <Typography variant='h6' component='h3' style={{ display: 'flex', alignItems: 'center' }}>
            <Link href='#' style={{ marginRight: '10px' }}>
              Dashboard
            </Link>
            <span style={{ marginRight: '10px' }}>|</span>
            <Link href='#' style={{ marginRight: '10px' }}>
              Transport
            </Link>
            <span style={{ marginRight: '10px' }}>|</span>
            <Link href='#'>Assign Vehicle</Link>
          </Typography>
        </nav>
      </div>
      <div className='flex' style={{ display: 'flex' }}>
        {/* Add assign vehicle first card */}
        <div className='assignVehicle mt-4'>
          <Card sx={{ width: 280, minHeight: 275 }}>
            <CardContent>
              <Typography variant='h6' component='h3'>
                {form.id ? 'Edit Assign Vehicle' : 'Add Assign Vehicle'}
              </Typography>
              <CustomTextField
                select
                fullWidth
                label='SELECT ROUTES*'
                id='custom-select'
                style={{ marginTop: '20px', width: '100%' }}
                value={form.routeId ?? ''}
                onChange={e => setForm({ ...form, routeId: Number(e.target.value) })}
              >
                <MenuItem value='' disabled>
                  <span style={{ fontStyle: 'normal' }}>SELECT ROUTES *</span>
                </MenuItem>
                {route.map(r => (
                  <MenuItem key={r.id} value={r.id}>
                    {r.name}
                  </MenuItem>
                ))}
              </CustomTextField>
              <CustomTextField
                select
                fullWidth
                label='VEHICLE*'
                id='custom-select-vehicle'
                style={{ marginTop: '20px', width: '100%' }}
                value={form.vehicleId ?? ''}
                onChange={e => setForm({ ...form, vehicleId: Number(e.target.value) })}
              >
                <MenuItem value='' disabled>
                  <span style={{ fontStyle: 'normal' }}>SELECT VEHICLE *</span>
                </MenuItem>
                {vehicle.map(v => (
                  <MenuItem key={v.id} value={v.id}>
                    {v.vehicleNumber} ({v.vehicleModel})
                  </MenuItem>
                ))}
              </CustomTextField>
            </CardContent>
            <CardActions style={{ justifyContent: 'center' }}>
              <Button variant='contained' onClick={handleSave}>
                <CheckSharpIcon style={{ marginRight: 5 }} />
                {form.id ? 'UPDATE' : 'SAVE'}
              </Button>
              {!!form.id && (
                <Button variant='outlined' color='secondary' onClick={handleReset}>
                  CANCEL
                </Button>
              )}
            </CardActions>
          </Card>
        </div>

        {/* assign vehicle list 2nd card */}
        <div className='assignVehicleList mt-4 mx-6' style={{ flex: 1 }}>
          <Card sx={{ width: '102.65%', minHeight: 230 }}>
            <CardContent>
              <div style={{ display: 'flex', alignItems: 'center' }}>
                <Typography variant='h6' component='h3' style={{ flex: 1, marginRight: '14%' }}>
                  Assigned Vehicle List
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
                          <span>Route</span>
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
                          <span>Vehicle</span>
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
                    {rows.length === 0 ? (
                      <tr style={{ borderBottom: '1px solid #ddd' }}>
                        <td style={{ padding: '8px' }}></td>
                        <td style={{ padding: '8px' }}>No Data Availabe in Table</td>
                        <td style={{ padding: '8px' }}></td>
                      </tr>
                    ) : (
                      rows.map(item => (
                        <tr key={item.id} style={{ borderBottom: '1px solid #ddd' }}>
                          <td style={{ padding: '8px' }}>{item.route?.name}</td>
                          <td style={{ padding: '8px' }}>
                            {item.vehicle?.vehicleNumber} ({item.vehicle?.vehicleModel})
                          </td>
                          <td style={{ padding: '8px' }}>
                            <Button
                              size='small'
                              title='Edit'
                              onClick={() => handleEdit(item)}
                              sx={{ minWidth: 'auto' }}
                            >
                              <Icon icon='mdi:pencil-outline' style={{ fontSize: '1.2rem' }} />
                            </Button>
                            <Button
                              size='small'
                              color='error'
                              title='Delete'
                              onClick={() => handleDelete(item.id)}
                              sx={{ minWidth: 'auto' }}
                            >
                              <Icon icon='mdi:delete-outline' style={{ fontSize: '1.2rem' }} />
                            </Button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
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

export default AssignVehicleList
