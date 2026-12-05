import { useEffect, useState } from 'react'
import './App.css'

interface Book {
  id: string
  title: string
  author: string
  isbn?: string
  publishedYear?: number
  totalCopies: number
  availableCopies: number
  genre?: {
    name: string
  }
}

interface User {
  id: string
  name: string
  email: string
  role: 'PATRON' | 'LIBRARIAN'
}

interface ReadingListItem {
  id: string
  bookId?: string
  book: Book
}

interface Review {
  id: string
  rating: number
  comment: string
  user: {
    name: string
  }
  createdAt: string
}

interface BookReviews {
  book: Book
  reviews: Review[]
  averageRating: number
  totalReviews: number
}

interface BorrowRequest {
  id: string
  status: string
  createdAt: string
  dueDate?: string
  book: Book
}

interface LibrarySpace {
  id: string
  name: string
  location?: string
  capacity: number
}

interface Booking {
  id: string
  status: string
  startTime: string
  endTime: string
  space: LibrarySpace
}

const API_URL = import.meta.env.VITE_API_URL

function App() {
  const [books, setBooks] = useState<Book[]>([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [token, setToken] = useState(
    localStorage.getItem('library_token') || ''
  )

  const [user, setUser] = useState<User | null>(null)
  const [showAuth, setShowAuth] = useState(false)
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login')
  const [authLoading, setAuthLoading] = useState(false)
  const [authMessage, setAuthMessage] = useState('')

  const [readingList, setReadingList] = useState<ReadingListItem[]>([])
  const [borrowRequests, setBorrowRequests] = useState<BorrowRequest[]>([])
  const [actionMessage, setActionMessage] = useState('')

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  const [spaces, setSpaces] = useState<LibrarySpace[]>([])
  const [bookings, setBookings] = useState<Booking[]>([])
  const [adminBorrowRequests, setAdminBorrowRequests] =
    useState<BorrowRequest[]>([])

  const [adminBookings, setAdminBookings] =
    useState<Booking[]>([])

  const [bookingStart, setBookingStart] = useState('')
  const [bookingEnd, setBookingEnd] = useState('')

  const [selectedBookReviews, setSelectedBookReviews] =
    useState<BookReviews | null>(null)

  const [reviewRating, setReviewRating] = useState(5)
  const [reviewComment, setReviewComment] = useState('')

  useEffect(() => {
    fetchBooks()
    fetchSpaces()
  }, [])

  useEffect(() => {
  if (token) {
    fetchProfile(token)
    fetchReadingList(token)
    fetchBorrowRequests(token)
    fetchBookings(token)
  } else {
    setReadingList([])
    setBorrowRequests([])
    setBookings([])
    }
  }, [token])

  useEffect(() => {
  if (token && user?.role === 'LIBRARIAN') {
    fetchAllBorrowRequests(token)
    fetchAllBookings(token)
  } else {
    setAdminBorrowRequests([])
    setAdminBookings([])
  }
}, [token, user?.role])

  async function fetchBooks(searchTerm = '') {
    try {
      setLoading(true)
      setError('')

      const response = await fetch(
        `${API_URL}/books?search=${encodeURIComponent(searchTerm)}`
      )

      if (!response.ok) {
        throw new Error('Could not load books.')
      }

      const result = await response.json()
      setBooks(result.data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong.')
    } finally {
      setLoading(false)
    }
  }

  async function fetchProfile(accessToken: string) {
    try {
      const response = await fetch(`${API_URL}/auth/profile`, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      })

      if (!response.ok) {
        throw new Error('Your session has expired.')
      }

      const profile = await response.json()
      setUser(profile)
    } catch {
      localStorage.removeItem('library_token')
      setToken('')
      setUser(null)
    }
  }

  async function handleAuth(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setAuthLoading(true)
    setAuthMessage('')

    try {
      if (authMode === 'register') {
        const registerResponse = await fetch(`${API_URL}/auth/register`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ name, email, password }),
        })

        if (!registerResponse.ok) {
          const result = await registerResponse.json()
          throw new Error(result.message || 'Registration failed.')
        }
      }

      const loginResponse = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      })

      const loginResult = await loginResponse.json()

      if (!loginResponse.ok) {
        throw new Error(loginResult.message || 'Login failed.')
      }

      const accessToken = loginResult.access_token

      if (!accessToken) {
        throw new Error('The server did not return an access token.')
      }

      localStorage.setItem('library_token', accessToken)
      setToken(accessToken)
      setShowAuth(false)
      setPassword('')
      setAuthMessage('')
    } catch (err) {
      setAuthMessage(
        err instanceof Error ? err.message : 'Authentication failed.'
      )
    } finally {
      setAuthLoading(false)
    }
  }

  async function fetchReadingList(accessToken: string) {
  try {
    const response = await fetch(`${API_URL}/reading-list`, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    })

    if (!response.ok) throw new Error('Could not load reading list.')

    const result = await response.json()
    setReadingList(Array.isArray(result) ? result : result.data ?? [])
  } catch (err) {
    setActionMessage(err instanceof Error ? err.message : 'Error loading reading list.')
  }
}

