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
  DialogActions
} from '@mui/material'
import CustomTextField from '@/@core/components/mui/TextField'
import SearchSharpIcon from '@mui/icons-material/SearchSharp'
import VisibilityIcon from '@mui/icons-material/Visibility'
import Link from 'next/link'
import { useClassStore } from '@/stores/classStore'
import { useStudentStore } from '@/stores/studentStores'
import { useBehaviourReportStore } from '@/stores/behaviourReport'
import { behaviourReportTypes } from '@/types/behaviourReport'

type ReportRow = behaviourReportTypes & { rank: number }

const formatDate = (value: string) => (value ? new Date(value).toLocaleDateString() : '-')

const formatPoint = (point?: number) => {
  if (point === undefined || point === null) return '-'

  return point > 0 ? `+${point}` : String(point)
}

interface Filters {
  classId: string
  classSectionId: string
  type: string // '' = all, 'positive', 'negative'
}

const emptyFilters: Filters = { classId: '', classSectionId: '', type: '' }

const BehaviourReportLayout = () => {
  const { classes, listOfClass } = useClassStore()
  const { student, listOfStudent } = useStudentStore()
  const { behaviourReport, listOfBehaviourReport } = useBehaviourReportStore()

  // search criteria (inputs) and the criteria applied on SEARCH
  const [form, setForm] = useState<Filters>(emptyFilters)
  const [filters, setFilters] = useState<Filters>(emptyFilters)

  // table pagination (client side)
  const [page, setPage] = useState(0)
  const [rowsPerPage, setRowsPerPage] = useState(10)

  // view dialog: the student whose incidents are shown
  const [viewTarget, setViewTarget] = useState<ReportRow | null>(null)

  useEffect(() => {
    listOfClass()
    listOfStudent()
    listOfBehaviourReport()
  }, [])

  // section ids (classSectionId) for a class, or for one section of that class
  const getSectionIds = (classId: string, classSectionId: string) => {
    if (classSectionId) return [Number(classSectionId)]

    const cls = classes?.find(c => c.id === Number(classId))

    return (cls?.sections ?? []).map(sec => sec.classSectionId)
  }

  // search criteria: sections of the selected class
  const searchClass = useMemo(() => classes?.find(c => c.id === Number(form.classId)), [classes, form.classId])

  // studentId -> full student (class, section, roll are not in the report response)
  const studentMap = useMemo(() => new Map(student.map(s => [s.id, s])), [student])

  // report rows: filtered, totals recalculated for the chosen type, ranked by points
  const records = useMemo<ReportRow[]>(() => {
    const sectionIds = filters.classId ? getSectionIds(filters.classId, filters.classSectionId) : null

    const filtered = behaviourReport
      .filter(r => !sectionIds || sectionIds.includes(Number(studentMap.get(r.studentId)?.classSectionId)))
      .map(r => {
        // type filter keeps only positive / negative incidents, so totals follow it
        const incidents = filters.type
          ? r.incidents.filter(i => (filters.type === 'negative' ? i.isNegative : !i.isNegative))
          : r.incidents

        return {
          ...r,
          incidents,
          totalIncidents: incidents.length,
          totalPoints: incidents.reduce((sum, i) => sum + i.point, 0)
        }
      })
      .filter(r => r.incidents.length > 0)
      .sort((a, b) => b.totalPoints - a.totalPoints)

    // same points -> same rank
    return filtered.map(r => ({ ...r, rank: filtered.findIndex(x => x.totalPoints === r.totalPoints) + 1 }))
  }, [behaviourReport, studentMap, filters, classes])

  // go back a page if the current page becomes empty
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

  const viewStudent = viewTarget ? studentMap.get(viewTarget.studentId) : undefined

  return (
    <>
      <div className='flex'>
        <Typography variant='h6' component='h4'>
          Student Behaviour Rank Report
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
            <Link href='#'>Student Behaviour Rank Report</Link>
          </Typography>
        </nav>
      </div>

      <div className='behaviourReport mt-4' style={{ flex: 1 }}>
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
                select
                fullWidth
                label='TYPE'
                value={form.type}
                onChange={e => setForm({ ...form, type: e.target.value })}
                style={{ width: '40%' }}
              >
                <MenuItem value=''>
                  <span>All Types</span>
                </MenuItem>
                <MenuItem value='positive'>Positive</MenuItem>
                <MenuItem value='negative'>Negative</MenuItem>
              </CustomTextField>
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
                Behaviour Rank List ({records.length})
              </Typography>
            </div>

            <Table size='small'>
              <TableHead>
                <TableRow>
                  <TableCell align='center'>RANK</TableCell>
                  <TableCell>STUDENT NAME</TableCell>
                  <TableCell>CLASS</TableCell>
                  <TableCell>SECTION</TableCell>
                  <TableCell>ROLL NO</TableCell>
                  <TableCell align='center'>TOTAL POINTS</TableCell>
                  <TableCell align='center'>TOTAL INCIDENTS</TableCell>
                  <TableCell>LAST INCIDENT</TableCell>
                  <TableCell align='center'>ACTIONS</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {records.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={9} align='center'>
                      No behaviour records found.
                    </TableCell>
                  </TableRow>
                ) : (
                  pagedRecords.map(r => {
                    const s = studentMap.get(r.studentId)

                    return (
                      <TableRow key={r.studentId} hover>
                        <TableCell align='center'>{r.rank}</TableCell>
                        <TableCell>{r.studentName}</TableCell>
                        <TableCell>{s?.classSection?.class?.name}</TableCell>
                        <TableCell>{s?.classSection?.section?.name}</TableCell>
                        <TableCell>{s?.rollNumber}</TableCell>
                        <TableCell align='center'>
                          <Typography
                            variant='body2'
                            color={r.totalPoints < 0 ? 'error.main' : 'success.main'}
                            sx={{ fontWeight: 600 }}
                          >
                            {formatPoint(r.totalPoints)}
                          </Typography>
                        </TableCell>
                        <TableCell align='center'>{r.totalIncidents}</TableCell>
                        <TableCell>{formatDate(r.lastIncidentDate)}</TableCell>
                        <TableCell align='center'>
                          <IconButton size='small' title='View' onClick={() => setViewTarget(r)}>
                            <VisibilityIcon fontSize='small' />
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

      {/* ---- View Incidents Dialog ---- */}
      <Dialog open={!!viewTarget} onClose={() => setViewTarget(null)} fullWidth maxWidth='md'>
        <DialogTitle>
          Incidents of {viewTarget?.studentName}
          {viewStudent && (
            <Typography variant='body2' color='text.secondary'>
              Class: {viewStudent.classSection?.class?.name ?? '-'} | Section:{' '}
              {viewStudent.classSection?.section?.name ?? '-'} | Roll: {viewStudent.rollNumber ?? '-'}
            </Typography>
          )}
        </DialogTitle>
        <DialogContent>
          <div style={{ display: 'flex', gap: '30px', marginBottom: '15px' }}>
            <Typography variant='body1'>
              Total Points: <b>{formatPoint(viewTarget?.totalPoints)}</b>
            </Typography>
            <Typography variant='body1'>
              Total Incidents: <b>{viewTarget?.totalIncidents}</b>
            </Typography>
          </div>

          <Table size='small'>
            <TableHead>
              <TableRow>
                <TableCell>DATE</TableCell>
                <TableCell>INCIDENT</TableCell>
                <TableCell align='center'>POINT</TableCell>
                <TableCell>DESCRIPTION</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {(viewTarget?.incidents ?? []).map(i => (
                <TableRow key={i.id} hover>
                  <TableCell>{formatDate(i.date)}</TableCell>
                  <TableCell>{i.title}</TableCell>
                  <TableCell align='center'>
                    <Typography
                      variant='body2'
                      color={i.isNegative ? 'error.main' : 'success.main'}
                      sx={{ fontWeight: 600 }}
                    >
                      {formatPoint(i.point)}
                    </Typography>
                  </TableCell>
                  <TableCell>{i.description}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </DialogContent>
        <DialogActions sx={{ padding: '16px 24px' }}>
          <Button variant='outlined' color='secondary' onClick={() => setViewTarget(null)}>
            CLOSE
          </Button>
        </DialogActions>
      </Dialog>
    </>
  )
}

export default BehaviourReportLayout
