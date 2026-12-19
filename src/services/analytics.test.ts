jest.mock('@react-native-firebase/analytics', () => ({
    getAnalytics: jest.fn(() => 'analytics'),
    logEvent: jest.fn(() => Promise.resolve()),
    logScreenView: jest.fn(() => Promise.resolve()),
    setUserProperty: jest.fn(() => Promise.resolve()),
}));

import { getAnalytics, logEvent, logScreenView, setUserProperty } from '@react-native-firebase/analytics';
import { trackEvent, trackRole, trackScreen } from './analytics';

describe('analytics', () => {
    beforeEach(() => jest.clearAllMocks());

    it('logs only the named event and screen', () => {
        trackEvent('booking_created');
        trackScreen('ShipmentDetails');
        expect(logEvent).toHaveBeenCalledWith('analytics', 'booking_created');
        expect(logScreenView).toHaveBeenCalledWith('analytics', { screen_name: 'ShipmentDetails', screen_class: 'ShipmentDetails' });
    });

    it('clears the role when a user signs out', () => {
        trackRole('DRIVER');
        trackRole(undefined);
        expect(setUserProperty).toHaveBeenNthCalledWith(1, 'analytics', 'app_role', 'driver');
        expect(setUserProperty).toHaveBeenNthCalledWith(2, 'analytics', 'app_role', null);
    });

    it('does not interrupt app actions if Firebase is unavailable', () => {
        (getAnalytics as jest.Mock).mockImplementationOnce(() => { throw new Error('not configured'); });
        expect(() => trackEvent('booking_created')).not.toThrow();
    });
});