async function fetchBorrowRequests(accessToken: string) {
  try {
    const response = await fetch(`${API_URL}/borrow-requests/my`, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    })

    if (!response.ok) throw new Error('Could not load borrowing history.')

    const result = await response.json()
    setBorrowRequests(Array.isArray(result) ? result : result.data ?? [])
  } catch (err) {
    setActionMessage(err instanceof Error ? err.message : 'Error loading borrowing history.')
  }
}

async function addToReadingList(bookId: string) {
  if (!token) return

  try {
    const response = await fetch(`${API_URL}/reading-list/${bookId}`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })

    const result = await response.json()

    if (!response.ok) {
      throw new Error(result.message || 'Could not add this book.')
    }

    setActionMessage('Book added to your reading list!')
    await fetchReadingList(token)
  } catch (err) {
    setActionMessage(err instanceof Error ? err.message : 'Something went wrong.')
  }
}

async function removeFromReadingList(item: ReadingListItem) {
  if (!token) return

  const bookId = item.bookId || item.book.id

  try {
    const response = await fetch(`${API_URL}/reading-list/${bookId}`, {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })

    if (!response.ok) throw new Error('Could not remove this book.')

    setActionMessage('Book removed from your reading list.')
    await fetchReadingList(token)
  } catch (err) {
    setActionMessage(err instanceof Error ? err.message : 'Something went wrong.')
  }
}

async function requestBorrowing(bookId: string) {
  if (!token) return

  try {
    const response = await fetch(`${API_URL}/borrow-requests/${bookId}`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })

    const result = await response.json()

    if (!response.ok) {
      throw new Error(result.message || 'Borrow request failed.')
    }

    setActionMessage('Your borrowing request was submitted!')
    await fetchBorrowRequests(token)
  } catch (err) {
    setActionMessage(err instanceof Error ? err.message : 'Something went wrong.')
  }
}

async function fetchSpaces() {
  try {
    const response = await fetch(`${API_URL}/spaces`)

    if (!response.ok) {
      throw new Error('Could not load library spaces.')
    }

    const result = await response.json()
    setSpaces(Array.isArray(result) ? result : result.data ?? [])
  } catch (err) {
    setActionMessage(
      err instanceof Error ? err.message : 'Could not load spaces.'
    )
  }
}

async function fetchBookings(accessToken: string) {
  try {
    const response = await fetch(`${API_URL}/bookings/my`, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    })

    if (!response.ok) {
      throw new Error('Could not load your bookings.')
    }

    const result = await response.json()
    setBookings(Array.isArray(result) ? result : result.data ?? [])
  } catch (err) {
    setActionMessage(
      err instanceof Error ? err.message : 'Could not load bookings.'
    )
  }
}

async function fetchAllBorrowRequests(accessToken: string) {
  try {
    const response = await fetch(`${API_URL}/borrow-requests`, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    })

    if (!response.ok) {
      throw new Error('Could not load all borrowing requests.')
    }

    const result = await response.json()

    setAdminBorrowRequests(
      Array.isArray(result) ? result : result.data ?? []
    )
  } catch (err) {
    setActionMessage(
      err instanceof Error ? err.message : 'Could not load requests.'
    )
  }
}

