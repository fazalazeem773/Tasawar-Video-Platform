import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { FiMail, FiLock, FiUser, FiAtSign, FiArrowRight, FiCheck } from 'react-icons/fi';
import { register, clearError } from '../features/auth/authSlice';

// InputField component moved OUTSIDE to prevent re-creation on every render
const InputField = ({ name, label, type, placeholder, icon: Icon, error, value, onChange, focusedField, setFocusedField }) => (
  <div className="relative">
    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
      {label}
    </label>
    <div className={`relative rounded-xl transition-all duration-200
                  ${focusedField === name ? 'ring-2 ring-primary-500' : ''}
                  ${error ? 'ring-2 ring-red-500' : ''}`}>
      <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500">
        <Icon size={18} />
      </div>
      <input
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        onFocus={() => setFocusedField(name)}
        onBlur={() => setFocusedField(null)}
        placeholder={placeholder}
        className={`w-full pl-12 pr-4 py-3 bg-gray-100 dark:bg-dark-300 border
                 rounded-xl text-gray-900 dark:text-white placeholder-gray-500
                 focus:outline-none transition-all duration-200
                 ${error ? 'border-red-500' : 'border-gray-300 dark:border-dark-100 focus:border-primary-500'}`}
      />
    </div>
    {error && (
      <p className="mt-1.5 text-sm text-red-400">{error}</p>
    )}
  </div>
);

const Register = () => {
  const [formData, setFormData] = useState({
    email: '',
    username: '',
    channelName: '',
    password: '',
    confirmPassword: ''
  });
  const [errors, setErrors] = useState({});
  const [focusedField, setFocusedField] = useState(null);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isAuthenticated, loading, error } = useSelector(state => state.auth);

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/');
    }
  }, [isAuthenticated, navigate]);

  useEffect(() => {
    if (error) {
      toast.error(error);
      dispatch(clearError());
    }
  }, [error, dispatch]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: '' });
  };

  const validate = () => {
    const newErrors = {};

    if (!formData.email) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Invalid email format';
    }

    if (!formData.username) {
      newErrors.username = 'Username is required';
    } else if (formData.username.length < 3) {
      newErrors.username = 'Username must be at least 3 characters';
    } else if (!/^[a-zA-Z0-9_]+$/.test(formData.username)) {
      newErrors.username = 'Username can only contain letters, numbers, and underscores';
    }

    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }

    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!validate()) return;

    const { confirmPassword, ...registerData } = formData;
    if (!registerData.channelName) {
      registerData.channelName = registerData.username;
    }

    dispatch(register(registerData));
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
            Share Islamic<br />
            <span className="text-primary-400">Knowledge</span>
          </h1>

          {/* Features */}
          <div className="space-y-4 mt-8">
            {[
              'Upload Islamic lectures and content',
              'Share Quran recitations and nasheeds',
              'Completely ad-free experience',
              'Supported by community donations'
            ].map((feature, index) => (
              <div key={index} className="flex items-center gap-3 text-gray-300">
                <div className="w-6 h-6 bg-primary-600/30 rounded-full flex items-center justify-center">
                  <FiCheck size={14} className="text-primary-400" />
                </div>
                <span>{feature}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="relative z-10 text-sm text-gray-400">
          <p>Earn rewards through Sadaqah Jariyah</p>
        </div>
      </div>

      {/* Right side - Register Form */}
      <div className="flex-1 flex items-center justify-center p-6 md:p-12 overflow-y-auto">
        <div className="w-full max-w-md animate-fade-in-up py-8">
          {/* Mobile Logo */}
          <div className="text-center mb-8 lg:hidden">
            <Link to="/" className="inline-flex items-center gap-3">
              <img src="/tasawar-logo.svg" alt="Tasawar" className="w-12 h-12" />
              <span className="text-2xl font-display font-bold">Tasawar</span>
            </Link>
          </div>

          <div className="text-center lg:text-left mb-8">
            <h2 className="text-2xl md:text-3xl font-display font-bold mb-2 text-gray-900 dark:text-white">Create your account</h2>
            <p className="text-gray-500 dark:text-gray-400">Join the Tasawar community today</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <InputField
              name="email"
              label="Email Address"
              type="email"
              placeholder="you@example.com"
              icon={FiMail}
              error={errors.email}
              value={formData.email}
              onChange={handleChange}
              focusedField={focusedField}
              setFocusedField={setFocusedField}
            />

            <InputField
              name="username"
              label="Username"
              type="text"
              placeholder="Choose a unique username"
              icon={FiAtSign}
              error={errors.username}
              value={formData.username}
              onChange={handleChange}
              focusedField={focusedField}
              setFocusedField={setFocusedField}
            />

            <InputField
              name="channelName"
              label="Channel Name (optional)"
              type="text"
              placeholder="Your public display name"
              icon={FiUser}
              value={formData.channelName}
              onChange={handleChange}
              focusedField={focusedField}
              setFocusedField={setFocusedField}
            />

            <InputField
              name="password"
              label="Password"
              type="password"
              placeholder="At least 6 characters"
              icon={FiLock}
              error={errors.password}
              value={formData.password}
              onChange={handleChange}
              focusedField={focusedField}
              setFocusedField={setFocusedField}
            />

            <InputField
              name="confirmPassword"
              label="Confirm Password"
              type="password"
              placeholder="Confirm your password"
              icon={FiLock}
              error={errors.confirmPassword}
              value={formData.confirmPassword}
              onChange={handleChange}
              focusedField={focusedField}
              setFocusedField={setFocusedField}
            />

            {/* Agreement */}
            <div className="p-4 bg-primary-50 dark:bg-dark-400/50 rounded-xl border border-primary-200 dark:border-dark-100">
              <p className="text-sm text-gray-700 dark:text-gray-400 leading-relaxed">
                By signing up, you agree to upload only
                <span className="text-primary-600 dark:text-primary-400"> Islamic content</span> that benefits the Ummah. All content must adhere to Islamic principles.
              </p>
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
                  <span>Create Account</span>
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
              <span className="px-4 bg-white dark:bg-dark-500 text-gray-500">Already have an account?</span>
            </div>
          </div>

          {/* Login Link */}
          <Link
            to="/login"
            className="block w-full py-3.5 border-2 border-gray-300 dark:border-dark-100
                     hover:border-primary-600/50 hover:bg-gray-100 dark:hover:bg-dark-400
                     text-center text-gray-900 dark:text-white font-medium rounded-xl
                     transition-all duration-200"
          >
            Sign in instead
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Register;
