# Performance Optimizations

This document outlines the performance improvements made to the inventory-frontend application.

## 1. **Axios API Client** (`src/api/axios.js`)
- **Environment Variable for baseURL**: Moved hardcoded API URL to `VITE_API_URL` environment variable for flexibility
- **Token Caching**: Implemented token caching to reduce frequent localStorage reads during API calls
- **Request Timeout**: Added 10-second timeout to prevent indefinite request hanging
- **Response Interceptor**: Clear cached token on 401 responses to ensure auth state consistency
- **Token Cache Cleaner**: Export `clearTokenCache()` function for logout to properly clear cached credentials

## 2. **Build Configuration** (`vite.config.js`)
- **Code Minification**: Enabled Terser for aggressive minification with console.log removal in production
- **Code Splitting**: Implemented vendor chunk separation:
  - `react-vendor.js`: React and React-DOM
  - `router-vendor.js`: React Router
  - `http-vendor.js`: Axios
- **Dependency Optimization**: Pre-bundled dependencies with `optimizeDeps` for faster dependency resolution
- **Performance Reporting**: Disabled verbose compressed size reporting to reduce build output noise

## 3. **Route-Based Code Splitting** (`src/App.jsx`)
- **Lazy Loading**: Implemented lazy loading for all route components (Dashboard, Inventory, Tasks, Reports, Users)
- **Suspense Boundaries**: Added Suspense with loading fallback for smooth loading states
- **Reduced Initial Bundle**: Only Login page loads with the initial chunk; other pages load on demand
- **Benefit**: Faster initial page load and smaller Time-to-Interactive (TTI)

## 4. **Context Optimization** (`src/context/AuthContext.jsx`)
- **Memoized Permissions**: Permission checks (`can` object) now use `useMemo` to prevent unnecessary recalculations
- **Callback Memoization**: `login` and `logout` functions wrapped with `useCallback` to maintain reference stability
- **Context Value Memoization**: Provider value is memoized to prevent child re-renders on non-state changes
- **Role Constants**: Extracted role arrays to constants to avoid repeated array creation
- **Cache Clearing**: Integrated with axios token cache clearing on logout

## Implementation Tips

### Setting up Environment Variables
1. Create a `.env.local` file (not tracked by git):
   ```
   VITE_API_URL=http://localhost:3000
   ```
2. For production, set during build or deployment

### Verifying Optimizations
- Check build output: `npm run build` will show chunked output
- Network tab will show lazy-loaded chunks on route navigation
- React DevTools Profiler can measure component render performance

## Future Optimization Opportunities
- Implement React Query or SWR for server state caching
- Add image optimization with responsive images
- Implement service workers for offline support
- Consider virtualization for large lists
- Profile and optimize component re-renders with React.memo
