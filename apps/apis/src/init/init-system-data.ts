import { NestFactory } from '@nestjs/core';
import { eq } from 'drizzle-orm';
import { AppModule } from '../app.module';
import { ApplicationsService } from '../applications/applications.service';
import { DrizzleDB, DRIZZLE } from '../database/database.module';
import { tenants } from '../tenants/tenants.schema';
import { environment } from '../tenants/env/environment.schema';
import { applicationTypes } from '../applications/type/application-type.schema';
import { CreateApplicationDto } from '../applications/dto/create-application.dto';
import { CredentialsService } from '../credentials/credentials.service';
import { developers } from '../users/developers/developers.schema';
import { CreateUserDto } from '../users/dto/create-user.dto';
import { developersTenant } from '../tenant-developers/developers-tenant.schema';
import { DevelopersService } from '../users/developers/developers.service';
import { AuthenticatedActor } from '../auth/decorator/current-actor.decorator';
import { externalProviders } from '../database/schemas';
import { seedSubscriptionCatalog } from '../subscription/subscription.seed';

async function bootstrap() {
    const app = await NestFactory.createApplicationContext(AppModule);

    const db = app.get<DrizzleDB>(DRIZZLE);

    console.log('Insert subscription catalog in db...');
    await seedSubscriptionCatalog(db);
    console.log('Done.\n');

    console.log('Insert environment data in db...');
    await db.insert(environment).values({name: 'Development', img: '/img/tenant/code_empty.png'}).onConflictDoNothing();
    await db.insert(environment).values({name: 'Staging', img: '/img/tenant/exam.png'}).onConflictDoNothing();
    await db.insert(environment).values({name: 'Production', img: '/img/tenant/rocket.png'}).onConflictDoNothing();
    console.log('Done.\n');
    
    console.log('Insert application type data in db...');
    await db.insert(applicationTypes).values({name: 'Regular web application', description: 'Traditional web apps that run on a server. e.g.: PHP, Express, Django', img: '/img/app_type/web.png'}).onConflictDoNothing();
    await db.insert(applicationTypes).values({name: 'Single page application', description: 'JavaScript front-end apps that run in the browser. e.g.: React, Vue, Angular', img: '/img/app_type/frontend.png'}).onConflictDoNothing();
    await db.insert(applicationTypes).values({name: 'Machine to machine', description: 'Mobile, desktop, CLI and smart device apps running natively. e.g.: i', img: '/img/app_type/native.png'}).onConflictDoNothing();
    console.log('Done.\n');

    console.log('Insert external provider data in db...');
    await db.insert(externalProviders).values({name: 'Google', description: 'Let users sign in securely using their Google account.'}).onConflictDoNothing();
    await db.insert(externalProviders).values({name: 'Facebook', description: 'Allow users to sign in securely using their Facebook account.'}).onConflictDoNothing();
    console.log('Done.\n');
    
    // check if  admin already exists
    console.log('Checking existing  Admin profile....');
    const email = 'admin@gmail.com';
    const existingDev = await db.select().from(developers).where(eq(developers.email, email));
    if (existingDev.length > 0) {
        console.log('Admin already exists, stopping seed.');
        return;
    }
    
    console.log('Creation of admin developer...');
    const devService = app.get(DevelopersService);
    const userDto: CreateUserDto = ({
        email: email,
        name: 'Admin',
        firstName: 'Admin'
    });
    const dev = await devService.create(userDto);
    
    const password = 'admin';
    const credService = app.get(CredentialsService);
    credService.setDevPassword(dev.idDeveloper, password);
    console.log('Done.\n');
    
    console.log('Creation of tenant admin...');
    const [env] = await db.select().from(environment);
    const [tenant] = await db
        .insert(tenants)
        .values({name: 'admin-tenant', friendlyName: 'Admin tenant', idEnvironment: env.idEnvironment})
        .onConflictDoNothing()
        .returning();
    
    console.log('Assign Admin as the owner of the current tenant...');
    const [devTenant] = await db
        .insert(developersTenant)
        .values({idDeveloper: dev.idDeveloper, idTenant: tenant.idTenant, role: 'owner'})
        .onConflictDoNothing()
        .returning();
    console.log('Done.\n');

    
    console.log('Creation of application user...');
    const [appType] = await db.select().from(applicationTypes);  
    
    const redirectUri = process.env.HYDRA_INTERNAL_REDIRECT_URI;
    const appService = app.get(ApplicationsService);
    const appDto: CreateApplicationDto = ({
        name: 'admin-app',
        redirectUris: [redirectUri!],
        domain: 'admin.app.idlink.com',
        idTenant: tenant.idTenant,
        idApplicationType: appType.idApplicationType
    });
    
    const actor: AuthenticatedActor = {
        type:"developer",
        id: dev.idDeveloper,
        roles: []
    };
    const result = await appService.create(appDto, actor);
    console.log(result);
    console.log('Done. Copy the client_id and the client_secret above.\n');
    console.log('PLEASE DON\'T CLOSE THIS SCRIPT MANUALLY. IT WILL IN A FEW SECONDS.');

    await app.close();
}

bootstrap();