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
import { useVehicleStore } from '@/stores/vehicleStore'
import { vehicleFormTypes, vehicleTypes } from '@/types/vehicle'
import { errorMessage } from '@/views/errorHandling/error'
// TODO: use your existing staff store here (needs a list of staff with id and name)
import { useStaffStore } from '@/stores/staffStore'

const initialForm: vehicleFormTypes = {
  id: 0,
  vehicleNumber: '',
  vehicleModel: '',
  yearMade: '',
  staffId: undefined,
  note: ''
}

const VehicleList = () => {
  const textFieldRef = useRef<HTMLInputElement>(null)
  const { vehicle, pagination, listOfVehicle, addVehicle, updateVehicle, deleteVehicle, searchVehicle } =
    useVehicleStore()
  const { Staff, listOfStaff } = useStaffStore()

  const [form, setForm] = useState<vehicleFormTypes>(initialForm)
  const [search, setSearch] = useState('')
  const isSearching = search.trim() !== ''

  useEffect(() => {
    listOfStaff()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // initial load + search (debounced). Empty search -> normal list
  useEffect(() => {
    const t = setTimeout(() => {
      if (isSearching) searchVehicle(search.trim())
      else listOfVehicle(1)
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
    listOfVehicle(newPage + 1, pagination.limit)
  }

  const handleRowsPerPageChange = (newLimit: number) => {
    listOfVehicle(1, newLimit)
  }

  const handleReset = () => setForm(initialForm)

  const handleEdit = (item: vehicleTypes) => {
    setForm({
      id: item.id,
      vehicleNumber: item.vehicleNumber,
      vehicleModel: item.vehicleModel,
      yearMade: item.yearMade || '',
      staffId: item.staffId,
      note: item.note
    })
  }

  const handleDelete = async (id: number) => {
    if (!window.confirm('Are you sure you want to delete this vehicle?')) return
    await deleteVehicle(id)
  }

  const handleSave = async () => {
    if (!form.vehicleNumber?.trim() || !form.vehicleModel?.trim() || !form.staffId || !form.note?.trim()) {
      errorMessage('Vehicle number, model, driver and note are required.')
      return
    }
    if (form.id) await updateVehicle(form.id, form)
    else await addVehicle(form)
    handleReset()
  }

  return (
    <>
      <div className='flex '>
        <Typography variant='h6' component='h3'>
          Vehicle
        </Typography>
        <nav style={{ marginLeft: '70%' }}>
          <Typography variant='h6' component='h3' style={{ display: 'flex', alignItems: 'center' }}>
            <Link href='#' style={{ marginRight: '30px' }}>
              Dashboard
            </Link>
            <span style={{ marginRight: '10px' }}>|</span>
            <Link href='#' style={{ marginRight: '30px' }}>
              Transport
            </Link>
            <span style={{ marginRight: '30px' }}>|</span>
            <Link href='#'>Vehicle</Link>
          </Typography>
        </nav>
      </div>
      <div className='flex' style={{ display: 'flex' }}>
        {/* Add vehicle first card */}
        <div className='vehicle mt-4'>
          <Card sx={{ width: 280, minHeight: 560 }}>
            <CardContent>
              <Typography variant='h6' component='h3'>
                {form.id ? 'Edit Vehicle' : 'Add Vehicle'}
              </Typography>
              <Typography variant='body2' component='div'>
                <CustomTextField
                  required
                  label='VEHICLE NUMBER'
                  style={{ marginTop: 20, width: '100%' }}
                  value={form.vehicleNumber}
                  onChange={e => setForm({ ...form, vehicleNumber: e.target.value })}
                />
              </Typography>
              <Typography variant='body2' component='div'>
                <CustomTextField
                  required
                  label='VEHICLE MODEL'
                  style={{ marginTop: 20, width: '100%' }}
                  value={form.vehicleModel}
                  onChange={e => setForm({ ...form, vehicleModel: e.target.value })}
                />
              </Typography>
              <Typography variant='body2' component='div'>
                <CustomTextField
                  label='YEAR MADE'
                  style={{ marginTop: 20, width: '100%' }}
                  value={form.yearMade}
                  onChange={e => setForm({ ...form, yearMade: e.target.value })}
                />
              </Typography>
              <CustomTextField
                select
                fullWidth
                label='DRIVER*'
                id='custom-select'
                style={{ marginTop: '20px', width: '100%' }}
                value={form.staffId ?? ''}
                onChange={e => setForm({ ...form, staffId: Number(e.target.value) })}
              >
                <MenuItem value='' disabled>
                  <span style={{ fontStyle: 'normal' }}>SELECT DRIVER *</span>
                </MenuItem>
                {Staff.map((s: any) => (
                  <MenuItem key={s.id} value={s.id}>
                    {s.name}
                  </MenuItem>
                ))}
              </CustomTextField>
              <Typography variant='body2' component='div'>
                <CustomTextField
                  required
                  label='NOTE'
                  multiline
                  rows={3}
                  style={{ marginTop: 20, width: '100%' }}
                  value={form.note}
                  onChange={e => setForm({ ...form, note: e.target.value })}
                />
              </Typography>
            </CardContent>
            <CardActions style={{ justifyContent: 'center' }}>
              <Button variant='contained' onClick={handleSave}>
                <CheckSharpIcon style={{ marginRight: 5 }} />
                {form.id ? 'UPDATE' : 'SAVE'}
              </Button>
              {form.id !== 0 && (
                <Button variant='outlined' color='secondary' onClick={handleReset}>
                  CANCEL
                </Button>
              )}
            </CardActions>
          </Card>
        </div>

        {/* Vehicle list 2nd card */}
        <div className='vehicleList mt-4 mx-6' style={{ flex: 1 }}>
          <Card sx={{ width: '102.65%', minHeight: 280 }}>
            <CardContent>
              <div style={{ display: 'flex', alignItems: 'center' }}>
                <Typography variant='h6' component='h3' style={{ flex: 1, marginRight: '16%' }}>
                  Vehicle List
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
                          <span>Vehicle No</span>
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
                          <span>Model No</span>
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
                          <span>Year Made</span>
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
                          <span>Driver Name</span>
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
                          <span>Driver License</span>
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
                          <span>Phone</span>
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
                    {vehicle.length === 0 ? (
                      <tr style={{ borderBottom: '1px solid #ddd' }}>
                        <td style={{ padding: '8px' }}></td>
                        <td style={{ padding: '8px' }}></td>
                        <td style={{ padding: '8px' }}></td>
                        <td style={{ padding: '8px' }}>No Data Availabe in Table</td>
                        <td style={{ padding: '8px' }}></td>
                        <td style={{ padding: '8px' }}></td>
                        <td style={{ padding: '8px' }}></td>
                      </tr>
                    ) : (
                      vehicle.map(item => (
                        <tr key={item.id} style={{ borderBottom: '1px solid #ddd' }}>
                          <td style={{ padding: '8px' }}>{item.vehicleNumber}</td>
                          <td style={{ padding: '8px' }}>{item.vehicleModel}</td>
                          <td style={{ padding: '8px' }}>{item.yearMade || '-'}</td>
                          <td style={{ padding: '8px' }}>{item.staff?.name || '-'}</td>
                          <td style={{ padding: '8px' }}>{item.staff?.drivingLicenseNumber || '-'}</td>
                          <td style={{ padding: '8px' }}>{item.staff?.phone || '-'}</td>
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

export default VehicleList
