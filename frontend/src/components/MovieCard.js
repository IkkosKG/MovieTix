import React from 'react';
import { Link } from 'react-router-dom';

const MovieCard = ({ movie }) => {
  const formatDuration = (minutes) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric' 
    });
  };

  // Generate a placeholder image based on movie title
  const getPlaceholderImage = (title) => {
    const colors = ['bg-blue-500', 'bg-green-500', 'bg-purple-500', 'bg-red-500', 'bg-yellow-500'];
    const color = colors[title.length % colors.length];
    return (
      <div className={`w-full h-64 ${color} flex items-center justify-center`}>
        <span className="text-white text-2xl font-bold text-center px-4">
          {title.split(' ').map(word => word[0]).join('').toUpperCase()}
        </span>
      </div>
    );
  };

  return (
    <div className="movie-card">
      {getPlaceholderImage(movie.title)}
      <div className="movie-card-content">
        <h3 className="movie-title">{movie.title}</h3>
        <p className="text-gray-600 text-sm mb-3 line-clamp-2">
          {movie.description}
        </p>
        <div className="flex items-center justify-between mb-3">
          <span className="movie-genre bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full">
            {movie.genre}
          </span>
          <span className="movie-duration text-gray-500 text-sm">
            {formatDuration(movie.duration_minutes)}
          </span>
        </div>
        <div className="text-gray-500 text-xs mb-4">
          Released: {formatDate(movie.release_date)}
        </div>
        <Link 
          to={`/movies/${movie.id}`}
          className="btn-primary w-full text-center block"
        >
          View Details
        </Link>
      </div>
    </div>
  );
};

export default MovieCard; 