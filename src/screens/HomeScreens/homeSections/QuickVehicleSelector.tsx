import React from 'react';
import { View, Text, StyleSheet, Pressable, Image } from 'react-native';
import { ArrowUpRight, Grid2X2 } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import type { VehicleConfig } from '@features/settings/types';
import VehicleVisual from '@components/VehicleVisual';
import { HomeColors, HomeFonts, SPACING } from './theme';

interface Props {
    vehicles: VehicleConfig[];
    onSelect: (vehicle: VehicleConfig) => void;
    onViewAll: () => void;
    onBookParcels: () => void;
    colors: HomeColors;
    fonts: HomeFonts;
}

const QuickVehicleSelector: React.FC<Props> = ({ vehicles, onSelect, onViewAll, onBookParcels, colors, fonts }) => {
    const styles = React.useMemo(() => makeStyles(colors, fonts), [colors, fonts]);
    const { t } = useTranslation();
    if (!vehicles.length) return null;
    const priority = (name: string) => ({ van: 0, truck: 1, bike: 2 }[name.toLowerCase()] ?? 3);
    const featured = [...vehicles].sort((a, b) => priority(a.name) - priority(b.name));

    const renderVehicle = (vehicle: VehicleConfig, compact: boolean) => (
        <Pressable key={vehicle.id} style={[styles.card, compact ? styles.smallCard : styles.largeCard]} onPress={() => onSelect(vehicle)} accessibilityRole="button" accessibilityLabel={`${vehicle.name}, ${t('home.upToKg', { weight: vehicle.maxWeight })}`}>
            <View style={styles.cardText}>
                <Text style={styles.name} numberOfLines={1}>{vehicle.name}</Text>
                <Text style={styles.detail} numberOfLines={1}>{t('home.upToKg', { weight: vehicle.maxWeight })}</Text>
            </View>
            <VehicleVisual vehicle={vehicle} size={58} width="100%" height={compact ? 54 : 72} resizeMode="contain" iconSize={30} borderRadius={0} backgroundColor={colors.card} iconColor={colors.primary} />
        </Pressable>
    );

    return (
        <View style={styles.section}>
            <View style={styles.heading}>
                <Text style={styles.title}>{t('home.pickAndDropServices')}</Text>
                <Pressable onPress={onViewAll} hitSlop={10} accessibilityRole="button"><Text style={styles.viewAll}>{t('vehicleDetails.viewAll')}</Text></Pressable>
            </View>
            <View style={styles.row}>{featured.slice(0, 2).map(vehicle => renderVehicle(vehicle, false))}</View>
            <View style={styles.row}>
                {featured.slice(2, 3).map(vehicle => renderVehicle(vehicle, true))}
                <Pressable style={[styles.card, styles.smallCard, styles.parcelCard]} onPress={onBookParcels} accessibilityRole="button" accessibilityLabel={t('addOrder.categoryParcelTitle')}>
                    <View style={styles.cardText}>
                        <Text style={styles.name} numberOfLines={1}>{t('home.parcels')}</Text>
                        <Text style={styles.detail} numberOfLines={1}>{t('home.parcelsHint')}</Text>
                    </View>
                    <Image source={require('../../../../assets/images/home/category-package.png')} style={styles.parcelImage} resizeMode="contain" />
                </Pressable>
                <Pressable style={[styles.card, styles.smallCard, styles.moreCard]} onPress={onViewAll} accessibilityRole="button" accessibilityLabel={t('home.moreServices')}>
                    <Text style={styles.name}>{t('home.moreServices')}</Text>
                    <View style={styles.moreIcon}><Grid2X2 color={colors.primary} size={22} /><ArrowUpRight color={colors.primary} size={14} /></View>
                </Pressable>
            </View>
        </View>
    );
};

export default QuickVehicleSelector;

const makeStyles = (C: HomeColors, F: HomeFonts) => StyleSheet.create({
    section: { marginHorizontal: SPACING.xl, marginTop: SPACING.l, marginBottom: SPACING.xxl, padding: 12, backgroundColor: C.background, borderRadius: 20 },
    heading: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 12 },
    title: { flex: 1, fontSize: 16, fontFamily: F.SEMI_BOLD_PRIMARY, color: C.textPrimary },
    viewAll: { fontSize: 12, fontFamily: F.MEDIUM_PRIMARY, color: C.textSecondary },
    row: { flexDirection: 'row', gap: 8, marginBottom: 8 },
    card: { backgroundColor: C.card, borderRadius: 16, borderWidth: 1, borderColor: C.border, overflow: 'hidden', justifyContent: 'space-between' },
    largeCard: { flex: 1, minWidth: 0, minHeight: 146 },
    smallCard: { flex: 1, minWidth: 0, minHeight: 118 },
    cardText: { paddingTop: 12, paddingHorizontal: 12 },
    name: { color: C.textPrimary, fontFamily: F.SEMI_BOLD_PRIMARY, fontSize: 13 },
    detail: { color: C.textSecondary, fontFamily: F.PRIMARY, fontSize: 10, marginTop: 3 },
    moreCard: { padding: 12 },
    moreIcon: { flexDirection: 'row', alignItems: 'flex-end', gap: 3, paddingBottom: 8 },
    parcelCard: { position: 'relative' },
    parcelImage: { width: '80%', height: 61, alignSelf: 'flex-end', marginRight: -3, marginBottom: -3 },
});
