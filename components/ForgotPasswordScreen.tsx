import React, { useState } from 'react';
import { authService } from '../services/authService';
import { AlertState, Language } from '../types';
import { t } from '../services/i18n';
import AuthInput from './common/AuthInput';
import Button from './common/Button';
import Alert from './common/Alert';
import Logo from './icons/Logo';
import EmailIcon from './icons/EmailIcon';

interface ForgotPasswordScreenProps {
  onNavigate: () => void;
  language: Language;
}

const ForgotPasswordScreen: React.FC<ForgotPasswordScreenProps> = ({ onNavigate, language }) => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState<AlertState | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handlePasswordReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setAlert(null);
    setError(null);

    if (!email) {
      setError(t('emailRequired', language));
      return;
    }
    
    setLoading(true);
    try {
      // This is a simulation. In a local-only app, we can't truly send an email.
      // We'll just show a success message to the user to maintain the UX flow.
      await authService.sendPasswordResetEmail(email);
      setAlert({
        message: t('passwordResetSent', language),
        type: 'success',
      });
       setTimeout(onNavigate, 3000);
    } catch (error: any) {
       setAlert({ message: t('passwordResetFailed', language), type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md p-8 space-y-8 bg-white rounded-xl">
      <div className="flex flex-col items-center">
        <Logo className="w-24 h-24 mb-4 text-blue-600" />
        <h1 className="text-3xl font-bold text-gray-800">{t('resetPassword', language)}</h1>
        <p className="text-gray-500 mt-2 text-center">{t('resetPasswordPrompt', language)}</p>
      </div>

      {alert && <Alert message={alert.message} type={alert.type} onClose={() => setAlert(null)} />}

      <form onSubmit={handlePasswordReset} className="space-y-6" noValidate>
        <AuthInput
          id="reset-email"
          type="email"
          label={t('email', language)}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="your.email@example.com"
          error={error}
          icon={<EmailIcon />}
        />
        <Button type="submit" loading={loading} fullWidth>
          {t('sendResetLink', language)}
        </Button>
      </form>

      <p className="text-sm text-center text-gray-600">
        {t('rememberPassword', language)}{' '}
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

export default ForgotPasswordScreen;