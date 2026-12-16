'use client'

import { useEffect, useMemo, useState } from 'react'
import {
  Card,
  CardContent,
  Button,
  MenuItem,
  Typography,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  TablePagination,
  Checkbox,
  CircularProgress,
  Chip,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Tooltip
} from '@mui/material'
import CustomTextField from '@/@core/components/mui/TextField'
import SearchSharpIcon from '@mui/icons-material/SearchSharp'
import AddIcon from '@mui/icons-material/Add'
import EditIcon from '@mui/icons-material/Edit'
import DeleteIcon from '@mui/icons-material/Delete'
import RestartAltIcon from '@mui/icons-material/RestartAlt'
import Link from 'next/link'
import { useClassStore } from '@/stores/classStore'
import { useStudentStore } from '@/stores/studentStores'
import { useSubjectStore } from '@/stores/subjectStore' // <-- adjust path/name to your subject store
import { useSubjectWiseAttendanceStore } from '@/stores/subjectWiseAttendanceStore'
import { AttendanceType, subjectWiseAttendanceTypes } from '@/types/subjectWiseAttendance'
import { errorMessage } from '@/views/errorHandling/error'

const ATTENDANCE_OPTIONS: { value: AttendanceType; label: string }[] = [
  { value: 'PRESENT', label: 'Present' },
  { value: 'LATE', label: 'Late' },
  { value: 'ABSENT', label: 'Absent' },
  { value: 'HALF_DAY', label: 'Half Day' },
  { value: 'LEAVE', label: 'Leave' }
]

const TYPE_COLOR: Record<AttendanceType, 'success' | 'warning' | 'error' | 'info' | 'secondary'> = {
  PRESENT: 'success',
  LATE: 'warning',
  ABSENT: 'error',
  HALF_DAY: 'info',
  LEAVE: 'secondary'
}

const typeLabel = (t: AttendanceType) => ATTENDANCE_OPTIONS.find(o => o.value === t)?.label ?? t

// local date as YYYY-MM-DD (avoids the UTC shift that toISOString causes)
const todayString = () => new Date().toLocaleDateString('en-CA')

type RecordDraft = { attendanceType: AttendanceType; notes: string }

type EditRow = {
  subjectWiseAttendanceId: number
  studentId: number
  name: string
  className: string
  sectionName: string
  classSectionId: number
  subjectId: number
  subjectName: string
  date: string
  attendanceType: AttendanceType
  notes: string
}

