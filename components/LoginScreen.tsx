import React, { useState } from 'react';
import { authService } from '../services/authService';
import { AlertState, User, Language } from '../types';
import { t } from '../services/i18n';
import AuthInput from './common/AuthInput';
import Button from './common/Button';
import Alert from './common/Alert';
import Logo from './icons/Logo';
import EmailIcon from './icons/EmailIcon';
import PasswordIcon from './icons/PasswordIcon';

interface LoginScreenProps {
  onNavigate: () => void;
  onForgotPassword: () => void;
  onLoginSuccess: (user: User) => void;
  language: Language;
  onLanguageChange: (lang: Language) => void;
}

const LoginScreen: React.FC<LoginScreenProps> = ({ onNavigate, onForgotPassword, onLoginSuccess, language, onLanguageChange }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState<AlertState | null>(null);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});

  const validateForm = () => {
    const newErrors: { email?: string; password?: string } = {};
    if (!email) {
      newErrors.email = t('emailRequired', language);
    }
    if (!password) {
      newErrors.password = t('passwordRequired', language);
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAlert(null);
    if (!validateForm()) {
      return;
    }

    setLoading(true);
    try {
      const user = await authService.login(email, password);
      onLoginSuccess(user);
    } catch (error: any) {
      setAlert({ message: t('invalidCredentials', language), type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md p-8 space-y-8 bg-white rounded-xl">
      <div className="flex flex-col items-center">
        <Logo className="w-24 h-24 mb-4 text-blue-600" />
        <h1 className="text-3xl font-bold text-gray-800">{t('welcomeBack', language)}</h1>
        <p className="text-gray-500 mt-2">{t('loginToContinue', language)}</p>
      </div>

      {alert && <Alert message={alert.message} type={alert.type} onClose={() => setAlert(null)} />}

      <form onSubmit={handleLogin} className="space-y-6" noValidate>
        <AuthInput
          id="login-email"
          type="email"
          label={t('email', language)}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="your.email@example.com"
          error={errors.email}
          icon={<EmailIcon />}
        />
        <AuthInput
          id="login-password"
          type="password"
          label={t('password', language)}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder={t('yourPassword', language)}
          error={errors.password}
          icon={<PasswordIcon />}
        />
        <div className="flex items-center justify-end">
          <button
            onClick={onForgotPassword}
            type="button"
            className="text-sm font-medium text-blue-600 hover:underline"
          >
            {t('forgotPassword', language)}?
          </button>
        </div>
        <Button type="submit" loading={loading} fullWidth>
          {t('logIn', language)}
        </Button>
      </form>

      <p className="text-sm text-center text-gray-600">
        {t('dontHaveAccount', language)}{' '}
        <button
          onClick={onNavigate}
          className="font-medium text-blue-600 hover:underline"
        >
          {t('signUp', language)}
        </button>
      </p>

       <div className="text-sm text-center text-gray-400 pt-4 border-t">
        <button onClick={() => onLanguageChange('en')} className={`font-medium ${language === 'en' ? 'text-blue-600' : 'text-gray-500 hover:underline'}`}>English</button>
        {' | '}
        <button onClick={() => onLanguageChange('ar')} className={`font-medium ${language === 'ar' ? 'text-blue-600' : 'text-gray-500 hover:underline'}`}>عربي</button>
      </div>
    </div>
  );
};

export default LoginScreen;