import type { Application, ApplicationType, UpdateApplicationDto } from "@/api/generated/models";
import { Copy } from "@/components/images/Copy";
import { UrlTagInput } from "@/components/inputs/UrlTagInput";
import { Controller, type Control, type UseFormRegister } from "react-hook-form";
import { Link } from "react-router-dom";
import Warning from "../ui/Warning";
import DeleteButton from "./DeleteButton";

type Props = {
    app: Application;
    typeById: Map<string, ApplicationType>;
    register: UseFormRegister<UpdateApplicationDto>;
    control: Control<UpdateApplicationDto>;
    updating: boolean;
};

export function SettingsTab({ app, typeById, register, control, updating }: Props) {
    return (
        <div className="mb-5">
            <div className="container row">
                <div className="col-12 col-xl-5">
                    <p className="fw-semibold">Basic information</p>
                </div>
                <div className="col-12 col-xl-7">
                    <div className="mb-3">
                        <label className="form-label" htmlFor="name">Name *
                            <Copy text={app.name}/>
                        </label>
                        <input type="text" className="form-control" id="name" {...register('name')} defaultValue={app.name} disabled={!updating} required/>   
                    </div>
                    <div className="mb-3">
                        <label className="form-label" htmlFor="domain">Domain
                            <Copy text={app.domain}/>
                        </label>
                        <input type="text" className="form-control" id="domain"  defaultValue={app.domain} disabled/>   
                        <div id="redirectUrls" className="form-text">
                            {/* Lorem ipsum dolor, sit amet consectetur adipisicing elit. */}
                        </div>
                    </div>
                    <div className="mb-3">
                        <label className="form-label" htmlFor="clientID">Client ID
                            <Copy text={app.clientId}/>
                        </label>
                        <input type="text" className="form-control" id="clientID"  defaultValue={app.clientId} disabled/>   
                        <div id="redirectUrls" className="form-text">
                            {/* Lorem ipsum dolor sit amet consectetur adipisicing elit. Omnis eius culpa dolorum */}
                        </div>
                    </div>
                    <div className="mb-3">
                        <label className="form-label" htmlFor="clientSecret">Client Secret 
                            <Copy text={app.clientSecret}/>
                        </label>
                        <input type="text" className="form-control" id="clientSecret"  defaultValue={app.clientSecret} disabled/>   
                        <div id="redirectUrls" className="form-text">
                            Cannot be seen anymore, if you don't remember your Client Secret, you need
                            <Link to="" className="text-primary"> to generate a new one.</Link>
                        </div>
                    </div>
                    <div className="mb-3">
                        <label className="form-label" htmlFor="basic-default-message">Description</label>
                        <textarea id="basic-default-message" className="form-control" placeholder="Describe your application in a few words." {...register('description')} defaultValue={app.description ?? ''} disabled={!updating}></textarea>
                    </div>
                </div>
                <hr className="my-5" />
                <div className="col-12 col-xl-5">
                    <p className="fw-semibold">Application properties</p>
                </div>
                <div className="col-12 col-xl-7">
                    <div className="mb-3">
                        <label className="form-label" htmlFor="appType">Application Type</label>
                        <input type="text" className="form-control" id="appType" defaultValue={typeById.get(app.idApplicationType)?.name} disabled/>   
                    </div>
                    <div className="mb-3">
                        <label className="form-label" htmlFor="logo">Logo</label>
                        <div className="input-group">
                            <input type="text" className="form-control" id="logo" placeholder="https://" {...register('logo')} defaultValue={app.logo ?? ''} disabled={!updating}/>
                        </div>
                        <div id="redirectUrls" className="form-text">
                            The URL of the logo to display for the tenant, if none, only the initial letter of the tenant name will set. Recommended size is
                            <span className="text-primary"> 150x150</span> .
                        </div>
                    </div>
                </div>
                <hr className="my-5" />
                <div className="col-12 col-xl-5">
                    <p className="fw-semibold">Application URIs</p>
                </div>
                <div className="col-12 col-xl-7">
                    <div className="mb-3">
                        <label className="form-label" htmlFor="redirectUrls">Redirect callback URLs</label>
                        <Controller
                            name="redirectUris"
                            control={control}
                            render={({ field  }) => (
                                <>
                                    <UrlTagInput
                                        id="redirectUrls"
                                        value={field.value ?? []}
                                        onChange={field.onChange}
                                        onBlur={field.onBlur}
                                        disable={!updating}
                                    />
                                </>
                            )}
                        />
                        <div id="redirectUrls" className="form-text">
                            Add allowed callback URLs for redirecting users after login. Press Enter or Space after each URL. Placeholders are supported in the subdomain or domain name only. Invalid URLs and any URLs not included in this list are rejected.
                        </div>
                    </div>
                </div>
            </div>
            <hr className="my-5" />
            
            {/* Danger zone */}
            <div>
                <div className="bg-label-danger row mb-2 rounded">
                    <Warning className="col-12 col-xl-10" type="danger" title="Delete the app" text="Warning! Deleting this application is irreversible. And all your apps using this client ID will stop working instantly. "/>
                    <div className="col-12 col-xl-2 m-auto p-auto">
                        <DeleteButton id={app.idApplication} name={app.name}/>
                    </div>
                </div>
                {/* <div className="bg-label-danger row rounded">
                    <Warning className="col-12 col-xl-10" type="danger" title="Generate new token" text="Be aware! The previous Client Secret won't be valid anymore. You will need to update your code. "/>
                    <div className="col-12 col-xl-2 m-auto p-auto">
                        <RotateTokenButton id={app.idApplication} name={app.name}/>
                    </div>
                </div> */}
            </div>
        </div>
    );
}