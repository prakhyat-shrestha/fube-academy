'use client'

import { useEffect, useMemo, useState } from 'react'
import {
  Card,
  CardContent,
  Button,
  IconButton,
  MenuItem,
  Typography,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  TablePagination,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  CircularProgress
} from '@mui/material'
import CustomTextField from '@/@core/components/mui/TextField'
import SearchSharpIcon from '@mui/icons-material/SearchSharp'
import AddIcon from '@mui/icons-material/Add'
import EditIcon from '@mui/icons-material/Edit'
import DeleteIcon from '@mui/icons-material/Delete'
import Link from 'next/link'
import { useClassStore } from '@/stores/classStore'
import { useStudentStore } from '@/stores/studentStores'
import { useIncidentStore } from '@/stores/incidentStore'
import { useAssignIncidentStore } from '@/stores/assignIncidentStore'
import { assignIncidentTypes } from '@/types/assignIncident'
import { errorMessage } from '@/views/errorHandling/error'

const today = () => new Date().toISOString().slice(0, 10)

const formatDate = (value: string) => (value ? new Date(value).toLocaleDateString() : '-')

const formatPoint = (point?: number) => {
  if (point === undefined || point === null) return '-'

  return point > 0 ? `+${point}` : String(point)
}

interface Filters {
  classId: string
  classSectionId: string
  name: string
  roll: string
}

const emptyFilters: Filters = { classId: '', classSectionId: '', name: '', roll: '' }

