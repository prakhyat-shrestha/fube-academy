'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'

import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import Table from '@mui/material/Table'
import TableHead from '@mui/material/TableHead'
import TableBody from '@mui/material/TableBody'
import TableRow from '@mui/material/TableRow'
import TableCell from '@mui/material/TableCell'
import TablePagination from '@mui/material/TablePagination'
import CircularProgress from '@mui/material/CircularProgress'
import Grid from '@mui/material/Grid'
import MenuItem from '@mui/material/MenuItem'
import Avatar from '@mui/material/Avatar'
import Box from '@mui/material/Box'
import SearchSharpIcon from '@mui/icons-material/SearchSharp'
import RestartAltIcon from '@mui/icons-material/RestartAlt'
import PrintOutlinedIcon from '@mui/icons-material/PrintOutlined'

import CustomTextField from '@/@core/components/mui/TextField'
import { useClassStore } from '@/stores/classStore'
import { useExamSetupStore } from '@/stores/examSetupStore'
import { useMarksRegisterStore } from '@/stores/marksRegisterStore'
import { marksRegisterFilterTypes } from '@/types/marksRegister'

const emptyFilterForm: marksRegisterFilterTypes = {
  classId: undefined,
  classSectionId: undefined,
  examSetupId: undefined
}

const headCellSx = {
  textAlign: 'center' as const,
  color: '#3f4f8f',
  fontWeight: 400,
  fontSize: '0.8rem',
  textTransform: 'uppercase' as const,
  whiteSpace: 'nowrap' as const,
  py: 3
}

const bodyCellSx = {
  textAlign: 'center' as const,
  color: 'text.secondary',
  py: 3
}