const SubjectWiseAttendanceLayout = () => {
  const { classes, listOfClass } = useClassStore()
  const { student, listOfStudent } = useStudentStore()
  const { subject, listOfSubject } = useSubjectStore()
  const {
    subjectWiseAttendance,
    pagination,
    isLoading,
    listOfSubjectWiseAttendance,
    addBulkSubjectWiseAttendance,
    updateBulkSubjectWiseAttendance,
    deleteSubjectWiseAttendance,
    searchSubjectWiseAttendance
  } = useSubjectWiseAttendanceStore()

  // ---------- filters ----------
  const [classId, setClassId] = useState('')
  const [classSectionId, setClassSectionId] = useState('')
  const [subjectId, setSubjectId] = useState('')
  const [date, setDate] = useState('')
  const [query, setQuery] = useState('')
  const [searchResults, setSearchResults] = useState<subjectWiseAttendanceTypes[] | null>(null)

  // ---------- table selection ----------
  const [selectedIds, setSelectedIds] = useState<number[]>([])

  // ---------- add dialog ----------
  const [addOpen, setAddOpen] = useState(false)
  const [addClassId, setAddClassId] = useState('')
  const [addSectionId, setAddSectionId] = useState('')
  const [addSubjectId, setAddSubjectId] = useState('')
  const [addDate, setAddDate] = useState(todayString())
  const [addDrafts, setAddDrafts] = useState<Record<number, RecordDraft>>({})

  // ---------- edit dialog ----------
  const [editOpen, setEditOpen] = useState(false)
  const [editRows, setEditRows] = useState<EditRow[]>([])

  // ---------- delete dialog ----------
  const [deleteTarget, setDeleteTarget] = useState<subjectWiseAttendanceTypes | null>(null)

  useEffect(() => {
    listOfClass()
    listOfStudent()
    listOfSubject()
    listOfSubjectWiseAttendance()
  }, [])

  const selectedClass = useMemo(() => classes?.find(c => c.id === Number(classId)), [classes, classId])
  const addClass = useMemo(() => classes?.find(c => c.id === Number(addClassId)), [classes, addClassId])

  // rows shown in the table: backend search result if searched, otherwise the current page
  const rows = useMemo(() => {
    const source = searchResults ?? subjectWiseAttendance

    return source.filter(r => {
      if (classId && r.classSection?.class?.id !== Number(classId)) return false
      if (classSectionId && r.classSectionId !== Number(classSectionId)) return false
      if (subjectId && r.subjectId !== Number(subjectId)) return false
      if (date && r.attendanceDate.slice(0, 10) !== date) return false

      return true
    })
  }, [searchResults, subjectWiseAttendance, classId, classSectionId, subjectId, date])

  // students listed inside the add dialog
  const addStudents = useMemo(
    () => (addSectionId ? student.filter(s => Number(s.classSectionId) === Number(addSectionId)) : []),
    [student, addSectionId]
  )

  const getDraft = (studentId: number): RecordDraft => addDrafts[studentId] ?? { attendanceType: 'PRESENT', notes: '' }

  // ---------- filter handlers ----------
  const handleClassChange = (value: string) => {
    setClassId(value)
    setClassSectionId('')
    setSelectedIds([])
  }

  const handleSearch = async () => {
    setSelectedIds([])

    if (!query.trim()) {
      setSearchResults(null)

      return
    }

    const res = await searchSubjectWiseAttendance(query.trim())

    setSearchResults(res ?? [])
  }

  const handleReset = () => {
    setClassId('')
    setClassSectionId('')
    setSubjectId('')
    setDate('')
    setQuery('')
    setSearchResults(null)
    setSelectedIds([])
  }

  const handlePageChange = (_: unknown, newPage: number) => {
    setSelectedIds([])
    listOfSubjectWiseAttendance(newPage + 1, pagination.limit)
  }

  const handleRowsPerPageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSelectedIds([])
    listOfSubjectWiseAttendance(1, Number(e.target.value))
  }

  // ---------- selection ----------
  const allSelected = rows.length > 0 && rows.every(r => selectedIds.includes(r.id))

  const toggleAll = () => setSelectedIds(allSelected ? [] : rows.map(r => r.id))

  const toggleOne = (id: number) =>
    setSelectedIds(prev => (prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]))

  // ---------- add attendance ----------
  const openAdd = () => {
    setAddClassId(classId)
    setAddSectionId(classSectionId)
    setAddSubjectId(subjectId)
    setAddDate(date || todayString())
    setAddDrafts({})
    setAddOpen(true)
  }

  const handleAddClassChange = (value: string) => {
    setAddClassId(value)
    setAddSectionId('')
    setAddDrafts({})
  }

  const updateAddDraft = (studentId: number, patch: Partial<RecordDraft>) =>
    setAddDrafts(prev => ({ ...prev, [studentId]: { ...getDraft(studentId), ...patch } }))

  const setAllAdd = (type: AttendanceType) =>
    setAddDrafts(prev => {
      const next = { ...prev }

      addStudents.forEach(s => {
        next[s.id] = { ...(prev[s.id] ?? { notes: '' }), attendanceType: type }
      })

      return next
    })

  const handleAddSubmit = async () => {
    if (!addSectionId || !addSubjectId || !addDate) {
      errorMessage('Please select class, section, subject and date.')

      return
    }

    if (addStudents.length === 0) {
      errorMessage('No students found in this section.')

      return
    }

    const ok = await addBulkSubjectWiseAttendance({
      classSectionId: Number(addSectionId),
      subjectId: Number(addSubjectId),
      attendanceDate: addDate,
      records: addStudents.map(s => {
        const d = getDraft(s.id)

        return { studentId: s.id, attendanceType: d.attendanceType, notes: d.notes.trim() || null }
      })
    })

    if (ok) {
      setAddOpen(false)
      setSearchResults(null)
    }
  }

  // ---------- bulk / single edit ----------
  const openEdit = (ids: number[]) => {
    const picked = rows.filter(r => ids.includes(r.id))

    if (picked.length === 0) {
      errorMessage('Please select at least one record.')

      return
    }

    setEditRows(
      picked.map(r => ({
        subjectWiseAttendanceId: r.id,
        studentId: r.studentId,
        name: r.student?.name,
        className: r.classSection?.class?.name,
        sectionName: r.classSection?.section?.name,
        classSectionId: r.classSectionId,
        subjectId: r.subjectId,
        subjectName: r.subject?.name,
        date: r.attendanceDate.slice(0, 10),
        attendanceType: r.attendanceType,
        notes: r.notes ?? ''
      }))
    )
    setEditOpen(true)
  }

  const updateEditRow = (id: number, patch: Partial<EditRow>) =>
    setEditRows(prev => prev.map(r => (r.subjectWiseAttendanceId === id ? { ...r, ...patch } : r)))

  const setAllEdit = (type: AttendanceType) => setEditRows(prev => prev.map(r => ({ ...r, attendanceType: type })))

  const handleEditSubmit = async () => {
    // send classSectionId / subjectId / attendanceDate only when every row shares them
    const sameSection = editRows.every(r => r.classSectionId === editRows[0].classSectionId)
    const sameSubject = editRows.every(r => r.subjectId === editRows[0].subjectId)
    const sameDate = editRows.every(r => r.date === editRows[0].date)

    const ok = await updateBulkSubjectWiseAttendance({
      ...(sameSection ? { classSectionId: editRows[0].classSectionId } : {}),
      ...(sameSubject ? { subjectId: editRows[0].subjectId } : {}),
      ...(sameDate ? { attendanceDate: editRows[0].date } : {}),
      records: editRows.map(r => ({
        subjectWiseAttendanceId: r.subjectWiseAttendanceId,
        studentId: r.studentId,
        attendanceType: r.attendanceType,
        notes: r.notes.trim() || null
      }))
    })

    if (ok) {
      setEditOpen(false)
      setSelectedIds([])
      setSearchResults(null)
    }
  }

  // ---------- delete ----------
  const handleDelete = async () => {
    if (!deleteTarget) return

    await deleteSubjectWiseAttendance(deleteTarget.id)
    setSelectedIds(prev => prev.filter(x => x !== deleteTarget.id))
    setDeleteTarget(null)
    setSearchResults(null)
  }

  return (
    <>
      <div className='flex'>
        <Typography variant='h6' component='h4'>
          Subject Wise Attendance
        </Typography>
        <nav style={{ marginLeft: 'auto' }}>
          <Typography variant='h6' component='h4' style={{ display: 'flex', alignItems: 'center' }}>
            <Link href='#' style={{ marginRight: '25px' }}>
              Dashboard
            </Link>
            <span style={{ marginRight: '10px' }}>|</span>
            <Link href='#' style={{ marginRight: '25px' }}>
              Admin Section
            </Link>
            <span style={{ marginRight: '25px' }}>|</span>
            <Link href='#'>Subject Wise Attendance</Link>
          </Typography>
        </nav>
      </div>

      <div className='subjectWiseAttendance mt-4' style={{ flex: 1 }}>
        {/* ---------------- criteria ---------------- */}
        <Card sx={{ width: '100%' }}>
          <CardContent>
            <div
              className='container'
              style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}
            >
              <Typography variant='h6' component='h4'>
                Select Criteria
              </Typography>
              <Button variant='contained' color='success' startIcon={<AddIcon />} onClick={openAdd}>
                ADD ATTENDANCE
              </Button>
            </div>

            <div className='container' style={{ display: 'flex', alignItems: 'center', gap: '30px' }}>
              <CustomTextField
                select
                fullWidth
                label='CLASS'
                value={classId}
                onChange={e => handleClassChange(e.target.value)}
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
                value={classSectionId}
                onChange={e => {
                  setClassSectionId(e.target.value)
                  setSelectedIds([])
                }}
                disabled={!selectedClass}
                style={{ width: '40%' }}
              >
                <MenuItem value=''>
                  <span>All Sections</span>
                </MenuItem>
                {(selectedClass?.sections ?? []).map(sec => (
                  <MenuItem key={sec.classSectionId} value={String(sec.classSectionId)}>
                    {sec.name}
                  </MenuItem>
                ))}
              </CustomTextField>

              <CustomTextField
                select
                fullWidth
                label='SUBJECT'
                value={subjectId}
                onChange={e => {
                  setSubjectId(e.target.value)
                  setSelectedIds([])
                }}
                style={{ width: '40%' }}
              >
                <MenuItem value=''>
                  <span>All Subjects</span>
                </MenuItem>
                {subject?.map(sub => (
                  <MenuItem key={sub.id} value={String(sub.id)}>
                    {sub.name}
                  </MenuItem>
                ))}
              </CustomTextField>

              <CustomTextField
                fullWidth
                type='date'
                label='DATE'
                value={date}
                onChange={e => {
                  setDate(e.target.value)
                  setSelectedIds([])
                }}
                InputLabelProps={{ shrink: true }}
                style={{ width: '40%' }}
              />

              <CustomTextField
                fullWidth
                label='SEARCH'
                placeholder='Student, subject, notes or date'
                value={query}
                onChange={e => setQuery(e.target.value)}
                onKeyDown={e => {
                  if (e.key === 'Enter') handleSearch()
                }}
                style={{ width: '50%' }}
              />
            </div>

            <div
              className='container mt-6'
              style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'flex-end', gap: '15px' }}
            >
              <Button variant='outlined' color='secondary' startIcon={<RestartAltIcon />} onClick={handleReset}>
                RESET
              </Button>
              <Button variant='contained' startIcon={<SearchSharpIcon />} onClick={handleSearch}>
                SEARCH
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* ---------------- list ---------------- */}
        <Card sx={{ width: '100%', marginTop: '20px' }}>
          <CardContent>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '20px',
                marginBottom: '15px'
              }}
            >
              <Typography variant='h6' component='h4'>
                Attendance List ({selectedIds.length} of {rows.length} selected)
              </Typography>

              <Button
                variant='contained'
                startIcon={<EditIcon />}
                onClick={() => openEdit(selectedIds)}
                disabled={isLoading || selectedIds.length === 0}
              >
                EDIT SELECTED
              </Button>
            </div>

            <Table size='small'>
              <TableHead>
                <TableRow>
                  <TableCell padding='checkbox'>
                    <Checkbox
                      checked={allSelected}
                      indeterminate={selectedIds.length > 0 && !allSelected}
                      onChange={toggleAll}
                    />
                  </TableCell>
                  <TableCell>DATE</TableCell>
                  <TableCell>STUDENT</TableCell>
                  <TableCell>CLASS</TableCell>
                  <TableCell>SECTION</TableCell>
                  <TableCell>SUBJECT</TableCell>
                  <TableCell>STATUS</TableCell>
                  <TableCell>NOTES</TableCell>
                  <TableCell align='center'>ACTION</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {isLoading && rows.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={9} align='center'>
                      <CircularProgress size={22} />
                    </TableCell>
                  </TableRow>
                ) : rows.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={9} align='center'>
                      No attendance found.
                    </TableCell>
                  </TableRow>
                ) : (
                  rows.map(r => (
                    <TableRow key={r.id} hover selected={selectedIds.includes(r.id)}>
                      <TableCell padding='checkbox'>
                        <Checkbox checked={selectedIds.includes(r.id)} onChange={() => toggleOne(r.id)} />
                      </TableCell>
                      <TableCell>{r.attendanceDate.slice(0, 10)}</TableCell>
                      <TableCell>{r.student?.name}</TableCell>
                      <TableCell>{r.classSection?.class?.name}</TableCell>
                      <TableCell>{r.classSection?.section?.name}</TableCell>
                      <TableCell>{r.subject?.name}</TableCell>
                      <TableCell>
                        <Chip
                          size='small'
                          variant='tonal'
                          color={TYPE_COLOR[r.attendanceType]}
                          label={typeLabel(r.attendanceType)}
                        />
                      </TableCell>
                      <TableCell>{r.notes}</TableCell>
                      <TableCell align='center'>
                        <Tooltip title='Edit'>
                          <IconButton size='small' onClick={() => openEdit([r.id])}>
                            <EditIcon fontSize='small' />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title='Delete'>
                          <IconButton size='small' color='error' onClick={() => setDeleteTarget(r)}>
                            <DeleteIcon fontSize='small' />
                          </IconButton>
                        </Tooltip>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>

            {/* backend pagination only applies to the normal list, not to search results */}
            {searchResults === null && (
              <TablePagination
                component='div'
                count={pagination.total}
                page={Math.max(pagination.page - 1, 0)}
                rowsPerPage={pagination.limit}
                rowsPerPageOptions={[10, 25, 50, 100]}
                onPageChange={handlePageChange}
                onRowsPerPageChange={handleRowsPerPageChange}
              />
            )}
          </CardContent>
        </Card>
      </div>

      {/* ---------------- add attendance dialog ---------------- */}
      <Dialog open={addOpen} onClose={() => !isLoading && setAddOpen(false)} fullWidth maxWidth='md'>
        <DialogTitle>Add Subject Wise Attendance</DialogTitle>
        <DialogContent>
          <div style={{ display: 'flex', gap: '20px', marginTop: '8px', marginBottom: '20px' }}>
            <CustomTextField
              select
              required
              fullWidth
              label='CLASS'
              value={addClassId}
              onChange={e => handleAddClassChange(e.target.value)}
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
              required
              fullWidth
              label='SECTION'
              value={addSectionId}
              onChange={e => {
                setAddSectionId(e.target.value)
                setAddDrafts({})
              }}
              disabled={!addClass}
            >
              <MenuItem value=''>
                <span>Select Section*</span>
              </MenuItem>
              {(addClass?.sections ?? []).map(sec => (
                <MenuItem key={sec.classSectionId} value={String(sec.classSectionId)}>
                  {sec.name}
                </MenuItem>
              ))}
            </CustomTextField>

            <CustomTextField
              select
              required
              fullWidth
              label='SUBJECT'
              value={addSubjectId}
              onChange={e => setAddSubjectId(e.target.value)}
            >
              <MenuItem value=''>
                <span>Select Subject*</span>
              </MenuItem>
              {subject?.map(sub => (
                <MenuItem key={sub.id} value={String(sub.id)}>
                  {sub.name}
                </MenuItem>
              ))}
            </CustomTextField>

            <CustomTextField
              required
              fullWidth
              type='date'
              label='DATE'
              value={addDate}
              onChange={e => setAddDate(e.target.value)}
              InputLabelProps={{ shrink: true }}
            />
          </div>

          {addSectionId && (
            <>
              <div
                style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}
              >
                <Typography variant='subtitle1'>Students ({addStudents.length})</Typography>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <Typography variant='body2'>Mark all as</Typography>
                  {ATTENDANCE_OPTIONS.map(o => (
                    <Chip
                      key={o.value}
                      size='small'
                      variant='outlined'
                      color={TYPE_COLOR[o.value]}
                      label={o.label}
                      onClick={() => setAllAdd(o.value)}
                    />
                  ))}
                </div>
              </div>

              <Table size='small'>
                <TableHead>
                  <TableRow>
                    <TableCell>ROLL NO</TableCell>
                    <TableCell>NAME</TableCell>
                    <TableCell style={{ width: '25%' }}>STATUS</TableCell>
                    <TableCell style={{ width: '35%' }}>NOTES</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {addStudents.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={4} align='center'>
                        No students found.
                      </TableCell>
                    </TableRow>
                  ) : (
                    addStudents.map(s => {
                      const d = getDraft(s.id)

                      return (
                        <TableRow key={s.id} hover>
                          <TableCell>{s.rollNumber}</TableCell>
                          <TableCell>{s.name}</TableCell>
                          <TableCell>
                            <CustomTextField
                              select
                              fullWidth
                              size='small'
                              value={d.attendanceType}
                              onChange={e => updateAddDraft(s.id, { attendanceType: e.target.value as AttendanceType })}
                            >
                              {ATTENDANCE_OPTIONS.map(o => (
                                <MenuItem key={o.value} value={o.value}>
                                  {o.label}
                                </MenuItem>
                              ))}
                            </CustomTextField>
                          </TableCell>
                          <TableCell>
                            <CustomTextField
                              fullWidth
                              size='small'
                              placeholder='Optional'
                              value={d.notes}
                              onChange={e => updateAddDraft(s.id, { notes: e.target.value })}
                            />
                          </TableCell>
                        </TableRow>
                      )
                    })
                  )}
                </TableBody>
              </Table>
            </>
          )}
        </DialogContent>
        <DialogActions sx={{ px: 6, pb: 4 }}>
          <Button variant='outlined' color='secondary' onClick={() => setAddOpen(false)} disabled={isLoading}>
            CANCEL
          </Button>
          <Button
            variant='contained'
            color='success'
            onClick={handleAddSubmit}
            disabled={isLoading || !addSectionId || !addSubjectId || addStudents.length === 0}
            startIcon={isLoading ? <CircularProgress size={18} color='inherit' /> : undefined}
          >
            SAVE ATTENDANCE
          </Button>
        </DialogActions>
      </Dialog>

      {/* ---------------- bulk edit dialog ---------------- */}
      <Dialog open={editOpen} onClose={() => !isLoading && setEditOpen(false)} fullWidth maxWidth='md'>
        <DialogTitle>Edit Attendance ({editRows.length})</DialogTitle>
        <DialogContent>
          {editRows.length > 1 && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', margin: '8px 0 12px' }}>
              <Typography variant='body2'>Set all to</Typography>
              {ATTENDANCE_OPTIONS.map(o => (
                <Chip
                  key={o.value}
                  size='small'
                  variant='outlined'
                  color={TYPE_COLOR[o.value]}
                  label={o.label}
                  onClick={() => setAllEdit(o.value)}
                />
              ))}
            </div>
          )}

          <Table size='small'>
            <TableHead>
              <TableRow>
                <TableCell>DATE</TableCell>
                <TableCell>STUDENT</TableCell>
                <TableCell>CLASS / SECTION</TableCell>
                <TableCell>SUBJECT</TableCell>
                <TableCell style={{ width: '20%' }}>STATUS</TableCell>
                <TableCell style={{ width: '25%' }}>NOTES</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {editRows.map(r => (
                <TableRow key={r.subjectWiseAttendanceId} hover>
                  <TableCell>{r.date}</TableCell>
                  <TableCell>{r.name}</TableCell>
                  <TableCell>
                    {r.className} / {r.sectionName}
                  </TableCell>
                  <TableCell>{r.subjectName}</TableCell>
                  <TableCell>
                    <CustomTextField
                      select
                      fullWidth
                      size='small'
                      value={r.attendanceType}
                      onChange={e =>
                        updateEditRow(r.subjectWiseAttendanceId, { attendanceType: e.target.value as AttendanceType })
                      }
                    >
                      {ATTENDANCE_OPTIONS.map(o => (
                        <MenuItem key={o.value} value={o.value}>
                          {o.label}
                        </MenuItem>
                      ))}
                    </CustomTextField>
                  </TableCell>
                  <TableCell>
                    <CustomTextField
                      fullWidth
                      size='small'
                      placeholder='Optional'
                      value={r.notes}
                      onChange={e => updateEditRow(r.subjectWiseAttendanceId, { notes: e.target.value })}
                    />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </DialogContent>
        <DialogActions sx={{ px: 6, pb: 4 }}>
          <Button variant='outlined' color='secondary' onClick={() => setEditOpen(false)} disabled={isLoading}>
            CANCEL
          </Button>
          <Button
            variant='contained'
            onClick={handleEditSubmit}
            disabled={isLoading || editRows.length === 0}
            startIcon={isLoading ? <CircularProgress size={18} color='inherit' /> : undefined}
          >
            UPDATE ATTENDANCE
          </Button>
        </DialogActions>
      </Dialog>

      {/* ---------------- delete confirm ---------------- */}
      <Dialog open={!!deleteTarget} onClose={() => setDeleteTarget(null)}>
        <DialogTitle>Delete Attendance</DialogTitle>
        <DialogContent>
          <Typography>
            Delete the {deleteTarget?.subject?.name} attendance of {deleteTarget?.student?.name} on{' '}
            {deleteTarget?.attendanceDate.slice(0, 10)}?
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 6, pb: 4 }}>
          <Button variant='outlined' color='secondary' onClick={() => setDeleteTarget(null)}>
            CANCEL
          </Button>
          <Button variant='contained' color='error' onClick={handleDelete} disabled={isLoading}>
            DELETE
          </Button>
        </DialogActions>
      </Dialog>
    </>
  )
}

export default SubjectWiseAttendanceLayout
