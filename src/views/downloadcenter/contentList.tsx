'use client'
import * as React from 'react'
import {
  Button,
  Card,
  CardActions,
  CardContent,
  TextField,
  InputAdornment,
  ButtonGroup,
  Typography,
  MenuItem,
  Pagination,
  Checkbox
} from '@mui/material'
import Link from 'next/link'
import CustomTextField from '@core/components/mui/TextField'
import SearchSharpIcon from '@mui/icons-material/SearchSharp'
import CheckSharpIcon from '@mui/icons-material/CheckSharp'
import { useRef, useState } from 'react'
import { Icon } from '@iconify/react/dist/iconify.js'
import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward'
import { useContentListStore } from '@/stores/contentListStore'
import { useContentTypesStore } from '@/stores/contentTypesStore'
import { contentListTypes } from '@/types/contentList'
import SharedContentForm from '@/components/sharedContent/sharedContentForm'

const ContentListLayout = () => {
  const textFieldRef = useRef<HTMLInputElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [editingId, setEditingId] = useState<number | null>(null)
  const [formData, setFormData] = useState<Partial<contentListTypes>>({})
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [topSearch, setTopSearch] = useState('')
  const [searchResults, setSearchResults] = useState<contentListTypes[] | null>(null)

  // share
  const [selectedIds, setSelectedIds] = useState<number[]>([])
  const [shareOpen, setShareOpen] = useState(false)

  const {
    addContentList,
    listOfContentList,
    updateContentList,
    deleteContentList,
    searchContentList,
    isLoading,
    contentList,
    pagination
  } = useContentListStore()

  // only used to fill the content type dropdown
  const { listOfContentTypes, contentTypes } = useContentTypesStore()

  const { page = 1, limit, total, totalPages } = pagination

  const startEntry = total === 0 ? 0 : (page - 1) * limit + 1
  const endEntry = Math.min(page * limit, total)

  const handlePageChange = (_: React.ChangeEvent<unknown>, newPage: number) => {
    if (newPage < 1 || newPage > totalPages || newPage === page) return
    listOfContentList(newPage)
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

  // getting content list and content types (for the dropdown)
  // class / user lists for the share dialog are loaded inside SharedContentForm
  React.useEffect(() => {
    listOfContentList(1, 10)
    listOfContentTypes(1, 100)
  }, [listOfContentList, listOfContentTypes])

  const resetForm = () => {
    setEditingId(null)
    setFormData({})
    setSelectedFile(null)
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  const handleContentList = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault()

    if (!formData.contentTypesId) {
      alert('Please select content type')
      return
    }
    if (!formData.url?.trim() && !selectedFile && !formData.contentFile) {
      alert('Please enter a YouTube link or choose a file')
      return
    }

    const payload: Partial<contentListTypes> = {
      contentTypesId: formData.contentTypesId,
      url: formData.url?.trim() ?? '',
      // TODO: replace with the uploaded file path once the upload endpoint exists
      contentFile: selectedFile ? selectedFile.name : (formData.contentFile ?? null)
    }

    if (editingId !== null) {
      await updateContentList(editingId, payload)
    } else {
      await addContentList(payload)
    }
    resetForm()
    setSearchResults(null)
  }

  const handleEdit = (cl: contentListTypes) => {
    setEditingId(cl.id)
    setSelectedFile(null)
    setFormData({
      contentTypesId: cl.contentTypesId,
      url: cl.url ?? '',
      contentFile: cl.contentFile
    })
  }

  const handleDelete = async (id: number) => {
    if (!window.confirm('Are you sure you want to delete this content?')) return
    await deleteContentList(id)
    setSelectedIds(prev => prev.filter(selectedId => selectedId !== id))
    setSearchResults(null)
  }

  const runSearch = async (value: string) => {
    const trimmed = value.trim()
    if (!trimmed) {
      setSearchResults(null)
      return
    }
    const results = await searchContentList(trimmed)
    setSearchResults(results ?? [])
  }

  // search on Enter key; clearing the field shows the full list again
  const handleSearchKeyDown = async (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== 'Enter') return
    await runSearch(textFieldRef.current?.value ?? '')
  }

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.value === '') setSearchResults(null)
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null
    setSelectedFile(file)
  }

  const rows = searchResults ?? contentList ?? []

  // ---------- row selection ----------
  const visibleIds = rows.map((cl: contentListTypes) => cl.id)
  const allVisibleSelected = visibleIds.length > 0 && visibleIds.every(id => selectedIds.includes(id))
  const someVisibleSelected = visibleIds.some(id => selectedIds.includes(id))

  const handleToggleRow = (id: number) => {
    setSelectedIds(prev => (prev.includes(id) ? prev.filter(selectedId => selectedId !== id) : [...prev, id]))
  }

  const handleToggleAll = () => {
    setSelectedIds(prev =>
      allVisibleSelected ? prev.filter(id => !visibleIds.includes(id)) : Array.from(new Set([...prev, ...visibleIds]))
    )
  }

  // ---------- share dialog ----------
  const handleShareOpen = () => {
    if (selectedIds.length === 0) {
      alert('Please select at least one content')
      return
    }
    setShareOpen(true)
  }

  const thStyle = (radius: string): React.CSSProperties => ({
    padding: '8px',
    textAlign: 'left',
    backgroundColor: 'lightgray',
    borderRadius: radius,
    position: 'relative'
  })

  return (
    <>
      {/* Content List First Card*/}
      <div className='flex'>
        <Typography variant='h6' component='h3'>
          Content
        </Typography>
        <nav style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center' }}>
          <Typography variant='h6' component='h3' style={{ display: 'flex', alignItems: 'center' }}>
            <Link href='#' style={{ marginRight: '35px' }}>
              Dashboard
            </Link>
            <span style={{ marginRight: '10px' }}>|</span>
            <Link href='#' style={{ marginRight: '35px' }}>
              Download Center
            </Link>
            <span style={{ marginRight: '35px' }}>|</span>
            <Link href='#'>Content </Link>
          </Typography>
        </nav>
      </div>
      <div className='content mt-4' style={{ flex: 1 }}>
        <Card sx={{ width: '100%' }}>
          <CardContent>
            <div className='container' style={{ display: 'flex', gap: '75.25%' }}>
              <Typography variant='h6' component='h4'>
                Search
              </Typography>
            </div>

            <div className='container' style={{ display: 'flex' }}>
              <CustomTextField
                fullWidth
                placeholder='Name'
                label='NAME'
                id='custom-search'
                value={topSearch}
                onChange={(e: any) => {
                  setTopSearch(e.target.value)
                  if (e.target.value === '') setSearchResults(null)
                }}
                onKeyDown={(e: any) => e.key === 'Enter' && runSearch(topSearch)}
                style={{ marginTop: '20px', width: '100%' }}
              />
            </div>
            <div
              className='container mt-6'
              style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'flex-end' }}
            >
              <Button
                variant='contained'
                startIcon={<SearchSharpIcon />}
                onClick={() => runSearch(topSearch)}
                disabled={isLoading}
              >
                SEARCH
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Content List Second Card */}
      <div className='flex' style={{ display: 'flex' }}>
        <div className='contentAdd mt-4'>
          <Card sx={{ width: 300, minHeight: 405 }}>
            <CardContent>
              <Typography variant='h6' component='h3'>
                {editingId !== null ? 'Edit Content' : 'Add Content'}
              </Typography>
              <CustomTextField
                select
                fullWidth
                label='CONTENT TYPE*'
                id='content-type-select'
                value={formData.contentTypesId ?? ''}
                onChange={(e: any) => setFormData(prev => ({ ...prev, contentTypesId: Number(e.target.value) }))}
                style={{ margin: '20px 40px 0 0 ', width: '100%' }}
              >
                {(contentTypes ?? []).map(ct => (
                  <MenuItem key={ct.id} value={ct.id}>
                    {ct.name}
                  </MenuItem>
                ))}
              </CustomTextField>
              <CustomTextField
                fullWidth
                label='YOUTUBE LINK'
                id='youtube-link'
                value={formData.url ?? ''}
                onChange={(e: any) => setFormData(prev => ({ ...prev, url: e.target.value }))}
                style={{ margin: '20px 40px 0 0 ', width: '100%' }}
              />
              <div style={{ display: 'flex', alignItems: 'center', marginTop: '5%' }}>
                <hr style={{ flexGrow: '1', border: 'none', borderTop: '1px solid #D3D3D3' }} />
                <span style={{ padding: '0 10px' }}>OR</span>
                <hr style={{ flexGrow: 1, border: 'none', borderTop: '1px solid #D3D3D3' }} />
              </div>

              <input
                ref={fileInputRef}
                type='file'
                accept='.jpg,.png,.jpeg,.pdf,.doc,.docx,.mp4,.mp3,.txt'
                style={{ display: 'none' }}
                onChange={handleFileChange}
              />
              <CustomTextField
                placeholder='File'
                value={selectedFile?.name ?? formData.contentFile ?? ''}
                style={{ margin: '10px 40px 0 0 ', width: '100%' }}
                InputProps={{
                  readOnly: true,
                  endAdornment: (
                    <InputAdornment position='end'>
                      <Button
                        variant='contained'
                        style={{ height: '25px', width: '90px', fontSize: '0.75rem' }}
                        onClick={() => fileInputRef.current?.click()}
                      >
                        BROWSE
                      </Button>
                    </InputAdornment>
                  )
                }}
              />
              <span>(jpg,png,jpeg,pdf,doc,docx,mp4,mp3, txt are allowed for upload)</span>
            </CardContent>
            <CardActions style={{ display: 'flex', justifyContent: 'center' }}>
              <Button variant='contained' onClick={handleContentList} disabled={isLoading}>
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

        {/* Content List 2nd card */}
        <div className='contentList mt-4 mx-6' style={{ flex: 1 }}>
          <Card sx={{ width: '100%', minHeight: 270 }}>
            <CardContent>
              <Typography variant='h6' component='h3' style={{ flex: 1, marginRight: '10%' }}>
                Content List
              </Typography>
              <div style={{ display: 'flex', alignItems: 'center' }}>
                <div className='buttonGroup' style={{ marginTop: '10px', paddingRight: '10%' }}>
                  <Button variant='contained' onClick={handleShareOpen} disabled={selectedIds.length === 0}>
                    SHARE{selectedIds.length > 0 ? ` (${selectedIds.length})` : ''}
                  </Button>{' '}
                  <Button variant='contained'>GENERATE URL</Button>
                </div>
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
                      <Icon icon='mdi:table' style={{ fontSize: '1.3rem' }} />
                    </Button>
                  </ButtonGroup>
                </div>
              </div>

              {/* Table */}
              <div style={{ marginTop: '20px' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr>
                      <th style={thStyle('5px 0 0 5px')}>
                        <Checkbox
                          size='small'
                          checked={allVisibleSelected}
                          indeterminate={!allVisibleSelected && someVisibleSelected}
                          onChange={handleToggleAll}
                          disabled={rows.length === 0}
                        />
                      </th>
                      {[
                        { label: 'SL', radius: '0' },
                        { label: 'Document', radius: '0' },
                        { label: 'Content Type', radius: '0' },
                        { label: 'Size', radius: '0' },
                        { label: 'Uploaded By', radius: '0' },
                        { label: 'Created On', radius: '0' },
                        { label: 'Action', radius: '0 5px 5px 0' }
                      ].map(col => (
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
                        <td colSpan={8} style={{ padding: '8px', textAlign: 'center' }}>
                          No Data Available In Table
                        </td>
                      </tr>
                    ) : (
                      rows.map((cl: contentListTypes, index: number) => (
                        <tr key={cl.id} style={{ borderBottom: '1px solid #ddd' }}>
                          <td style={{ padding: '8px' }}>
                            <Checkbox
                              size='small'
                              checked={selectedIds.includes(cl.id)}
                              onChange={() => handleToggleRow(cl.id)}
                            />
                          </td>
                          <td style={{ padding: '8px' }}>{searchResults ? index + 1 : startEntry + index}</td>
                          <td style={{ padding: '8px' }}>
                            {cl.url ? (
                              <a href={cl.url} target='_blank' rel='noreferrer'>
                                {cl.url}
                              </a>
                            ) : (
                              cl.contentFile || '-'
                            )}
                          </td>
                          <td style={{ padding: '8px' }}>{cl.contentTypes?.name ?? '-'}</td>
                          <td style={{ padding: '8px' }}>-</td>
                          <td style={{ padding: '8px' }}>{cl.createdBy ?? '-'}</td>
                          <td style={{ padding: '8px' }}>{new Date(cl.createdAt).toLocaleDateString()}</td>
                          <td style={{ padding: '8px' }}>
                            <Button
                              variant='outlined'
                              size='small'
                              onClick={() => handleEdit(cl)}
                              disabled={isLoading}
                              style={{ borderRadius: '20px' }}
                            >
                              EDIT <ArrowDownwardIcon />
                            </Button>
                            <Button
                              className='m-3 bg-red-300'
                              size='small'
                              onClick={() => handleDelete(cl.id)}
                              disabled={isLoading}
                              style={{ borderRadius: '20px' }}
                            >
                              DELETE <ArrowDownwardIcon />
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
      </div>

      {/* Share dialog (add mode) */}
      <SharedContentForm
        open={shareOpen}
        onClose={() => setShareOpen(false)}
        contentListIds={selectedIds}
        onSuccess={() => setSelectedIds([])}
      />
    </>
  )
}

export default ContentListLayout
