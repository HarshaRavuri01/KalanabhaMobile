import React from 'react';
import { Switch, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useMyShipmentsAsDriver } from '@features/shipments/hooks';

export const TripExpenseSelector = ({ selectedId, onChange }: { selectedId?: string; onChange: (id?: string) => void }) => {
    const { t } = useTranslation();
    const { data } = useMyShipmentsAsDriver();
    const active = data?.find(item => item.status === 'accepted' || item.status === 'in_transit');
    React.useEffect(() => {
        if (selectedId && data && selectedId !== active?.id) onChange(undefined);
    }, [selectedId, active?.id, data, onChange]);
    if (!active) return null;
    return (
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <Text style={{ flex: 1 }}>{t('fuelStations.attachToTrip', { defaultValue: 'Charge to current trip {{id}}', id: active.trackingId })}</Text>
            <Switch value={selectedId === active.id} onValueChange={value => onChange(value ? active.id : undefined)} />
        </View>
    );
};
