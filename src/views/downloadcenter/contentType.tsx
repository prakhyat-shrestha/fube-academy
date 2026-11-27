'use client'
import * as React from 'react'
import Card from '@mui/material/Card'
import CardActions from '@mui/material/CardActions'
import CardContent from '@mui/material/CardContent'
import Button from '@mui/material/Button'
import CustomTextField from '@/@core/components/mui/TextField'
import Typography from '@mui/material/Typography'
import CheckSharpIcon from '@mui/icons-material/CheckSharp'
import { TextField, InputAdornment } from '@mui/material'
import SearchSharpIcon from '@mui/icons-material/SearchSharp'
import ButtonGroup from '@mui/material/ButtonGroup'
import { useRef, useState } from 'react'
import Link from 'next/link'
import { Icon } from '@iconify/react/dist/iconify.js'
import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward'
import ArrowBackIcon from '@mui/icons-material/ArrowBack'
import ArrowForwardIcon from '@mui/icons-material/ArrowForward'
import { useContentTypesStore } from '@/stores/contentTypesStore'
import { contentTypesTypes } from '@/types/contentTypes'

const ContentTypeLayout = () => {
  const textFieldRef = useRef<HTMLInputElement>(null)

  const [editingId, setEditingId] = useState<number | null>(null)
  const [formData, setFormData] = useState<Partial<contentTypesTypes>>({})
  const [searchResults, setSearchResults] = useState<contentTypesTypes[] | null>(null)

  const {
    addContentTypes,
    listOfContentTypes,
    updateContentTypes,
    deleteContentTypes,
    searchContentTypes,
    isLoading,
    contentTypes,
    pagination
  } = useContentTypesStore()

  const { page = 1, limit, total, totalPages } = pagination

  const startEntry = total === 0 ? 0 : (page - 1) * limit + 1
  const endEntry = Math.min(page * limit, total)

  const handlePageChange = (newPage: number) => {
    if (newPage < 1 || newPage > totalPages || newPage === page) return
    listOfContentTypes(newPage)
  }

  const getPageNumber = () => {
    const windowSize = 5
    let start = Math.max(1, page - Math.floor(windowSize / 2))
    const end = Math.min(totalPages, start + windowSize - 1)
    start = Math.max(1, end - windowSize + 1)
    return Array.from({ length: end - start + 1 }, (_, i) => start + i)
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

  //getting content type list
  React.useEffect(() => {
    listOfContentTypes(page, 10)
  }, [listOfContentTypes])

  const resetForm = () => {
    setEditingId(null)
    setFormData({})
  }

  const handleContentType = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault()

    if (!formData.name?.trim()) {
      alert('Please enter name')
      return
    }

    const payload: Partial<contentTypesTypes> = {
      name: formData.name.trim(),
      description: formData.description?.trim() || undefined
    }

    if (editingId !== null) {
      await updateContentTypes(editingId, payload)
    } else {
      await addContentTypes(payload)
    }
    resetForm()
    setSearchResults(null)
  }

  const handleEdit = (ct: contentTypesTypes) => {
    setEditingId(ct.id)
    setFormData({
      name: ct.name,
      description: ct.description ?? ''
    })
  }

  const handleDelete = async (id: number) => {
    if (!window.confirm('Are you sure you want to delete this content type?')) return
    await deleteContentTypes(id)
    setSearchResults(null)
  }

  // search on Enter key; clearing the field shows the full list again
  const handleSearchKeyDown = async (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== 'Enter') return
    const value = textFieldRef.current?.value.trim() ?? ''
    if (!value) {
      setSearchResults(null)
      return
    }
    const results = await searchContentTypes(value)
    setSearchResults(results ?? [])
  }

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.value === '') setSearchResults(null)
  }

  const rows = searchResults ?? contentTypes ?? []

  return (
    <>
      <div className='flex '>
        <Typography variant='h6' component='h3'>
          Content Type
        </Typography>
        <nav style={{ marginLeft: '61%' }}>
          <Typography variant='h6' component='h3' style={{ display: 'flex', alignItems: 'center' }}>
            <Link href='#' style={{ marginRight: '25px' }}>
              Dashboard
            </Link>
            <span style={{ marginRight: '10px' }}>|</span>
            <Link href='#' style={{ marginRight: '25px' }}>
              Download Center
            </Link>
            <span style={{ marginRight: '25px' }}>|</span>
            <Link href='#'>Content Type</Link>
          </Typography>
        </nav>
      </div>
      <div className='flex' style={{ display: 'flex' }}>
        {/* Add contentType first card */}
        <div className='contentType mt-4'>
          <Card sx={{ width: 280, height: 325 }}>
            <CardContent>
              <Typography variant='h6' component='h3'>
                {editingId !== null ? 'Edit Content Type' : 'Add Content Type'}
              </Typography>
              <Typography variant='body2' component='div'>
                <CustomTextField
                  required
                  label='NAME'
                  value={formData.name ?? ''}
                  onChange={(e: any) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  style={{ marginTop: 20 }}
                />
              </Typography>
              <Typography variant='body2' component='div'>
                <CustomTextField
                  label='DESCRIPTION'
                  multiline
                  rows={3}
                  value={formData.description ?? ''}
                  onChange={(e: any) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                  style={{ marginTop: 20 }}
                />
              </Typography>
            </CardContent>
            <CardActions style={{ display: 'flex', justifyContent: 'center' }}>
              <Button variant='contained' onClick={handleContentType} disabled={isLoading}>
                <CheckSharpIcon style={{ marginRight: 5 }} />
                {editingId !== null ? 'UPDATE' : 'SAVE'}
              </Button>
              {editingId !== null && (
                <Button variant='outlined' color='secondary' onClick={resetForm}>
                  Cancel
                </Button>
              )}
            </CardActions>
          </Card>
        </div>

        {/* Content Type list 2nd card */}
        <div className='contentList mt-4 mx-6' style={{ flex: 1 }}>
          <Card sx={{ width: '100%', height: 'calc(100vh - 155px)', display: 'flex', flexDirection: 'column' }}>
            <CardContent sx={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column' }}>
              <div style={{ display: 'flex', alignItems: 'center' }}>
                <Typography variant='h6' component='h3' style={{ flex: 1, marginRight: '16%' }}>
                  Content Type List
                </Typography>
                <div style={{ flexGrow: 1 }}>
                  <TextField
                    id='standard-search'
                    variant='standard'
                    placeholder='SEARCH'
                    inputRef={textFieldRef}
                    onFocus={handleFocus}
                    onBlur={handleBlur}
                    onKeyDown={handleSearchKeyDown}
                    onChange={handleSearchChange}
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
              <div style={{ marginTop: '20px', flex: 1, minHeight: 0, overflowY: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr>
                      <th
                        style={{
                          padding: '8px',
                          textAlign: 'left',
                          backgroundColor: 'lightgray',
                          borderRadius: '5px 0 0 5px',
                          position: 'relative'
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center' }}>
                          <ArrowDownwardIcon style={{ marginRight: '8px' }} />
                          <span>Name</span>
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
                          <span>Description</span>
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
                    {rows.map((ct: contentTypesTypes) => (
                      <tr key={ct.id} style={{ borderBottom: '1px solid #ddd' }}>
                        <td style={{ padding: '8px' }}>{ct.name}</td>
                        <td style={{ padding: '8px' }}>{ct.description || '-'}</td>
                        <td style={{ padding: '8px' }}>
                          <Button
                            variant='outlined'
                            size='small'
                            onClick={() => handleEdit(ct)}
                            disabled={isLoading}
                            style={{ borderRadius: '20px' }}
                          >
                            EDIT <ArrowDownwardIcon />
                          </Button>
                          <Button
                            className='m-3 bg-red-300'
                            size='small'
                            onClick={() => handleDelete(ct.id)}
                            disabled={isLoading}
                            style={{ borderRadius: '20px' }}
                          >
                            DELETE <ArrowDownwardIcon />
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
            {/* Pagination */}
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '16px' }}>
              <Typography variant='body2' style={{ marginLeft: '16px' }}>
                {searchResults
                  ? `Found ${searchResults.length} entries`
                  : `Showing ${startEntry} to ${endEntry} of ${total} entries`}
              </Typography>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: 'auto',
                  cursor: 'pointer'
                }}
              >
                <Button
                  title='Previous'
                  size='small'
                  onClick={() => handlePageChange(page - 1)}
                  disabled={page <= 1 || isLoading || !!searchResults}
                  style={{
                    color: 'black',
                    marginRight: '10px',
                    padding: '4px 8px',
                    width: '30px',
                    minWidth: 'auto',
                    border: 'none'
                  }}
                >
                  <ArrowBackIcon style={{ fontSize: '16px' }} />
                </Button>
                {getPageNumber().map(p => (
                  <Button
                    key={p}
                    size='small'
                    variant={p === page ? 'contained' : 'text'}
                    onClick={() => handlePageChange(p)}
                    disabled={isLoading || !!searchResults}
                    style={{ minWidth: '32px', padding: '4px 8px' }}
                  >
                    {p}
                  </Button>
                ))}
                <Button
                  size='small'
                  title='Next'
                  onClick={() => handlePageChange(page + 1)}
                  disabled={page >= totalPages || isLoading || !!searchResults}
                  style={{
                    color: 'black',
                    marginLeft: '10px',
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
      </div>
    </>
  )
}

export default ContentTypeLayout
