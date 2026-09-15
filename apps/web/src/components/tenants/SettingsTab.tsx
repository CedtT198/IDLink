import type { UseFormRegister } from "react-hook-form";
import type { Environment, Tenant as TenantModel, UpdateTenantDto } from "@/api/generated/models";
import Warning from "@/components/ui/Warning";
import DeleteButton from "@/components/tenants/DeleteButton";

type Props = {
    tenant: TenantModel;
    env: Environment[];
    register: UseFormRegister<UpdateTenantDto>;
    updating: boolean;
};

export function SettingsTab({ tenant, env, register, updating }: Props) {
    return (
        <div>
            <div className="container row">
                <div className="col-12 col-xl-5">
                    <p className="fw-semibold">Basic information</p>
                </div>
                <div className="col-12 col-xl-7">
                    <div className="mb-3">
                        <label className="form-label" htmlFor="name">Name</label>
                        <input type="text" className="form-control" id="name" placeholder="tenant-name"  value={tenant.name} disabled/>   
                    </div>
                    <div className="mb-3">
                        <label className="form-label" htmlFor="friendly_name">Friendly Name</label>
                        <input type="text" className="form-control" id="friendly_name" placeholder="Your organization name" {...register('friendlyName')} defaultValue={tenant.friendlyName} disabled={!updating} required/>   
                    </div>
                </div>
                <hr className="my-5" />
                <div className="col-12 col-xl-5">
                    <p className="fw-semibold">Organization properties</p>
                </div>
                <div className="col-12 col-xl-7">
                    <label className="form-label" htmlFor="name">Logo</label>
                    <div className="input-group">
                        <input type="text" className="form-control" id="logo" placeholder="https://" {...register('logo')} defaultValue={tenant.logo ?? ''} disabled={!updating}/>
                    </div>
                    <div id="redirectUrls" className="form-text">
                        The URL of the logo to display for the tenant, if none, only the initial letter of the tenant name will set. Recommended size is
                        <span className="text-primary"> 150x150</span> .
                    </div>
                </div>
                <hr className="my-5" />
                <div className="col-12 col-xl-5">
                    <p className="fw-semibold">Envrionment</p>
                    <p className="text-muted">An application development environment is a comprehensive workspace—whether hardware or software—that brings together the tools needed to design, code, test, and debug software without affecting the production version.</p>
                </div>
                <div className="col-12 col-xl-7 mb-4">
                    <div>
                        <label htmlFor="env" className="form-label">Tag</label>
                        <select  id="env" className="form-control" {...register('idEnvironment')} disabled>
                            {env.map((e) => {
                                if (e.idEnvironment === tenant.idEnvironment) return (<option value={e.idEnvironment} selected>{e.name}</option>)
                                else return (<option value={e.idEnvironment}>{e.name}</option>)
                            })}
                        </select>
                    </div>
                </div>
                <div className="col-xl-10"></div>
                {/* <div className="col-xl-2">
                    <button className="btn btn-primary">Save</button>
                </div> */}
            </div>
            <hr className="my-5" />
            {/* Delete */}
            {!tenant.isCurrent &&
                <div className="bg-label-danger row p-3 rounded">
                    <Warning className="col-12 col-xl-10" type="danger" title="Delete the tenant" text="Deleting this tenant is irreversible. And all your apps & roles inside this tenant will be instantly deleted as well."/>
                    <div className="col-12 col-xl-2 m-auto p-auto">
                        <DeleteButton id={tenant.idTenant} name={tenant.friendlyName}/>
                    </div>
                </div>
            }
        </div>
    );
}