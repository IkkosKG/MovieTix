import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { movieService } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';

const MovieDetailPage = () => {
  const { movieId } = useParams();
  const [movie, setMovie] = useState(null);
  const [showtimes, setShowtimes] = useState([]);
  const [cinemas, setCinemas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchMovieDetails = async () => {
      try {
        setLoading(true);
        const [movieData, showtimesData, cinemasData] = await Promise.all([
          movieService.getMovie(movieId),
          movieService.getShowtimes(movieId),
          movieService.getCinemas()
        ]);
        
        setMovie(movieData);
        setShowtimes(showtimesData);
        setCinemas(cinemasData);
      } catch (err) {
        setError('Failed to load movie details. Please try again later.');
        console.error('Error fetching movie details:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchMovieDetails();
  }, [movieId]);

  const formatDuration = (minutes) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;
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

  const getCinemaName = (cinemaId) => {
    const cinema = cinemas.find(c => c.id === cinemaId);
    return cinema ? cinema.name : 'Unknown Cinema';
  };

  const getCinemaCity = (cinemaId) => {
    const cinema = cinemas.find(c => c.id === cinemaId);
    return cinema ? cinema.city : '';
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" text="Loading movie details..." />
      </div>
    );
  }

  if (error || !movie) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-600 text-xl mb-4">
            {error || 'Movie not found'}
          </div>
          <Link to="/" className="btn-primary">
            Back to Movies
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Movie Header */}
      <div className="bg-white rounded-lg shadow-md p-8 mb-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Movie Poster Placeholder */}
          <div className="lg:col-span-1">
            <div className="bg-blue-500 w-full h-96 rounded-lg flex items-center justify-center">
              <span className="text-white text-4xl font-bold text-center px-4">
                {movie.title.split(' ').map(word => word[0]).join('').toUpperCase()}
              </span>
            </div>
          </div>

          {/* Movie Details */}
          <div className="lg:col-span-2">
            <h1 className="text-4xl font-bold text-gray-900 mb-4">{movie.title}</h1>
            <p className="text-gray-600 text-lg mb-6">{movie.description}</p>
            
            <div className="grid grid-cols-2 gap-4 mb-6">
              <div>
                <span className="text-gray-500 text-sm">Genre</span>
                <p className="font-semibold">{movie.genre}</p>
              </div>
              <div>
                <span className="text-gray-500 text-sm">Duration</span>
                <p className="font-semibold">{formatDuration(movie.duration_minutes)}</p>
              </div>
              <div>
                <span className="text-gray-500 text-sm">Release Date</span>
                <p className="font-semibold">{formatDate(movie.release_date)}</p>
              </div>
            </div>

            <div className="flex space-x-4">
              <button className="btn-primary">
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.828 14.828a4 4 0 01-5.656 0M9 10h1m4 0h1m-6 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Watch Trailer
              </button>
              <Link to="/" className="btn-outline">
                ← Back to Movies
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Showtimes Section */}
      <div className="bg-white rounded-lg shadow-md p-8">
        <h2 className="text-2xl font-semibold text-gray-900 mb-6">Available Showtimes</h2>
        
        {showtimes.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-gray-500 text-lg mb-4">
              No showtimes available for this movie at the moment.
            </div>
            <Link to="/" className="btn-primary">
              Browse Other Movies
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            {showtimes.map((showtime) => (
              <div key={showtime.id} className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between">
                  <div className="mb-4 md:mb-0">
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">
                      {getCinemaName(showtime.cinema_id)}
                    </h3>
                    <p className="text-gray-600 mb-2">
                      {getCinemaCity(showtime.cinema_id)}
                    </p>
                    <div className="flex items-center space-x-4 text-sm text-gray-500">
                      <span>{formatDate(showtime.showtime)}</span>
                      <span>{formatTime(showtime.showtime)}</span>
                      <span>{showtime.available_seats} seats available</span>
                    </div>
                  </div>
                  
                  <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-3">
                    <div className="text-right">
                      <div className="text-2xl font-bold text-blue-600">
                        ${(12 * 1).toFixed(2)}
                      </div>
                      <div className="text-sm text-gray-500">per ticket</div>
                    </div>
                    <Link 
                      to={`/booking/${showtime.id}`}
                      className="btn-primary whitespace-nowrap"
                    >
                      Book Tickets
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default MovieDetailPage; 