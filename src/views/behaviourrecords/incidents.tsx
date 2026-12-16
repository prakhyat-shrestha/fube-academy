'use client'
import {
  Typography,
  TextField,
  InputAdornment,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormControlLabel,
  Switch
} from '@mui/material'
import Link from 'next/link'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Button from '@mui/material/Button'
import CustomTextField from '@core/components/mui/TextField'
import CheckSharpIcon from '@mui/icons-material/CheckSharp'
import SearchSharpIcon from '@mui/icons-material/SearchSharp'
import AddSharpIcon from '@mui/icons-material/AddSharp'
import ClearIcon from '@mui/icons-material/Clear'
import { Icon } from '@iconify/react/dist/iconify.js'
import ButtonGroup from '@mui/material/ButtonGroup'
import { createTheme } from '@mui/material/styles'
import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward'
import ArrowBackIcon from '@mui/icons-material/ArrowBack'
import ArrowForwardIcon from '@mui/icons-material/ArrowForward'
import { useState, useEffect } from 'react'
import { useForm, SubmitHandler, Controller } from 'react-hook-form'
import { incidentTypes } from '@/types/incident'
import { useIncidentStore } from '@/stores/incidentStore'

const theme = createTheme({
  palette: {
    primary: {
      main: '#1976d2'
    }
  }
})

const InitialForm: Partial<incidentTypes> = {
  title: '',
  point: undefined,
  isNegative: false,
  description: ''
}

const TABLE_HEADERS = ['Title', 'Point', 'Description', 'Action']

