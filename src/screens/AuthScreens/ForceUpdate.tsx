import React, { useMemo } from 'react';
import { View, Text, StyleSheet, Linking } from 'react-native';
import { CloudDownload } from 'lucide-react-native';
import { useRoute, type RouteProp } from '@react-navigation/native';
import { useAppTheme } from '@theme/ThemeContext';
import { RootStackParamList } from '../navigation/types';

type ForceUpdateRoute = RouteProp<RootStackParamList, 'ForceUpdate'>;

// Terminal screen — intentionally has no way back into the app (no header
// back button, nothing in RootStackParamList routes here except Splash
// via navigation.replace, not .push). A build below
// app_min_supported_version_code can't be allowed to keep running against
// a backend/API shape it may no longer be compatible with.
const ForceUpdate = () => {
    const { colors, fonts, fontSize, spacing, radius } = useAppTheme();
    const styles = useMemo(() => makeStyles(colors, fonts, fontSize, spacing, radius), [colors, fonts, fontSize, spacing, radius]);
    const { params } = useRoute<ForceUpdateRoute>();

    const handleUpdate = () => {
        Linking.openURL(params.apkUrl).catch(() => undefined);
    };

    return (
        <View style={styles.root}>
            <View style={styles.iconWrap}>
                <CloudDownload color={colors.PRIMARY} size={40} strokeWidth={1.75} />
            </View>
            <Text style={styles.title}>Update required</Text>
            <Text style={styles.body}>
                This version of Kalanabha is no longer supported. Please download the
                latest version to keep using the app.
            </Text>
            <Text style={styles.button} onPress={handleUpdate} accessibilityRole="button">
                Download latest version
            </Text>
        </View>
    );
};

export default ForceUpdate;

const makeStyles = (
    colors: ReturnType<typeof useAppTheme>['colors'],
    fonts: ReturnType<typeof useAppTheme>['fonts'],
    fontSize: ReturnType<typeof useAppTheme>['fontSize'],
    spacing: ReturnType<typeof useAppTheme>['spacing'],
    radius: ReturnType<typeof useAppTheme>['radius'],
) => StyleSheet.create({
    root: {
        flex: 1,
        backgroundColor: colors.BACKGROUND,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: spacing.xl,
    },
    iconWrap: {
        width: 76,
        height: 76,
        borderRadius: 38,
        backgroundColor: colors.PRIMARY_LIGHT ?? colors.SURFACE,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: spacing.lg,
    },
    title: {
        fontFamily: fonts.BOLD_PRIMARY,
        fontSize: fontSize.xl,
        color: colors.TEXT_PRIMARY,
        marginBottom: spacing.sm,
    },
    body: {
        fontFamily: fonts.MEDIUM_PRIMARY,
        fontSize: fontSize.md,
        color: colors.TEXT_SECONDARY,
        textAlign: 'center',
        marginBottom: spacing.xl,
        lineHeight: 22,
    },
    button: {
        fontFamily: fonts.BOLD_PRIMARY,
        fontSize: fontSize.md,
        color: '#fff',
        backgroundColor: colors.PRIMARY,
        paddingVertical: spacing.md,
        paddingHorizontal: spacing.xl,
        borderRadius: radius.lg,
        overflow: 'hidden',
    },
});
