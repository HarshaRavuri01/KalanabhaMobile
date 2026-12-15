import { apiClient } from '../../api/client';
import { ANDROID_VERSION_CODE } from '@config/appVersion';
import type { ApiSuccessResponse } from '../../api/types';

export interface AppVersionInfo {
    latestVersionCode: number;
    minSupportedVersionCode: number;
    apkUrl: string;
    apkSha256: string;
    forceUpdate: boolean;
    updateAvailable: boolean;
    sslPinningEnabled: boolean;
}

// Called once on launch, from Splash — before login, so it has to hit an
// unauthenticated endpoint (api/client.ts's interceptor only attaches a
// token if one exists, so this works either way). A failure here
// (offline, API down) never blocks the app: falls back to "no update
// needed" rather than stranding a user who just has no signal yet.
export async function checkAppVersion(): Promise<AppVersionInfo | null> {
    try {
        const { data } = await apiClient.get<ApiSuccessResponse<AppVersionInfo>>(
            '/app/version-check',
            { params: { versionCode: ANDROID_VERSION_CODE }, skipGlobalErrorToast: true },
        );
        return data.data;
    } catch {
        return null;
    }
}
