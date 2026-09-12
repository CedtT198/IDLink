import { useEffect, useMemo, useState } from "react";
import { useAuthStore } from "@/store/auth-store";
import { useForm } from "react-hook-form";
import type { ApplicationType, CreateApplicationDto } from "@/api/generated/models";
import { useApplicationControllerCreate, useApplicationControllerFindAllTypes } from "@/api/generated/applications/applications";
import { useNavigate } from "react-router-dom";
import { useToast } from "@/components/providers/ToastProvider";
import { axiosError } from "@/api/axios-instance";

interface AppTypePresentation {
    logo: string;
    alt: string;
    description: string;
}

export const App_TYPE_PRESENTATION_MAP: Record<string, AppTypePresentation> = {
    'Machine to machine': {
        logo: 'https://cdn.jsdelivr.net/gh/CedtT198/IDLink-front-ressources@master/img/app_type/native.png',
        alt: 'Phone picture that illustrate nativeness',
        description: 'Mobile, desktop, CLI and smart device apps running natively. e.g.: i',
    },
    'Single page application': {
        logo: 'https://cdn.jsdelivr.net/gh/CedtT198/IDLink-front-ressources@master/img/app_type/frontend.png',
        alt: 'HTML tag like',
        description: 'JavaScript front-end apps that run in the browser. e.g.: React, Vue, Angular',
    },
    'Regular web application': {
        logo: 'https://cdn.jsdelivr.net/gh/CedtT198/IDLink-front-ressources@master/img/app_type/web.png',
        alt: 'www inside a globe',
        description: 'Traditional web apps that run on a server. e.g.: PHP, Express, Django',
    },
};

export function getAppTypePresentation(name: string): AppTypePresentation {
    return App_TYPE_PRESENTATION_MAP[name];
}


export default function CreateApplicationButton() {
    const currentUser = useAuthStore.getState().user!;
    
    const { register, handleSubmit, setValue, watch } = useForm<CreateApplicationDto>();
    
    // Delete global error after a change
    const [error, setError] = useState<string>();
    useEffect(() => {
        const subscription = watch(() => {
            if (error) setError(undefined);
        });
        return () => subscription.unsubscribe();
    }, [watch, error]);

    // get environment
    const { data: types } = useApplicationControllerFindAllTypes();
    const appTypes = useMemo(() => {
    const list: ApplicationType[] = types ?? [];
        return list.map((type) => ({
            id: type.idApplicationType,
            name: type.name,
            ...getAppTypePresentation(type.name),
        }));
    }, [types]);
    
    const [selected, setSelected] = useState<string>('');
    useEffect(() => {
        if (appTypes.length > 0 && !selected) {
            const defaultEnv = appTypes.find((app) => app.name === 'Regular web application');
            if (defaultEnv) {
                setSelected(defaultEnv.id);
            }
        }
    }, [appTypes, selected]);

    useEffect(() => {
        setValue('idApplicationType', selected);
    }, [selected, setValue]);


    // submit form | create application
    const navigate = useNavigate();
    const { setSuccess } = useToast();

    const { mutate, isPending } = useApplicationControllerCreate({
        mutation: {
            onSuccess: () => {
                // navigate("/tenants", {replace: true});
                setSuccess("Application create successfuly");
            },
            onError: (err) => {
                const msg = axiosError(err);
                setError(msg);
            }
        },
    });
    
    const submit = (data: CreateApplicationDto) => {
        const payload = {
            ...data,
            name: `${data.name}.idlink.com`,
        };
        // console.log(payload);
        mutate({ data: payload });
    };

    return(
        <>
            <div className="my-3">
                <button type="button" className="btn btn-primary d-flex align-items-center" data-bs-toggle="modal" data-bs-target="#createAppModal">
                    <div className="me-3 pb-1">
                        <img src='https://cdn.jsdelivr.net/gh/CedtT198/IDLink-front-ressources@master/img/icons/plus.png' alt="" className="" height={10} />
                    </div>
                    <div>
                        Create application
                    </div>
                </button>

                {/* Modal */}
                <div className="modal fade" id="createAppModal" tabIndex={-1} aria-hidden="true">
                    <div className="modal-dialog modal-dialog-centered" role="document">
                        <div className="modal-content">
                            <div className="modal-header mb-0">
                                <div>
                                    <h5 className="modal-title mb-0" id="modalCenterTitle">Create application</h5>
                                    <p className="text-muted mb-0">Select the right application cause the working of idlink depends on that.</p>
                                </div>
                            </div>
                            <div className="modal-body mb-5">
                                <div className="mb-3">
                                    <label htmlFor="name" className="form-label">Name *</label>
                                    <input type="text" id="name" className="form-control" placeholder="My application"/>
                                    <div className="form-text">You can always change it in your app settings</div>
                                </div>
                                <div className="mb-3">
                                    <label htmlFor="domain" className="form-label">Domain *</label>
                                    <input type="text" id="domain" className="form-control" placeholder="my.application.dwqf32r23.idlink.com"/>
                                </div>
                                <div className="mb-3">
                                    <label htmlFor="redirectUrls" className="form-label">Redirect urls *</label>
                                    <input type="text" id="redirectUrls" className="form-control" placeholder=""/>
                                    <div className="form-text">Make it separated by comma</div>
                                </div>
                                {/* <div className="mb-3">
                                    <label htmlFor="description" className="form-label">Description</label>
                                    <textarea id="description" className="form-control" placeholder="Describe your application in a few words"/>
                                </div> */}
                                <div>
                                    <label className="form-label">Choose application type *</label>
                                    <div className="d-xl-flex justify-content-between">
                                        {appTypes.map((type) => {
                                            const isSelected = selected === type.id;
                                            return (
                                            <div
                                                key={type.id}
                                                className={`p-3 mx-1 border rounded-3 text-center app-type-card mb-3 ${isSelected ? 'app-type-card-selected' : ''}`}
                                                onClick={() => setSelected(type.id)}
                                                role="radio"
                                                aria-checked={isSelected}
                                                tabIndex={0}
                                                onKeyDown={(e) => {
                                                    if (e.key === 'Enter' || e.key === ' ') {
                                                        e.preventDefault();
                                                        setSelected(type.id);
                                                    }
                                                }}
                                            >
                                                <div>
                                                    <input type="hidden" {...register('idApplicationType')} value={selected} required/>
                                                    <img src={type.logo} alt={type.name} height={32} />
                                                </div>
                                                <div className="fw-semibold mt-2">{type.name}</div>
                                                <hr />
                                                <div className="text-muted small">{type.description}</div>
                                            </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            </div>
                            <div className="modal-footer">
                                <button type="button" className="btn btn-outline-secondary" data-bs-dismiss="modal">Close</button>
                                <button type="button" className="btn btn-primary">Save</button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    )
}