async function fetchAllBookings(accessToken: string) {
  try {
    const response = await fetch(`${API_URL}/bookings`, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    })

    if (!response.ok) {
      throw new Error('Could not load all bookings.')
    }

    const result = await response.json()

    setAdminBookings(
      Array.isArray(result) ? result : result.data ?? []
    )
  } catch (err) {
    setActionMessage(
      err instanceof Error ? err.message : 'Could not load bookings.'
    )
  }
}

async function updateBorrowRequest(
  requestId: string,
  action: 'approve' | 'reject' | 'borrow' | 'return'
) {
  if (!token) return

  try {
    const response = await fetch(
      `${API_URL}/borrow-requests/${requestId}/${action}`,
      {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    )

    const result = await response.json().catch(() => ({}))

    if (!response.ok) {
      throw new Error(result.message || 'Could not update borrowing request.')
    }

    setActionMessage(`Borrowing request ${action} successful!`)

    await fetchAllBorrowRequests(token)
    await fetchBorrowRequests(token)
    await fetchBooks(search)
  } catch (err) {
    setActionMessage(
      err instanceof Error ? err.message : 'Something went wrong.'
    )
  }
}

async function updateBooking(
  bookingId: string,
  action: 'confirm' | 'cancel'
) {
  if (!token) return

  try {
    const response = await fetch(
      `${API_URL}/bookings/${bookingId}/${
        action === 'cancel' ? 'admin-cancel' : action
      }`,
      {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    )

    const result = await response.json().catch(() => ({}))

    if (!response.ok) {
      throw new Error(result.message || 'Could not update booking.')
    }

    setActionMessage(`Booking ${action} successful!`)

    await fetchAllBookings(token)
    await fetchBookings(token)
  } catch (err) {
    setActionMessage(
      err instanceof Error ? err.message : 'Something went wrong.'
    )
  }
}

async function createBooking(spaceId: string) {
  if (!token) return

  if (!bookingStart || !bookingEnd) {
    setActionMessage('Please select both a start and end time.')
    return
  }

  if (new Date(bookingEnd) <= new Date(bookingStart)) {
    setActionMessage('The end time must be after the start time.')
    return
  }

  try {
    const response = await fetch(`${API_URL}/bookings/${spaceId}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        startTime: new Date(bookingStart).toISOString(),
        endTime: new Date(bookingEnd).toISOString(),
      }),
    })

    const result = await response.json()

    if (!response.ok) {
      throw new Error(result.message || 'Booking failed.')
    }

    setActionMessage('Your space booking request was submitted!')
    setBookingStart('')
    setBookingEnd('')

    await fetchBookings(token)
  } catch (err) {
    setActionMessage(
      err instanceof Error ? err.message : 'Booking failed.'
    )
  }
}

async function fetchBookReviews(bookId: string) {
  try {
    const response = await fetch(`${API_URL}/reviews/${bookId}`)

    if (!response.ok) {
      throw new Error('Could not load book reviews.')
    }

    const result: BookReviews = await response.json()

    setSelectedBookReviews(result)
    setReviewRating(5)
    setReviewComment('')
  } catch (err) {
    setActionMessage(
      err instanceof Error ? err.message : 'Could not load reviews.'
    )
  }
}

async function submitReview(bookId: string) {
  if (!token) {
    setActionMessage('Please log in to submit a review.')
    return
  }

  if (!reviewComment.trim()) {
    setActionMessage('Please write a comment before submitting.')
    return
  }

  try {
    const response = await fetch(`${API_URL}/reviews/${bookId}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        rating: reviewRating,
        comment: reviewComment,
      }),
    })

    const result = await response.json()

    if (!response.ok) {
      throw new Error(
        result.message || 'Could not submit your review.'
      )
    }

    setActionMessage('Your review was submitted successfully!')

    await fetchBookReviews(bookId)
  } catch (err) {
    setActionMessage(
      err instanceof Error ? err.message : 'Review submission failed.'
    )
  }
}

  function logout() {
    localStorage.removeItem('library_token')
    setToken('')
    setUser(null)
  }

  function handleSearch(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    fetchBooks(search)
  }

  return (
    <div className="app">
      <header className="navbar">
        <h1>📚 LibraryHub</h1>

        <nav>
          <a href="#catalog">Catalog</a>
          <a href="#about">About</a>

          {user ? (
            <>
              <span className="welcome-user">
                Welcome, {user.name || user.email}
                {' '}({user.role})
              </span>
              <button className="login-button" onClick={logout}>
                Logout
              </button>
            </>
          ) : (
            <button
              className="login-button"
              onClick={() => {
                setShowAuth(true)
                setAuthMode('login')
                setAuthMessage('')
              }}
            >
              Login / Register
            </button>
          )}
        </nav>
      </header>

      <main>
        <section className="hero">
          <h2>Discover Your Next Favorite Book</h2>
          <p>
            Explore our collection, find books you love, and
            make your reading journey easier.
          </p>

          <form onSubmit={handleSearch} className="search-form">
            <input
              type="text"
              placeholder="Search by book title or author..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />

            <button type="submit">Search</button>
          </form>
        </section>

        <section className="catalog" id="catalog">
          <h2>Our Book Collection</h2>

          {loading && <p>Loading books...</p>}
          {error && <p className="error">{error}</p>}

          {!loading && !error && books.length === 0 && (
            <p>No books found.</p>
          )}

          <div className="book-grid">
            {books.map((book) => (
              <article className="book-card" key={book.id}>
                <div className="book-icon">📖</div>

                <div className="book-details">
                  <h3>{book.title}</h3>
                  <p className="author">By {book.author}</p>
                  <p>Genre: {book.genre?.name ?? 'Uncategorized'}</p>
                  <p>Published: {book.publishedYear ?? 'Unknown'}</p>
                  <p>Available copies: {book.availableCopies}</p>

                  <span
                    className={
                      book.availableCopies > 0
                        ? 'available'
                        : 'unavailable'
                    }
                  >
                    {book.availableCopies > 0
                      ? 'Available'
                      : 'Currently unavailable'}
                  </span>
                  {user && (
                    <div className="book-actions">
                      <button onClick={() => addToReadingList(book.id)}>
                        + Reading List
                      </button>
                        
                      <button
                        onClick={() => requestBorrowing(book.id)}
                        disabled={book.availableCopies === 0}
                      >
                        Request Borrowing
                        </button>

                        <button
                          onClick={() => fetchBookReviews(book.id)}
                        >
                          View Reviews & Ratings
                  </button>

                        </div>
                      )}
                </div>
              </article>
            ))}
          </div>
        </section>

        {selectedBookReviews && (
          <section className="user-section" id="reviews">
            <h2>Reviews for {selectedBookReviews.book.title}</h2>
            
            <div className="review-summary">
              <h3>
                ⭐ {selectedBookReviews.averageRating.toFixed(1)} / 5
              </h3>
              <p>
                {selectedBookReviews.totalReviews} review(s)
              </p>
            </div>

            <h3>Customer Reviews</h3>

            {selectedBookReviews.reviews.length === 0 ? (
              <p>No reviews yet. Be the first to review this book!</p>
            ) : (
              selectedBookReviews.reviews.map((review) => (
                <article className="review-card" key={review.id}>
                  <h4>{review.user?.name || 'Reader'}</h4>
                  <p>{'⭐'.repeat(review.rating)}</p>
                  <p>{review.comment}</p>
                  <small>
                    {new Date(review.createdAt).toLocaleDateString()}
                  </small>
                </article>
              ))
            )}

            {user && (
              <div className="review-form">
                <h3>Write Your Review</h3>

                <label>Your Rating</label>
                <select
                  value={reviewRating}
                  onChange={(event) =>
                    setReviewRating(Number(event.target.value))
                  }
                >
          
                  {[5, 4, 3, 2, 1].map((rating) => (
                    <option key={rating} value={rating}>
                      {rating} Stars
                    </option>
                  ))}
                </select>

                <label>Your Comment</label>
                <textarea
                  value={reviewComment}
                  onChange={(event) => setReviewComment(event.target.value)}
                  placeholder="Share your thoughts about this book..."
                  rows={4}
                />

                <button
                  onClick={() => submitReview(selectedBookReviews.book.id)}
                >
                  Submit Review
                </button>
              </div>
            )}
          </section>
        )}

       {actionMessage && (
        <p className="action-message">{actionMessage}</p>
        )}
        
        {user && (
         <>
           <section className="user-section" id="reading-list">
             <h2>My Reading List</h2>
             
             {readingList.length === 0 ? (
               <p>Your reading list is empty.</p>
             ) : (
               <div className="book-grid">
               {readingList.map((item) => (
                 <article className="book-card" key={item.id}>
                   <div className="book-details">
                     <h3>{item.book?.title}</h3>
                     <p>By {item.book?.author}</p>
                     
                     <button
                        className="remove-button"
                        onClick={() => removeFromReadingList(item)}
                     >
                        Remove
                     </button>
                   </div>
                 </article>
               ))}
             </div>
            )}
           </section>
                   
           <section className="user-section" id="borrowing">
             <h2>My Borrowing Requests</h2>
                     
             {borrowRequests.length === 0 ? (
               <p>You haven't requested any books yet.</p>
             ) : (
               <div className="book-grid">
                 {borrowRequests.map((request) => (
                   <article className="book-card" key={request.id}>
                     <div className="book-details">
                       <h3>{request.book?.title}</h3>
                       <p>By {request.book?.author}</p>
                       <p>Status: <strong>{request.status}</strong></p>
                       <p>
                         Requested: {new Date(request.createdAt).toLocaleDateString()}
                       </p>
                               
                       {request.dueDate && (
                         <p>
                           Due date: {new Date(request.dueDate).toLocaleDateString()}
                         </p>
                       )}
                    </div>
                   </article>
                 ))}
               </div>
              )}
           </section>

           <section className="user-section" id="spaces">
              <h2>Library Study Spaces</h2>
              
              {spaces.length === 0 ? (
                <p>No library spaces are currently available.</p>
              ) : (
                <div className="book-grid">
                  {spaces.map((space) => (
                    <article className="book-card" key={space.id}>
                      <div className="book-icon">🏛️</div>
                    
                      <div className="book-details">
                        <h3>{space.name}</h3>
                        <p>Location: {space.location || 'Library'}</p>
                        <p>Capacity: {space.capacity} people</p>
                        
                        {user && (
                          <>
                          <label>Start time</label>
                          <input
                            type="datetime-local"
                            value={bookingStart}
                            onChange={(event) =>
                              setBookingStart(event.target.value)
                          }
                        />

                          <label>End time</label>
                          <input
                            type="datetime-local"
                            value={bookingEnd}
                            onChange={(event) =>
                              setBookingEnd(event.target.value)
                            }
                          />
                        
                          <button
                            onClick={() => createBooking(space.id)}
                          >
                            Book This Space
                          </button>
                        </>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            )}
                    
            {user && (
              <>
                <h2>My Space Bookings</h2>
                      
                {bookings.length === 0 ? (
                  <p>You have not made any bookings yet.</p>
                ) : (
                  <div className="book-grid">
                    {bookings.map((booking) => (
                      <article className="book-card" key={booking.id}>
                        <div className="book-details">
                          <h3>{booking.space?.name}</h3>
                          <p>Status: <strong>{booking.status}</strong></p>
                          <p>
                            Start: {new Date(booking.startTime).toLocaleString()}
                          </p>
                          <p>
                            End: {new Date(booking.endTime).toLocaleString()}
                          </p>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </>
            )}
           </section>
         </>
        )}

        {user?.role === 'LIBRARIAN' && (
  <section className="user-section" id="admin">
    <h2>⚙️ Librarian Admin Dashboard</h2>

    <div className="admin-summary">
      <div className="book-card">
        <h3>Borrowing Requests</h3>
        <p>{adminBorrowRequests.length} total requests</p>
      </div>

      <div className="book-card">
        <h3>Space Bookings</h3>
        <p>{adminBookings.length} total bookings</p>
      </div>
    </div>

    <h2>Manage Borrowing Requests</h2>

    {adminBorrowRequests.length === 0 ? (
      <p>No borrowing requests found.</p>
    ) : (
      <div className="book-grid">
        {adminBorrowRequests.map((request) => (
          <article className="book-card" key={request.id}>
            <div className="book-details">
              <h3>{request.book?.title}</h3>
              <p>Author: {request.book?.author}</p>

              <p>
                Status: <strong>{request.status}</strong>
              </p>

              <p>
                Requested: {
                  new Date(request.createdAt).toLocaleDateString()
                }
              </p>

              <div className="book-actions">
                {request.status === 'PENDING' && (
                  <>
                    <button
                      onClick={() =>
                        updateBorrowRequest(request.id, 'approve')
                      }
                    >
                      Approve
                    </button>

                    <button
                      onClick={() =>
                        updateBorrowRequest(request.id, 'reject')
                      }
                    >
                      Reject
                    </button>
                  </>
                )}

                {request.status === 'APPROVED' && (
                  <button
                    onClick={() =>
                      updateBorrowRequest(request.id, 'borrow')
                    }
                  >
                    Mark as Borrowed
                  </button>
                )}

                {request.status === 'BORROWED' && (
                  <button
                    onClick={() =>
                      updateBorrowRequest(request.id, 'return')
                    }
                  >
                    Mark as Returned
                  </button>
                )}
              </div>
            </div>
          </article>
        ))}
      </div>
    )}

    <h2>Manage Study Space Bookings</h2>

    {adminBookings.length === 0 ? (
      <p>No space bookings found.</p>
    ) : (
      <div className="book-grid">
        {adminBookings.map((booking) => (
          <article className="book-card" key={booking.id}>
            <div className="book-details">
              <h3>{booking.space?.name}</h3>

              <p>
                Status: <strong>{booking.status}</strong>
              </p>

              <p>
                Start: {new Date(booking.startTime).toLocaleString()}
              </p>

              <p>
                End: {new Date(booking.endTime).toLocaleString()}
              </p>

              <div className="book-actions">
                {booking.status === 'PENDING' && (
                  <button
                    onClick={() =>
                      updateBooking(booking.id, 'confirm')
                    }
                  >
                    Confirm Booking
                  </button>
                )}

                {['PENDING', 'CONFIRMED'].includes(booking.status) && (
                  <button
                    onClick={() =>
                      updateBooking(booking.id, 'cancel')
                    }
                  >
                    Cancel Booking
                  </button>
                )}
              </div>
            </div>
          </article>
        ))}
      </div>
    )}
  </section>
)}

        <section className="about" id="about">
          <h2>About LibraryHub</h2>
          <p>
            A modern library management platform designed to
            make discovering, borrowing, and reviewing books
            simple and convenient.
          </p>
        </section>
      </main>

      <footer>
        <p>LibraryHub © 2026 | Library Management System</p>
      </footer>

      {showAuth && (
        <div className="modal-overlay">
          <div className="auth-modal">
            <button
              className="close-button"
              onClick={() => setShowAuth(false)}
            >
              ×
            </button>

            <h2>
              {authMode === 'login' ? 'Welcome Back' : 'Create Your Account'}
            </h2>

            <p className="modal-description">
              {authMode === 'login'
                ? 'Login to continue your reading journey.'
                : 'Join LibraryHub and explore our collection.'}
            </p>

            <form onSubmit={handleAuth}>
              {authMode === 'register' && (
                <input
                  type="text"
                  placeholder="Full name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  required
                />
              )}

              <input
                type="email"
                placeholder="Email address"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
              />

              <input
                type="password"
                placeholder="Password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
                minLength={6}
              />

              {authMessage && (
                <p className="auth-message">{authMessage}</p>
              )}

              <button
                type="submit"
                className="auth-submit"
                disabled={authLoading}
              >
                {authLoading
                  ? 'Please wait...'
                  : authMode === 'login'
                    ? 'Login'
                    : 'Create Account'}
              </button>
            </form>

            <p className="auth-switch">
              {authMode === 'login'
                ? "Don't have an account?"
                : 'Already have an account?'}{' '}

              <button
                onClick={() => {
                  setAuthMode(authMode === 'login' ? 'register' : 'login')
                  setAuthMessage('')
                }}
              >
                {authMode === 'login' ? 'Register' : 'Login'}
              </button>
            </p>
          </div>
        </div>
      )}
    </div>
  )
}

export default App