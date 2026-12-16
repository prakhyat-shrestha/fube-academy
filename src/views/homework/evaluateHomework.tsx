'use client'
import {
  Typography,
  TableContainer,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Radio,
  RadioGroup,
  FormControlLabel,
  IconButton
} from '@mui/material'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import CustomTextField from '@core/components/mui/TextField'
import Button from '@mui/material/Button'
import { useEffect, useState } from 'react'
import { Icon } from '@iconify/react/dist/iconify.js'
import ClearIcon from '@mui/icons-material/Clear'
import {
  evaluationCommentsTypes,
  evaluationFormTypes,
  evaluationHomeworkStatusTypes,
  evaluationTypes
} from '@/types/evaluation'
import { studentTypes } from '@/types/student'

import { useEvaluationStore } from '@/stores/evaluationStore'
import { useHomeworkStore } from '@/stores/homeworkStore'
import { useStudentStore } from '@/stores/studentStores'
import { errorMessage } from '@/views/errorHandling/error'

const formatDate = (date: string) => new Date(date).toISOString().split('T')[0]

// base url used to build download links for files returned by the api (e.g. /uploads/evaluation/a.pdf)
const FILE_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? ''

const commentOptions: { value: evaluationCommentsTypes; label: string }[] = [
  { value: 'WORST', label: 'Worst' },
  { value: 'AVERAGE', label: 'Average' },
  { value: 'GOOD', label: 'Good' },
  { value: 'WELL_DONE', label: 'Well Done' }
]

const statusOptions: { value: evaluationHomeworkStatusTypes; label: string }[] = [
  { value: 'COMPLETED', label: 'Completed' },
  { value: 'PARTIAL_COMPLETED', label: 'Partial Completed' },
  { value: 'NOT_COMPLETED', label: 'Not Completed' }
]

interface EvaluationRow {
  studentId: number
  admissionNo: string
  studentName: string
  evaluationId?: number
  markObtained?: number
  comments: evaluationCommentsTypes
  homeworkStatus: evaluationHomeworkStatusTypes
  downloadFile: File | string | null
  dirty: boolean
  error?: string
}

const SummaryRow = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <div
    style={{
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: '10px 0',
      borderBottom: '1px solid rgba(0, 0, 0, 0.12)'
    }}
  >
    <Typography variant='body2' fontWeight={600}>
      {label}
    </Typography>
    <Typography variant='body2' component='div' style={{ textAlign: 'right' }}>
      {children}
    </Typography>
  </div>
)

