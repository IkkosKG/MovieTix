import axios from 'axios';

// API base URLs
const USER_SERVICE_URL = process.env.REACT_APP_USER_SERVICE_URL || 'http://localhost:8001';
const MOVIE_SERVICE_URL = process.env.REACT_APP_MOVIE_SERVICE_URL || 'http://localhost:8002';
const BOOKING_SERVICE_URL = process.env.REACT_APP_BOOKING_SERVICE_URL || 'http://localhost:8003';

// Create axios instances for each service
const userApi = axios.create({ baseURL: USER_SERVICE_URL });
const movieApi = axios.create({ baseURL: MOVIE_SERVICE_URL });
const bookingApi = axios.create({ baseURL: BOOKING_SERVICE_URL });

// Request interceptor to add auth token
const addAuthToken = (config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
};

userApi.interceptors.request.use(addAuthToken);
movieApi.interceptors.request.use(addAuthToken);
bookingApi.interceptors.request.use(addAuthToken);

// User Service API
export const userService = {
  register: async (username, email, password) => {
    const response = await userApi.post('/users/register', {
      username,
      email,
      password
    });
    return response.data;
  },

  login: async (email, password) => {
    const response = await userApi.post('/users/login', {
      email,
      password
    });
    return response.data;
  },

  getProfile: async () => {
    const response = await userApi.get('/users/me');
    return response.data;
  }
};

// Movie Service API
export const movieService = {
  getMovies: async () => {
    const response = await movieApi.get('/movies');
    return response.data;
  },

  getMovie: async (movieId) => {
    const response = await movieApi.get(`/movies/${movieId}`);
    return response.data;
  },

  getCinemas: async () => {
    const response = await movieApi.get('/cinemas');
    return response.data;
  },

  getShowtimes: async (movieId = null, cinemaId = null) => {
    const params = {};
    if (movieId) params.movie_id = movieId;
    if (cinemaId) params.cinema_id = cinemaId;
    
    const response = await movieApi.get('/showtimes', { params });
    return response.data;
  },

  getShowtime: async (showtimeId) => {
    const response = await movieApi.get(`/showtimes/${showtimeId}`);
    return response.data;
  },

  getShowtimeSeats: async (showtimeId) => {
    const response = await movieApi.get(`/showtimes/${showtimeId}/seats`);
    return response.data;
  },

  seedData: async () => {
    const response = await movieApi.post('/seed');
    return response.data;
  }
};

// Booking Service API
export const bookingService = {
  createBooking: async (showtimeId, numberOfTickets) => {
    const response = await bookingApi.post('/bookings', {
      showtime_id: showtimeId,
      number_of_tickets: numberOfTickets
    });
    return response.data;
  },

  getBooking: async (bookingId) => {
    const response = await bookingApi.get(`/bookings/${bookingId}`);
    return response.data;
  },

  cancelBooking: async (bookingId) => {
    const response = await bookingApi.put(`/bookings/${bookingId}/cancel`);
    return response.data;
  },

  getUserBookings: async () => {
    const response = await bookingApi.get('/bookings');
    return response.data;
  }
};

// Health check endpoints
export const healthService = {
  checkUserService: async () => {
    try {
      const response = await userApi.get('/health');
      return response.data;
    } catch (error) {
      return { status: 'unhealthy', error: error.message };
    }
  },

  checkMovieService: async () => {
    try {
      const response = await movieApi.get('/health');
      return response.data;
    } catch (error) {
      return { status: 'unhealthy', error: error.message };
    }
  },

  checkBookingService: async () => {
    try {
      const response = await bookingApi.get('/health');
      return response.data;
    } catch (error) {
      return { status: 'unhealthy', error: error.message };
    }
  }
}; 