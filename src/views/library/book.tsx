'use client'

import { useEffect, useState } from 'react'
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
import { useBookStore } from '@/stores/bookStore'
// adjust these two to your real store names / fields
import { useBookCategoriesStore } from '@/stores/bookCategoriesStore'
import { useSubjectStore } from '@/stores/subjectStore'
import { bookTypes } from '@/types/book'
import { errorMessage } from '@/views/errorHandling/error'

interface Filters {
  bookCategoriesId: string
  subjectId: string
  search: string
}

interface BookForm {
  title: string
  bookCategoriesId: string
  subjectId: string
  bookNo: string
  ISBNNo: string
  publisherName: string
  authorName: string
  rackNumber: string
  quantity: string
  bookPrice: string
  description: string
}

const emptyFilters: Filters = { bookCategoriesId: '', subjectId: '', search: '' }

const emptyForm: BookForm = {
  title: '',
  bookCategoriesId: '',
  subjectId: '',
  bookNo: '',
  ISBNNo: '',
  publisherName: '',
  authorName: '',
  rackNumber: '',
  quantity: '',
  bookPrice: '',
  description: ''
}

const BookLayout = () => {
  const { bookCategories, listOfBookCategories } = useBookCategoriesStore()
  const { subject, listOfSubject } = useSubjectStore()
  const { book, pagination, isLoading, listOfBook, addBook, updateBook, deleteBook, searchBook } = useBookStore()

  // search criteria inputs
  const [form, setForm] = useState<Filters>(emptyFilters)
  // true while the list shows text-search results (those are not paginated by the API)
  const [isSearching, setIsSearching] = useState(false)

  // add / edit dialog (editingId = null -> add, number -> edit)
  const [open, setOpen] = useState(false)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [bookForm, setBookForm] = useState<BookForm>(emptyForm)

  // delete confirmation
  const [deleteTarget, setDeleteTarget] = useState<bookTypes | null>(null)

  useEffect(() => {
    listOfBookCategories()
    listOfSubject()
    // start clean: ignore filters left in the store from a previous visit
    listOfBook(1, undefined, {})
  }, [])

  const buildFilters = (f: Filters) => ({
    bookCategoriesId: f.bookCategoriesId ? Number(f.bookCategoriesId) : undefined,
    subjectId: f.subjectId ? Number(f.subjectId) : undefined
  })

  const handleSearch = async () => {
    const q = form.search.trim()

    if (q) {
      // /book/search only takes q, so category / subject are not applied in this mode
      setIsSearching(true)
      await searchBook(q)
      return
    }

    setIsSearching(false)
    await listOfBook(1, pagination.limit, buildFilters(form))
  }

  const handleReset = async () => {
    setForm(emptyFilters)
    setIsSearching(false)
    await listOfBook(1, pagination.limit, {})
  }

  // server side pagination (TablePagination is 0 based, API is 1 based)
  const handlePageChange = (newPage: number) => listOfBook(newPage + 1, pagination.limit)

  const handleRowsPerPageChange = (limit: number) => listOfBook(1, limit)

  const openAddDialog = () => {
    setEditingId(null)
    setBookForm(emptyForm)
    setOpen(true)
  }

  const openEditDialog = (b: bookTypes) => {
    setEditingId(b.id)
    setBookForm({
      title: b.title ?? '',
      bookCategoriesId: String(b.bookCategoriesId ?? ''),
      subjectId: String(b.subjectId ?? ''),
      bookNo: b.bookNo ?? '',
      ISBNNo: b.ISBNNo ?? '',
      publisherName: b.publisherName ?? '',
      authorName: b.authorName ?? '',
      rackNumber: b.rackNumber ?? '',
      quantity: b.quantity ?? '',
      bookPrice: b.bookPrice ?? '',
      description: b.description ?? ''
    })
    setOpen(true)
  }

  const closeDialog = () => {
    if (isLoading) return
    setOpen(false)
  }

  const handleSave = async () => {
    if (!bookForm.title.trim()) return errorMessage('Please enter book title.')
    if (!bookForm.bookCategoriesId) return errorMessage('Please select book category.')
    if (!bookForm.subjectId) return errorMessage('Please select subject.')
    if (!bookForm.quantity || Number(bookForm.quantity) < 0) return errorMessage('Please enter a valid quantity.')
    if (!bookForm.bookPrice || Number(bookForm.bookPrice) < 0) return errorMessage('Please enter a valid price.')

    const payload = {
      id: editingId ?? 0,
      title: bookForm.title.trim(),
      bookCategoriesId: Number(bookForm.bookCategoriesId),
      subjectId: Number(bookForm.subjectId),
      bookNo: bookForm.bookNo,
      ISBNNo: bookForm.ISBNNo,
      publisherName: bookForm.publisherName,
      authorName: bookForm.authorName,
      rackNumber: bookForm.rackNumber,
      quantity: bookForm.quantity,
      bookPrice: bookForm.bookPrice,
      description: bookForm.description
    }

    if (editingId) {
      await updateBook(editingId, payload)
    } else {
      await addBook(payload)
    }

    setOpen(false)
  }

  const handleDelete = async () => {
    if (!deleteTarget) return

    await deleteBook(deleteTarget.id)

    // the store reloads the same page; if we just removed its last row, step back one page
    if (book.length === 1 && pagination.page > 1) {
      await listOfBook(pagination.page - 1)
    }

    setDeleteTarget(null)
  }

  const setField = (key: keyof BookForm) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setBookForm({ ...bookForm, [key]: e.target.value })

  return (
    <>
      <div className='flex'>
        <Typography variant='h6' component='h4'>
          Books
        </Typography>
        <nav style={{ marginLeft: 'auto' }}>
          <Typography variant='h6' component='h4' style={{ display: 'flex', alignItems: 'center' }}>
            <Link href='#' style={{ marginRight: '25px' }}>
              Dashboard
            </Link>
            <span style={{ marginRight: '10px' }}>|</span>
            <Link href='#' style={{ marginRight: '25px' }}>
              Library
            </Link>
            <span style={{ marginRight: '25px' }}>|</span>
            <Link href='#'>Books</Link>
          </Typography>
        </nav>
      </div>

      <div className='book mt-4' style={{ flex: 1 }}>
        <Card sx={{ width: '100%' }}>
          <CardContent>
            <div style={{ marginBottom: '15px' }}>
              <Typography variant='h6' component='h4'>
                Select Criteria
              </Typography>
            </div>

            <div className='container' style={{ display: 'flex', alignItems: 'center', gap: '30px' }}>
              <CustomTextField
                select
                fullWidth
                label='BOOK CATEGORY'
                value={form.bookCategoriesId}
                onChange={e => setForm({ ...form, bookCategoriesId: e.target.value })}
                style={{ width: '40%' }}
              >
                <MenuItem value=''>
                  <span>All Categories</span>
                </MenuItem>
                {bookCategories?.map(c => (
                  <MenuItem key={c.id} value={String(c.id)}>
                    {c.name}
                  </MenuItem>
                ))}
              </CustomTextField>

              <CustomTextField
                select
                fullWidth
                label='SUBJECT'
                value={form.subjectId}
                onChange={e => setForm({ ...form, subjectId: e.target.value })}
                style={{ width: '40%' }}
              >
                <MenuItem value=''>
                  <span>All Subjects</span>
                </MenuItem>
                {subject?.map(s => (
                  <MenuItem key={s.id} value={String(s.id)}>
                    {s.name}
                  </MenuItem>
                ))}
              </CustomTextField>

              <CustomTextField
                fullWidth
                label='SEARCH BOOK'
                placeholder='Title, author, ISBN...'
                value={form.search}
                onChange={e => setForm({ ...form, search: e.target.value })}
                onKeyDown={e => e.key === 'Enter' && handleSearch()}
                style={{ width: '40%' }}
              />
            </div>

            <div
              className='container mt-6'
              style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'flex-end', gap: '15px' }}
            >
              <Button variant='outlined' color='secondary' onClick={handleReset} disabled={isLoading}>
                RESET
              </Button>
              <Button variant='contained' startIcon={<SearchSharpIcon />} onClick={handleSearch} disabled={isLoading}>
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
                Book List ({isSearching ? book.length : pagination.total})
              </Typography>

              <Button variant='contained' startIcon={<AddIcon />} onClick={openAddDialog}>
                ADD BOOK
              </Button>
            </div>

            <Table size='small'>
              <TableHead>
                <TableRow>
                  <TableCell>TITLE</TableCell>
                  <TableCell>CATEGORY</TableCell>
                  <TableCell>SUBJECT</TableCell>
                  <TableCell>BOOK NO</TableCell>
                  <TableCell>ISBN</TableCell>
                  <TableCell>AUTHOR</TableCell>
                  <TableCell>PUBLISHER</TableCell>
                  <TableCell>RACK</TableCell>
                  <TableCell align='center'>QTY</TableCell>
                  <TableCell align='right'>PRICE</TableCell>
                  <TableCell align='center'>ACTIONS</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {isLoading && book.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={11} align='center'>
                      <CircularProgress size={22} />
                    </TableCell>
                  </TableRow>
                ) : book.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={11} align='center'>
                      No books found.
                    </TableCell>
                  </TableRow>
                ) : (
                  book.map(b => (
                    <TableRow key={b.id} hover>
                      <TableCell>{b.title}</TableCell>
                      <TableCell>{b.bookCategories?.name}</TableCell>
                      <TableCell>{b.subject?.name}</TableCell>
                      <TableCell>{b.bookNo}</TableCell>
                      <TableCell>{b.ISBNNo}</TableCell>
                      <TableCell>{b.authorName}</TableCell>
                      <TableCell>{b.publisherName}</TableCell>
                      <TableCell>{b.rackNumber}</TableCell>
                      <TableCell align='center'>{b.quantity}</TableCell>
                      <TableCell align='right'>{b.bookPrice}</TableCell>
                      <TableCell align='center' sx={{ whiteSpace: 'nowrap' }}>
                        <IconButton size='small' title='Edit' onClick={() => openEditDialog(b)}>
                          <EditIcon fontSize='small' />
                        </IconButton>
                        <IconButton size='small' color='error' title='Delete' onClick={() => setDeleteTarget(b)}>
                          <DeleteIcon fontSize='small' />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>

            {!isSearching && (
              <TablePagination
                component='div'
                count={pagination.total}
                page={Math.max(0, pagination.page - 1)}
                onPageChange={(_, newPage) => handlePageChange(newPage)}
                rowsPerPage={pagination.limit}
                onRowsPerPageChange={e => handleRowsPerPageChange(Number(e.target.value))}
                rowsPerPageOptions={[10, 25, 50, 100]}
              />
            )}
          </CardContent>
        </Card>
      </div>

      {/* ---- Add / Edit Book Dialog ---- */}
      <Dialog open={open} onClose={closeDialog} fullWidth maxWidth='md'>
        <DialogTitle>{editingId ? 'Edit Book' : 'Add Book'}</DialogTitle>
        <DialogContent>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(2, 1fr)',
              gap: '20px',
              marginTop: '8px'
            }}
          >
            <CustomTextField
              required
              fullWidth
              label='BOOK TITLE'
              value={bookForm.title}
              onChange={setField('title')}
            />

            <CustomTextField
              select
              required
              fullWidth
              label='BOOK CATEGORY'
              value={bookForm.bookCategoriesId}
              onChange={setField('bookCategoriesId')}
            >
              <MenuItem value=''>
                <span>Select Category*</span>
              </MenuItem>
              {bookCategories?.map(c => (
                <MenuItem key={c.id} value={String(c.id)}>
                  {c.name}
                </MenuItem>
              ))}
            </CustomTextField>

            <CustomTextField
              select
              required
              fullWidth
              label='SUBJECT'
              value={bookForm.subjectId}
              onChange={setField('subjectId')}
            >
              <MenuItem value=''>
                <span>Select Subject*</span>
              </MenuItem>
              {subject?.map(s => (
                <MenuItem key={s.id} value={String(s.id)}>
                  {s.name}
                </MenuItem>
              ))}
            </CustomTextField>

            <CustomTextField fullWidth label='BOOK NO' value={bookForm.bookNo} onChange={setField('bookNo')} />
            <CustomTextField fullWidth label='ISBN NO' value={bookForm.ISBNNo} onChange={setField('ISBNNo')} />
            <CustomTextField
              fullWidth
              label='AUTHOR NAME'
              value={bookForm.authorName}
              onChange={setField('authorName')}
            />
            <CustomTextField
              fullWidth
              label='PUBLISHER NAME'
              value={bookForm.publisherName}
              onChange={setField('publisherName')}
            />
            <CustomTextField
              fullWidth
              label='RACK NUMBER'
              value={bookForm.rackNumber}
              onChange={setField('rackNumber')}
            />
            <CustomTextField
              required
              fullWidth
              type='number'
              label='QUANTITY'
              value={bookForm.quantity}
              onChange={setField('quantity')}
            />
            <CustomTextField
              required
              fullWidth
              type='number'
              label='BOOK PRICE'
              value={bookForm.bookPrice}
              onChange={setField('bookPrice')}
            />
            <div style={{ gridColumn: '1 / -1' }}>
              <CustomTextField
                fullWidth
                multiline
                rows={3}
                label='DESCRIPTION'
                value={bookForm.description}
                onChange={setField('description')}
              />
            </div>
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
        <DialogTitle>Delete Book</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to delete <b>{deleteTarget?.title}</b>? This action cannot be undone.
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

export default BookLayout
