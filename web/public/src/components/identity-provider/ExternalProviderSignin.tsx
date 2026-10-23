import type { ApplicationConnectionWithProvider, ExternalProvider } from "@/api/generated/models";
import { useErrorToast } from "../providers/ToastProvider";
import LoadingScreen from "../ui/LoadingScreen";
import { useExternalProviderControllerFindAll } from "@/api/generated/external-providers/external-providers";
import { useApplicationConnectionsControllerFindAllByIdApplication } from "@/api/generated/application-connections/application-connections";
import type { ComponentType } from "react";
import { FacebookSignin } from "./FacebookSignin";
import { GoogleSignin } from "./GoogleSignin";


export type IdentityProviderComponent = ComponentType;


export const IDENTITY_PROVIDER_COMPONENTS: Record<string, IdentityProviderComponent> = {
    Google: GoogleSignin,
    Facebook: FacebookSignin,
};


export function ExternalProviderSignin({idApp} : {idApp: string | undefined}) {
    if (!idApp) return;

    const { data: providers  = [] as ExternalProvider[], isLoading: loadProv, error: errProv } = useExternalProviderControllerFindAll();
    const { data: appConnections  = [] as ApplicationConnectionWithProvider[], isLoading: loadAppConn, error: errAppConn } = useApplicationConnectionsControllerFindAllByIdApplication(idApp);
    useErrorToast(errProv);
    useErrorToast(errAppConn);

    const connectionByProviderId = new Map(appConnections.map((c) => [c.externalProvider.idExternalProviders, c]));

    const activeProviders = providers.filter((provider) => connectionByProviderId.has(provider.idExternalProviders));

    if (loadProv || loadAppConn) return <LoadingScreen />;
    if (activeProviders.length === 0) return null;
    return(
        <>
            <div className="lp-divider">or</div>

            {activeProviders.map((provider) => {
                const Component = IDENTITY_PROVIDER_COMPONENTS[provider.name];
                return <Component key={provider.idExternalProviders} />;
            })}
        </>
    )
}