import React, { useState } from 'react';
import { View, Pressable, TextInput, StyleSheet } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import Constants from 'expo-constants';
import { MaterialIcons } from '@expo/vector-icons';
import { ScreenContainer } from '@/components/layout/ScreenContainer';
import { SectionHeader } from '@/components/layout/SectionHeader';
import { Typography } from '@/components/ui/Typography';
import { colors } from '@/constants/colors';
import { spacing, borderRadius } from '@/constants/spacing';
import { textStyles } from '@/constants/typography';
import { FEEDBACK_ENDPOINT, FEEDBACK_KEY } from '@/config/feedback';
import {
  ROLES,
  CLARITY,
  SECTIONS,
  COMMENT_MAX,
  canSubmit,
  buildPayload,
  type FeedbackAnswers,
} from '@/features/feedback/payload';
import { submitFeedback } from '@/features/feedback/submit';
import { markFeedbackSent } from '@/features/feedback/sentFlag';

const STARS = [1, 2, 3, 4, 5];

const emptyAnswers: FeedbackAnswers = {
  role: null,
  usefulness: null,
  clarity: null,
  bestSection: null,
  comment: '',
};

interface ChoiceGroupProps<T extends string> {
  label: string;
  options: readonly T[];
  value: T | null;
  optionLabel: (option: T) => string;
  onChange: (value: T | null) => void;
}

