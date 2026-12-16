'use client'
import * as React from 'react'
import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import {
  Button,
  ButtonGroup,
  Card,
  CardActions,
  CardContent,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  IconButton,
  InputAdornment,
  TextField,
  Typography
} from '@mui/material'
import CheckSharpIcon from '@mui/icons-material/CheckSharp'
import SearchSharpIcon from '@mui/icons-material/SearchSharp'
import ArrowBackIcon from '@mui/icons-material/ArrowBack'
import ArrowForwardIcon from '@mui/icons-material/ArrowForward'
import EditOutlinedIcon from '@mui/icons-material/EditOutlined'
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline'
import { Icon } from '@iconify/react/dist/iconify.js'
import CustomTextField from '@/@core/components/mui/TextField'
import { useMarksGradeStore } from '@/stores/marksGrade'
import { marksGradeTypes } from '@/types/marksGrade'
import { errorMessage } from '@/views/errorHandling/error'

type FormState = {
  gpa: string
  percentFrom: string
  percentTo: string
  gpaFrom: string
  gpaTo: string
  description: string
}

const emptyForm: FormState = {
  gpa: '',
  percentFrom: '',
  percentTo: '',
  gpaFrom: '',
  gpaTo: '',
  description: ''
}

const headerCellSx = {
  padding: '8px 12px',
  textAlign: 'left' as const,
  backgroundColor: 'lightgray',
  whiteSpace: 'nowrap' as const
}

const bodyCellSx = { padding: '12px' }

