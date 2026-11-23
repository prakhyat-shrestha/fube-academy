'use client'
import * as React from 'react'
import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import {
  Button,
  Card,
  CardContent,
  TextField,
  InputAdornment,
  ButtonGroup,
  IconButton,
  Typography
} from '@mui/material'
import SearchSharpIcon from '@mui/icons-material/SearchSharp'
import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward'
import ArrowBackIcon from '@mui/icons-material/ArrowBack'
import ArrowForwardIcon from '@mui/icons-material/ArrowForward'
import { Icon } from '@iconify/react/dist/iconify.js'

import { useUploadContentStore } from '@/stores/uploadContentStore'
import { useClassStore } from '@/stores/classStore'
import { ContentType, uploadContentTypes } from '@/types/uploadContent'
import { AVAILABILITY_LABEL, TYPE_LABEL } from './constant'

const PAGE_SIZE = 10
const COLUMNS = ['SL', 'Content Title', 'Type', 'Date', 'Available For', 'Class(Section)', 'Action']

const headerCell = (radius: string): React.CSSProperties => ({
  padding: '8px',
  textAlign: 'left',
  backgroundColor: 'lightgray',
  borderRadius: radius
})

interface Props {
  contentType: ContentType
  title: string
}

const ContentListLayout = ({ contentType, title }: Props) => {
  const { uploadContent, isLoading, listOfUploadContent, deleteUploadContent, searchUploadContent } =
    useUploadContentStore()
  const { classes, listOfClass } = useClassStore()

  const [search, setSearch] = useState('')
  const [searchResults, setSearchResults] = useState<uploadContentTypes[] | null>(null)
  const [page, setPage] = useState(1)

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

  // Back to the first page whenever the search or the page type changes
  useEffect(() => setPage(1), [search, contentType])

  // classSectionId -> "Class (Section)" label
  const classSectionLabel = useMemo(() => {
    const map = new Map<number, string>()
    classes?.forEach(c => c.sections?.forEach(s => map.set(s.classSectionId, `${c.name} (${s.name})`)))
    return map
  }, [classes])

  // Only the rows that belong to this page's content type
  const filtered = useMemo(
    () => (searchResults ?? uploadContent).filter(item => item.contentType === contentType),
    [searchResults, uploadContent, contentType]
  )

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const currentPage = Math.min(page, totalPages)
  const offset = (currentPage - 1) * PAGE_SIZE
  const rows = filtered.slice(offset, offset + PAGE_SIZE)

  const showingFrom = filtered.length === 0 ? 0 : offset + 1
  const showingTo = Math.min(offset + PAGE_SIZE, filtered.length)

  const handleDelete = async (id: number) => {
    if (!window.confirm(`Delete this ${TYPE_LABEL[contentType].toLowerCase()}?`)) return
    await deleteUploadContent(id)
  }

  return (
    <>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap' }}>
        <Typography variant='h6' component='h3'>
          {title}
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
            <Link href='#'>{title}</Link>
          </Typography>
        </nav>
      </div>

      <div className='mt-4'>
        <Card>
          <CardContent>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
              <Typography variant='h6' component='h3' style={{ flex: 1 }}>
                {title}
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
                        <td style={{ padding: '8px' }}>{offset + index + 1}</td>
                        <td style={{ padding: '8px' }}>{item.contentTitle}</td>
                        <td style={{ padding: '8px' }}>{TYPE_LABEL[item.contentType]}</td>
                        <td style={{ padding: '8px' }}>{new Date(item.date).toLocaleDateString()}</td>
                        <td style={{ padding: '8px' }}>
                          {item.availability?.map(value => AVAILABILITY_LABEL[value]).join(', ')}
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
              Showing {showingFrom} to {showingTo} of {filtered.length} entries
            </Typography>
            <div style={{ display: 'flex', alignItems: 'center' }}>
              <Button
                size='small'
                onClick={() => setPage(currentPage - 1)}
                disabled={currentPage <= 1}
                style={{ color: 'black', minWidth: 'auto', width: 30, marginRight: 10 }}
              >
                <ArrowBackIcon style={{ fontSize: '16px' }} />
              </Button>
              <Typography
                variant='body2'
                sx={{ color: 'white', padding: '4px 16px', borderRadius: '4px', bgcolor: 'primary.main' }}
              >
                {currentPage}
              </Typography>
              <Button
                size='small'
                onClick={() => setPage(currentPage + 1)}
                disabled={currentPage >= totalPages}
                style={{ color: 'black', minWidth: 'auto', width: 30, marginLeft: 10 }}
              >
                <ArrowForwardIcon style={{ transform: 'scale(0.8)' }} />
              </Button>
            </div>
          </div>
        </Card>
      </div>
    </>
  )
}

export default ContentListLayout
