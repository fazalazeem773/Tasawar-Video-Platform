import { Routes, Route } from 'react-router-dom';
import { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { loadUser } from './features/auth/authSlice';

// Layout
import Layout from './components/layout/Layout';

// Pages
import Home from './pages/Home';
import Watch from './pages/Watch';
import Search from './pages/Search';
import Channel from './pages/Channel';
import Upload from './pages/Upload';
import Studio from './pages/Studio';
import Subscriptions from './pages/Subscriptions';
import Trending from './pages/Trending';
import Playlist from './pages/Playlist';
import Library from './pages/Library';
import Login from './pages/Login';
import Register from './pages/Register';
import Settings from './pages/Settings';
import Notifications from './pages/Notifications';
import AdminDashboard from './pages/AdminDashboard';
import NotFound from './pages/NotFound';

// Components
import PrivateRoute from './components/common/PrivateRoute';
import AdminRoute from './components/common/AdminRoute';

function App() {
  const dispatch = useDispatch();

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      dispatch(loadUser());
    }
  }, [dispatch]);

  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="watch/:id" element={<Watch />} />
        <Route path="search" element={<Search />} />
        <Route path="channel/:id" element={<Channel />} />
        <Route path="trending" element={<Trending />} />
        <Route path="playlist/:id" element={<Playlist />} />

        {/* Protected Routes */}
        <Route path="upload" element={<PrivateRoute><Upload /></PrivateRoute>} />
        <Route path="studio/*" element={<PrivateRoute><Studio /></PrivateRoute>} />
        <Route path="subscriptions" element={<PrivateRoute><Subscriptions /></PrivateRoute>} />
        <Route path="library" element={<PrivateRoute><Library /></PrivateRoute>} />
        <Route path="settings" element={<PrivateRoute><Settings /></PrivateRoute>} />
        <Route path="notifications" element={<PrivateRoute><Notifications /></PrivateRoute>} />

        {/* Admin Routes */}
        <Route path="admin/*" element={<AdminRoute><AdminDashboard /></AdminRoute>} />
      </Route>

      {/* Auth Routes (no layout) */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* 404 */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default App;
