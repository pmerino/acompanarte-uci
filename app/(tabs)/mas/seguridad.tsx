import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Stack } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { MaterialIcons } from '@expo/vector-icons';
import { ScreenContainer } from '@/components/layout/ScreenContainer';
import { SectionHeader } from '@/components/layout/SectionHeader';
import { Typography } from '@/components/ui/Typography';
import { Accordion } from '@/components/ui/Accordion';
import { colors } from '@/constants/colors';
import { spacing, borderRadius } from '@/constants/spacing';

interface SafetyGroup {
  id: string;
  title: string;
  items: string[];
}

export default function SeguridadScreen() {
  const { t } = useTranslation('safety');

  const groups = t('groups', { returnObjects: true }) as SafetyGroup[];

  return (
    <>
      <Stack.Screen options={{ title: t('title') }} />
      <ScreenContainer>
        <SectionHeader title={t('title')} subtitle={t('subtitle')} />
        <View style={styles.intro}>
          <Typography variant="body" color={colors.textSecondary}>
            {t('intro')}
          </Typography>
        </View>
        {Array.isArray(groups) &&
          groups.map((group) => (
            <View key={group.id} style={styles.group}>
              <Accordion title={group.title} defaultOpen>
                {group.items.map((item, index) => (
                  <View key={index} style={styles.item}>
                    <MaterialIcons
                      name="check-circle"
                      size={20}
                      color={colors.sage}
                      style={styles.itemIcon}
                    />
                    <Typography
                      variant="body"
                      color={colors.textSecondary}
                      style={styles.itemText}
                    >
                      {item}
                    </Typography>
                  </View>
                ))}
              </Accordion>
            </View>
          ))}
      </ScreenContainer>
    </>
  );
}

const styles = StyleSheet.create({
  intro: {
    backgroundColor: colors.sageLight,
    borderRadius: borderRadius.md,
    padding: spacing.lg,
    marginBottom: spacing.base,
  },
  group: {
    marginBottom: spacing.xs,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: spacing.md,
  },
  itemIcon: {
    marginTop: 2,
    marginRight: spacing.sm,
  },
  itemText: {
    flex: 1,
  },
});
