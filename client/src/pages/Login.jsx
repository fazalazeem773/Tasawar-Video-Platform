import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { FiMail, FiLock, FiArrowRight } from 'react-icons/fi';
import { login, clearError } from '../features/auth/authSlice';

const Login = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [focusedField, setFocusedField] = useState(null);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated, loading, error } = useSelector(state => state.auth);

  const from = location.state?.from?.pathname || '/';

  useEffect(() => {
    if (isAuthenticated) {
      navigate(from, { replace: true });
    }
  }, [isAuthenticated, navigate, from]);

  useEffect(() => {
    if (error) {
      toast.error(error);
      dispatch(clearError());
    }
  }, [error, dispatch]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    dispatch(login(formData));
  };

  return (
    <div className="min-h-screen bg-dark-500 flex">
      {/* Left side - Branding (hidden on mobile) */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-primary-900 via-dark-400 to-dark-500
                    flex-col justify-between p-12 relative overflow-hidden">
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 left-20 w-72 h-72 bg-primary-500 rounded-full blur-3xl"></div>
          <div className="absolute bottom-20 right-20 w-96 h-96 bg-primary-600 rounded-full blur-3xl"></div>
        </div>

        <div className="relative z-10">
          <Link to="/" className="inline-flex items-center gap-3">
            <img src="/tasawar-logo.svg" alt="Tasawar" className="w-12 h-12" />
            <span className="text-2xl font-display font-bold text-white">Tasawar</span>
          </Link>
        </div>

        <div className="relative z-10">
          <h1 className="text-4xl xl:text-5xl font-display font-bold text-white leading-tight mb-6">
            Learn. Share.<br />
            <span className="text-primary-400">Grow in Faith.</span>
          </h1>
          <p className="text-lg text-gray-300 max-w-md">
            An Islamic video platform dedicated to spreading beneficial knowledge.
            Ad-free and supported entirely by donations.
          </p>
        </div>

        <div className="relative z-10 text-sm text-gray-400">
          <p>Sadaqah Jariyah - Ongoing charity through knowledge</p>
        </div>
      </div>

      {/* Right side - Login Form */}
      <div className="flex-1 flex items-center justify-center p-6 md:p-12">
        <div className="w-full max-w-md animate-fade-in-up">
          {/* Mobile Logo */}
          <div className="text-center mb-8 lg:hidden">
            <Link to="/" className="inline-flex items-center gap-3">
              <img src="/tasawar-logo.svg" alt="Tasawar" className="w-12 h-12" />
              <span className="text-2xl font-display font-bold">Tasawar</span>
            </Link>
          </div>

          <div className="text-center lg:text-left mb-8">
            <h2 className="text-2xl md:text-3xl font-display font-bold mb-2 text-gray-900 dark:text-white">Welcome back</h2>
            <p className="text-gray-500 dark:text-gray-400">Sign in to continue to Tasawar</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Email Field */}
            <div className="relative">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Email Address
              </label>
              <div className={`relative rounded-xl transition-all duration-200
                            ${focusedField === 'email' ? 'ring-2 ring-primary-500' : ''}`}>
                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500">
                  <FiMail size={18} />
                </div>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  onFocus={() => setFocusedField('email')}
                  onBlur={() => setFocusedField(null)}
                  placeholder="you@example.com"
                  className="w-full pl-12 pr-4 py-3.5 bg-gray-100 dark:bg-dark-300 border border-gray-300 dark:border-dark-100
                           rounded-xl text-gray-900 dark:text-white placeholder-gray-500
                           focus:outline-none focus:border-primary-500
                           transition-all duration-200"
                  required
                />
              </div>
            </div>

            {/* Password Field */}
            <div className="relative">
              <div className="flex justify-between items-center mb-2">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => toast.info('Password reset feature coming soon. Please contact support.')}
                  className="text-sm text-primary-400 hover:text-primary-300"
                >
                  Forgot password?
                </button>
              </div>
              <div className={`relative rounded-xl transition-all duration-200
                            ${focusedField === 'password' ? 'ring-2 ring-primary-500' : ''}`}>
                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500">
                  <FiLock size={18} />
                </div>
                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  onFocus={() => setFocusedField('password')}
                  onBlur={() => setFocusedField(null)}
                  placeholder="Enter your password"
                  className="w-full pl-12 pr-4 py-3.5 bg-gray-100 dark:bg-dark-300 border border-gray-300 dark:border-dark-100
                           rounded-xl text-gray-900 dark:text-white placeholder-gray-500
                           focus:outline-none focus:border-primary-500
                           transition-all duration-200"
                  required
                />
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 bg-gradient-to-r from-primary-600 to-primary-500
                       hover:from-primary-500 hover:to-primary-400
                       text-white font-semibold rounded-xl
                       transition-all duration-300 transform hover:shadow-glow
                       disabled:opacity-50 disabled:cursor-not-allowed
                       flex items-center justify-center gap-2 group"
            >
              {loading ? (
                <div className="spinner spinner-sm border-white border-t-transparent"></div>
              ) : (
                <>
                  <span>Sign In</span>
                  <FiArrowRight className="group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </button>
          </form>

          {/* Divider */}
          <div className="relative my-8">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-300 dark:border-dark-100"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-4 bg-white dark:bg-dark-500 text-gray-500">New to Tasawar?</span>
            </div>
          </div>

          {/* Register Link */}
          <Link
            to="/register"
            className="block w-full py-3.5 border-2 border-gray-300 dark:border-dark-100
                     hover:border-primary-600/50 hover:bg-gray-100 dark:hover:bg-dark-400
                     text-center text-gray-900 dark:text-white font-medium rounded-xl
                     transition-all duration-200"
          >
            Create an account
          </Link>

          {/* Footer */}
          <p className="mt-8 text-center text-xs text-gray-500">
            By signing in, you agree to our{' '}
            <a href="#" className="text-primary-400 hover:underline">Terms of Service</a>
            {' '}and{' '}
            <a href="#" className="text-primary-400 hover:underline">Privacy Policy</a>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
