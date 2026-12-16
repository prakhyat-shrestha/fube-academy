'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'

import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import CardActions from '@mui/material/CardActions'
import Button from '@mui/material/Button'
import ButtonGroup from '@mui/material/ButtonGroup'
import Typography from '@mui/material/Typography'
import Menu from '@mui/material/Menu'
import MenuItem from '@mui/material/MenuItem'
import Table from '@mui/material/Table'
import TableHead from '@mui/material/TableHead'
import TableBody from '@mui/material/TableBody'
import TableRow from '@mui/material/TableRow'
import TableCell from '@mui/material/TableCell'
import Pagination from '@mui/material/Pagination'
import CircularProgress from '@mui/material/CircularProgress'
import { TextField, InputAdornment } from '@mui/material'
import CheckSharpIcon from '@mui/icons-material/CheckSharp'
import SearchSharpIcon from '@mui/icons-material/SearchSharp'
import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown'
import { Icon } from '@iconify/react/dist/iconify.js'

import CustomTextField from '@/@core/components/mui/TextField'
import { feesTypeTypes } from '@/types/feesType'
import { useFeesTypeStore } from '@/stores/feesTypeStore'
import { useFeesGroupStore } from '@/stores/feesGroupStores'
type FormState = {
  name: string
  feesGroupId: number | ''
  description: string
}

const emptyForm: FormState = { name: '', feesGroupId: '', description: '' }

