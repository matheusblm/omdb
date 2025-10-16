# 🎬 Movie Search + Favorites Application

A full-stack movie search and favorites management application built with Next.js and NestJS.

## 📋 Overview

This application allows users to search for movies using the OMDb API and manage their favorite movies. The implementation includes both frontend (Next.js/React) and backend (NestJS) components with proper separation of concerns.

## 🏗️ Architecture

### Backend (NestJS)
- **Framework**: NestJS with TypeScript
- **API**: RESTful API with proper HTTP status codes
- **Data Storage**: JSON file-based persistence (`data/favorites.json`)
- **External API**: OMDb API integration for movie search
- **Testing**: Jest unit tests for service layer

### Frontend (Next.js)
- **Framework**: Next.js 15 with App Router
- **State Management**: TanStack Query for server state
- **Styling**: Tailwind CSS with custom components
- **Type Safety**: Full TypeScript implementation
- **UI Components**: Custom reusable components

## 🔧 Implementation Decisions

### Backend Decisions

#### 1. **Data Persistence Strategy**
- **Chosen**: JSON file-based storage (`data/favorites.json`)
- **Rationale**: 
  - Meets requirement for simple data persistence
  - No external database dependencies
  - Automatic persistence between requests
  - Easy to inspect and debug
- **Trade-offs**: Data resets on server restart

#### 2. **API Design**
- **RESTful endpoints**:
  - `GET /movies/search?q={query}&page={page}` - Search movies
  - `POST /movies/favorites` - Add to favorites
  - `DELETE /movies/favorites/:imdbID` - Remove from favorites
  - `GET /movies/favorites/list?page={page}` - List favorites with pagination
- **Error Handling**: Proper HTTP status codes and error messages
- **Validation**: Input validation for required fields

#### 3. **Service Architecture**
- **MoviesService**: Single service handling all movie-related operations
- **Separation of Concerns**: 
  - API calls to OMDb
  - File system operations
  - Business logic
- **Error Handling**: Comprehensive error handling with meaningful messages

#### 4. **Testing Strategy**
- **Unit Tests**: Comprehensive test suite for MoviesService
- **Mocking**: Axios calls mocked for reliable testing
- **Coverage**: Tests cover happy path, error cases, and edge cases

### Frontend Decisions

#### 1. **State Management**
- **TanStack Query**: For server state management
- **Benefits**:
  - Automatic caching and background updates
  - Optimistic updates for better UX
  - Built-in loading and error states
  - Query invalidation for data consistency

#### 2. **Component Architecture**
- **Atomic Design**: Reusable components (Button, Input, MovieCard)
- **Page Components**: Separate pages for Search and Favorites
- **Custom Hooks**: `useMovies` hook for API interactions
- **Type Safety**: Full TypeScript with proper interfaces

#### 3. **UI/UX Design**
- **Responsive Design**: Mobile-first approach with Tailwind CSS
- **Loading States**: Proper loading indicators and skeleton states
- **Error Handling**: User-friendly error messages
- **Pagination**: Implemented for both search results and favorites
- **Visual Feedback**: Heart icon for favorites with smooth transitions

#### 4. **Performance Optimizations**
- **Query Caching**: 60-second stale time for search results
- **Optimistic Updates**: Immediate UI updates for favorites
- **Image Optimization**: Proper image handling with fallbacks
- **Code Splitting**: Automatic with Next.js App Router

## 🚀 Features Implemented

### ✅ Core Requirements
- [x] Movie search using OMDb API
- [x] Add/remove movies from favorites
- [x] List favorite movies
- [x] REST API with proper endpoints
- [x] TanStack Query integration
- [x] Responsive UI design

### ✅ Bonus Features
- [x] **Pagination**: For both search results and favorites
- [x] **Data Persistence**: JSON file-based storage (survives server restarts)
- [x] **Unit Tests**: Comprehensive backend service tests
- [x] **Mobile-friendly UI**: Responsive design with Tailwind CSS

### 🔄 Data Flow
1. User searches for movies → Frontend calls backend API
2. Backend queries OMDb API → Returns formatted results
3. User adds to favorites → Backend persists to JSON file
4. Favorites page shows persisted data with pagination
5. Real-time updates via TanStack Query cache invalidation

## 🛠️ Production Readiness Considerations

### Security Enhancements
- **Environment Variables**: API keys stored securely
- **Input Validation**: Comprehensive validation on both frontend and backend
- **CORS Configuration**: Proper CORS setup for production
- **Rate Limiting**: Implement rate limiting for API endpoints
- **Authentication**: Add JWT-based authentication system

### Scalability Improvements
- **Database Migration**: Replace JSON file with PostgreSQL/MongoDB
- **Caching Layer**: Redis for API response caching
- **CDN**: Image optimization and delivery
- **Load Balancing**: Multiple backend instances
- **API Gateway**: Centralized API management

### Monitoring & Observability
- **Logging**: Structured logging with Winston
- **Metrics**: Application performance monitoring
- **Health Checks**: Endpoint health monitoring
- **Error Tracking**: Sentry integration for error monitoring

### DevOps & Deployment
- **Containerization**: Docker containers for both services
- **CI/CD**: GitHub Actions for automated testing and deployment
- **Environment Management**: Proper staging and production environments
- **Backup Strategy**: Automated database backups

## 📁 Project Structure

```
challenge/
├── backend/
│   ├── src/
│   │   ├── movies/
│   │   │   ├── dto/movie.dto.ts
│   │   │   ├── movies.controller.ts
│   │   │   ├── movies.service.ts
│   │   │   └── movies.service.spec.ts
│   │   ├── app.module.ts
│   │   └── main.ts
│   ├── data/
│   │   └── favorites.json
│   └── test/
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   │   ├── favorites/page.tsx
│   │   │   ├── page.tsx
│   │   │   └── layout.tsx
│   │   ├── components/
│   │   │   ├── MovieCard.tsx
│   │   │   ├── Navigation.tsx
│   │   │   ├── pagination.tsx
│   │   │   └── searchBar.tsx
│   │   ├── hooks/
│   │   │   └── useMovies.ts
│   │   ├── lib/
│   │   │   └── api.ts
│   │   ├── providers/
│   │   │   └── QueryProvider.tsx
│   │   └── types/
│   │       └── movie.ts
│   └── public/
└── README.md
```

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- OMDb API key

### Backend Setup
```bash
cd backend
npm install
cp .env.example .env  # Add your OMDb API key
npm run start:dev
```

### Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

### Environment Variables
```env
# Backend (.env)
OMDB_API_KEY=your_omdb_api_key_here
```

## 🧪 Testing

### Backend Tests
```bash
cd backend
npm test
npm run test:cov
```

## 📊 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/movies/search?q={query}&page={page}` | Search movies |
| POST | `/movies/favorites` | Add movie to favorites |
| DELETE | `/movies/favorites/:imdbID` | Remove movie from favorites |
| GET | `/movies/favorites/list?page={page}` | Get paginated favorites |

## 🎯 Key Technical Decisions

1. **TanStack Query**: Chosen for its excellent caching and synchronization capabilities
2. **JSON File Storage**: Simple persistence that meets requirements without external dependencies
3. **Component Composition**: Reusable components for maintainability
4. **TypeScript**: Full type safety across the entire stack
5. **Responsive Design**: Mobile-first approach for better user experience
6. **Error Boundaries**: Proper error handling at multiple levels
