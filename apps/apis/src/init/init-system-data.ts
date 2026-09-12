import { NestFactory } from '@nestjs/core';
import { eq } from 'drizzle-orm';
import { AppModule } from '../app.module';
import { ApplicationsService } from '../applications/applications.service';
import { DrizzleDB, DRIZZLE } from '../database/database.module';
import { users } from '../users/users.schema';
import { tenants } from '../tenants/tenants.schema';
import { environment } from '../tenants/environment.schema';
import { applicationTypes } from '../application-type/application-type.schema';
import { CreateApplicationDto } from '../applications/create-application.dto';
import { roles } from '../roles/roles.schema';
import { rolesUser } from '../roles/roles-user.schema';
import { ApplicationRow } from '../applications/applications.schema';
import { UsersService } from '../users/users.service';
import { SignupDto } from '../users/signup.dto';
import { CredentialsService } from '../credentials/credentials.service';

async function bootstrap() {
    const app = await NestFactory.createApplicationContext(AppModule);

    const db = app.get<DrizzleDB>(DRIZZLE);

    console.log('Insert environment data in db...');
    await db.insert(environment).values({name: 'Development'}).onConflictDoNothing();
    await db.insert(environment).values({name: 'Staging'}).onConflictDoNothing();
    await db.insert(environment).values({name: 'Production'}).onConflictDoNothing();
    console.log('Done.\n');
    
    console.log('Insert application typedata in db...');
    await db.insert(applicationTypes).values({name: 'Regular web application'}).onConflictDoNothing();
    await db.insert(applicationTypes).values({name: 'Single page application'}).onConflictDoNothing();
    await db.insert(applicationTypes).values({name: 'Machine to machine'}).onConflictDoNothing();
    
    const email = 'admin@gmail.com';
    const password = 'admin';
    const existingUser = await db.select().from(users).where(eq(users.email, email));
    if (existingUser.length > 0) {
        console.log('Admin already exists, stopping seed.');
        return;
    }
    
    console.log('Creation of admin user...');
    const credService = app.get(CredentialsService);
    const usersService = app.get(UsersService);
    const userDto: SignupDto = ({
        email: email,
        password: password,
        name: 'Admin',
        firstName: 'Admin'
    });
    const user = await usersService.create(userDto);
    credService.setPassword(user.idUser, password);
    console.log('Done.\n');
    
    console.log('Creation of tenant user...');
    const [env] = await db.select().from(environment);
    const [tenant] = await db
    .insert(tenants)
    .values({name: 'admin-tenant', friendlyName: 'Admin tenant', idUser: user.idUser, idEnvironment: env.idEnvironment})
    .onConflictDoNothing()
    .returning();
    
    console.log('Creation of application user...');
    const [appType] = await db.select().from(applicationTypes);  
    const appService = app.get(ApplicationsService);
    
    const redirectUri = process.env.HYDRA_INTERNAL_REDIRECT_URI;
    const appDto: CreateApplicationDto = ({
        name: 'admin-app',
        redirectUris: [redirectUri!],
        domain: 'admin.app.idlink.com',
        description: '',
        idTenant: tenant.idTenant,
        idApplicationType: appType.idApplicationType
    });
    
    const result = await appService.create(appDto);
    console.log(result);
    console.log('Done. Copy the client_id and the client_secret above.\n');
    
    console.log('Assign the role of the admin user to \'owner\'...');
    const application: ApplicationRow = result.application;
    const [role] = await db
        .insert(roles)
        .values({idApplication: application.idApplication, name: 'owner'})
        .onConflictDoNothing()
        .returning();
    
        await db
        .insert(roles)
        .values({idApplication: application.idApplication,name: 'developer'})
        .onConflictDoNothing();
    
    await db
        .insert(rolesUser)
        .values({ idUser: user.idUser, idRole: role.idRole })
        .onConflictDoNothing();
    console.log('Done.\n');

    console.log('PLEASE DON\'T CLOSE THIS SCRIPT MANUALLY. IT WILL IN A FEW SECONDS.');
    await app.close();
}

bootstrap();