const IncidentsLayout = () => {
  const [open, setOpen] = useState(false)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [searchText, setSearchText] = useState('')
  // null = not searching (show store list), array = search results
  const [searchResults, setSearchResults] = useState<incidentTypes[] | null>(null)

  const {
    incident,
    pagination,
    isLoading,
    listOfIncident,
    addIncident,
    updateIncident,
    deleteIncident,
    searchIncident
  } = useIncidentStore()

  const { page, limit, total, totalPages } = pagination
  const isSearching = searchResults !== null
  const rows: incidentTypes[] = isSearching ? searchResults : (incident ?? [])

  const startEntry = total === 0 ? 0 : (page - 1) * limit + 1
  const endEntry = Math.min(page * limit, total)

  const {
    handleSubmit,
    control,
    reset,
    formState: { errors, isSubmitting }
  } = useForm<Partial<incidentTypes>>({
    defaultValues: InitialForm
  })

  // load incident list
  useEffect(() => {
    listOfIncident()
  }, [listOfIncident])

  // ---- Pagination ----
  const handlePageChange = (newPage: number) => {
    if (isSearching) return
    if (newPage < 1 || newPage > totalPages || newPage === page) return
    listOfIncident(newPage, limit)
  }

  const getPageNumber = () => {
    const windowSize = 5
    let start = Math.max(1, page - Math.floor(windowSize / 2))
    const end = Math.min(totalPages, start + windowSize - 1)
    start = Math.max(1, end - windowSize + 1)
    return Array.from({ length: end - start + 1 }, (_, i) => start + i)
  }

  // ---- Search ----
  const handleSearch = async () => {
    const term = searchText.trim()

    // empty search -> go back to the normal list
    if (!term) {
      handleClearSearch()
      return
    }

    const res = await searchIncident(term)
    // store returns undefined when nothing is found / request fails
    setSearchResults(res ?? [])
  }

  const handleClearSearch = () => {
    setSearchText('')
    setSearchResults(null)
  }

  const handleSearchKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      handleSearch()
    }
  }

  // ---- Dialog / Form handlers ----
  const handleOpenAdd = () => {
    setEditingId(null)
    reset(InitialForm)
    setOpen(true)
  }

  const handleClose = () => {
    setOpen(false)
    setEditingId(null)
    reset(InitialForm)
  }

  const handleEdit = (item: incidentTypes) => {
    setEditingId(item.id)
    reset({
      title: item.title ?? '',
      point: item.point,
      isNegative: item.isNegative ?? false,
      description: item.description ?? ''
    })
    setOpen(true)
  }

  const handleDelete = async (id: number) => {
    if (!window.confirm('Are you sure you want to delete this incident?')) return
    await deleteIncident(id)
    handleClearSearch() // list was refreshed, drop stale search results
  }

  const onSubmit: SubmitHandler<Partial<incidentTypes>> = async data => {
    editingId !== null ? await updateIncident(editingId, data) : await addIncident(data)

    handleClose()
    handleClearSearch()
  }

  return (
    <>
      <div className='flex'>
        <Typography variant='h6' component='h3'>
          Incidents
        </Typography>
        <nav style={{ marginLeft: 'auto' }}>
          <Typography variant='h6' component='h3' style={{ display: 'flex', alignItems: 'center' }}>
            <Link href='#' style={{ marginRight: '35px' }}>
              Dashboard
            </Link>
            <span style={{ marginRight: '10px' }}>|</span>
            <Link href='#' style={{ marginRight: '35px' }}>
              Behaviour Records
            </Link>
            <span style={{ marginRight: '35px' }}>|</span>
            <Link href='#'>Incidents</Link>
          </Typography>
        </nav>
      </div>

      {/* ---------------- Add / Edit Incident dialog ---------------- */}
      <Dialog open={open} onClose={handleClose} fullWidth maxWidth='sm'>
        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          <DialogTitle>{editingId !== null ? 'Edit Incident' : 'Add Incident'}</DialogTitle>
          <DialogContent>
            {/* Title */}
            <Controller
              name='title'
              control={control}
              rules={{ required: 'Please enter title' }}
              render={({ field }) => (
                <CustomTextField
                  {...field}
                  label='TITLE'
                  required
                  fullWidth
                  sx={{ marginTop: '20px' }}
                  value={field.value || ''}
                  error={!!errors.title}
                  helperText={errors.title?.message}
                />
              )}
            />

            {/* Point */}
            <Controller
              name='point'
              control={control}
              rules={{
                required: 'Please enter point',
                validate: value => Number.isInteger(value) || 'Point must be a whole number'
              }}
              render={({ field }) => (
                <CustomTextField
                  {...field}
                  label='POINT'
                  type='number'
                  required
                  fullWidth
                  sx={{ marginTop: '20px' }}
                  value={field.value ?? ''}
                  onChange={e => field.onChange(e.target.value === '' ? undefined : Number(e.target.value))}
                  error={!!errors.point}
                  helperText={errors.point?.message}
                />
              )}
            />

            {/* Negative */}
            <Controller
              name='isNegative'
              control={control}
              render={({ field }) => (
                <FormControlLabel
                  sx={{ marginTop: '10px', display: 'flex' }}
                  label='NEGATIVE INCIDENT'
                  control={<Switch checked={!!field.value} onChange={e => field.onChange(e.target.checked)} />}
                />
              )}
            />

            {/* Description */}
            <Controller
              name='description'
              control={control}
              rules={{ required: 'Please enter description' }}
              render={({ field }) => (
                <CustomTextField
                  {...field}
                  label='DESCRIPTION'
                  multiline
                  rows={3}
                  required
                  fullWidth
                  sx={{ marginTop: '10px' }}
                  value={field.value || ''}
                  error={!!errors.description}
                  helperText={errors.description?.message}
                />
              )}
            />
          </DialogContent>

          <DialogActions sx={{ justifyContent: 'center', gap: 1, pb: 4 }}>
            <Button variant='outlined' color='secondary' onClick={handleClose}>
              CANCEL
            </Button>
            <Button type='submit' variant='contained' disabled={isSubmitting || isLoading}>
              <CheckSharpIcon sx={{ mr: 1 }} />
              {editingId !== null ? 'UPDATE INCIDENT' : 'SAVE INCIDENT'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* ---- Table Section ----*/}
      <div className='incidents mt-4 ' style={{ flex: 1 }}>
        <Card sx={{ width: '100%', height: '105%' }}>
          <CardContent>
            <div className='container mb-5' style={{ display: 'flex', justifyContent: 'end' }}>
              <Button variant='contained' startIcon={<AddSharpIcon />} onClick={handleOpenAdd}>
                ADD
              </Button>
            </div>
            <div style={{ display: 'flex', alignItems: 'center' }}>
              <Typography variant='h6' component='h3' style={{ flex: 1, marginRight: '16%' }}>
                Incident List
              </Typography>
              <div style={{ flexGrow: 1 }}>
                <TextField
                  id='standard-search'
                  variant='standard'
                  placeholder='QUICK SEARCH'
                  value={searchText}
                  onChange={e => setSearchText(e.target.value)}
                  onKeyDown={handleSearchKeyDown}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position='start'>
                        <IconButton size='small' onClick={handleSearch} disabled={isLoading} title='Search'>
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
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr>
                    {TABLE_HEADERS.map((title, i) => (
                      <th
                        key={title}
                        style={{
                          padding: '8px',
                          textAlign: 'left',
                          backgroundColor: 'lightgray',
                          position: 'relative',
                          borderRadius:
                            i === 0 ? '5px 0 0 5px' : i === TABLE_HEADERS.length - 1 ? '0 5px 5px 0' : undefined
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center' }}>
                          <ArrowDownwardIcon style={{ marginRight: '8px' }} />
                          <span>{title}</span>
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                {/*----- Table body section ----- */}
                <tbody>
                  {rows.length === 0 ? (
                    <tr style={{ borderBottom: '1px solid #ddd' }}>
                      <td colSpan={TABLE_HEADERS.length} style={{ padding: '8px', textAlign: 'center' }}>
                        No Data Available in Table
                      </td>
                    </tr>
                  ) : (
                    rows.map((item: incidentTypes) => (
                      <tr key={item.id} style={{ borderBottom: '1px solid #ddd' }}>
                        <td style={{ padding: '8px' }}>{item.title}</td>
                        <td style={{ padding: '8px', color: item.isNegative ? '#d32f2f' : '#2e7d32' }}>{item.point}</td>
                        <td style={{ padding: '8px' }}>{item.description}</td>
                        <td style={{ padding: '8px' }}>
                          <Button
                            variant='outlined'
                            size='small'
                            onClick={() => handleEdit(item)}
                            disabled={isLoading}
                            style={{ borderRadius: '20px' }}
                          >
                            EDIT
                          </Button>
                          <Button
                            className='m-3 bg-red-300'
                            size='small'
                            onClick={() => handleDelete(item.id)}
                            disabled={isLoading}
                            style={{ borderRadius: '20px' }}
                          >
                            DELETE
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
          <div style={{ display: 'flex', justifyContent: 'space-between', padding: '16px' }}>
            <Typography variant='body2' style={{ marginLeft: '16px' }}>
              {isSearching
                ? `Showing ${rows.length} search result${rows.length === 1 ? '' : 's'}`
                : `Showing ${startEntry} to ${endEntry} of ${total} entries`}
            </Typography>
            {/*----- Page number section ----- */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: 'auto',
                cursor: 'pointer',
                marginRight: '50%'
              }}
            >
              <Button
                size='small'
                onClick={() => handlePageChange(page - 1)}
                disabled={isSearching || page <= 1 || isLoading}
                style={{
                  color: 'black',
                  padding: '4px 8px',
                  width: '30px',
                  minWidth: 'auto',
                  border: 'none'
                }}
              >
                <ArrowBackIcon style={{ transform: 'scale(0.8)' }} />
              </Button>
              {(isSearching ? [1] : getPageNumber()).map(p => (
                <Button
                  key={p}
                  size='small'
                  variant={p === (isSearching ? 1 : page) ? 'contained' : 'text'}
                  onClick={() => handlePageChange(p)}
                  disabled={isSearching || isLoading}
                  style={{ minWidth: '32px', padding: '4px 16px' }}
                  sx={
                    p === (isSearching ? 1 : page)
                      ? { background: theme.palette.primary.main, color: 'white' }
                      : undefined
                  }
                >
                  {p}
                </Button>
              ))}
              <Button
                size='small'
                onClick={() => handlePageChange(page + 1)}
                disabled={isSearching || page >= totalPages || isLoading}
                style={{
                  color: 'black',
                  padding: '4px 8px',
                  width: '30px',
                  minWidth: 'auto',
                  border: 'none'
                }}
              >
                <ArrowForwardIcon style={{ transform: 'scale(0.8)' }} />
              </Button>
            </div>
          </div>
        </Card>
      </div>
    </>
  )
}

export default IncidentsLayout