/** Single choice; pressing the selected option again clears it. */
function ChoiceGroup<T extends string>({
  label,
  options,
  value,
  optionLabel,
  onChange,
}: ChoiceGroupProps<T>) {
  return (
    <View style={styles.question} role="radiogroup" aria-label={label}>
      <Typography variant="bodyMedium" style={styles.label}>
        {label}
      </Typography>
      <View style={styles.chips}>
        {options.map((option) => {
          const selected = option === value;
          return (
            <Pressable
              key={option}
              onPress={() => onChange(selected ? null : option)}
              style={[styles.chip, selected && styles.chipSelected]}
              role="radio"
              aria-checked={selected}
            >
              <Typography
                variant="small"
                color={selected ? colors.textInverse : colors.textPrimary}
              >
                {optionLabel(option)}
              </Typography>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

export default function OpinionScreen() {
  const { t, i18n } = useTranslation('feedback');
  const router = useRouter();
  const [answers, setAnswers] = useState<FeedbackAnswers>(emptyAnswers);
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent'>('idle');
  const [error, setError] = useState<'network' | 'server' | null>(null);

  const set = (patch: Partial<FeedbackAnswers>) => setAnswers((a) => ({ ...a, ...patch }));
  const sendDisabled = !canSubmit(answers) || status === 'sending';

  const send = async () => {
    if (sendDisabled) return;
    setStatus('sending');
    setError(null);
    const payload = buildPayload(
      answers,
      i18n.language,
      Constants.expoConfig?.version ?? 'unknown'
    );
    const result = await submitFeedback(payload, {
      endpoint: FEEDBACK_ENDPOINT,
      key: FEEDBACK_KEY,
    });
    if (result.ok) {
      await markFeedbackSent();
      setStatus('sent');
    } else {
      setError(result.reason);
      setStatus('idle');
    }
  };

  if (status === 'sent') {
    return (
      <>
        <Stack.Screen options={{ title: t('title') }} />
        <ScreenContainer>
          <View style={styles.thanks} role="status">
            <View style={styles.thanksIcon}>
              <MaterialIcons name="favorite" size={36} color={colors.primary} />
            </View>
            <Typography variant="h2" align="center">
              {t('thanksTitle')}
            </Typography>
            <Typography
              variant="body"
              color={colors.textSecondary}
              align="center"
              style={styles.thanksBody}
            >
              {t('thanksBody')}
            </Typography>
            <Pressable
              onPress={() => router.navigate('/(tabs)' as any)}
              style={styles.thanksHome}
              role="button"
            >
              <Typography variant="bodyMedium" color={colors.textInverse}>
                {t('thanksHome')}
              </Typography>
            </Pressable>
          </View>
        </ScreenContainer>
      </>
    );
  }

  return (
    <>
      <Stack.Screen options={{ title: t('title') }} />
      <ScreenContainer>
        <SectionHeader title={t('title')} subtitle={t('subtitle')} />

        <ChoiceGroup
          label={t('q1.label')}
          options={ROLES}
          value={answers.role}
          optionLabel={(o) => t(`q1.options.${o}`)}
          onChange={(role) => set({ role })}
        />

        <View style={styles.question}>
          <Typography variant="bodyMedium" style={styles.label}>
            {t('q2.label')}
          </Typography>
          <View style={styles.stars} role="radiogroup" aria-label={t('q2.label')}>
            {STARS.map((n) => {
              const filled = answers.usefulness !== null && n <= answers.usefulness;
              return (
                <Pressable
                  key={n}
                  onPress={() => set({ usefulness: n })}
                  style={styles.star}
                  role="radio"
                  aria-label={t('q2.star', { count: n })}
                  aria-checked={answers.usefulness === n}
                >
                  <MaterialIcons
                    name={filled ? 'star' : 'star-border'}
                    size={40}
                    color={filled ? colors.peachDark : colors.textTertiary}
                  />
                </Pressable>
              );
            })}
          </View>
          <View style={styles.starLegend}>
            <Typography variant="caption" color={colors.textSecondary}>
              {t('q2.low')}
            </Typography>
            <Typography variant="caption" color={colors.textSecondary}>
              {t('q2.high')}
            </Typography>
          </View>
        </View>

        <ChoiceGroup
          label={t('q3.label')}
          options={CLARITY}
          value={answers.clarity}
          optionLabel={(o) => t(`q3.options.${o}`)}
          onChange={(clarity) => set({ clarity })}
        />

        <ChoiceGroup
          label={t('q4.label')}
          options={SECTIONS}
          value={answers.bestSection}
          optionLabel={(o) => t(`q4.options.${o}`)}
          onChange={(bestSection) => set({ bestSection })}
        />

        <View style={styles.question}>
          <View style={styles.labelRow}>
            <Typography variant="bodyMedium" style={styles.labelFlex}>
              {t('q5.label')}
            </Typography>
            <Typography variant="caption" color={colors.textSecondary}>
              {t('q5.optional')}
            </Typography>
          </View>
          <TextInput
            value={answers.comment}
            onChangeText={(comment) => set({ comment })}
            placeholder={t('q5.placeholder')}
            placeholderTextColor={colors.textTertiary}
            accessibilityLabel={t('q5.label')}
            maxLength={COMMENT_MAX}
            multiline
            style={styles.input}
          />
          <Typography
            variant="caption"
            color={colors.textSecondary}
            align="right"
            style={styles.counter}
          >
            {t('q5.counter', { count: answers.comment.length })}
          </Typography>
          <View style={styles.notice}>
            <MaterialIcons
              name="info-outline"
              size={20}
              color={colors.primaryDark}
              style={styles.noticeIcon}
            />
            <Typography variant="small" color={colors.textPrimary} style={styles.labelFlex}>
              {t('notice')}
            </Typography>
          </View>
        </View>

        {error && (
          <View style={styles.error} role="alert">
            <Typography variant="small" color={colors.textPrimary}>
              {t(error === 'network' ? 'errorNetwork' : 'errorServer')}
            </Typography>
          </View>
        )}

        <Pressable
          onPress={send}
          disabled={sendDisabled}
          style={[styles.send, sendDisabled && styles.sendDisabled]}
          role="button"
        >
          <Typography variant="bodyMedium" color={colors.textInverse}>
            {t(status === 'sending' ? 'sending' : 'send')}
          </Typography>
        </Pressable>
        <Typography
          variant="caption"
          color={colors.textSecondary}
          align="center"
          style={styles.required}
        >
          {t('required')}
        </Typography>
      </ScreenContainer>
    </>
  );
}

const styles = StyleSheet.create({
  question: {
    marginBottom: spacing.xl,
  },
  label: {
    marginBottom: spacing.sm,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  labelFlex: {
    flex: 1,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  chip: {
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: spacing.base,
    borderRadius: borderRadius.full,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  chipSelected: {
    backgroundColor: colors.primaryDark,
    borderColor: colors.primaryDark,
  },
  stars: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  star: {
    width: 56,
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
  },
  starLegend: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.sm,
  },
  input: {
    ...textStyles.body,
    color: colors.textPrimary,
    minHeight: 112,
    textAlignVertical: 'top',
    padding: spacing.md,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  counter: {
    marginTop: spacing.xs,
  },
  notice: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginTop: spacing.sm,
    padding: spacing.md,
    borderRadius: borderRadius.md,
    backgroundColor: colors.primaryLight,
  },
  noticeIcon: {
    marginRight: spacing.sm,
  },
  error: {
    marginBottom: spacing.md,
    padding: spacing.md,
    borderRadius: borderRadius.md,
    borderLeftWidth: 4,
    borderLeftColor: colors.error,
    backgroundColor: '#FCE8E4',
  },
  send: {
    minHeight: 52,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: borderRadius.md,
    backgroundColor: colors.primaryDark,
  },
  sendDisabled: {
    backgroundColor: colors.textTertiary,
  },
  required: {
    marginTop: spacing.sm,
  },
  thanks: {
    alignItems: 'center',
    paddingVertical: spacing['3xl'],
  },
  thanksIcon: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.base,
  },
  thanksBody: {
    marginTop: spacing.sm,
  },
  thanksHome: {
    minHeight: 52,
    alignSelf: 'stretch',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.xl,
    borderRadius: borderRadius.md,
    backgroundColor: colors.primaryDark,
  },
});
