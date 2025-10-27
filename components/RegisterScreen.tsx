import React, { useState } from 'react';
import { authService } from '../services/authService';
import { AlertState, Language } from '../types';
import { t } from '../services/i18n';
import AuthInput from './common/AuthInput';
import Button from './common/Button';
import Alert from './common/Alert';
import Logo from './icons/Logo';
import EmailIcon from './icons/EmailIcon';
import PasswordIcon from './icons/PasswordIcon';

interface RegisterScreenProps {
  onNavigate: () => void;
  language: Language;
}

const RegisterScreen: React.FC<RegisterScreenProps> = ({ onNavigate, language }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState<AlertState | null>(null);
  const [errors, setErrors] = useState<{ email?: string; password?: string; confirmPassword?: string }>({});

  const validateForm = () => {
    const newErrors: { email?: string; password?: string; confirmPassword?: string } = {};
    if (!email) {
      newErrors.email = t('emailRequired', language);
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = t('emailInvalid', language);
    }
    if (!password) {
      newErrors.password = t('passwordRequired', language);
    } else if (password.length < 6) {
      newErrors.password = t('passwordMinLength', language);
    }
    if (!confirmPassword) {
      newErrors.confirmPassword = t('confirmPasswordRequired', language);
    } else if (password !== confirmPassword) {
      newErrors.confirmPassword = t('passwordsDoNotMatch', language);
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setAlert(null);
    if (!validateForm()) {
      return;
    }

    setLoading(true);
    try {
      await authService.register(email, password);
      setAlert({
        message: t('registrationSuccess', language),
        type: 'success',
      });
      // Navigate to login after a short delay
      setTimeout(onNavigate, 2000);
    } catch (error: any) {
        if (error.code === 'auth/email-already-in-use') {
            setErrors({ email: t('emailInUse', language) });
        } else {
            setAlert({ message: t('registrationFailed', language), type: 'error' });
        }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md p-8 space-y-8 bg-white rounded-xl">
      <div className="flex flex-col items-center">
        <Logo className="w-24 h-24 mb-4 text-blue-600" />
        <h1 className="text-3xl font-bold text-gray-800">{t('createAccount', language)}</h1>
        <p className="text-gray-500 mt-2">{t('joinToGetStarted', language)}</p>
      </div>

      {alert && <Alert message={alert.message} type={alert.type} onClose={() => setAlert(null)} />}

      <form onSubmit={handleRegister} className="space-y-6" noValidate>
        <AuthInput
          id="register-email"
          type="email"
          label={t('email', language)}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="your.email@example.com"
          error={errors.email}
          icon={<EmailIcon />}
        />
        <AuthInput
          id="register-password"
          type="password"
          label={t('password', language)}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder={t('min6Chars', language)}
          error={errors.password}
          icon={<PasswordIcon />}
        />
        <AuthInput
          id="confirm-password"
          type="password"
          label={t('confirmPassword', language)}
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          placeholder={t('reEnterPassword', language)}
          error={errors.confirmPassword}
          icon={<PasswordIcon />}
        />
        <Button type="submit" loading={loading} fullWidth>
          {t('register', language)}
        </Button>
      </form>

      <p className="text-sm text-center text-gray-600">
        {t('alreadyHaveAccount', language)}{' '}
        <button
          onClick={onNavigate}
          className="font-medium text-blue-600 hover:underline"
        >
          {t('logIn', language)}
        </button>
      </p>
    </div>
  );
};

export default RegisterScreen;