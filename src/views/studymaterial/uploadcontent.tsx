'use client'
import * as React from 'react'
import { useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import {
  Button,
  Card,
  CardActions,
  CardContent,
  TextField,
  InputAdornment,
  ButtonGroup,
  FormControlLabel,
  MenuItem,
  IconButton,
  Typography,
  CircularProgress,
  Checkbox,
  FormGroup
} from '@mui/material'
import CustomTextField from '@/@core/components/mui/TextField'
import CheckSharpIcon from '@mui/icons-material/CheckSharp'
import SearchSharpIcon from '@mui/icons-material/SearchSharp'
import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward'
import ArrowBackIcon from '@mui/icons-material/ArrowBack'
import ArrowForwardIcon from '@mui/icons-material/ArrowForward'
import { Icon } from '@iconify/react/dist/iconify.js'

import { useUploadContentStore } from '@/stores/uploadContentStore'
import { useClassStore } from '@/stores/classStore'
import { errorMessage } from '@/views/errorHandling/error'
import { Availability, ContentType, uploadContentFormTypes, uploadContentTypes } from '@/types/uploadContent'

const CONTENT_TYPES: { value: ContentType; label: string }[] = [
  { value: 'ASSIGNMENT', label: 'Assignment' },
  { value: 'SYLLABUS', label: 'Syllabus' },
  { value: 'OTHER_DOWNLOAD', label: 'Other Downloads' }
]

// Record forces every Availability value to have a label
const AVAILABILITY_LABEL: Record<Availability, string> = {
  ADMIN: 'All Admin',
  CLASS: 'Class',
  STUDENT: 'Student'
}

// Options derived from the labels, so there is only one place to edit
const AVAILABILITY_OPTIONS = (Object.keys(AVAILABILITY_LABEL) as Availability[]).map(value => ({
  value,
  label: AVAILABILITY_LABEL[value]
}))

const TYPE_LABEL: Record<ContentType, string> = {
  ASSIGNMENT: 'Assignment',
  SYLLABUS: 'Syllabus',
  OTHER_DOWNLOAD: 'Other Downloads'
}

const today = () => new Date().toISOString().slice(0, 10)

interface FormState {
  contentTitle: string
  contentType: ContentType | ''
  availability: Availability[]
  classId: number | ''
  classSectionId: number | ''
  date: string
  description: string
  sourceUrl: string
  file: File | null
}

const emptyForm = (): FormState => ({
  contentTitle: '',
  contentType: '',
  availability: ['ADMIN'],
  classId: '',
  classSectionId: '',
  date: today(),
  description: '',
  sourceUrl: '',
  file: null
})

const headerCell = (radius: string): React.CSSProperties => ({
  padding: '8px',
  textAlign: 'left',
  backgroundColor: 'lightgray',
  borderRadius: radius
})

const COLUMNS = ['SL', 'Content Title', 'Type', 'Date', 'Available For', 'Class(Section)', 'Action']

const UploadContentLayout = () => {
  const {
    uploadContent,
    isLoading,
    pagination,
    listOfUploadContent,
    addUploadContent,
    updateUploadContent,
    deleteUploadContent,
    searchUploadContent
  } = useUploadContentStore()
  const { classes, listOfClass } = useClassStore()

  const [form, setForm] = useState<FormState>(emptyForm())
  const [editingId, setEditingId] = useState<number | null>(null)
  const [search, setSearch] = useState('')
  const [searchResults, setSearchResults] = useState<uploadContentTypes[] | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    listOfUploadContent()
    listOfClass()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Debounced search
  useEffect(() => {
    if (!search.trim()) {
      setSearchResults(null)
      return
    }
    const t = setTimeout(async () => {
      const data = await searchUploadContent(search.trim())
      setSearchResults(data ?? [])
    }, 400)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search])

  const isStudent = form.availability.includes('STUDENT')

  const sectionsOfSelectedClass = useMemo(
    () => classes?.find(c => c.id === form.classId)?.sections ?? [],
    [classes, form.classId]
  )

  // classSectionId -> "Class (Section)" label
  const classSectionLabel = useMemo(() => {
    const map = new Map<number, string>()
    classes?.forEach(c => c.sections?.forEach(s => map.set(s.classSectionId, `${c.name} (${s.name})`)))
    return map
  }, [classes])

  const rows = searchResults ?? uploadContent

  const setField = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setForm(prev => ({ ...prev, [key]: value }))

  const handleAvailabilityChange = (value: Availability) => {
    setForm(prev => {
      const updatedAvailability = prev.availability.includes(value)
        ? prev.availability.filter(item => item !== value)
        : [...prev.availability, value]

      return {
        ...prev,
        availability: updatedAvailability,
        ...(!updatedAvailability.includes('STUDENT') ? { classId: '' as const, classSectionId: '' as const } : {})
      }
    })
  }

  const handleClassChange = (classId: number) => {
    setForm(prev => ({ ...prev, classId, classSectionId: '' }))
  }

  const resetForm = () => {
    setForm(emptyForm())
    setEditingId(null)
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  const validate = () => {
    if (!form.contentTitle.trim()) return 'Content title is required.'
    if (!form.contentType) return 'Content type is required.'
    if (form.availability.length === 0) return 'Select at least one availability.'
    if (isStudent && !form.classId) return 'Class is required.'
    if (isStudent && !form.classSectionId) return 'Section is required.'
    return null
  }

  const handleSave = async () => {
    const error = validate()
    if (error) return errorMessage(error)

    const payload: uploadContentFormTypes = {
      contentTitle: form.contentTitle.trim(),
      contentType: form.contentType as ContentType,
      availability: form.availability,
      date: form.date,
      description: form.description.trim() || null,
      sourceUrl: form.sourceUrl.trim() || null,
      // null clears an old section when Student is unticked while editing
      classSectionId: isStudent && form.classSectionId ? Number(form.classSectionId) : undefined,
      ...(form.file ? { file: form.file } : {})
    }

    if (editingId) await updateUploadContent(editingId, payload)
    else await addUploadContent(payload)

    resetForm()
  }

  const handleEdit = (item: uploadContentTypes) => {
    const parentClass = item.classSectionId
      ? classes?.find(c => c.sections?.some(s => s.classSectionId === item.classSectionId))
      : undefined

    setEditingId(item.id)
    setForm({
      contentTitle: item.contentTitle,
      contentType: item.contentType,
      availability: [...item.availability],
      classId: parentClass?.id ?? '',
      classSectionId: item.availability.includes('STUDENT') ? (item.classSectionId ?? '') : '',
      date: item.date?.slice(0, 10) || today(),
      description: item.description ?? '',
      sourceUrl: item.sourceUrl ?? '',
      file: null
    })
  }

  const handleDelete = async (id: number) => {
    if (!window.confirm('Delete this content?')) return
    await deleteUploadContent(id)
    if (editingId === id) resetForm()
  }

  const handlePageChange = (page: number) => {
    if (page < 1 || page > pagination.totalPages) return
    listOfUploadContent(page, pagination.limit)
  }

  const showingFrom = rows.length === 0 ? 0 : (pagination.page - 1) * pagination.limit + 1
  const showingTo = searchResults ? rows.length : Math.min(pagination.page * pagination.limit, pagination.total)
  const totalEntries = searchResults ? rows.length : pagination.total

  return (
    <>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap' }}>
        <Typography variant='h6' component='h3'>
          Upload Content List
        </Typography>
        <nav>
          <Typography variant='h6' component='h3' style={{ display: 'flex', alignItems: 'center' }}>
            <Link href='#' style={{ marginRight: '25px' }}>
              Dashboard
            </Link>
            <span style={{ marginRight: '25px' }}>|</span>
            <Link href='#' style={{ marginRight: '25px' }}>
              Study Material
            </Link>
            <span style={{ marginRight: '25px' }}>|</span>
            <Link href='#'>Upload Content List</Link>
          </Typography>
        </nav>
      </div>

      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 24 }}>
        {/* Upload content form */}
        <div className='mt-4' style={{ width: 300, flexShrink: 0 }}>
          <Card>
            <CardContent>
              <Typography variant='h6' component='h3'>
                {editingId ? 'Edit Content' : 'Upload Content'}
              </Typography>

              <CustomTextField
                fullWidth
                label='CONTENT TITLE*'
                value={form.contentTitle}
                onChange={e => setField('contentTitle', e.target.value)}
                style={{ margin: '20px 0 0 0' }}
              />

              <CustomTextField
                select
                fullWidth
                label='CONTENT TYPE*'
                value={form.contentType}
                onChange={e => setField('contentType', e.target.value as ContentType)}
                SelectProps={{ displayEmpty: true }}
                InputLabelProps={{ shrink: true }}
                style={{ margin: '20px 0 0 0' }}
              >
                <MenuItem value='' disabled>
                  Select content type
                </MenuItem>
                {CONTENT_TYPES.map(t => (
                  <MenuItem key={t.value} value={t.value}>
                    {t.label}
                  </MenuItem>
                ))}
              </CustomTextField>

              <div style={{ marginTop: '20px' }}>
                <span>AVAILABLE FOR *</span>
                <FormGroup>
                  {AVAILABILITY_OPTIONS.map(o => (
                    <FormControlLabel
                      key={o.value}
                      label={o.label}
                      control={
                        <Checkbox
                          checked={form.availability.includes(o.value)}
                          onChange={() => handleAvailabilityChange(o.value)}
                        />
                      }
                    />
                  ))}
                </FormGroup>
              </div>

              <CustomTextField
                select
                fullWidth
                label='CLASS *'
                value={form.classId}
                onChange={e => handleClassChange(Number(e.target.value))}
                disabled={!isStudent}
                SelectProps={{ displayEmpty: true }}
                InputLabelProps={{ shrink: true }}
                style={{ margin: '20px 0 0 0' }}
              >
                <MenuItem value='' disabled>
                  Select class
                </MenuItem>
                {classes
                  ?.filter(c => c.activeStatus)
                  .map(c => (
                    <MenuItem key={c.id} value={c.id}>
                      {c.name}
                    </MenuItem>
                  ))}
              </CustomTextField>

              <CustomTextField
                select
                fullWidth
                label='SECTION *'
                value={form.classSectionId}
                onChange={e => setField('classSectionId', Number(e.target.value))}
                disabled={!isStudent || !form.classId}
                SelectProps={{ displayEmpty: true }}
                InputLabelProps={{ shrink: true }}
                style={{ margin: '20px 0 0 0' }}
              >
                <MenuItem value='' disabled>
                  Select section
                </MenuItem>
                {sectionsOfSelectedClass
                  .filter(s => s.activeStatus)
                  .map(s => (
                    <MenuItem key={s.classSectionId} value={s.classSectionId}>
                      {s.name}
                    </MenuItem>
                  ))}
              </CustomTextField>

              <CustomTextField
                label='DATE'
                type='date'
                value={form.date}
                onChange={e => setField('date', e.target.value)}
                InputLabelProps={{ shrink: true }}
                style={{ margin: '20px 0 0 0', width: '100%' }}
              />

              <CustomTextField
                label='DESCRIPTION'
                multiline
                rows={2}
                value={form.description}
                onChange={e => setField('description', e.target.value)}
                style={{ margin: '20px 0 0 0', width: '100%' }}
              />

              <CustomTextField
                fullWidth
                label='SOURCE URL'
                value={form.sourceUrl}
                onChange={e => setField('sourceUrl', e.target.value)}
                style={{ margin: '20px 0 0 0' }}
              />

              <input
                ref={fileInputRef}
                type='file'
                hidden
                accept='.jpg,.jpeg,.png,.pdf,.doc,.docx,.mp4,.mp3,.txt'
                onChange={e => setField('file', e.target.files?.[0] ?? null)}
              />
              <CustomTextField
                value={form.file?.name ?? ''}
                placeholder='File'
                style={{ margin: '20px 0 0 0', width: '100%' }}
                InputProps={{
                  readOnly: true,
                  endAdornment: (
                    <InputAdornment position='end'>
                      <Button
                        variant='contained'
                        onClick={() => fileInputRef.current?.click()}
                        style={{ height: '25px', width: '90px', fontSize: '0.75rem' }}
                      >
                        BROWSE
                      </Button>
                    </InputAdornment>
                  )
                }}
              />
              <span style={{ fontSize: '0.75rem' }}>
                (jpg, png, jpeg, pdf, doc, docx, mp4, mp3, txt are allowed for upload)
              </span>
            </CardContent>

            <CardActions style={{ justifyContent: 'center', gap: 8 }}>
              <Button variant='contained' onClick={handleSave} disabled={isLoading}>
                {isLoading ? (
                  <CircularProgress size={16} style={{ marginRight: 5 }} />
                ) : (
                  <CheckSharpIcon style={{ marginRight: 5 }} />
                )}
                {editingId ? 'UPDATE' : 'SAVE'}
              </Button>
              {editingId && (
                <Button variant='outlined' onClick={resetForm} disabled={isLoading}>
                  CANCEL
                </Button>
              )}
            </CardActions>
          </Card>
        </div>

        {/* Upload content list */}
        <div className='mt-4' style={{ flex: 1, minWidth: 0 }}>
          <Card>
            <CardContent>
              <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
                <Typography variant='h6' component='h3' style={{ flex: 1 }}>
                  Upload Content List
                </Typography>
                <TextField
                  variant='standard'
                  placeholder='SEARCH'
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
                <ButtonGroup
                  variant='outlined'
                  aria-label='Table actions'
                  sx={{
                    '& .MuiButton-root': {
                      fontSize: '1.2rem',
                      padding: '4px 8px',
                      backgroundColor: 'transparent',
                      borderColor: 'currentColor',
                      color: 'currentColor',
                      '&:hover': { backgroundColor: 'rgba(0, 0, 0, 0.08)', borderColor: 'currentColor' },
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

              {/* Table */}
              <div style={{ marginTop: '20px', overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr>
                      {COLUMNS.map((col, i) => (
                        <th
                          key={col}
                          style={headerCell(i === 0 ? '5px 0 0 5px' : i === COLUMNS.length - 1 ? '0 5px 5px 0' : '0')}
                        >
                          <div style={{ display: 'flex', alignItems: 'center' }}>
                            <ArrowDownwardIcon style={{ marginRight: '8px' }} />
                            <span>{col}</span>
                          </div>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {rows.length === 0 ? (
                      <tr style={{ borderBottom: '1px solid #ddd' }}>
                        <td colSpan={COLUMNS.length} style={{ padding: '16px', textAlign: 'center' }}>
                          {isLoading ? 'Loading...' : 'No Data Available In Table'}
                        </td>
                      </tr>
                    ) : (
                      rows.map((item, index) => (
                        <tr key={item.id} style={{ borderBottom: '1px solid #ddd' }}>
                          <td style={{ padding: '8px' }}>
                            {(searchResults ? 0 : (pagination.page - 1) * pagination.limit) + index + 1}
                          </td>
                          <td style={{ padding: '8px' }}>{item.contentTitle}</td>
                          <td style={{ padding: '8px' }}>{TYPE_LABEL[item.contentType]}</td>
                          <td style={{ padding: '8px' }}>{new Date(item.date).toLocaleDateString()}</td>
                          <td style={{ padding: '8px' }}>
                            {item.availability?.map(value => AVAILABILITY_LABEL[value]).join(',')}
                          </td>
                          <td style={{ padding: '8px' }}>
                            {item.availability.includes('STUDENT') && item.classSectionId
                              ? (classSectionLabel.get(item.classSectionId) ?? '-')
                              : '-'}
                          </td>
                          <td style={{ padding: '8px', whiteSpace: 'nowrap' }}>
                            {item.file && (
                              <IconButton size='small' component='a' href={item.file} target='_blank' title='Download'>
                                <Icon icon='mdi:download' />
                              </IconButton>
                            )}
                            <IconButton size='small' onClick={() => handleEdit(item)} title='Edit'>
                              <Icon icon='mdi:pencil-outline' />
                            </IconButton>
                            <IconButton size='small' onClick={() => handleDelete(item.id)} title='Delete'>
                              <Icon icon='mdi:delete-outline' />
                            </IconButton>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </CardContent>

            {/* Pagination */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px' }}>
              <Typography variant='body2'>
                Showing {showingFrom} to {showingTo} of {totalEntries} entries
              </Typography>
              {!searchResults && (
                <div style={{ display: 'flex', alignItems: 'center' }}>
                  <Button
                    size='small'
                    onClick={() => handlePageChange(pagination.page - 1)}
                    disabled={pagination.page <= 1}
                    style={{ color: 'black', minWidth: 'auto', width: 30, marginRight: 10 }}
                  >
                    <ArrowBackIcon style={{ fontSize: '16px' }} />
                  </Button>
                  <Typography
                    variant='body2'
                    sx={{ color: 'white', padding: '4px 16px', borderRadius: '4px', bgcolor: 'primary.main' }}
                  >
                    {pagination.page}
                  </Typography>
                  <Button
                    size='small'
                    onClick={() => handlePageChange(pagination.page + 1)}
                    disabled={pagination.page >= pagination.totalPages}
                    style={{ color: 'black', minWidth: 'auto', width: 30, marginLeft: 10 }}
                  >
                    <ArrowForwardIcon style={{ transform: 'scale(0.8)' }} />
                  </Button>
                </div>
              )}
            </div>
          </Card>
        </div>
      </div>
    </>
  )
}

export default UploadContentLayout
