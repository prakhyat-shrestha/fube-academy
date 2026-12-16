'use client'
import * as React from 'react'
import Card from '@mui/material/Card'
import CardActions from '@mui/material/CardActions'
import CardContent from '@mui/material/CardContent'
import Button from '@mui/material/Button'
import CustomTextField from '@/@core/components/mui/TextField'
import Typography from '@mui/material/Typography'
import CheckSharpIcon from '@mui/icons-material/CheckSharp'
import { TextField, InputAdornment, IconButton } from '@mui/material'
import SearchSharpIcon from '@mui/icons-material/SearchSharp'
import CloseIcon from '@mui/icons-material/Close'
import ButtonGroup from '@mui/material/ButtonGroup'
import { useRef, useState, useEffect, useMemo } from 'react'
import Link from 'next/link'
import { Icon } from '@iconify/react/dist/iconify.js'
import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward'
import ArrowUpwardIcon from '@mui/icons-material/ArrowUpward'
import ArrowBackIcon from '@mui/icons-material/ArrowBack'
import ArrowForwardIcon from '@mui/icons-material/ArrowForward'
import { useBookCategoriesStore } from '@/stores/bookCategoriesStore'
import { bookCategoriesTypes, bookCategoriesFormTypes } from '@/types/bookCategories'

