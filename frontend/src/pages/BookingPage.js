import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { movieService, bookingService } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';

const BookingPage = () => {
  const { showtimeId } = useParams();
  const navigate = useNavigate();
  const [showtime, setShowtime] = useState(null);
  const [movie, setMovie] = useState(null);
  const [cinema, setCinema] = useState(null);
  const [loading, setLoading] = useState(true);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [error, setError] = useState(null);
  const [numberOfTickets, setNumberOfTickets] = useState(1);
  const [bookingSuccess, setBookingSuccess] = useState(false);
  const [bookingData, setBookingData] = useState(null);

  useEffect(() => {
    const fetchShowtimeDetails = async () => {
      try {
        setLoading(true);
        const [showtimeData, seatsData] = await Promise.all([
          movieService.getShowtime(showtimeId),
          movieService.getShowtimeSeats(showtimeId)
        ]);
        
        setShowtime(showtimeData);
        
        // Fetch movie and cinema details
        const [movieData, cinemasData] = await Promise.all([
          movieService.getMovie(showtimeData.movie_id),
          movieService.getCinemas()
        ]);
        
        setMovie(movieData);
        const cinemaInfo = cinemasData.find(c => c.id === showtimeData.cinema_id);
        setCinema(cinemaInfo);
      } catch (err) {
        setError('Failed to load showtime details. Please try again later.');
        console.error('Error fetching showtime details:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchShowtimeDetails();
  }, [showtimeId]);

  const handleBooking = async () => {
    if (numberOfTickets < 1 || numberOfTickets > showtime.available_seats) {
      return;
    }

    setBookingLoading(true);
    try {
      const result = await bookingService.createBooking(showtimeId, numberOfTickets);
      setBookingData(result);
      setBookingSuccess(true);
    } catch (err) {
      setError('Booking failed. Please try again.');
      console.error('Error creating booking:', err);
    } finally {
      setBookingLoading(false);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
  };

  const formatTime = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  const calculateTotalPrice = () => {
    return numberOfTickets * 12; // $12 per ticket
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" text="Loading booking details..." />
      </div>
    );
  }

  if (error || !showtime || !movie || !cinema) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-600 text-xl mb-4">
            {error || 'Showtime not found'}
          </div>
          <Link to="/" className="btn-primary">
            Back to Movies
          </Link>
        </div>
      </div>
    );
  }

  if (bookingSuccess) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="max-w-md w-full bg-white rounded-lg shadow-md p-8 text-center">
          <div className="mx-auto h-16 w-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
            <svg className="h-8 w-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Booking Confirmed!</h1>
          <p className="text-gray-600 mb-6">
            Your tickets have been successfully booked. You will receive a confirmation email shortly.
          </p>
          
          <div className="bg-gray-50 rounded-lg p-4 mb-6 text-left">
            <div className="grid grid-cols-2 gap-2 text-sm">
              <span className="text-gray-500">Booking ID:</span>
              <span className="font-semibold">{bookingData.id}</span>
              <span className="text-gray-500">Movie:</span>
              <span className="font-semibold">{movie.title}</span>
              <span className="text-gray-500">Cinema:</span>
              <span className="font-semibold">{cinema.name}</span>
              <span className="text-gray-500">Tickets:</span>
              <span className="font-semibold">{numberOfTickets}</span>
              <span className="text-gray-500">Total:</span>
              <span className="font-semibold">${bookingData.total_price}</span>
            </div>
          </div>
          
          <div className="space-y-3">
            <Link to="/profile" className="btn-primary w-full">
              View My Bookings
            </Link>
            <Link to="/" className="btn-outline w-full">
              Book More Tickets
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Book Your Tickets</h1>
            <p className="text-gray-600">Complete your booking for {movie.title}</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Booking Form */}
            <div className="lg:col-span-2">
              <div className="bg-white rounded-lg shadow-md p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-6">Select Tickets</h2>
                
                <div className="space-y-6">
                  <div>
                    <label className="form-label">Number of Tickets</label>
                    <div className="flex items-center space-x-4">
                      <button
                        type="button"
                        onClick={() => setNumberOfTickets(Math.max(1, numberOfTickets - 1))}
                        className="w-10 h-10 rounded-full border-2 border-gray-300 flex items-center justify-center hover:border-blue-500 transition-colors"
                        disabled={numberOfTickets <= 1}
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
                        </svg>
                      </button>
                      
                      <span className="text-2xl font-semibold w-16 text-center">{numberOfTickets}</span>
                      
                      <button
                        type="button"
                        onClick={() => setNumberOfTickets(Math.min(showtime.available_seats, numberOfTickets + 1))}
                        className="w-10 h-10 rounded-full border-2 border-gray-300 flex items-center justify-center hover:border-blue-500 transition-colors"
                        disabled={numberOfTickets >= showtime.available_seats}
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                        </svg>
                      </button>
                    </div>
                    <p className="text-sm text-gray-500 mt-2">
                      {showtime.available_seats} seats available
                    </p>
                  </div>

                  <div className="border-t pt-6">
                    <div className="flex justify-between items-center mb-4">
                      <span className="text-lg font-semibold">Total Price</span>
                      <span className="text-3xl font-bold text-blue-600">
                        ${calculateTotalPrice().toFixed(2)}
                      </span>
                    </div>
                    
                    <button
                      onClick={handleBooking}
                      disabled={bookingLoading || numberOfTickets < 1}
                      className="btn-primary w-full"
                    >
                      {bookingLoading ? (
                        <div className="flex items-center justify-center">
                          <div className="spinner w-5 h-5 mr-2"></div>
                          Processing...
                        </div>
                      ) : (
                        'Confirm Booking'
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Booking Summary */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-lg shadow-md p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Booking Summary</h3>
                
                <div className="space-y-4">
                  <div>
                    <span className="text-gray-500 text-sm">Movie</span>
                    <p className="font-semibold">{movie.title}</p>
                  </div>
                  
                  <div>
                    <span className="text-gray-500 text-sm">Cinema</span>
                    <p className="font-semibold">{cinema.name}</p>
                    <p className="text-sm text-gray-600">{cinema.city}</p>
                  </div>
                  
                  <div>
                    <span className="text-gray-500 text-sm">Date & Time</span>
                    <p className="font-semibold">{formatDate(showtime.showtime)}</p>
                    <p className="text-sm text-gray-600">{formatTime(showtime.showtime)}</p>
                  </div>
                  
                  <div>
                    <span className="text-gray-500 text-sm">Duration</span>
                    <p className="font-semibold">{Math.floor(movie.duration_minutes / 60)}h {movie.duration_minutes % 60}m</p>
                  </div>
                  
                  <div className="border-t pt-4">
                    <div className="flex justify-between text-sm">
                      <span>Price per ticket</span>
                      <span>$12.00</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Number of tickets</span>
                      <span>{numberOfTickets}</span>
                    </div>
                    <div className="flex justify-between font-semibold text-lg border-t pt-2 mt-2">
                      <span>Total</span>
                      <span>${calculateTotalPrice().toFixed(2)}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BookingPage; 