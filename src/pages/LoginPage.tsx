import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useStore } from '@/contexts/StoreContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Eye, EyeOff } from 'lucide-react';

const LoginPage = () => {
  const navigate = useNavigate();
  const { login, state } = useStore();
  const { isLoggedIn, loading } = state;
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [errors, setErrors] = useState({ email: '', password: '' });
  const [submitError, setSubmitError] = useState('');
  
  useEffect(() => {
    if (isLoggedIn) {
      navigate('/');
    }
  }, [isLoggedIn, navigate]);
  
  const validateForm = () => {
    const newErrors = { email: '', password: '' };
    let isValid = true;
    
    if (!email) {
      newErrors.email = 'Email is required';
      isValid = false;
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = 'Email is invalid';
      isValid = false;
    }
    
    if (!password) {
      newErrors.password = 'Password is required';
      isValid = false;
    }
    
    setErrors(newErrors);
    return isValid;
  };
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError('');
    
    if (!validateForm()) return;
    
    try {
      const success = await login(email, password, rememberMe);
      if (success) {
        const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
        navigate(currentUser?.role === 'admin' ? '/admin' : '/');
      }
    } catch (error) {
      setSubmitError('Invalid email or password');
    }
  };
  
  return (
    <div className="min-h-[calc(100vh-200px)] flex items-center justify-center py-12 px-4">
      <div className="max-w-md w-full space-y-8 bg-white p-8 rounded-lg shadow-sm">
        <div className="text-center">
          <h2 className="text-3xl font-bold">Welcome Back</h2>
          <p className="mt-2 text-gray-600">
            Log in to your Jokroup account
          </p>
        </div>
        
        {submitError && (
          <div className="p-3 bg-red-50 text-red-600 rounded text-sm">
            {submitError}
          </div>
        )}
        
        <form onSubmit={handleSubmit} className="mt-8 space-y-6">
          <div className="space-y-4">
            <div>
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="text"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                autoComplete="email"
                className={errors.email ? 'border-red-500' : ''}
                disabled={loading}
                required
              />
              {errors.email && (
                <p className="text-red-500 text-sm mt-1">{errors.email}</p>
              )}
            </div>
            
            <div>
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  className={errors.password ? 'border-red-500' : ''}
                  disabled={loading}
                  required
                />
                <button
                  type="button"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {errors.password && (
                <p className="text-red-500 text-sm mt-1">{errors.password}</p>
              )}
            </div>
            
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <input
                  id="remember-me"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  type="checkbox"
                  className="h-4 w-4 text-navy focus:ring-navy rounded border-gray-300"
                />
                <label htmlFor="remember-me" className="ml-2 block text-sm text-gray-700">
                  Remember me
                </label>
              </div>
              
              <div className="text-sm">
                <Link to="/forgot-password" className="text-navy hover:text-navy/80">
                  Forgot your password?
                </Link>
              </div>
            </div>
          </div>
          
          <div>
            <Button 
              type="submit" 
              className="w-full bg-navy hover:bg-navy/90"
              disabled={loading}
            >
              {loading ? 'Logging in...' : 'Log in'}
            </Button>
          </div>
          
          <div className="text-center text-sm">
            <span className="text-gray-600">Don't have an account?</span>
            {' '}
            <Link to="/register" className="text-navy hover:text-navy/80 font-medium">
              Sign up
            </Link>
          </div>
        </form>
        
        <div className="mt-4 space-y-1 text-sm text-center text-gray-500">
          <p>Demo credentials:</p>
          <button 
            onClick={() => {
              setEmail('admin@jokroup.com');
              setPassword('admin123');
            }}
            className="text-navy hover:underline"
          >
            Admin: admin@jokroup.com / admin123
          </button>
          <br />
          {/* <button 
            onClick={() => {
              setEmail('john@example.com');
              setPassword('password123');
            }}
            className="text-navy hover:underline"
          >
            User: john@example.com / password123
          </button> */}
        </div>
      </div>
    </div>
  );
};

export default LoginPage;