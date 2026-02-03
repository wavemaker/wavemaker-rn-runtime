export interface Drawer {
    setContent: (c: React.ReactNode) => void;
    getContent: () => React.ReactNode;
    setAnimation: (animation: string) => void;
    getAnimation: () => string;
}

export default interface AppConfig {
    appId: string;
    assets: any;
    appProperties: any;
    appLocale: any;
    url: string;
    leftNavWidth: any;
    loadApp: boolean;
    refresh: (complete?: boolean) => void,
    currentPage?: any;
    pages?: any[];
    landingPage: string;
    partials?: any[];
    drawer: Drawer;
    app: any;
    spinner: any;
    setDrawerContent: any;
    theme: any;
    drawerType: any;
    /**
     * Application preferences that can include:
     * - enableGlobalErrorHandler (boolean): Master switch for all error handling. Default: false (disabled)
     * - enableRenderErrors (boolean): Enable React ErrorBoundary for component errors. Default: true
     * - enableJsSyncErrors (boolean): Enable synchronous JavaScript error handling. Default: true
     * - enableJsAsyncErrors (boolean): Enable asynchronous/promise rejection error handling. Default: true
     * - showErrorFallback (boolean): Show error fallback UI when errors occur. Default: true
     * - Other app-specific preferences...
     */
    preferences:any;
    getServiceDefinitions: any;
    loggedInUser: any;
    selectedLocale: string;
    revertLayoutToExpo50: boolean,
    diagnostics: {
        appStartTime: number,
        appReadyTime: number,
        pageStartTime: number,
        pageReadyTime: number
    }, 
    edgeToEdgeConfig:any;
    prefabs?: {
        partials?: any[]
    },
    screenCaptureProtection: {
        enabled: boolean
    }
}