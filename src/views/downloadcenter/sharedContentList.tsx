'use client'
import * as React from 'react'
import { useEffect, useRef, useState } from 'react'
import { Typography, TextField, InputAdornment, Pagination } from '@mui/material'
import Link from 'next/link'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Button from '@mui/material/Button'
import ButtonGroup from '@mui/material/ButtonGroup'
import SearchSharpIcon from '@mui/icons-material/SearchSharp'
import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward'
import { Icon } from '@iconify/react/dist/iconify.js'
import { useSharedContentStore } from '@/stores/sharedContent'
import { sharedContentDisplayTypes } from '@/types/sharedContent'
import SharedContentForm from '@/components/sharedContent/sharedContentForm'

const formatDateTime = (value: string) => new Date(value).toLocaleString()

// who the row was sent to
const getSendTo = (item: sharedContentDisplayTypes) => {
  switch (item.sendType) {
    case 'GROUP':
      return item.groupRole?.length ? item.groupRole.join(', ') : '-'
    case 'INDIVIDUAL':
      return item.user?.name ?? '-'
    case 'CLASS':
      return item.classSection ? `${item.classSection.class.name} - ${item.classSection.section.name}` : '-'
    default:
      return '-'
  }
}

const thStyle = (radius: string): React.CSSProperties => ({
  padding: '8px',
  textAlign: 'left',
  backgroundColor: 'lightgray',
  borderRadius: radius,
  position: 'relative'
})

const COLUMNS = [
  { label: 'SL', radius: '5px 0 0 5px' },
  { label: 'Title', radius: '0' },
  { label: 'Content', radius: '0' },
  { label: 'Send To', radius: '0' },
  { label: 'Share Date', radius: '0' },
  { label: 'Valid Upto', radius: '0' },
  { label: 'Shared By', radius: '0' },
  { label: 'Description', radius: '0' },
  { label: 'Action', radius: '0 5px 5px 0' }
]