const MarkSheetReportLayout = () => {
  const { markSheetReport, isLoading, pagination, listOfMarkSheetReport } = useMarksRegisterStore()
  const { classes, listOfClass } = useClassStore()
  const { examSetup, listOfExamSetup } = useExamSetupStore()

  const { page, limit, total } = pagination

  /* ---------- state ---------- */
  const [filters, setFilter] = useState<marksRegisterFilterTypes>(emptyFilterForm)
  const [appliedFilters, setAppliedFilters] = useState<marksRegisterFilterTypes>(emptyFilterForm) // used by pagination
  const [isSearched, setIsSearched] = useState(false)

  useEffect(() => {
    listOfClass()
    listOfExamSetup(1, 100)
  }, [listOfClass, listOfExamSetup])

  /* ---------- derived data ---------- */
  const sections = classes?.find(c => c.id === Number(filters.classId))?.sections ?? []
  const examSetupFiltered = filters.classSectionId
    ? (examSetup?.filter(es => es.classSectionId === Number(filters.classSectionId)) ?? [])
    : []

  // marks part columns (Theory, Practical, ...) come from the report data itself
  const parts = useMemo(() => {
    const map = new Map<string, number>()
    markSheetReport.forEach(row =>
      row.obtainedMarks?.forEach(m => {
        if (!map.has(m.examTitle)) map.set(m.examTitle, m.examMarks)
      })
    )
    return Array.from(map, ([examTitle, examMarks]) => ({ examTitle, examMarks }))
  }, [markSheetReport])

  const first = markSheetReport[0]
  const columnCount = 10 + parts.length

  /* ---------- handlers ---------- */
  const toId = (value: string) => (value === '' ? undefined : Number(value))

  const handleSearch = async () => {
    setAppliedFilters(filters)
    await listOfMarkSheetReport(1, limit, filters)
    setIsSearched(true)
  }

  const handleReset = () => {
    setFilter(emptyFilterForm)
    setAppliedFilters(emptyFilterForm)
    setIsSearched(false)
  }

  return (
    <>
      {/* print only the marksheet, keep the purple banner colors */}
      <style>{`
        @page { size: A4 landscape; margin: 8mm; }
        @media print {
          body * { visibility: hidden; }
          #marksheet-print, #marksheet-print * {
            visibility: visible;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
          #marksheet-print { position: absolute; left: 0; top: 0; width: 100%; box-shadow: none; }
        }
      `}</style>

      {/* Header + breadcrumb */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
        <Typography variant='h6' component='h3'>
          Mark Sheet Report
        </Typography>
        <nav>
          <Typography variant='body1' component='div' style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <Link href='#'>Dashboard</Link>
            <span>|</span>
            <Link href='#'>Examination</Link>
            <span>|</span>
            <Link href='#'>Mark Sheet Report</Link>
          </Typography>
        </nav>
      </div>

      {/* ---------- Select criteria card ---------- */}
      <Card className='mt-4'>
        <CardContent>
          <Typography variant='h6' component='h4'>
            Select Criteria
          </Typography>

          <Grid container spacing={4} sx={{ mt: 1 }}>
            <Grid item xs={12} md={4}>
              <CustomTextField
                select
                fullWidth
                required
                label='CLASS'
                value={filters.classId ?? ''}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  setFilter({ classId: toId(e.target.value), classSectionId: undefined, examSetupId: undefined })
                }
                SelectProps={{ displayEmpty: true }}
              >
                <MenuItem value=''>Select class</MenuItem>
                {(classes ?? []).map(cls => (
                  <MenuItem key={cls.id} value={cls.id}>
                    {cls.name}
                  </MenuItem>
                ))}
              </CustomTextField>
            </Grid>

            <Grid item xs={12} md={4}>
              <CustomTextField
                select
                fullWidth
                required
                label='SECTION'
                value={filters.classSectionId ?? ''}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  setFilter({ ...filters, classSectionId: toId(e.target.value), examSetupId: undefined })
                }
                disabled={!filters.classId}
                SelectProps={{ displayEmpty: true }}
              >
                <MenuItem value=''>Select section</MenuItem>
                {sections.map(sec => (
                  <MenuItem key={sec.id} value={sec.classSectionId}>
                    {sec.name}
                  </MenuItem>
                ))}
              </CustomTextField>
            </Grid>

            <Grid item xs={12} md={4}>
              <CustomTextField
                select
                fullWidth
                required
                label='EXAM'
                value={filters.examSetupId ?? ''}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  setFilter({ ...filters, examSetupId: toId(e.target.value) })
                }
                disabled={!filters.classSectionId}
                SelectProps={{ displayEmpty: true }}
              >
                <MenuItem value=''>Select exam</MenuItem>
                {examSetupFiltered.map(es => (
                  <MenuItem key={es.id} value={es.id}>
                    {es.examType.examName}-{es.classSection.class.name}-{es.classSection.section.name ?? '-'}-
                    {es.subject.name ?? '-'}
                  </MenuItem>
                ))}
              </CustomTextField>
            </Grid>
          </Grid>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 24 }}>
            <Button variant='outlined' color='secondary' startIcon={<RestartAltIcon />} onClick={handleReset}>
              RESET
            </Button>
            <Button
              variant='contained'
              startIcon={<SearchSharpIcon />}
              onClick={handleSearch}
              disabled={isLoading || !filters.classId || !filters.classSectionId || !filters.examSetupId}
            >
              SEARCH
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* ---------- Marksheet ---------- */}
      {isSearched && (
        <>
          <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 4 }}>
            <Button
              variant='contained'
              startIcon={<PrintOutlinedIcon />}
              onClick={() => window.print()}
              disabled={isLoading || markSheetReport.length === 0}
            >
              PRINT
            </Button>
          </Box>

          <Card className='mt-4' sx={{ overflow: 'hidden' }}>
            <div id='marksheet-print'>
              {/* ===== Purple school banner ===== */}
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: 6,
                  px: 10,
                  py: 8,
                  color: '#fff',
                  background: 'linear-gradient(90deg, #301571 0%, #3f1a85 45%, #5a21a3 75%, #8a2be2 100%)'
                }}
              >
                {/* logo (circle) */}
                <Avatar
                  src={first?.schoolLogo ?? undefined}
                  alt={first?.schoolName}
                  sx={{
                    width: 120,
                    height: 120,
                    borderRadius: '50%',
                    bgcolor: '#fff',
                    color: '#301571',
                    fontSize: 40,
                    fontWeight: 700,
                    border: '3px solid rgba(255,255,255,0.35)',
                    '& img': { objectFit: 'cover' }
                  }}
                >
                  {first?.schoolName?.charAt(0) ?? 'S'}
                </Avatar>

                {/* exam / subject / class */}
                <Box sx={{ flex: 1, minWidth: 220, textAlign: 'left' }}>
                  <Typography variant='h5' sx={{ color: '#fff', fontWeight: 600, mb: 1 }}>
                    Exam : {first?.exam ?? '-'}
                  </Typography>
                  <Typography variant='h5' sx={{ color: '#fff', fontWeight: 600, mb: 1 }}>
                    Subject : {first?.subject ?? '-'}
                  </Typography>
                  <Typography variant='h5' sx={{ color: '#fff', fontWeight: 600 }}>
                    Class : {first?.className ?? '-'} ({first?.sectionName ?? '-'})
                  </Typography>
                </Box>

                {/* school details */}
                <Box sx={{ maxWidth: 380, textAlign: 'right' }}>
                  <Typography variant='h5' sx={{ color: '#fff', fontWeight: 700, mb: 1 }}>
                    {first?.schoolName ?? '-'}
                  </Typography>
                  <Typography sx={{ color: '#fff' }}>{first?.schoolAddress}</Typography>
                  <Typography sx={{ color: '#fff' }}>
                    Email: {first?.schoolEmail} , Phone: {first?.schoolPhone}
                  </Typography>
                </Box>
              </Box>

              {/* ===== Title + table ===== */}
              <CardContent>
                <Typography
                  variant='h6'
                  component='h3'
                  sx={{ textAlign: 'center', color: '#3f4f8f', fontWeight: 700, textTransform: 'uppercase', my: 4 }}
                >
                  Marksheet Report
                </Typography>

                <div style={{ marginTop: 32, overflowX: 'auto' }}>
                  <Table>
                    <TableHead>
                      <TableRow>
                        <TableCell sx={headCellSx}>STUDENT NAME</TableCell>
                        <TableCell sx={headCellSx}>EMIS NO</TableCell>
                        <TableCell sx={headCellSx}>ROLL NO</TableCell>
                        <TableCell sx={headCellSx}>POSITION</TableCell>
                        {parts.map(p => (
                          <TableCell key={p.examTitle} sx={headCellSx}>
                            {p.examTitle} ({p.examMarks})
                          </TableCell>
                        ))}
                        <TableCell sx={headCellSx}>TOTAL MARK</TableCell>
                        <TableCell sx={headCellSx}>PASS MARK</TableCell>
                        <TableCell sx={headCellSx}>OBTAINED MARK</TableCell>
                        <TableCell sx={headCellSx}>RESULT</TableCell>
                        <TableCell sx={headCellSx}>GRADE</TableCell>
                        <TableCell sx={headCellSx}>DESCRIPTION</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {isLoading ? (
                        <TableRow>
                          <TableCell colSpan={columnCount} align='center'>
                            <CircularProgress size={24} />
                          </TableCell>
                        </TableRow>
                      ) : markSheetReport.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={columnCount} align='center'>
                            No data available.
                          </TableCell>
                        </TableRow>
                      ) : (
                        markSheetReport.map(row => (
                          <TableRow key={row.id}>
                            <TableCell sx={bodyCellSx}>{row.studentName ?? '-'}</TableCell>
                            <TableCell sx={bodyCellSx}>{row.IEMISNumber ?? '-'}</TableCell>
                            <TableCell sx={bodyCellSx}>{row.rollNumber ?? '-'}</TableCell>
                            <TableCell sx={bodyCellSx}>{row.position ?? '-'}</TableCell>
                            {parts.map(p => (
                              <TableCell key={p.examTitle} sx={bodyCellSx}>
                                {row.obtainedMarks?.find(m => m.examTitle === p.examTitle)?.obtainedMarks ?? '-'}
                              </TableCell>
                            ))}
                            <TableCell sx={bodyCellSx}>{row.TotalMark}</TableCell>
                            <TableCell sx={bodyCellSx}>{row.passMarks}</TableCell>
                            <TableCell sx={bodyCellSx}>{row.totalObtainedMarks}</TableCell>
                            <TableCell sx={bodyCellSx}>{row.result === 'pass' ? 'Pass' : 'Fail'}</TableCell>
                            <TableCell sx={bodyCellSx}>{row.grade ?? '-'}</TableCell>
                            <TableCell sx={bodyCellSx}>{row.description ?? '-'}</TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </div>

            {/* pagination stays outside the printed area */}
            <TablePagination
              rowsPerPageOptions={[10, 25, 50, 100]}
              component='div'
              count={total}
              rowsPerPage={limit}
              page={page - 1}
              onPageChange={(event, newPage) => listOfMarkSheetReport(newPage + 1, limit, appliedFilters)}
              onRowsPerPageChange={event => {
                const newLimit = parseInt(event.target.value, 10)
                listOfMarkSheetReport(1, newLimit, appliedFilters)
              }}
            />
          </Card>
        </>
      )}
    </>
  )
}

export default MarkSheetReportLayout