const MarksGradeLayout = () => {
  const {
    marksGrade,
    pagination,
    isLoading,
    filters,
    listOfMarksGrade,
    addMarksGrade,
    updateMarksGrade,
    deleteMarksGrade,
    searchMarksGrade
  } = useMarksGradeStore()

  const [form, setForm] = useState<FormState>(emptyForm)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [search, setSearch] = useState('')
  const [deleteTarget, setDeleteTarget] = useState<marksGradeTypes | null>(null)
  const isFirstSearchRun = useRef(true)

  // initial load
  useEffect(() => {
    listOfMarksGrade(1)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // debounced search: empty box -> normal list, otherwise hit /marksGrade/search
  useEffect(() => {
    if (isFirstSearchRun.current) {
      isFirstSearchRun.current = false
      return
    }
    const timer = setTimeout(() => {
      const q = search.trim()
      if (q) searchMarksGrade(q)
      else listOfMarksGrade(1)
    }, 400)
    return () => clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search])

  const handleChange = (field: keyof FormState) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm(prev => ({ ...prev, [field]: e.target.value }))
  }

  const resetForm = () => {
    setForm(emptyForm)
    setEditingId(null)
  }

  const validate = () => {
    const required: (keyof FormState)[] = ['gpa', 'percentFrom', 'percentTo', 'gpaFrom', 'gpaTo']
    if (required.some(k => form[k].trim() === '')) {
      errorMessage('Please fill all required fields.')
      return false
    }
    if (Number(form.percentFrom) > Number(form.percentTo)) {
      errorMessage('Percent From cannot be greater than Percent To.')
      return false
    }
    if (Number(form.gpaFrom) > Number(form.gpaTo)) {
      errorMessage('GPA From cannot be greater than GPA To.')
      return false
    }
    return true
  }

  const handleSave = async () => {
    if (!validate()) return

    const payload = {
      id: editingId ?? 0,
      gpa: Number(form.gpa),
      percentFrom: Number(form.percentFrom),
      percentTo: Number(form.percentTo),
      gpaFrom: Number(form.gpaFrom),
      gpaTo: Number(form.gpaTo),
      description: form.description.trim() || undefined
    }

    if (editingId) await updateMarksGrade(editingId, payload)
    else await addMarksGrade(payload)

    resetForm()
  }

  const handleEdit = (row: marksGradeTypes) => {
    setEditingId(row.id)
    setForm({
      gpa: String(row.gpa ?? ''),
      percentFrom: String(row.percentFrom ?? ''),
      percentTo: String(row.percentTo ?? ''),
      gpaFrom: String(row.gpaFrom ?? ''),
      gpaTo: String(row.gpaTo ?? ''),
      description: row.description ?? ''
    })
  }

  const confirmDelete = async () => {
    if (!deleteTarget) return
    const id = deleteTarget.id
    setDeleteTarget(null)
    await deleteMarksGrade(id)
    if (editingId === id) resetForm()
  }

  const goToPage = (page: number) => {
    if (page < 1 || page > pagination.totalPages) return
    listOfMarksGrade(page, pagination.limit, filters)
  }

  const startEntry = pagination.total === 0 ? 0 : (pagination.page - 1) * pagination.limit + 1
  const endEntry = Math.min(pagination.page * pagination.limit, pagination.total)

  return (
    <>
      {/* Header + breadcrumb */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
        <Typography variant='h6' component='h3'>
          Marks Grade
        </Typography>
        <nav>
          <Typography variant='h6' component='h3' style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <Link href='#'>Dashboard</Link>
            <span>|</span>
            <Link href='#'>Examination</Link>
            <span>|</span>
            <Link href='#'>Marks Grade</Link>
          </Typography>
        </nav>
      </div>

      <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap', alignItems: 'flex-start', marginTop: 16 }}>
        {/* Add / Edit grade card */}
        <Card sx={{ width: 300, flexShrink: 0 }}>
          <CardContent>
            <Typography variant='h6' component='h3'>
              {editingId ? 'Edit Grade' : 'Add Grade'}
            </Typography>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20, marginTop: 20 }}>
              <CustomTextField
                required
                type='number'
                label='GPA'
                value={form.gpa}
                onChange={handleChange('gpa')}
                fullWidth
              />
              <CustomTextField
                required
                type='number'
                label='PERCENT FROM'
                value={form.percentFrom}
                onChange={handleChange('percentFrom')}
                fullWidth
              />
              <CustomTextField
                required
                type='number'
                label='PERCENT TO'
                value={form.percentTo}
                onChange={handleChange('percentTo')}
                fullWidth
              />
              <CustomTextField
                required
                type='number'
                label='GPA FROM'
                value={form.gpaFrom}
                onChange={handleChange('gpaFrom')}
                fullWidth
              />
              <CustomTextField
                required
                type='number'
                label='GPA TO'
                value={form.gpaTo}
                onChange={handleChange('gpaTo')}
                fullWidth
              />
              <CustomTextField
                label='DESCRIPTION'
                multiline
                rows={3}
                value={form.description}
                onChange={handleChange('description')}
                fullWidth
              />
            </div>
          </CardContent>
          <CardActions style={{ justifyContent: 'center', gap: 8, paddingBottom: 16 }}>
            <Button variant='contained' onClick={handleSave} disabled={isLoading}>
              <CheckSharpIcon style={{ marginRight: 5 }} />
              {editingId ? 'UPDATE GRADE' : 'SAVE GRADE'}
            </Button>
            {editingId && (
              <Button variant='outlined' color='secondary' onClick={resetForm} disabled={isLoading}>
                CANCEL
              </Button>
            )}
          </CardActions>
        </Card>

        {/* Grade list card */}
        <Card sx={{ flex: 1, minWidth: 480 }}>
          <CardContent>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: 12
              }}
            >
              <Typography variant='h6' component='h3'>
                Grade List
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
                    boxShadow: 'none',
                    '&:hover': { backgroundColor: 'rgba(0, 0, 0, 0.08)', borderColor: 'currentColor' }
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
            <div style={{ marginTop: 20, overflowX: 'auto', position: 'relative', minHeight: 120 }}>
              {isLoading && (
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    zIndex: 1
                  }}
                >
                  <CircularProgress size={28} />
                </div>
              )}
              <table style={{ width: '100%', borderCollapse: 'collapse', opacity: isLoading ? 0.5 : 1 }}>
                <thead>
                  <tr>
                    <th style={{ ...headerCellSx, borderRadius: '5px 0 0 5px' }}>SL</th>
                    <th style={headerCellSx}>GPA</th>
                    <th style={headerCellSx}>Percent (From-To)</th>
                    <th style={headerCellSx}>GPA (From-To)</th>
                    <th style={headerCellSx}>Description</th>
                    <th style={{ ...headerCellSx, borderRadius: '0 5px 5px 0' }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {marksGrade.length === 0 && !isLoading ? (
                    <tr>
                      <td colSpan={6} style={{ ...bodyCellSx, textAlign: 'center' }}>
                        No grades found
                      </td>
                    </tr>
                  ) : (
                    marksGrade.map((row, index) => (
                      <tr key={row.id} style={{ borderBottom: '1px solid #ddd' }}>
                        <td style={bodyCellSx}>{startEntry + index}</td>
                        <td style={bodyCellSx}>{row.gpa}</td>
                        <td style={bodyCellSx}>
                          {row.percentFrom} - {row.percentTo}
                        </td>
                        <td style={bodyCellSx}>
                          {row.gpaFrom} - {row.gpaTo}
                        </td>
                        <td style={bodyCellSx}>{row.description || '-'}</td>
                        <td style={bodyCellSx}>
                          <IconButton size='small' title='Edit' onClick={() => handleEdit(row)}>
                            <EditOutlinedIcon fontSize='small' />
                          </IconButton>
                          <IconButton size='small' color='error' title='Delete' onClick={() => setDeleteTarget(row)}>
                            <DeleteOutlineIcon fontSize='small' />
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
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              padding: 16,
              flexWrap: 'wrap',
              gap: 8
            }}
          >
            <Typography variant='body2'>
              Showing {startEntry} to {endEntry} of {pagination.total} entries
            </Typography>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <IconButton
                size='small'
                disabled={pagination.page <= 1 || isLoading}
                onClick={() => goToPage(pagination.page - 1)}
              >
                <ArrowBackIcon fontSize='small' />
              </IconButton>
              <Typography
                variant='body2'
                sx={{ color: 'white', padding: '4px 16px', borderRadius: '4px', bgcolor: 'primary.main' }}
              >
                {pagination.page}
              </Typography>
              <IconButton
                size='small'
                disabled={pagination.page >= pagination.totalPages || isLoading}
                onClick={() => goToPage(pagination.page + 1)}
              >
                <ArrowForwardIcon fontSize='small' />
              </IconButton>
            </div>
          </div>
        </Card>
      </div>

      {/* Delete confirmation */}
      <Dialog open={!!deleteTarget} onClose={() => setDeleteTarget(null)}>
        <DialogTitle>Delete grade?</DialogTitle>
        <DialogContent>
          <DialogContentText>
            This will delete the grade with GPA {deleteTarget?.gpa} ({deleteTarget?.percentFrom} -{' '}
            {deleteTarget?.percentTo}%).
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteTarget(null)}>Cancel</Button>
          <Button color='error' variant='contained' onClick={confirmDelete}>
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </>
  )
}

export default MarksGradeLayout