const BookCategoriesLayout = () => {
  const textFieldRef = useRef<HTMLInputElement>(null)
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const [editingId, setEditingId] = useState<number | null>(null)
  const [formData, setFormData] = useState<Partial<bookCategoriesFormTypes>>({})
  const [searchText, setSearchText] = useState('')
  const [sortAsc, setSortAsc] = useState(true)

  const {
    bookCategories,
    isLoading,
    pagination,
    listOfBookCategories,
    addBookCategories,
    updateBookCategories,
    deleteBookCategories,
    searchBookCategories,
    resetFilters
  } = useBookCategoriesStore()

  const { page = 1, limit, total, totalPages } = pagination
  const isSearching = searchText.trim() !== ''

  const startEntry = total === 0 ? 0 : (page - 1) * limit + 1
  const endEntry = Math.min(page * limit, total)

  const handlePageChange = (newPage: number) => {
    if (isSearching) return
    if (newPage < 1 || newPage > totalPages || newPage === page) return
    listOfBookCategories(newPage)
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

  // getting book categories list (first load, 10 per page)
  useEffect(() => {
    listOfBookCategories(1, 10)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // clear pending debounce on unmount
  useEffect(() => {
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current)
    }
  }, [])

  // ---------- Search ----------
  const runSearch = async (value: string) => {
    const q = value.trim()
    if (q === '') {
      await resetFilters()
      return
    }
    await searchBookCategories(q)
  }

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value
    setSearchText(value)

    // debounce so we don't hit the API on every keystroke
    if (debounceRef.current) clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => runSearch(value), 500)
  }

  const handleSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      if (debounceRef.current) clearTimeout(debounceRef.current)
      runSearch(searchText)
    }
  }

  const handleClearSearch = () => {
    if (debounceRef.current) clearTimeout(debounceRef.current)
    setSearchText('')
    resetFilters()
  }

  // ---------- Form ----------
  const resetForm = () => {
    setEditingId(null)
    setFormData({})
  }

  const handleBookCategory = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault()

    if (!formData.name || !formData.name.trim()) {
      alert('Please enter category name')
      return
    }

    const payload = { ...formData, name: formData.name.trim() } as bookCategoriesFormTypes

    if (editingId !== null) {
      await updateBookCategories(editingId, payload)
    } else {
      await addBookCategories(payload)
    }
    resetForm()
  }

  const handleEdit = (cat: bookCategoriesTypes) => {
    setEditingId(cat.id)
    setFormData({ name: cat.name })
  }

  const handleDelete = async (id: number) => {
    if (!window.confirm('Are you sure you want to delete this book category?')) return
    await deleteBookCategories(id)
    if (editingId === id) resetForm()
  }

  // ---------- Sorting (client side, current page) ----------
  const sortedCategories = useMemo(() => {
    const list = [...(bookCategories ?? [])]
    list.sort((a, b) => (sortAsc ? a.name.localeCompare(b.name) : b.name.localeCompare(a.name)))
    return list
  }, [bookCategories, sortAsc])

  const formatDate = (value?: string | null) => (value ? new Date(value).toLocaleDateString() : '-')

  // ---------- Export helpers ----------
  const getRows = () =>
    sortedCategories.map(c => [c.name, c.created?.name ?? '-', formatDate(c.createdAt), c.updated?.name ?? '-'])

  const headers = ['Category Name', 'Created By', 'Created At', 'Updated By']

  const handleCopy = async () => {
    const text = [headers, ...getRows()].map(r => r.join('\t')).join('\n')
    try {
      await navigator.clipboard.writeText(text)
      alert('Table copied to clipboard')
    } catch {
      alert('Unable to copy table')
    }
  }

  const handleExportCSV = () => {
    const escape = (v: string) => `"${String(v).replace(/"/g, '""')}"`
    const csv = [headers, ...getRows()].map(r => r.map(escape).join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'book-categories.csv'
    a.click()
    URL.revokeObjectURL(url)
  }

  const handlePrint = () => window.print()

  return (
    <>
      <div className='flex '>
        <Typography variant='h6' component='h3'>
          Book Categories
        </Typography>
        <nav style={{ marginLeft: '60%' }}>
          <Typography variant='h6' component='h3' style={{ display: 'flex', alignItems: 'center' }}>
            <Link href='#' style={{ marginRight: '25px' }}>
              Dashboard
            </Link>
            <span style={{ marginRight: '10px' }}>|</span>
            <Link href='#' style={{ marginRight: '25px' }}>
              Library
            </Link>
            <span style={{ marginRight: '25px' }}>|</span>
            <Link href='#'>Book Categories</Link>
          </Typography>
        </nav>
      </div>
      <div className='flex' style={{ display: 'flex' }}>
        {/* Add book category first card */}
        <div className='bookCategory mt-4'>
          <Card sx={{ width: 280, height: 220 }}>
            <CardContent>
              <Typography variant='h6' component='h3'>
                {editingId !== null ? 'Edit Book Category' : 'Add Book Category'}
              </Typography>

              <Typography variant='body2' component='div'>
                <CustomTextField
                  required
                  label='CATEGORY NAME'
                  value={formData.name ?? ''}
                  onChange={(e: any) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  style={{ marginTop: 20 }}
                />
              </Typography>
            </CardContent>
            <CardActions style={{ justifyContent: 'center' }}>
              <Button variant='contained' onClick={handleBookCategory} disabled={isLoading}>
                <CheckSharpIcon style={{ marginRight: 5 }} />
                {editingId !== null ? 'Update Category' : 'Save Category'}
              </Button>
              {editingId !== null && (
                <Button variant='outlined' color='secondary' onClick={resetForm}>
                  Cancel
                </Button>
              )}
            </CardActions>
          </Card>
        </div>

        {/* Book category list 2nd card */}
        <div className='bookCategoryList mt-4 mx-6' style={{ flex: 1 }}>
          <Card sx={{ width: '100%', height: 'calc(100vh - 155px)', display: 'flex', flexDirection: 'column' }}>
            <CardContent sx={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column' }}>
              <div style={{ display: 'flex', alignItems: 'center' }}>
                <Typography variant='h6' component='h3' style={{ flex: 1, marginRight: '16%' }}>
                  Book Category List
                </Typography>
                <div style={{ flexGrow: 1 }}>
                  <TextField
                    id='standard-search'
                    variant='standard'
                    placeholder='SEARCH'
                    value={searchText}
                    inputRef={textFieldRef}
                    onFocus={handleFocus}
                    onBlur={handleBlur}
                    onChange={handleSearchChange}
                    onKeyDown={handleSearchKeyDown}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position='start'>
                          <SearchSharpIcon />
                        </InputAdornment>
                      ),
                      endAdornment: searchText ? (
                        <InputAdornment position='end'>
                          <IconButton size='small' onClick={handleClearSearch} aria-label='Clear search'>
                            <CloseIcon fontSize='small' />
                          </IconButton>
                        </InputAdornment>
                      ) : null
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
                    <Button title='Copy Table' onClick={handleCopy}>
                      <Icon icon='material-symbols:file-copy-outline-sharp' />
                    </Button>
                    <Button title='Export to Excel'>
                      <Icon icon='mdi:file-excel-outline' />
                    </Button>
                    <Button title='Export to CSV' onClick={handleExportCSV}>
                      <Icon icon='mdi:file-document-outline' />
                    </Button>
                    <Button title='Export to PDF'>
                      <Icon icon='mdi:file-pdf-outline' />
                    </Button>
                    <Button title='Print' onClick={handlePrint}>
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
                          position: 'relative',
                          cursor: 'pointer'
                        }}
                        onClick={() => setSortAsc(prev => !prev)}
                      >
                        <div style={{ display: 'flex', alignItems: 'center' }}>
                          {sortAsc ? (
                            <ArrowDownwardIcon style={{ marginRight: '8px' }} />
                          ) : (
                            <ArrowUpwardIcon style={{ marginRight: '8px' }} />
                          )}
                          <span>Category Name</span>
                        </div>
                      </th>
                      <th
                        style={{
                          padding: '8px',
                          textAlign: 'left',
                          backgroundColor: 'lightgray',
                          position: 'relative'
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center' }}>
                          <ArrowDownwardIcon style={{ marginRight: '8px' }} />
                          <span>Created By</span>
                        </div>
                      </th>
                      <th
                        style={{
                          padding: '8px',
                          textAlign: 'left',
                          backgroundColor: 'lightgray',
                          position: 'relative'
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center' }}>
                          <ArrowDownwardIcon style={{ marginRight: '8px' }} />
                          <span>Created At</span>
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
                  <tbody className=''>
                    {sortedCategories.length === 0 && !isLoading && (
                      <tr>
                        <td colSpan={4} style={{ textAlign: 'center', padding: '24px' }}>
                          {isSearching ? 'No book categories match your search.' : 'No book categories found.'}
                        </td>
                      </tr>
                    )}
                    {sortedCategories.map((cat: bookCategoriesTypes) => (
                      <tr key={cat.id} style={{ borderBottom: '1px solid #ddd' }}>
                        <td style={{ paddingLeft: '4%' }}>{cat.name}</td>
                        <td style={{ paddingLeft: '4%' }}>{cat.created?.name ?? '-'}</td>
                        <td style={{ paddingLeft: '4%' }}>{formatDate(cat.createdAt)}</td>
                        <td style={{ padding: '8px' }}>
                          <Button
                            variant='outlined'
                            size='small'
                            onClick={() => handleEdit(cat)}
                            disabled={isLoading}
                            style={{ borderRadius: '20px' }}
                          >
                            EDIT <ArrowDownwardIcon />
                          </Button>
                          <Button
                            className='m-3 bg-red-300'
                            size='small'
                            onClick={() => handleDelete(cat.id)}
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
                Showing {startEntry} to {endEntry} of {total} entries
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
                  size='small'
                  onClick={() => handlePageChange(page - 1)}
                  disabled={page <= 1 || isLoading || isSearching}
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
                    disabled={isLoading || isSearching}
                    style={{ minWidth: '32px', padding: '4px 8px' }}
                  >
                    {p}
                  </Button>
                ))}
                <Button
                  size='small'
                  onClick={() => handlePageChange(page + 1)}
                  disabled={page >= totalPages || isLoading || isSearching}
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

export default BookCategoriesLayout
