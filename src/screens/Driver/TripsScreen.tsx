
















import React, { useCallback, useState } from 'react';
import { View, Text, StyleSheet, Pressable, FlatList, ActivityIndicator } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { MessageCircle, Package } from 'lucide-react-native';
import { Images } from '@assets/images';
import { useMyShipmentsAsDriver } from '@features/shipments/hooks';
import { AsyncState } from '@components/AsyncState';
import type { Shipment, ShipmentStatus } from '@shipment/types';
import { useTranslation } from 'react-i18next';
import FONTS from '@utils/fonts';
import { acceptShipment, getDriverReturnLoads, getTripSheetPdfBase64, type ReturnLoadSuggestion } from '@features/shipments/api/shipments.api';
import { showToast } from '@ui/alert/toastStore';
import Share from 'react-native-share';

const makeStatusLabel = (
  t: (key: string) => string,
): Record<ShipmentStatus, string> => ({
  scheduled: t('status.scheduled'),
  searching: t('status.searching'),
  accepted: t('status.accepted'),
  in_transit: t('status.inTransit'),
  delivered: t('status.delivered'),
  cancelled: t('status.cancelled'),
  failed: t('status.failed'),
});

const STATUS_COLOR: Record<ShipmentStatus, string> = {
  scheduled: '#8B5CF6',
  searching: '#9CA3AF',
  accepted: '#2563EB',
  in_transit: '#F59E0B',
  delivered: '#10B981',
  cancelled: '#DC2626',
  failed: '#991B1B',
};

const TripRow = ({
  shipment,
  onChat,
  onAccepted,
}: {
  shipment: Shipment;
  onChat: (id: string) => void;
  onAccepted: () => void;
}) => {
  const navigation = useNavigation();
  const { t } = useTranslation();
  const STATUS_LABEL = React.useMemo(() => makeStatusLabel(t), [t]);
  const isActive =
    shipment.status === 'accepted' || shipment.status === 'in_transit';
  const [returnLoads, setReturnLoads] = useState<ReturnLoadSuggestion[] | null>(null);
  const [loadingReturn, setLoadingReturn] = useState(false);
  const [acceptingId, setAcceptingId] = useState<string | null>(null);

  const findReturnLoads = async () => {
    setLoadingReturn(true);
    try { setReturnLoads(await getDriverReturnLoads(shipment.id)); }
    catch { showToast('Could not load return loads', 'error'); }
    finally { setLoadingReturn(false); }
  };

  const takeReturnLoad = async (id: string) => {
    setAcceptingId(id);
    try {
      await acceptShipment(id);
      showToast(t('trips.returnLoadAccepted'), 'success');
      setReturnLoads(null);
      onAccepted();
    } catch { showToast(t('trips.returnLoadUnavailable'), 'error'); await findReturnLoads(); }
    finally { setAcceptingId(null); }
  };

  return (
    <Pressable
      style={styles.row}
      onPress={() =>
        (navigation as any).navigate('ShipmentDetailsScreen', {
          id: shipment.id,
        })
      }
    >
      <View style={styles.rowTop}>
        <Text style={styles.trackingId}>{shipment.trackingId}</Text>
        <View
          style={[
            styles.statusPill,
            { backgroundColor: `${STATUS_COLOR[shipment.status]}22` },
          ]}
        >
          <Text
            style={[
              styles.statusText,
              { color: STATUS_COLOR[shipment.status] },
            ]}
          >
            {STATUS_LABEL[shipment.status]}
          </Text>
        </View>
      </View>
      <Text style={styles.route} numberOfLines={1}>
        {shipment.from} → {shipment.to}
      </Text>
      <View style={styles.rowBottom}>
        <Text style={styles.price}>₹{shipment.price}</Text>
        {isActive && (
          <Pressable style={styles.chatBtn} onPress={() => onChat(shipment.id)}>
            <MessageCircle color="#2563EB" size={16} />
            <Text style={styles.chatBtnText}>
              {t('trips.chatWithCustomer')}
            </Text>
          </Pressable>
        )}
      </View>
      <Pressable style={styles.returnButton} onPress={async event => {
        event.stopPropagation();
        try {
          const base64 = await getTripSheetPdfBase64(shipment.id);
          await Share.open({ url: `data:application/pdf;base64,${base64}`, type: 'application/pdf', filename: `Trip-Sheet-${shipment.trackingId}`, failOnCancel: false });
        } catch { showToast('Could not open trip sheet', 'error'); }
      }}>
        <Text style={styles.returnButtonText}>{t('trips.tripSheet')}</Text>
      </Pressable>
      {shipment.status === 'delivered' && (
        <Pressable style={styles.returnButton} onPress={event => { event.stopPropagation(); void findReturnLoads(); }} disabled={loadingReturn}>
          {loadingReturn ? <ActivityIndicator size="small" color="#D95C14" /> : <Text style={styles.returnButtonText}>{t('trips.findReturnLoads')}</Text>}
        </Pressable>
      )}
      {returnLoads && (
        <View style={styles.returnList}>
          {returnLoads.length === 0 ? <Text style={styles.route}>{t('trips.noReturnLoads')}</Text> : returnLoads.map(load => (
            <Pressable key={load.id} style={styles.returnItem} onPress={event => { event.stopPropagation(); void takeReturnLoad(load.id); }} disabled={acceptingId !== null}>
              <View><Text style={styles.trackingId}>{load.from} → {load.to}</Text><Text style={styles.route}>{t('trips.returnLoadDistance', { distance: load.pickupDistanceKm, weight: load.weightKg })}</Text></View>
              {acceptingId === load.id ? <ActivityIndicator size="small" color="#D95C14" /> : <Text style={styles.returnButtonText}>{t('trips.acceptReturnLoad')}</Text>}
            </Pressable>
          ))}
        </View>
      )}
    </Pressable>
  );
};

