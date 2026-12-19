import { getAnalytics, logEvent, logScreenView, setUserProperty } from '@react-native-firebase/analytics';

// Analytics is deliberately best-effort: a missing native Firebase setup or
// unavailable analytics service must never block a booking or navigation.
const safely = (operation: () => Promise<void>) => {
    try {
        void operation().catch(() => {});
    } catch {
        // Firebase may not be configured in a local native build.
    }
};

type AppEvent =
    | 'booking_created'
    | 'booking_cancelled'
    | 'driver_trip_accepted'
    | 'driver_trip_started'
    | 'driver_trip_completed'
    | 'login_completed'
    | 'signup_completed';

export const trackEvent = (event: AppEvent) => {
    safely(() => logEvent(getAnalytics(), event));
};

// Only route names are logged; route parameters can contain private data.
export const trackScreen = (name: string) => {
    safely(() => logScreenView(getAnalytics(), { screen_name: name, screen_class: name }));
};

export const trackRole = (role: string | undefined) => {
    const value = role === 'CUSTOMER' || role === 'DRIVER' ? role.toLowerCase() : null;
    safely(() => setUserProperty(getAnalytics(), 'app_role', value));
};
