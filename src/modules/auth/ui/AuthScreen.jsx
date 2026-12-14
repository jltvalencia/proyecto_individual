import { useState, useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { UI_COLORS, CARD_SHADOW, HERO_SHADOW } from '../../../shared/constants/ui';
import { Button, Input } from '../../../shared/ui';
import {
  getPasswordChecks,
  validateLoginForm,
  validateRegisterForm,
} from '../../../shared/utils/validation';
import { useAuth } from '../hooks/useAuth';

function PasswordChecklist({ password }) {
  const checks = useMemo(() => getPasswordChecks(password), [password]);

  const items = [
    { key: 'min', label: 'Mínimo 8 caracteres', passed: checks.minLength },
    { key: 'letter', label: 'Al menos una letra', passed: checks.hasLetter },
    { key: 'number', label: 'Al menos un número', passed: checks.hasNumber },
  ];

  return (
    <View style={styles.checklist}>
      {items.map((item) => (
        <Text
          key={item.key}
          style={[styles.checkItem, item.passed ? styles.checkPassed : styles.checkPending]}
        >
          {item.passed ? '✓' : '○'} {item.label}
        </Text>
      ))}
    </View>
  );
}

export function AuthScreen() {
  const { signIn, signUp } = useAuth();

  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [fieldErrors, setFieldErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const isRegister = mode === 'register';

  const switchMode = (nextMode) => {
    if (nextMode === mode || submitting) return;
    setMode(nextMode);
    setFieldErrors({});
    setServerError('');
  };

  const clearFieldError = (field) => {
    if (fieldErrors[field]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
    if (serverError) setServerError('');
  };

  const validateSingleField = (field) => {
    const result = isRegister
      ? validateRegisterForm({ name, email, password, confirmPassword })
      : validateLoginForm({ email, password });

    setFieldErrors((prev) => {
      const next = { ...prev };
      if (result.errors[field]) {
        next[field] = result.errors[field];
      } else {
        delete next[field];
      }
      return next;
    });
  };

  const handleSubmit = async () => {
    if (submitting) return;
    setServerError('');

    const validation = isRegister
      ? validateRegisterForm({ name, email, password, confirmPassword })
      : validateLoginForm({ email, password });

    if (!validation.valid) {
      setFieldErrors(validation.errors);
      return;
    }

    setFieldErrors({});
    setSubmitting(true);
    try {
      const res = isRegister
        ? await signUp(validation.data)
        : await signIn(validation.data);

      if (!res.ok) {
        if (res.error?.errors) {
          setFieldErrors(res.error.errors);
        }
        setServerError(res.error?.message || 'Ocurrió un error inesperado.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.heroCard}>
            <View style={styles.orbMagenta} />
            <View style={styles.orbCyan} />
            <View style={styles.heroPill}>
              <Text style={styles.heroPillText}>📚 MI HORARIO</Text>
            </View>
            <Text style={styles.heroTitle}>
              {isRegister ? 'Crea tu cuenta' : 'Bienvenido de nuevo'}
            </Text>
            <Text style={styles.heroSubtitle}>
              {isRegister
                ? 'Organiza tus clases, entregas y recordatorios en tu propia cuenta.'
                : 'Inicia sesión para ver tu horario, materias y tareas pendientes.'}
            </Text>
          </View>

          <View style={styles.modeSwitch}>
            <TouchableOpacity
              activeOpacity={0.85}
              style={[styles.modeTab, !isRegister && styles.modeTabActive]}
              onPress={() => switchMode('login')}
            >
              <Text style={[styles.modeTabText, !isRegister && styles.modeTabTextActive]}>
                Iniciar sesión
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              activeOpacity={0.85}
              style={[styles.modeTab, isRegister && styles.modeTabActive]}
              onPress={() => switchMode('register')}
            >
              <Text style={[styles.modeTabText, isRegister && styles.modeTabTextActive]}>
                Crear cuenta
              </Text>
            </TouchableOpacity>
          </View>

          <View style={styles.formCard}>
            {serverError ? (
              <View style={styles.errorBanner}>
                <Text style={styles.errorBannerText}>⚠️ {serverError}</Text>
              </View>
            ) : null}

            {isRegister ? (
              <Input
                label="Nombre completo"
                required
                value={name}
                onChangeText={(val) => {
                  setName(val);
                  clearFieldError('name');
                }}
                onBlur={() => validateSingleField('name')}
                placeholder="Ej: Leonardo Valencia"
                autoCapitalize="words"
                autoComplete="name"
                maxLength={80}
                error={fieldErrors.name}
              />
            ) : null}

            <Input
              label="Correo electrónico"
              required
              value={email}
              onChangeText={(val) => {
                setEmail(val);
                clearFieldError('email');
              }}
              onBlur={() => validateSingleField('email')}
              placeholder="tu@correo.com"
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="email"
              maxLength={120}
              error={fieldErrors.email}
            />

            <Input
              label="Contraseña"
              required
              value={password}
              onChangeText={(val) => {
                setPassword(val);
                clearFieldError('password');
              }}
              onBlur={() => validateSingleField('password')}
              placeholder={isRegister ? 'Mínimo 8 caracteres' : 'Ingresa tu contraseña'}
              secureTextEntry={!showPassword}
              autoCapitalize="none"
              autoComplete={isRegister ? 'new-password' : 'current-password'}
              maxLength={72}
              error={fieldErrors.password}
              rightElement={
                <TouchableOpacity
                  onPress={() => setShowPassword((prev) => !prev)}
                  style={styles.toggleBtn}
                >
                  <Text style={styles.toggleText}>{showPassword ? 'Ocultar' : 'Mostrar'}</Text>
                </TouchableOpacity>
              }
            />

            {isRegister ? (
              <>
                <PasswordChecklist password={password} />

                <Input
                  label="Confirmar contraseña"
                  required
                  value={confirmPassword}
                  onChangeText={(val) => {
                    setConfirmPassword(val);
                    clearFieldError('confirmPassword');
                  }}
                  onBlur={() => validateSingleField('confirmPassword')}
                  placeholder="Repite tu contraseña"
                  secureTextEntry={!showConfirm}
                  autoCapitalize="none"
                  autoComplete="new-password"
                  maxLength={72}
                  error={fieldErrors.confirmPassword}
                  rightElement={
                    <TouchableOpacity
                      onPress={() => setShowConfirm((prev) => !prev)}
                      style={styles.toggleBtn}
                    >
                      <Text style={styles.toggleText}>{showConfirm ? 'Ocultar' : 'Mostrar'}</Text>
                    </TouchableOpacity>
                  }
                />
              </>
            ) : null}

            <View style={styles.submitWrap}>
              <Button
                title={
                  submitting
                    ? isRegister
                      ? 'Creando cuenta...'
                      : 'Ingresando...'
                    : isRegister
                    ? 'Crear cuenta'
                    : 'Iniciar sesión'
                }
                disabled={submitting}
                onPress={handleSubmit}
              />
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: UI_COLORS.background,
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 18,
    paddingBottom: 32,
  },
  heroCard: {
    backgroundColor: UI_COLORS.primary,
    borderRadius: 24,
    padding: 20,
    marginBottom: 16,
    overflow: 'hidden',
    ...HERO_SHADOW,
  },
  orbMagenta: {
    position: 'absolute',
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: UI_COLORS.magenta,
    opacity: 0.28,
    top: -45,
    right: -25,
  },
  orbCyan: {
    position: 'absolute',
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: UI_COLORS.accent,
    opacity: 0.22,
    bottom: -40,
    left: -20,
  },
  heroPill: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    marginBottom: 10,
  },
  heroPillText: {
    fontSize: 11,
    fontWeight: '800',
    color: UI_COLORS.accentSoft,
    letterSpacing: 0.8,
  },
  heroTitle: {
    fontSize: 24,
    fontWeight: '900',
    color: UI_COLORS.surface,
    marginBottom: 6,
  },
  heroSubtitle: {
    fontSize: 13.5,
    lineHeight: 19,
    color: 'rgba(255, 255, 255, 0.9)',
    fontWeight: '600',
  },
  modeSwitch: {
    flexDirection: 'row',
    backgroundColor: UI_COLORS.surface,
    borderRadius: 16,
    padding: 4,
    marginBottom: 14,
    borderWidth: 1.5,
    borderColor: UI_COLORS.borderLight,
  },
  modeTab: {
    flex: 1,
    paddingVertical: 11,
    borderRadius: 12,
    alignItems: 'center',
  },
  modeTabActive: {
    backgroundColor: UI_COLORS.primaryVibrant,
  },
  modeTabText: {
    fontSize: 14,
    fontWeight: '800',
    color: UI_COLORS.textSubtle,
  },
  modeTabTextActive: {
    color: UI_COLORS.surface,
  },
  formCard: {
    backgroundColor: UI_COLORS.surface,
    borderRadius: 24,
    padding: 20,
    borderWidth: 1.5,
    borderColor: UI_COLORS.borderLight,
    ...CARD_SHADOW,
  },
  errorBanner: {
    backgroundColor: UI_COLORS.dangerSoft,
    borderWidth: 1.5,
    borderColor: UI_COLORS.dangerBorder,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginBottom: 14,
  },
  errorBannerText: {
    color: UI_COLORS.dangerDark,
    fontSize: 13,
    fontWeight: '700',
  },
  toggleBtn: {
    paddingHorizontal: 8,
    paddingVertical: 6,
  },
  toggleText: {
    fontSize: 12.5,
    fontWeight: '800',
    color: UI_COLORS.primaryVibrant,
  },
  checklist: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: -6,
    marginBottom: 14,
  },
  checkItem: {
    fontSize: 11.5,
    fontWeight: '700',
  },
  checkPassed: {
    color: UI_COLORS.successDark,
  },
  checkPending: {
    color: UI_COLORS.textSubtle,
  },
  submitWrap: {
    marginTop: 6,
  },
});