const SharedContentListLayout = () => {
  const textFieldRef = useRef<HTMLInputElement>(null)

  const [searchResults, setSearchResults] = useState<sharedContentDisplayTypes[] | null>(null)
  const [editOpen, setEditOpen] = useState(false)
  const [editingItem, setEditingItem] = useState<sharedContentDisplayTypes | null>(null)

  const { sharedContent, pagination, isLoading, listOfSharedContent, deleteSharedContent, searchSharedContent } =
    useSharedContentStore()

  const { page = 1, limit, total, totalPages } = pagination

  const startEntry = total === 0 ? 0 : (page - 1) * limit + 1
  const endEntry = Math.min(page * limit, total)

  useEffect(() => {
    listOfSharedContent(1, 10)
  }, [listOfSharedContent])

  const handleFocus = () => {
    if (textFieldRef.current) textFieldRef.current.placeholder = ''
  }

  const handleBlur = () => {
    if (textFieldRef.current && textFieldRef.current.value === '') {
      textFieldRef.current.placeholder = 'QUICK SEARCH'
    }
  }

  const handlePageChange = (_: React.ChangeEvent<unknown>, newPage: number) => {
    if (newPage < 1 || newPage > totalPages || newPage === page) return
    listOfSharedContent(newPage)
  }

  // search on Enter key; clearing the field shows the full list again
  const handleSearchKeyDown = async (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== 'Enter') return
    const value = (textFieldRef.current?.value ?? '').trim()
    if (!value) {
      setSearchResults(null)
      return
    }
    const results = await searchSharedContent(value)
    setSearchResults(results ?? [])
  }

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.value === '') setSearchResults(null)
  }

  const handleEdit = (item: sharedContentDisplayTypes) => {
    setEditingItem(item)
    setEditOpen(true)
  }

  const handleEditClose = () => {
    setEditOpen(false)
    setEditingItem(null)
  }

  const handleDelete = async (id: number) => {
    if (!window.confirm('Are you sure you want to delete this shared content?')) return
    await deleteSharedContent(id)
    setSearchResults(null)
  }

  // after an edit, reload the list and drop any stale search results
  const handleEditSuccess = async () => {
    setSearchResults(null)
    await listOfSharedContent()
  }

  const rows = searchResults ?? sharedContent ?? []

  return (
    <>
      <div className='flex'>
        <Typography variant='h6' component='h3'>
          Shared Content
        </Typography>
        <nav style={{ marginLeft: 'auto' }}>
          <Typography variant='h6' component='h3' style={{ display: 'flex', alignItems: 'center' }}>
            <Link href='#' style={{ marginRight: '35px' }}>
              Dashboard
            </Link>
            <span style={{ marginRight: '10px' }}>|</span>
            <Link href='#' style={{ marginRight: '35px' }}>
              Download Center
            </Link>
            <span style={{ marginRight: '35px' }}>|</span>
            <Link href='#'>Shared Content</Link>
          </Typography>
        </nav>
      </div>

      {/* ---- Table Section ---- */}
      <div className='sharedContent mt-4 ' style={{ flex: 1 }}>
        <Card sx={{ width: '100%', minHeight: 270 }}>
          <CardContent>
            <div style={{ display: 'flex', alignItems: 'center' }}>
              <Typography variant='h6' component='h3' style={{ flex: 1, marginRight: '16%' }}>
                Shared Content List
              </Typography>
              <div style={{ flexGrow: 1 }}>
                <TextField
                  id='standard-search'
                  variant='standard'
                  placeholder='QUICK SEARCH'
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
              {/* ---------- Button Group Section ---------- */}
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
                    <Icon icon='mdi:table' style={{ fontSize: '1.3rem' }} />
                  </Button>
                </ButtonGroup>
              </div>
            </div>

            {/* --------- Table section -------- */}
            <div style={{ marginTop: '20px', overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr>
                    {COLUMNS.map(col => (
                      <th key={col.label} style={thStyle(col.radius)}>
                        <div style={{ display: 'flex', alignItems: 'center' }}>
                          <ArrowDownwardIcon style={{ marginRight: '8px' }} />
                          <span>{col.label}</span>
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.length === 0 ? (
                    <tr style={{ borderBottom: '1px solid #ddd' }}>
                      <td colSpan={COLUMNS.length} style={{ padding: '8px', textAlign: 'center' }}>
                        No Data Available In Table
                      </td>
                    </tr>
                  ) : (
                    rows.map((item: sharedContentDisplayTypes, index: number) => (
                      <tr key={item.id} style={{ borderBottom: '1px solid #ddd' }}>
                        <td style={{ padding: '8px' }}>{searchResults ? index + 1 : startEntry + index}</td>
                        <td style={{ padding: '8px' }}>{item.title}</td>
                        <td style={{ padding: '8px' }}>
                          {item.contentList?.url ? (
                            <a href={item.contentList.url} target='_blank' rel='noreferrer'>
                              {item.contentList.url}
                            </a>
                          ) : (
                            '-'
                          )}
                        </td>
                        <td style={{ padding: '8px' }}>
                          {item.sendType}: {getSendTo(item)}
                        </td>
                        <td style={{ padding: '8px' }}>{formatDateTime(item.shareDate)}</td>
                        <td style={{ padding: '8px' }}>{formatDateTime(item.validUpTo)}</td>
                        <td style={{ padding: '8px' }}> {item.updated?.name ?? item.created?.name ?? '-'}</td>
                        <td style={{ padding: '8px' }}>{item.description || '-'}</td>
                        <td style={{ padding: '8px', whiteSpace: 'nowrap' }}>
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
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px' }}>
            <Typography variant='body2' style={{ marginLeft: '16px' }}>
              {searchResults
                ? `Found ${searchResults.length} entries`
                : `Showing ${startEntry} to ${endEntry} of ${total} entries`}
            </Typography>
            <Pagination
              count={totalPages}
              page={page}
              onChange={handlePageChange}
              color='primary'
              shape='rounded'
              showFirstButton
              showLastButton
              disabled={isLoading || !!searchResults}
            />
          </div>
        </Card>
      </div>

      {/* Share dialog (edit mode) */}
      <SharedContentForm
        open={editOpen}
        onClose={handleEditClose}
        editingItem={editingItem}
        onSuccess={handleEditSuccess}
      />
    </>
  )
}

export default SharedContentListLayout
