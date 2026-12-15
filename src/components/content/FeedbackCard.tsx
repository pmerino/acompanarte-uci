import React from 'react';
import { View, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { MaterialIcons } from '@expo/vector-icons';
import { Card } from '@/components/ui/Card';
import { Typography } from '@/components/ui/Typography';
import { colors } from '@/constants/colors';
import { spacing } from '@/constants/spacing';

export function FeedbackCard() {
  const { t } = useTranslation('feedback');
  const router = useRouter();

  return (
    <Card
      borderLeftColor={colors.category.feedback}
      onPress={() => router.push('/(tabs)/mas/opinion' as any, { withAnchor: true })}
    >
      <Typography variant="bodyMedium">{t('card.title')}</Typography>
      <Typography variant="small" color={colors.textSecondary} style={styles.body}>
        {t('card.body')}
      </Typography>
      <View style={styles.cta}>
        <Typography variant="smallMedium" color={colors.primaryDark}>
          {t('card.cta')}
        </Typography>
        <MaterialIcons name="chevron-right" size={20} color={colors.primaryDark} />
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  body: {
    marginTop: 2,
  },
  cta: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.sm,
  },
});
