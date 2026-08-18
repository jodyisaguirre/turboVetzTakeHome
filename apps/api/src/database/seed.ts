import * as bcrypt from 'bcrypt';
import { DataSource } from 'typeorm';

import { Role } from '@org/data';
import { AuditLog } from '../app/audit/entities/audit-log.entity';
import { Organization } from '../app/organizations/entities/organization.entity';
import { Task } from '../app/tasks/entities/task.entity';
import { User } from '../app/users/entities/user.entity';

const dataSource = new DataSource({
  type: 'sqlite',
  database: 'turbo-vets.sqlite',
  entities: [Organization, User, Task, AuditLog],
  synchronize: true,
});

async function seed() {
  await dataSource.initialize();

  const organizationRepository = dataSource.getRepository(Organization);
  const userRepository = dataSource.getRepository(User);

  let organization = await organizationRepository.findOne({
    where: { name: 'TurboVets' },
  });

  if (!organization) {
    organization = organizationRepository.create({
      name: 'TurboVets',
      parent: null,
    });

    await organizationRepository.save(organization);
  }

  const users = [
    {
      email: 'owner@turbovets.dev',
      password: 'Owner123!',
      role: Role.OWNER,
    },
    {
      email: 'admin@turbovets.dev',
      password: 'Admin123!',
      role: Role.ADMIN,
    },
    {
      email: 'viewer@turbovets.dev',
      password: 'Viewer123!',
      role: Role.VIEWER,
    },
  ];

  for (const userData of users) {
    const existingUser = await userRepository.findOne({
      where: { email: userData.email },
    });

    if (existingUser) {
      continue;
    }

    const passwordHash = await bcrypt.hash(userData.password, 10);

    const user = userRepository.create({
      email: userData.email,
      passwordHash,
      role: userData.role,
      organization,
    });

    await userRepository.save(user);
  }

  console.log('Database seeded successfully.');

  await dataSource.destroy();
}

seed().catch(async (error) => {
  console.error('Failed to seed database:', error);

  if (dataSource.isInitialized) {
    await dataSource.destroy();
  }

  process.exit(1);
});