const FeesTypeList = () => {
  const {
    feesType,
    isLoading,
    pagination,
    listOfFeesType,
    addFeesType,
    updateFeesType,
    deleteFeesType,
    searchFeesType
  } = useFeesTypeStore()

  // Assumed shape: { feesGroup: { id: number; name: string }[]; listOfFeesGroup: () => Promise<void> }
  const { feesGroup, listOfFeesGroup } = useFeesGroupStore()

  const [form, setForm] = useState<FormState>(emptyForm)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [submitted, setSubmitted] = useState(false)

  const [search, setSearch] = useState('')
  const [searchResults, setSearchResults] = useState<feesTypeTypes[] | null>(null)

  const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null)
  const [activeRow, setActiveRow] = useState<feesTypeTypes | null>(null)

  const searchRef = useRef(searchFeesType)
  searchRef.current = searchFeesType

  // Initial load
  useEffect(() => {
    listOfFeesType(1, pagination.limit)
    listOfFeesGroup()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Debounced search
  useEffect(() => {
    const q = search.trim()
    if (!q) {
      setSearchResults(null)
      return
    }
    const t = setTimeout(async () => {
      const data = await searchRef.current(q)
      setSearchResults(data ?? [])
    }, 400)
    return () => clearTimeout(t)
  }, [search])

  const rows = searchResults ?? feesType
  const isSearching = searchResults !== null

  /* ---------- form handlers ---------- */
  const handleChange = (field: keyof FormState) => (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = field === 'feesGroupId' ? (e.target.value === '' ? '' : Number(e.target.value)) : e.target.value
    setForm(prev => ({ ...prev, [field]: value }))
  }

  const resetForm = () => {
    setForm(emptyForm)
    setEditingId(null)
    setSubmitted(false)
  }

  const handleSave = async () => {
    setSubmitted(true)
    if (!form.name.trim() || form.feesGroupId === '') return

    const payload: Partial<feesTypeTypes> = {
      name: form.name.trim(),
      feesGroupId: form.feesGroupId as number,
      description: form.description.trim() || null
    }

    if (editingId) await updateFeesType(editingId, payload)
    else await addFeesType(payload)

    resetForm()
  }

  /* ---------- row actions ---------- */
  const openMenu = (e: React.MouseEvent<HTMLElement>, row: feesTypeTypes) => {
    setMenuAnchor(e.currentTarget)
    setActiveRow(row)
  }

  const closeMenu = () => {
    setMenuAnchor(null)
    setActiveRow(null)
  }

  const handleEdit = () => {
    if (!activeRow) return
    setEditingId(activeRow.id)
    setForm({
      name: activeRow.name,
      feesGroupId: activeRow.feesGroupId,
      description: activeRow.description ?? ''
    })
    setSubmitted(false)
    closeMenu()
  }

  const handleDelete = async () => {
    if (!activeRow) return
    const row = activeRow
    closeMenu()
    if (!window.confirm(`Delete "${row.name}"?`)) return
    await deleteFeesType(row.id)
    if (editingId === row.id) resetForm()
  }

  /* ---------- pagination ---------- */
  const from = pagination.total === 0 ? 0 : (pagination.page - 1) * pagination.limit + 1
  const to = Math.min(pagination.page * pagination.limit, pagination.total)

  return (
    <>
      {/* Header + breadcrumb */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
        <Typography variant='h6' component='h3'>
          Fees Type
        </Typography>
        <nav>
          <Typography variant='body1' component='div' style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <Link href='#'>Dashboard</Link>
            <span>|</span>
            <Link href='#'>Fees</Link>
            <span>|</span>
            <Link href='#'>Fees Type</Link>
          </Typography>
        </nav>
      </div>

      <div style={{ display: 'flex', gap: 24, alignItems: 'flex-start', flexWrap: 'wrap' }} className='mt-4'>
        {/* ---------- Add / Edit card ---------- */}
        <Card sx={{ width: 300, flexShrink: 0 }}>
          <CardContent>
            <Typography variant='h6' component='h3'>
              {editingId ? 'Edit Fees Type' : 'Add Fees Type'}
            </Typography>

            <CustomTextField
              required
              fullWidth
              label='NAME'
              value={form.name}
              onChange={handleChange('name')}
              error={submitted && !form.name.trim()}
              helperText={submitted && !form.name.trim() ? 'Name is required' : ''}
              style={{ marginTop: 20 }}
            />

            <CustomTextField
              select
              required
              fullWidth
              label='FEES GROUP'
              value={form.feesGroupId}
              onChange={handleChange('feesGroupId')}
              error={submitted && form.feesGroupId === ''}
              helperText={submitted && form.feesGroupId === '' ? 'Select a fees group' : ''}
              SelectProps={{ displayEmpty: true }}
              style={{ marginTop: 20 }}
            >
              <MenuItem value='' disabled>
                Select fees group
              </MenuItem>
              {feesGroup.map(g => (
                <MenuItem key={g.id} value={g.id}>
                  {g.name}
                </MenuItem>
              ))}
            </CustomTextField>

            <CustomTextField
              fullWidth
              multiline
              rows={4}
              label='DESCRIPTION'
              value={form.description}
              onChange={handleChange('description')}
              style={{ marginTop: 20 }}
            />
          </CardContent>

          <CardActions style={{ justifyContent: 'center', gap: 8, paddingBottom: 16 }}>
            <Button variant='contained' onClick={handleSave} disabled={isLoading}>
              {isLoading ? (
                <CircularProgress size={18} sx={{ mr: 1 }} color='inherit' />
              ) : (
                <CheckSharpIcon sx={{ mr: 1 }} />
              )}
              {editingId ? 'UPDATE' : 'SAVE'}
            </Button>
            {editingId && (
              <Button variant='outlined' color='secondary' onClick={resetForm}>
                CANCEL
              </Button>
            )}
          </CardActions>
        </Card>

        {/* ---------- List card ---------- */}
        <Card sx={{ flex: 1, minWidth: 320 }}>
          <CardContent>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
              <Typography variant='h6' component='h3' style={{ flex: 1 }}>
                Fees Type List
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
                    '&:hover': { backgroundColor: 'action.hover', borderColor: 'currentColor' }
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
                <Button title='Column visibility'>
                  <Icon icon='mdi:table' style={{ fontSize: '1.3rem' }} />
                </Button>
              </ButtonGroup>
            </div>

            {/* Table */}
            <div style={{ marginTop: 20, overflowX: 'auto' }}>
              <Table size='small'>
                <TableHead>
                  <TableRow sx={{ backgroundColor: 'action.hover' }}>
                    <TableCell>Name</TableCell>
                    <TableCell>Fees Group</TableCell>
                    <TableCell>Description</TableCell>
                    <TableCell align='right'>Action</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {isLoading && rows.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={4} align='center'>
                        <CircularProgress size={24} />
                      </TableCell>
                    </TableRow>
                  ) : rows.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={4} align='center'>
                        {isSearching ? 'No fees type matches your search.' : 'No fees type added yet.'}
                      </TableCell>
                    </TableRow>
                  ) : (
                    rows.map(row => (
                      <TableRow key={row.id} hover selected={row.id === editingId}>
                        <TableCell>{row.name}</TableCell>
                        <TableCell>{row.feesGroup?.name ?? '-'}</TableCell>
                        <TableCell>{row.description || '-'}</TableCell>
                        <TableCell align='right'>
                          <Button
                            variant='outlined'
                            size='small'
                            sx={{ borderRadius: '20px' }}
                            endIcon={<ArrowDropDownIcon />}
                            onClick={e => openMenu(e, row)}
                          >
                            SELECT
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>

            <Menu anchorEl={menuAnchor} open={Boolean(menuAnchor)} onClose={closeMenu}>
              <MenuItem onClick={handleEdit}>Edit</MenuItem>
              <MenuItem onClick={handleDelete} sx={{ color: 'error.main' }}>
                Delete
              </MenuItem>
            </Menu>
          </CardContent>

          {/* Footer / pagination (hidden while showing search results) */}
          {!isSearching && (
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: 8,
                padding: 16
              }}
            >
              <Typography variant='body2'>
                Showing {from} to {to} of {pagination.total} entries
              </Typography>
              <Pagination
                color='primary'
                shape='rounded'
                count={pagination.totalPages}
                page={pagination.page}
                onChange={(_, page) => listOfFeesType(page, pagination.limit)}
              />
            </div>
          )}
        </Card>
      </div>
    </>
  )
}

export default FeesTypeList