const AssignIncidentsLayout = () => {
  const { classes, listOfClass } = useClassStore()
  const { student, listOfStudent } = useStudentStore()
  const { incident, listOfIncident } = useIncidentStore()
  const {
    assignIncident,
    listOfAssignIncident,
    addAssignIncident,
    updateAssignIncident,
    deleteAssignIncident,
    isLoading
  } = useAssignIncidentStore()

  // search criteria (inputs) and the criteria applied on SEARCH
  const [form, setForm] = useState<Filters>(emptyFilters)
  const [filters, setFilters] = useState<Filters>(emptyFilters)

  // table pagination (client side)
  const [page, setPage] = useState(0)
  const [rowsPerPage, setRowsPerPage] = useState(10)

  // add / edit dialog (editingId = null -> add, number -> edit)
  const [open, setOpen] = useState(false)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [dialogClassId, setDialogClassId] = useState('')
  const [dialogSectionId, setDialogSectionId] = useState('')
  const [dialogStudentId, setDialogStudentId] = useState('')
  const [incidentId, setIncidentId] = useState('')
  const [date, setDate] = useState(today())

  // delete confirmation
  const [deleteTarget, setDeleteTarget] = useState<assignIncidentTypes | null>(null)

  useEffect(() => {
    listOfClass()
    listOfStudent()
    listOfIncident()
    listOfAssignIncident()
  }, [])

  // section ids (classSectionId) for a class, or for one section of that class
  const getSectionIds = (classId: string, classSectionId: string) => {
    if (classSectionId) return [Number(classSectionId)]

    const cls = classes?.find(c => c.id === Number(classId))

    return (cls?.sections ?? []).map(sec => sec.classSectionId)
  }

  // search criteria: sections of the selected class
  const searchClass = useMemo(() => classes?.find(c => c.id === Number(form.classId)), [classes, form.classId])

  // dialog: sections of the selected class
  const dialogClass = useMemo(() => classes?.find(c => c.id === Number(dialogClassId)), [classes, dialogClassId])

  // dialog: students of the selected class / section
  const dialogStudents = useMemo(() => {
    if (!dialogClassId) return []

    const sectionIds = getSectionIds(dialogClassId, dialogSectionId)

    return student.filter(s => sectionIds.includes(Number(s.classSectionId)))
  }, [student, classes, dialogClassId, dialogSectionId])

  const selectedIncident = useMemo(() => incident.find(i => i.id === Number(incidentId)), [incident, incidentId])

  // studentId -> full student (class, section, roll are not in the assignIncident response)
  const studentMap = useMemo(() => new Map(student.map(s => [s.id, s])), [student])

  // student shown (read only) while editing
  const editingStudent = useMemo(
    () => (editingId ? studentMap.get(Number(dialogStudentId)) : undefined),
    [editingId, studentMap, dialogStudentId]
  )

  // assigned incidents shown in the table
  const records = useMemo(() => {
    const sectionIds = filters.classId ? getSectionIds(filters.classId, filters.classSectionId) : null
    const name = filters.name.trim().toLowerCase()
    const roll = filters.roll.trim().toLowerCase()

    return assignIncident.filter(a => {
      const s = studentMap.get(a.studentId)

      if (sectionIds && !sectionIds.includes(Number(s?.classSectionId))) return false

      if (name && !(a.student?.name ?? s?.name ?? '').toLowerCase().includes(name)) return false

      if (
        roll &&
        !String(s?.rollNumber ?? '')
          .toLowerCase()
          .includes(roll)
      )
        return false

      return true
    })
  }, [assignIncident, studentMap, filters, classes])

  // go back a page if the last row of the last page was deleted
  useEffect(() => {
    const lastPage = Math.max(0, Math.ceil(records.length / rowsPerPage) - 1)

    if (page > lastPage) setPage(lastPage)
  }, [records.length, rowsPerPage, page])

  const pagedRecords = records.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)

  const handleSearch = () => {
    setFilters(form)
    setPage(0)
  }

  const handleReset = () => {
    setForm(emptyFilters)
    setFilters(emptyFilters)
    setPage(0)
  }

  const openAddDialog = () => {
    setEditingId(null)
    setDialogClassId('')
    setDialogSectionId('')
    setDialogStudentId('')
    setIncidentId('')
    setDate(today())
    setOpen(true)
  }

  const openEditDialog = (a: assignIncidentTypes) => {
    setEditingId(a.id)
    setDialogStudentId(String(a.studentId))
    setIncidentId(String(a.incidentId))
    setDate(a.date ? a.date.slice(0, 10) : today())
    setOpen(true)
  }

  const closeDialog = () => {
    if (isLoading) return
    setOpen(false)
  }

  const handleSave = async () => {
    if (!editingId && !dialogClassId) {
      errorMessage('Please select class.')
      return
    }

    if (!dialogStudentId) {
      errorMessage('Please select a student.')
      return
    }

    if (!incidentId) {
      errorMessage('Please select an incident.')
      return
    }

    if (!date) {
      errorMessage('Please select a date.')
      return
    }

    const payload = { studentId: Number(dialogStudentId), incidentId: Number(incidentId), date }

    if (editingId) {
      await updateAssignIncident(editingId, payload)
    } else {
      await addAssignIncident(payload)
    }

    setOpen(false)
  }

  const handleDelete = async () => {
    if (!deleteTarget) return

    await deleteAssignIncident(deleteTarget.id)
    setDeleteTarget(null)
  }

  return (
    <>
      <div className='flex'>
        <Typography variant='h6' component='h4'>
          Assign Incident
        </Typography>
        <nav style={{ marginLeft: 'auto' }}>
          <Typography variant='h6' component='h4' style={{ display: 'flex', alignItems: 'center' }}>
            <Link href='#' style={{ marginRight: '25px' }}>
              Dashboard
            </Link>
            <span style={{ marginRight: '10px' }}>|</span>
            <Link href='#' style={{ marginRight: '25px' }}>
              Behaviour Records
            </Link>
            <span style={{ marginRight: '25px' }}>|</span>
            <Link href='#'>Assign Incident</Link>
          </Typography>
        </nav>
      </div>

      <div className='assignIncident mt-4' style={{ flex: 1 }}>
        <Card sx={{ width: '100%' }}>
          <CardContent>
            <div
              className='container'
              style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}
            >
              <Typography variant='h6' component='h4'>
                Select Criteria
              </Typography>
            </div>

            <div className='container' style={{ display: 'flex', alignItems: 'center', gap: '30px' }}>
              <CustomTextField
                select
                fullWidth
                label='CLASS'
                value={form.classId}
                onChange={e => setForm({ ...form, classId: e.target.value, classSectionId: '' })}
                style={{ width: '40%' }}
              >
                <MenuItem value=''>
                  <span>All Classes</span>
                </MenuItem>
                {classes?.map(c => (
                  <MenuItem key={c.id} value={String(c.id)}>
                    {c.name}
                  </MenuItem>
                ))}
              </CustomTextField>

              <CustomTextField
                select
                fullWidth
                label='SECTION'
                value={form.classSectionId}
                onChange={e => setForm({ ...form, classSectionId: e.target.value })}
                disabled={!searchClass}
                style={{ width: '40%' }}
              >
                <MenuItem value=''>
                  <span>All Sections</span>
                </MenuItem>
                {(searchClass?.sections ?? []).map(sec => (
                  // students link to classSectionId, not the section id
                  <MenuItem key={sec.classSectionId} value={String(sec.classSectionId)}>
                    {sec.name}
                  </MenuItem>
                ))}
              </CustomTextField>

              <CustomTextField
                fullWidth
                label='SEARCH BY NAME'
                placeholder='Name'
                value={form.name}
                onChange={e => setForm({ ...form, name: e.target.value })}
                style={{ width: '40%' }}
              />

              <CustomTextField
                fullWidth
                label='SEARCH BY ROLL'
                placeholder='Roll'
                value={form.roll}
                onChange={e => setForm({ ...form, roll: e.target.value })}
                style={{ width: '30%' }}
              />
            </div>

            <div
              className='container mt-6'
              style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'flex-end', gap: '15px' }}
            >
              <Button variant='outlined' color='secondary' onClick={handleReset}>
                RESET
              </Button>
              <Button variant='contained' startIcon={<SearchSharpIcon />} onClick={handleSearch}>
                SEARCH
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card sx={{ width: '100%', marginTop: '20px' }}>
          <CardContent>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '15px'
              }}
            >
              <Typography variant='h6' component='h4'>
                Assigned Incident List ({records.length})
              </Typography>

              <Button variant='contained' startIcon={<AddIcon />} onClick={openAddDialog}>
                ASSIGN INCIDENT
              </Button>
            </div>

            <Table size='small'>
              <TableHead>
                <TableRow>
                  <TableCell>DATE</TableCell>
                  <TableCell>STUDENT NAME</TableCell>
                  <TableCell>CLASS</TableCell>
                  <TableCell>SECTION</TableCell>
                  <TableCell>ROLL NO</TableCell>
                  <TableCell>INCIDENT</TableCell>
                  <TableCell align='center'>POINT</TableCell>
                  <TableCell>DESCRIPTION</TableCell>
                  <TableCell align='center'>ACTIONS</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {records.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={9} align='center'>
                      No assigned incidents found.
                    </TableCell>
                  </TableRow>
                ) : (
                  pagedRecords.map(a => {
                    const s = studentMap.get(a.studentId)

                    return (
                      <TableRow key={a.id} hover>
                        <TableCell>{formatDate(a.date)}</TableCell>
                        <TableCell>{a.student?.name ?? s?.name}</TableCell>
                        <TableCell>{s?.classSection?.class?.name}</TableCell>
                        <TableCell>{s?.classSection?.section?.name}</TableCell>
                        <TableCell>{s?.rollNumber}</TableCell>
                        <TableCell>{a.incident?.title}</TableCell>
                        <TableCell align='center'>
                          <Typography
                            variant='body2'
                            color={a.incident?.isNegative ? 'error.main' : 'success.main'}
                            sx={{ fontWeight: 600 }}
                          >
                            {formatPoint(a.incident?.point)}
                          </Typography>
                        </TableCell>
                        <TableCell>{a.incident?.description}</TableCell>
                        <TableCell align='center' sx={{ whiteSpace: 'nowrap' }}>
                          <IconButton size='small' title='Edit' onClick={() => openEditDialog(a)}>
                            <EditIcon fontSize='small' />
                          </IconButton>
                          <IconButton size='small' color='error' title='Delete' onClick={() => setDeleteTarget(a)}>
                            <DeleteIcon fontSize='small' />
                          </IconButton>
                        </TableCell>
                      </TableRow>
                    )
                  })
                )}
              </TableBody>
            </Table>

            <TablePagination
              component='div'
              count={records.length}
              page={page}
              onPageChange={(_, newPage) => setPage(newPage)}
              rowsPerPage={rowsPerPage}
              onRowsPerPageChange={e => {
                setRowsPerPage(Number(e.target.value))
                setPage(0)
              }}
              rowsPerPageOptions={[10, 25, 50, 100]}
            />
          </CardContent>
        </Card>
      </div>

      {/* ---- Add / Edit Assign Incident Dialog ---- */}
      <Dialog open={open} onClose={closeDialog} fullWidth maxWidth='sm'>
        <DialogTitle>{editingId ? 'Edit Assigned Incident' : 'Assign Incident'}</DialogTitle>
        <DialogContent>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', marginTop: '8px' }}>
            {editingId ? (
              // editing: the student stays the same, only incident and date change
              <CustomTextField
                fullWidth
                disabled
                label='STUDENT'
                value={
                  editingStudent
                    ? `${editingStudent.name} (Roll: ${editingStudent.rollNumber ?? '-'})`
                    : (assignIncident.find(a => a.id === editingId)?.student?.name ?? '')
                }
              />
            ) : (
              <>
                <CustomTextField
                  select
                  required
                  fullWidth
                  label='CLASS'
                  value={dialogClassId}
                  onChange={e => {
                    setDialogClassId(e.target.value)
                    setDialogSectionId('')
                    setDialogStudentId('')
                  }}
                >
                  <MenuItem value=''>
                    <span>Select Class*</span>
                  </MenuItem>
                  {classes?.map(c => (
                    <MenuItem key={c.id} value={String(c.id)}>
                      {c.name}
                    </MenuItem>
                  ))}
                </CustomTextField>

                <CustomTextField
                  select
                  fullWidth
                  label='SECTION'
                  value={dialogSectionId}
                  onChange={e => {
                    setDialogSectionId(e.target.value)
                    setDialogStudentId('')
                  }}
                  disabled={!dialogClass}
                >
                  <MenuItem value=''>
                    <span>All Sections</span>
                  </MenuItem>
                  {(dialogClass?.sections ?? []).map(sec => (
                    <MenuItem key={sec.classSectionId} value={String(sec.classSectionId)}>
                      {sec.name}
                    </MenuItem>
                  ))}
                </CustomTextField>

                <CustomTextField
                  select
                  required
                  fullWidth
                  label='STUDENT'
                  value={dialogStudentId}
                  onChange={e => setDialogStudentId(e.target.value)}
                  disabled={!dialogClassId}
                >
                  <MenuItem value=''>
                    <span>Select Student*</span>
                  </MenuItem>
                  {dialogStudents.map(s => (
                    <MenuItem key={s.id} value={String(s.id)}>
                      {s.name} (Roll: {s.rollNumber ?? '-'})
                    </MenuItem>
                  ))}
                </CustomTextField>
              </>
            )}

            <CustomTextField
              select
              required
              fullWidth
              label='INCIDENT'
              value={incidentId}
              onChange={e => setIncidentId(e.target.value)}
            >
              <MenuItem value=''>
                <span>Select Incident*</span>
              </MenuItem>
              {incident.map(i => (
                <MenuItem key={i.id} value={String(i.id)}>
                  {i.title} ({formatPoint(i.point)})
                </MenuItem>
              ))}
            </CustomTextField>

            {selectedIncident?.description && (
              <Typography variant='body2' color='text.secondary'>
                {selectedIncident.description}
              </Typography>
            )}

            <CustomTextField
              fullWidth
              required
              type='date'
              label='DATE'
              value={date}
              onChange={e => setDate(e.target.value)}
              InputLabelProps={{ shrink: true }}
            />
          </div>
        </DialogContent>
        <DialogActions sx={{ padding: '16px 24px' }}>
          <Button variant='outlined' color='secondary' onClick={closeDialog} disabled={isLoading}>
            CANCEL
          </Button>
          <Button
            variant='contained'
            onClick={handleSave}
            disabled={isLoading}
            startIcon={isLoading ? <CircularProgress size={18} color='inherit' /> : undefined}
          >
            {editingId ? 'UPDATE' : 'SAVE'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* ---- Delete Confirmation Dialog ---- */}
      <Dialog open={!!deleteTarget} onClose={() => !isLoading && setDeleteTarget(null)} fullWidth maxWidth='xs'>
        <DialogTitle>Delete Assigned Incident</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to delete <b>{deleteTarget?.incident?.title}</b> assigned to{' '}
            <b>{deleteTarget?.student?.name}</b>? This action cannot be undone.
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={{ padding: '16px 24px' }}>
          <Button variant='outlined' color='secondary' onClick={() => setDeleteTarget(null)} disabled={isLoading}>
            CANCEL
          </Button>
          <Button
            variant='contained'
            color='error'
            onClick={handleDelete}
            disabled={isLoading}
            startIcon={isLoading ? <CircularProgress size={18} color='inherit' /> : <DeleteIcon />}
          >
            DELETE
          </Button>
        </DialogActions>
      </Dialog>
    </>
  )
}

export default AssignIncidentsLayout