const TripsScreen = () => {
  const navigation = useNavigation();
  const { t } = useTranslation();
  const {
    data: shipments,
    isLoading,
    error,
    refetch,
  } = useMyShipmentsAsDriver();

  const onChat = useCallback(
    (shipmentId: string) =>
      (navigation as any).navigate('ShipmentChat', { shipmentId }),
    [navigation],
  );

  const renderItem = useCallback(
    ({ item }: { item: Shipment }) => (
      <TripRow shipment={item} onChat={onChat} onAccepted={() => { void refetch(); }} />
    ),
    [onChat, refetch],
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={{ width: 24 }} />
        <Text style={styles.headerTitle}>{t('trips.yourTrips')}</Text>
        <View style={{ width: 24 }} />
      </View>

      <AsyncState
        isLoading={isLoading}
        error={error}
        onRetry={refetch}
        isEmpty={!shipments?.length}
        emptyVariant="trip"
        emptyTitle={t('trips.noTripsYet')}
        emptyMessage={t('trips.acceptedShowHere')}
        emptyIllustration={Images.illustrations.driverNoDeliveries}
      >
        <FlatList
          showsVerticalScrollIndicator={false}
          data={shipments ?? []}
          keyExtractor={item => item.id}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
          ListEmptyComponent={
            <View style={styles.emptyIcon}>
              <Package color="#D1D5DB" size={40} />
            </View>
          }
        />
      </AsyncState>
    </View>
  );
};

export default TripsScreen;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F7F7F7' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    backgroundColor: '#FFF',
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#EEE',
  },
  headerTitle: { fontSize: 16, fontFamily: FONTS.BOLD_PRIMARY },
  list: { padding: 12, gap: 10 },
  emptyIcon: { alignItems: 'center', paddingTop: 40 },
  row: {
    backgroundColor: '#FFF',
    borderRadius: 14,
    padding: 14,
    gap: 6,
  },
  rowTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  trackingId: {
    fontSize: 14,
    fontFamily: FONTS.BOLD_PRIMARY,
    color: '#111827',
  },
  statusPill: { paddingHorizontal: 10, paddingVertical: 3, borderRadius: 10 },
  statusText: { fontSize: 11, fontFamily: FONTS.BOLD_PRIMARY },
  route: { fontSize: 12, fontFamily: FONTS.PRIMARY, color: '#6B7280' },
  rowBottom: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  price: { fontSize: 15, fontFamily: FONTS.BOLD_PRIMARY, color: '#111827' },
  chatBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
  },
  chatBtnText: {
    fontSize: 12,
    fontFamily: FONTS.BOLD_PRIMARY,
    color: '#2563EB',
  },
  returnButton: { paddingVertical: 10, alignItems: 'center', borderTopWidth: StyleSheet.hairlineWidth, borderColor: '#E5E7EB' },
  returnButtonText: { fontSize: 12, fontFamily: FONTS.BOLD_PRIMARY, color: '#D95C14' },
  returnList: { gap: 6 },
  returnItem: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 8, borderTopWidth: StyleSheet.hairlineWidth, borderColor: '#E5E7EB' },
});