const EvaluationLayout = () => {
  const router = useRouter()
  const searchParams = useSearchParams()
  const homeworkId = Number(searchParams.get('id'))

  const [rows, setRows] = useState<EvaluationRow[]>([])
  const [loading, setLoading] = useState<boolean>(true)
  const [saving, setSaving] = useState<boolean>(false)

  const { homework, listOfHomework } = useHomeworkStore()
  const { listOfStudent } = useStudentStore()
  const { addEvaluation, updateEvaluation, listOfEvaluation } = useEvaluationStore()

  const hw = homework.find(h => h.id === homeworkId)

  // only the students of the homework's class-section (listOfStudent loads students of all classes)
  const getSectionStudents = (classSectionId: number) =>
    useStudentStore.getState().student.filter(s => Number(s.classSectionId) === classSectionId)

  // merge students of the class-section with the evaluations that already exist for this homework
  const buildRows = (students: studentTypes[], evaluations: evaluationTypes[]) => {
    setRows(
      students.map(s => {
        const ev = evaluations.find(e => e.studentId === s.id)
        return {
          studentId: s.id,
          admissionNo: s.admissionNumber || s.IEMISNumber,
          studentName: s.name,
          evaluationId: ev?.id,
          markObtained: ev?.markObtained,
          comments: ev?.comments ?? 'AVERAGE',
          homeworkStatus: ev?.homeworkStatus ?? 'NOT_COMPLETED',
          downloadFile: ev?.downloadFile ?? null,
          dirty: false
        }
      })
    )
  }

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      // the homework list is persisted, but fetch it again when the page is opened directly / after a refresh
      let current = useHomeworkStore.getState().homework.find(h => h.id === homeworkId)
      if (!current) {
        await listOfHomework(1, 100, {})
        current = useHomeworkStore.getState().homework.find(h => h.id === homeworkId)
      }
      if (current) {
        await Promise.all([listOfEvaluation(1, 100), listOfStudent(1, 100)])
        buildRows(getSectionStudents(current.classSectionId), useEvaluationStore.getState().evaluation)
      }
      setLoading(false)
    }
    if (homeworkId) load()
  }, [homeworkId])

  const updateRow = (studentId: number, patch: Partial<EvaluationRow>) => {
    setRows(prev => prev.map(r => (r.studentId === studentId ? { ...r, ...patch, dirty: true, error: undefined } : r)))
  }

  const handleFileChange = (studentId: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) updateRow(studentId, { downloadFile: file })
    e.target.value = ''
  }

  const validateRows = () => {
    let valid = true
    const allocated = hw?.allocatedMarks ?? 0
    setRows(prev =>
      prev.map(r => {
        if (!r.dirty) return r
        let error: string | undefined
        if (r.markObtained === undefined || Number.isNaN(r.markObtained)) error = 'Enter marks'
        else if (r.markObtained < 0 || !Number.isInteger(r.markObtained)) error = 'Invalid marks'
        else if (r.markObtained > allocated) error = `Max ${allocated}`
        if (error) valid = false
        return { ...r, error }
      })
    )
    return valid
  }

  const handleSaveEvaluation = async () => {
    if (!rows.some(r => r.dirty)) {
      errorMessage('No changes to save.')
      return
    }
    if (!validateRows()) return

    setSaving(true)
    for (const r of rows.filter(r => r.dirty)) {
      const payload = {
        studentId: r.studentId,
        markObtained: r.markObtained,
        comments: r.comments,
        homeworkStatus: r.homeworkStatus,
        downloadFile: r.downloadFile,
        homeworkId
      } as evaluationFormTypes

      if (r.evaluationId) {
        await updateEvaluation(r.evaluationId, payload)
      } else {
        await addEvaluation(payload)
      }
    }
    // reload so new rows get their evaluation id and the dirty flags are cleared
    await listOfEvaluation(1, 100)
    if (hw) buildRows(getSectionStudents(hw.classSectionId), useEvaluationStore.getState().evaluation)
    setSaving(false)
  }

  const fileName = (file: File | string | null) =>
    file instanceof File ? file.name : typeof file === 'string' && file ? file.split('/').pop() : ''

  return (
    <>
      <div className='flex'>
        <Typography variant='h6' component='h3'>
          Evaluation
        </Typography>
        <nav style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center' }}>
          <Typography variant='h6' component='h3' style={{ display: 'flex', alignItems: 'center' }}>
            <Link href='#' style={{ marginRight: '35px' }}>
              Dashboard
            </Link>
            <span style={{ marginRight: '10px' }}>|</span>
            <Link href='#' style={{ marginRight: '35px' }}>
              Homework
            </Link>
            <span style={{ marginRight: '35px' }}>|</span>
            <Link href='#' style={{ marginRight: '35px' }}>
              Homework List
            </Link>
            <span style={{ marginRight: '35px' }}>|</span>
            <Link href='#'>Evaluation</Link>
          </Typography>
        </nav>
      </div>

      <div className='evaluation mt-4' style={{ display: 'flex', gap: '20px', alignItems: 'flex-start' }}>
        {/* ---- Students / evaluation table ---- */}
        <Card sx={{ flex: 1, minWidth: 0 }}>
          <CardContent>
            <TableContainer sx={{ maxHeight: 600 }}>
              <Table stickyHeader aria-label='sticky table' style={{ width: '100%' }}>
                <TableHead>
                  <TableRow>
                    <TableCell>Admission No</TableCell>
                    <TableCell>Student Name</TableCell>
                    <TableCell>Marks</TableCell>
                    <TableCell>Comments</TableCell>
                    <TableCell>Homework Status</TableCell>
                    <TableCell>Download</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {loading ? (
                    <TableRow>
                      <TableCell colSpan={6} align='center'>
                        Loading...
                      </TableCell>
                    </TableRow>
                  ) : rows.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} align='center'>
                        {hw ? 'No Students Available' : 'Homework not found'}
                      </TableCell>
                    </TableRow>
                  ) : (
                    rows.map(r => (
                      <TableRow key={r.studentId}>
                        <TableCell>{r.admissionNo}</TableCell>
                        <TableCell>{r.studentName}</TableCell>
                        <TableCell style={{ width: 110 }}>
                          <CustomTextField
                            type='number'
                            size='small'
                            placeholder='MARKS'
                            value={r.markObtained ?? ''}
                            onChange={e =>
                              updateRow(r.studentId, {
                                markObtained: e.target.value === '' ? undefined : Number(e.target.value)
                              })
                            }
                            //slotProps={{ htmlInput: { min: 0, max: hw?.allocatedMarks } }}
                            error={!!r.error}
                            helperText={r.error}
                          />
                        </TableCell>
                        <TableCell>
                          <RadioGroup
                            value={r.comments}
                            onChange={e =>
                              updateRow(r.studentId, { comments: e.target.value as evaluationCommentsTypes })
                            }
                            style={{ display: 'grid', gridTemplateColumns: '1fr 1fr' }}
                          >
                            {commentOptions.map(o => (
                              <FormControlLabel
                                key={o.value}
                                value={o.value}
                                control={<Radio size='small' />}
                                label={o.label}
                              />
                            ))}
                          </RadioGroup>
                        </TableCell>
                        <TableCell>
                          <RadioGroup
                            value={r.homeworkStatus}
                            onChange={e =>
                              updateRow(r.studentId, {
                                homeworkStatus: e.target.value as evaluationHomeworkStatusTypes
                              })
                            }
                          >
                            {statusOptions.map(o => (
                              <FormControlLabel
                                key={o.value}
                                value={o.value}
                                control={<Radio size='small' />}
                                label={o.label}
                              />
                            ))}
                          </RadioGroup>
                        </TableCell>
                        <TableCell>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                            <IconButton size='small' component='label' title='Upload file'>
                              <Icon icon='mdi:upload' />
                              <input
                                hidden
                                type='file'
                                accept='.pdf,.doc,.docx,.png,.jpg,.jpeg'
                                onChange={e => handleFileChange(r.studentId, e)}
                              />
                            </IconButton>
                            {typeof r.downloadFile === 'string' && r.downloadFile && (
                              <IconButton
                                size='small'
                                component='a'
                                href={`${FILE_BASE_URL}${r.downloadFile}`}
                                target='_blank'
                                title='Download file'
                              >
                                <Icon icon='mdi:download' />
                              </IconButton>
                            )}
                            {r.downloadFile instanceof File && (
                              <>
                                <Typography variant='caption'>{fileName(r.downloadFile)}</Typography>
                                <IconButton
                                  size='small'
                                  title='Remove file'
                                  onClick={() => updateRow(r.studentId, { downloadFile: null })}
                                >
                                  <ClearIcon fontSize='small' />
                                </IconButton>
                              </>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </TableContainer>

            <div className='mt-6' style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <Button variant='outlined' onClick={() => router.back()} disabled={saving}>
                BACK
              </Button>
              <Button
                variant='contained'
                onClick={handleSaveEvaluation}
                disabled={saving || loading || rows.length === 0}
                style={{ marginLeft: '10px' }}
              >
                SAVE
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* ---- Homework summary ---- */}
        <Card sx={{ width: '20%', minWidth: 180 }}>
          <CardContent>
            <Typography variant='h6' component='h4'>
              Homework Summary
            </Typography>
            {hw ? (
              <div className='mt-2'>
                <SummaryRow label='Homework Date'>{formatDate(hw.assignedDate)}</SummaryRow>
                <SummaryRow label='Submission Date'>{formatDate(hw.submissionDate)}</SummaryRow>
                <SummaryRow label='Evaluation Date'>
                  {hw.evaluation.length > 0
                    ? formatDate(hw.evaluation[0].updatedAt ? hw.evaluation[0].updatedAt : hw.evaluation[0].createdAt)
                    : ''}
                </SummaryRow>
                <SummaryRow label='Created By'>{hw.created?.name}</SummaryRow>
                <SummaryRow label='Evaluated By'>{hw.evaluation[0]?.created?.name ?? ''}</SummaryRow>
                <SummaryRow label='Class'>{hw.classSection.class.name}</SummaryRow>
                <SummaryRow label='Section'>{hw.classSection.section.name}</SummaryRow>
                <SummaryRow label='Subject'>{hw.subject.name}</SummaryRow>
                <SummaryRow label='Marks'>{hw.allocatedMarks}</SummaryRow>
                <SummaryRow label='Attach File'>
                  {hw.attachedFile ? (
                    <IconButton
                      size='small'
                      component='a'
                      href={`${FILE_BASE_URL}${hw.attachedFile}`}
                      target='_blank'
                      title='Download file'
                    >
                      <Icon icon='mdi:download' />
                    </IconButton>
                  ) : (
                    ''
                  )}
                </SummaryRow>
                <SummaryRow label='Description'>{hw.description}</SummaryRow>
              </div>
            ) : (
              <Typography variant='body2' className='mt-2'>
                {loading ? 'Loading...' : 'Homework not found'}
              </Typography>
            )}
          </CardContent>
        </Card>
      </div>
    </>
  )
}

export default EvaluationLayout
