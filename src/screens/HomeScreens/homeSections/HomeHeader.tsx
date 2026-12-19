import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Pressable, TextInput, Platform, Animated } from 'react-native';
import { MapPin, Bell, Search, QrCode, MessageCircle, ChevronRight, RotateCw, Sun, Moon } from 'lucide-react-native';
import { useAppTheme } from '@theme/ThemeContext';
import { useTranslation } from 'react-i18next';
import { useAutoAddress } from '@location/useAutoAddress';
import PlacePicker from '@components/PlacePicker';
import type { ServiceArea } from '@features/settings/types';
import { HomeColors, HomeFonts, SPACING } from './theme';

interface Props {
    userName: string;
    notifCount: number;
    searchText: string;
    onSearchChange: (t: string) => void;
    onSubmitSearch: () => void;
    onOpenProfile: () => void;
    onOpenInbox: () => void;
    onOpenNotifications: () => void;
    onOpenQrScan: () => void;
    areas: ServiceArea[];
    colors: HomeColors;
    fonts: HomeFonts;
    fadeAnim: Animated.Value;
    headerScale: Animated.Value;
    bellShake: Animated.Value;
}

const HomeHeader: React.FC<Props> = ({ userName, notifCount, searchText, onSearchChange, onSubmitSearch, onOpenProfile, onOpenInbox, onOpenNotifications, onOpenQrScan, areas, colors: C, fonts: F, fadeAnim, headerScale }) => {
    const styles = React.useMemo(() => makeStyles(C, F), [C, F]);
    const { t } = useTranslation();
    const { isDark, toggleTheme } = useAppTheme();
    const { getAddress } = useAutoAddress();
    const [address, setAddress] = useState<string | null>(null);
    const [locating, setLocating] = useState(true);
    const [selectedArea, setSelectedArea] = useState<ServiceArea | null>(null);

    useEffect(() => {
        let active = true;
        const timeout = setTimeout(() => { if (active) setLocating(false); }, 12000);
        getAddress(addr => {
            if (!active) return;
            clearTimeout(timeout);
            setAddress(addr);
            setLocating(false);
        });
        return () => { active = false; clearTimeout(timeout); };
        // The address is requested once when the header mounts.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const hour = new Date().getHours();
    const greeting = t(hour < 12 ? 'home.goodMorning' : hour < 17 ? 'home.goodAfternoon' : 'home.goodEvening');
    return (
        <Animated.View style={[styles.header, { opacity: fadeAnim, transform: [{ scale: headerScale }] }]}>
            <View style={styles.topRow}>
                <Pressable onPress={onOpenProfile} style={styles.greeting} accessibilityRole="button" accessibilityLabel={t('tabs.profile')}>
                    <Text style={styles.name} numberOfLines={1}>{greeting}, {userName}</Text>
                    <Text style={styles.subtitle}>{t('home.heroTitle')}</Text>
                </Pressable>
                <Pressable style={styles.iconButton} onPress={onOpenNotifications} accessibilityRole="button" accessibilityLabel={t('tabs.notifications')}>
                    <Bell size={20} color={C.textPrimary} />
                    {notifCount > 0 && <View style={styles.badge} />}
                </Pressable>
            </View>
            <View style={styles.searchContainer}>
                <Search size={18} color={C.textSecondary} />
                <TextInput style={styles.searchInput} placeholder={t('home.searchPlaceholder')} placeholderTextColor={C.textSecondary} value={searchText} onChangeText={onSearchChange} onSubmitEditing={onSubmitSearch} returnKeyType="search" />
                <Pressable style={styles.qrButton} onPress={onOpenQrScan} accessibilityRole="button" accessibilityLabel="Scan QR code"><QrCode size={19} color={C.textPrimary} /></Pressable>
            </View>
            <View style={styles.bottomRow}>
                <View style={styles.locationContainer}>
                <PlacePicker label={t('home.tapToSetLocation')} value={selectedArea} areas={areas} onSelect={setSelectedArea} renderTrigger={({ open }) => (
                    <Pressable style={styles.location} onPress={open}>
                        {locating ? <RotateCw size={15} color={C.primary} /> : <MapPin size={15} color={C.primary} />}
                        <Text style={styles.locationText} numberOfLines={1}>{selectedArea ? `${selectedArea.name}, ${selectedArea.city}` : locating ? t('home.findingLocation') : address ?? t('home.tapToSetLocation')}</Text>
                        <ChevronRight size={15} color={C.textSecondary} />
                    </Pressable>
                )} />
                </View>
                <Pressable style={styles.smallButton} onPress={onOpenInbox} accessibilityRole="button" accessibilityLabel="Messages"><MessageCircle size={19} color={C.textPrimary} /></Pressable>
                <Pressable style={styles.smallButton} onPress={toggleTheme} accessibilityRole="button" accessibilityLabel={isDark ? 'Switch to light theme' : 'Switch to dark theme'}>{isDark ? <Sun size={19} color={C.textPrimary} /> : <Moon size={19} color={C.textPrimary} />}</Pressable>
            </View>
        </Animated.View>
    );
};

export default HomeHeader;

const makeStyles = (C: HomeColors, F: HomeFonts) => StyleSheet.create({
    header: { backgroundColor: C.card, paddingHorizontal: SPACING.xl, paddingTop: Platform.OS === 'ios' ? 60 : 42, paddingBottom: 18 },
    topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, marginBottom: 18 },
    greeting: { flex: 1 },
    name: { color: C.textPrimary, fontFamily: F.SEMI_BOLD_PRIMARY, fontSize: 21 },
    subtitle: { color: C.textSecondary, fontFamily: F.PRIMARY, fontSize: 16, marginTop: 2 },
    iconButton: { width: 44, height: 44, borderRadius: 14, borderWidth: 1, borderColor: C.border, alignItems: 'center', justifyContent: 'center', backgroundColor: C.card },
    badge: { position: 'absolute', right: 9, top: 8, width: 8, height: 8, borderRadius: 4, backgroundColor: C.primary },
    searchContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: C.background, borderRadius: 14, paddingLeft: 14, paddingRight: 5, height: 50 },
    searchInput: { flex: 1, marginLeft: 10, fontSize: 14, fontFamily: F.PRIMARY, color: C.textPrimary },
    qrButton: { width: 40, height: 40, borderRadius: 11, backgroundColor: C.card, alignItems: 'center', justifyContent: 'center' },
    bottomRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 14 },
    locationContainer: { flex: 1, minWidth: 0 },
    location: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 5, minWidth: 0 },
    locationText: { flexShrink: 1, color: C.textSecondary, fontSize: 12, fontFamily: F.PRIMARY },
    smallButton: { width: 36, height: 36, borderRadius: 11, alignItems: 'center', justifyContent: 'center', backgroundColor: C.background },
});
