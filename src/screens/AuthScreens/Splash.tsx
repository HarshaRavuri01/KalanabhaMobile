import React, { useEffect, useMemo } from 'react';
import { View, Text, StyleSheet, StatusBar, Dimensions, Image } from 'react-native';
import Animated, {
    useSharedValue,
    useAnimatedStyle,
    withTiming,
    withSpring,
    withDelay,
    Easing,
} from 'react-native-reanimated';
import { Package, Zap, ShieldCheck } from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';
import { useAppTheme } from '@theme/ThemeContext';
import { useTranslation } from 'react-i18next';
import { getStoredLanguage } from '@services/storage';
import { checkAppVersion } from '../../features/app-version/api';
import { initializeSslPinning } from 'react-native-ssl-public-key-pinning';
import { SSL_PIN_DOMAIN, SSL_PINS, SSL_PIN_EXPIRATION_DATE } from '@config/sslPins';

const { width } = Dimensions.get('window');
type Nav = NativeStackNavigationProp<RootStackParamList, 'Splash'>;






const FEATURES = [
    { icon: Package, label: 'Move Anything' },
    { icon: Zap, label: 'Real-time Tracking' },
    { icon: ShieldCheck, label: 'Secure & Reliable' },
];

const Splash = () => {
    const navigation = useNavigation<Nav>();
    const { colors, fonts, fontSize, spacing, radius, isDark } = useAppTheme();
    const { t } = useTranslation();
    const styles = useMemo(() => makeStyles(colors, fonts, fontSize, spacing, radius, width), [colors, fonts, fontSize, spacing, radius]);

    const logoScale = useSharedValue(0.7);
    const logoOpacity = useSharedValue(0);
    const wordmarkOpacity = useSharedValue(0);
    const wordmarkY = useSharedValue(16);
    const progress = useSharedValue(0);

    useEffect(() => {
        logoOpacity.value = withTiming(1, { duration: 400 });
        logoScale.value = withSpring(1, { damping: 9, mass: 0.6 });
        wordmarkOpacity.value = withDelay(200, withTiming(1, { duration: 400 }));
        wordmarkY.value = withDelay(200, withSpring(0, { damping: 12 }));
        progress.value = withTiming(1, { duration: 1600, easing: Easing.out(Easing.cubic) });

        
        
        
        const nextRoute = getStoredLanguage() === null ? 'LanguageSelect' : 'OnBoarding';
        const timer = setTimeout(() => {
            checkAppVersion().then(async (info) => {
                // __DEV__ builds hit a plain-HTTP localhost API (see
                // config/env.ts) — pinning a cert that doesn't exist there
                // would break every local dev run, so this only ever runs
                // in release builds. A missing/failed version-check (info
                // null) also skips pinning for this launch rather than
                // risking a bad init — same fail-open posture as the rest
                // of this check already has for offline/API-down cases.
                if (!__DEV__ && info?.sslPinningEnabled !== false) {
                    try {
                        await initializeSslPinning({
                            [SSL_PIN_DOMAIN]: {
                                includeSubdomains: false,
                                publicKeyHashes: SSL_PINS,
                                expirationDate: SSL_PIN_EXPIRATION_DATE,
                            },
                        });
                    } catch (error) {
                        console.warn('[splash] SSL pinning init failed', error);
                    }
                }

                if (info?.forceUpdate) {
                    navigation.replace('ForceUpdate', { apkUrl: info.apkUrl });
                } else {
                    navigation.replace(nextRoute);
                }
            });
        }, 1700);
        return () => clearTimeout(timer);
    }, []);

    const logoStyle = useAnimatedStyle(() => ({
        opacity: logoOpacity.value,
        transform: [{ scale: logoScale.value }],
    }));

    const wordmarkStyle = useAnimatedStyle(() => ({
        opacity: wordmarkOpacity.value,
        transform: [{ translateY: wordmarkY.value }],
    }));

    const progressStyle = useAnimatedStyle(() => ({
        width: `${progress.value * 100}%`,
    }));

    return (
        <View style={styles.root}>
            <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} backgroundColor={colors.BACKGROUND} />

            <View style={styles.center}>
                <Animated.View style={[styles.logoCard, logoStyle]}>
                    <Image
                        source={require('../../../assets/images/home/splash-lockup.jpg')}
                        style={styles.logoImage}
                        resizeMode="contain"
                    />
                </Animated.View>

                <Animated.View style={wordmarkStyle}>
                    <Text style={styles.tagline}>{t('splash.tagline')}</Text>
                </Animated.View>
            </View>

            <View style={styles.featureRow}>
                {FEATURES.map((f) => {
                    const Icon = f.icon;
                    return (
                        <View key={f.label} style={styles.featurePill}>
                            <Icon color={colors.PRIMARY} size={14} />
                            <Text style={styles.featureText}>{f.label}</Text>
                        </View>
                    );
                })}
            </View>

            <View style={styles.progressTrack}>
                <Animated.View style={[styles.progressFill, progressStyle]} />
            </View>
        </View>
    );
};

export default Splash;



const makeStyles = (
    colors: ReturnType<typeof useAppTheme>['colors'],
    fonts: ReturnType<typeof useAppTheme>['fonts'],
    fontSize: ReturnType<typeof useAppTheme>['fontSize'],
    spacing: ReturnType<typeof useAppTheme>['spacing'],
    radius: ReturnType<typeof useAppTheme>['radius'],
    width: number,
) => StyleSheet.create({
    root: {
        flex: 1,
        backgroundColor: colors.BACKGROUND,
        alignItems: 'center',
        justifyContent: 'center',
    },
    center: {
        alignItems: 'center',
        gap: spacing.lg,
    },
    logoCard: {
        width: width * 0.62,
        maxWidth: 280,
        aspectRatio: 900 / 422,
        borderRadius: radius.lg + 8,
        backgroundColor: '#fff',
        alignItems: 'center',
        justifyContent: 'center',
        padding: spacing.md,
        shadowColor: colors.PRIMARY,
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.18,
        shadowRadius: 16,
        elevation: 8,
    },
    logoImage: {
        width: '100%',
        height: '100%',
    },
    tagline: {
        fontFamily: fonts.MEDIUM_PRIMARY,
        fontSize: fontSize.md,
        color: colors.TEXT_SECONDARY,
        textAlign: 'center',
        marginTop: 2,
    },
    featureRow: {
        position: 'absolute',
        bottom: 96,
        flexDirection: 'row',
        gap: spacing.sm,
        flexWrap: 'wrap',
        justifyContent: 'center',
        paddingHorizontal: spacing.xl,
    },
    featurePill: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        backgroundColor: colors.SURFACE,
        borderWidth: 1,
        borderColor: colors.BORDER,
        borderRadius: 999,
        paddingHorizontal: spacing.md,
        paddingVertical: 6,
    },
    featureText: {
        fontFamily: fonts.MEDIUM_PRIMARY,
        fontSize: fontSize.xs,
        color: colors.TEXT_PRIMARY,
    },
    progressTrack: {
        position: 'absolute',
        bottom: 56,
        width: width * 0.4,
        height: 3,
        backgroundColor: colors.BORDER,
        borderRadius: 2,
        overflow: 'hidden',
    },
    progressFill: {
        height: '100%',
        backgroundColor: colors.PRIMARY,
    },
});
