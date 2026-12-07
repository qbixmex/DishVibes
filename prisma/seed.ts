import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../src/generated/prisma/client';
import type { UserRole } from '../src/generated/prisma/enums';
import { hashPassword } from '../src/lib/password';

const prisma = new PrismaClient({
  adapter: new PrismaPg({
    connectionString: process.env.DATABASE_URL!,
  }),
});

type SeedUser = Readonly<{
  id: string;
  name: string;
  username: string;
  email: string;
  emailVerified: boolean;
  imageUrl: string | null;
  roles: UserRole[];
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}>;

const users: SeedUser[] = [
  {
    id: '810bfa5a-8c51-4efd-967e-1ce9b142421a',
    name: 'Avery Johnson',
    username: 'avery.johnson',
    email: 'avery.johnson@dishvibes.com',
    emailVerified: true,
    imageUrl:
      'https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg?auto=compress&cs=tinysrgb&w=256',
    roles: ['admin'],
    isActive: true,
    createdAt: new Date('2025-01-12T09:30:00.000Z'),
    updatedAt: new Date('2025-11-02T14:10:00.000Z'),
  },
  {
    id: '5e4d0077-bc85-451a-a1b6-5a52a2093543',
    name: 'Mia Thompson',
    username: 'mia.thompson',
    email: 'mia.thompson@dishvibes.com',
    emailVerified: true,
    imageUrl:
      'https://images.pexels.com/photos/1239291/pexels-photo-1239291.jpeg?auto=compress&cs=tinysrgb&w=256',
    roles: ['user'],
    isActive: true,
    createdAt: new Date('2025-02-03T11:15:00.000Z'),
    updatedAt: new Date('2025-10-18T08:45:00.000Z'),
  },
  {
    id: '876428df-6747-4c46-81a3-f00bd0828a28',
    name: 'Noah Williams',
    username: 'noah.williams',
    email: 'noah.williams@dishvibes.com',
    emailVerified: false,
    imageUrl:
      'https://images.pexels.com/photos/91227/pexels-photo-91227.jpeg?auto=compress&cs=tinysrgb&w=256',
    roles: ['user'],
    isActive: true,
    createdAt: new Date('2025-02-21T16:40:00.000Z'),
    updatedAt: new Date('2025-09-27T19:20:00.000Z'),
  },
  {
    id: '53b133e5-0a30-41fa-bfb4-726041d45b81',
    name: 'Sofia Martinez',
    username: 'sofia.martinez',
    email: 'sofia.martinez@dishvibes.com',
    emailVerified: true,
    imageUrl:
      'https://images.pexels.com/photos/774909/pexels-photo-774909.jpeg?auto=compress&cs=tinysrgb&w=256',
    roles: ['admin', 'user'],
    isActive: true,
    createdAt: new Date('2025-03-08T10:05:00.000Z'),
    updatedAt: new Date('2025-11-11T12:35:00.000Z'),
  },
  {
    id: '3cde2042-9386-4835-9184-897d8b4700c7',
    name: 'Liam Anderson',
    username: 'liam.anderson',
    email: 'liam.anderson@dishvibes.com',
    emailVerified: false,
    imageUrl: null,
    roles: ['user'],
    isActive: false,
    createdAt: new Date('2025-03-19T13:50:00.000Z'),
    updatedAt: new Date('2025-08-04T07:30:00.000Z'),
  },
  {
    id: '480a984c-d348-4e43-8aef-4944de193e58',
    name: 'Isabella Clark',
    username: 'isabella.clark',
    email: 'isabella.clark@dishvibes.com',
    emailVerified: true,
    imageUrl:
      'https://images.pexels.com/photos/415829/pexels-photo-415829.jpeg?auto=compress&cs=tinysrgb&w=256',
    roles: ['user'],
    isActive: true,
    createdAt: new Date('2025-04-02T18:25:00.000Z'),
    updatedAt: new Date('2025-10-30T09:15:00.000Z'),
  },
  {
    id: 'efc04329-6de9-447d-a84f-2ce367210334',
    name: 'Ethan Brown',
    username: 'ethan.brown',
    email: 'ethan.brown@dishvibes.com',
    emailVerified: true,
    imageUrl:
      'https://images.pexels.com/photos/614810/pexels-photo-614810.jpeg?auto=compress&cs=tinysrgb&w=256',
    roles: ['user'],
    isActive: false,
    createdAt: new Date('2025-04-16T08:10:00.000Z'),
    updatedAt: new Date('2025-07-22T17:55:00.000Z'),
  },
  {
    id: '11a45136-b9a4-4e12-b033-618b58a20476',
    name: 'Charlotte Davis',
    username: 'charlotte.davis',
    email: 'charlotte.davis@dishvibes.com',
    emailVerified: false,
    imageUrl: null,
    roles: ['user'],
    isActive: true,
    createdAt: new Date('2025-05-01T12:00:00.000Z'),
    updatedAt: new Date('2025-09-12T15:40:00.000Z'),
  },
  {
    id: '39c050b2-dbc7-4751-a292-2186faee539d',
    name: 'James Wilson',
    username: 'james.wilson',
    email: 'james.wilson@dishvibes.com',
    emailVerified: true,
    imageUrl:
      'https://images.pexels.com/photos/1681010/pexels-photo-1681010.jpeg?auto=compress&cs=tinysrgb&w=256',
    roles: ['user'],
    isActive: true,
    createdAt: new Date('2025-05-14T14:35:00.000Z'),
    updatedAt: new Date('2025-10-02T11:05:00.000Z'),
  },
  {
    id: '62e49952-a51f-4398-8f44-f2fbc1145d5f',
    name: 'Amelia Moore',
    username: 'amelia.moore',
    email: 'amelia.moore@dishvibes.com',
    emailVerified: true,
    imageUrl:
      'https://images.pexels.com/photos/1036623/pexels-photo-1036623.jpeg?auto=compress&cs=tinysrgb&w=256',
    roles: ['user'],
    isActive: true,
    createdAt: new Date('2025-06-03T09:20:00.000Z'),
    updatedAt: new Date('2025-11-01T16:30:00.000Z'),
  },
  {
    id: '99d7ca8a-55e8-4725-adb8-285b0eb0d0bb',
    name: 'Benjamin Taylor',
    username: 'benjamin.taylor',
    email: 'benjamin.taylor@dishvibes.com',
    emailVerified: false,
    imageUrl:
      'https://images.pexels.com/photos/2379004/pexels-photo-2379004.jpeg?auto=compress&cs=tinysrgb&w=256',
    roles: ['user'],
    isActive: true,
    createdAt: new Date('2025-06-18T17:45:00.000Z'),
    updatedAt: new Date('2025-09-05T10:10:00.000Z'),
  },
  {
    id: 'c54d973c-4763-434e-be32-d5f5f4527041',
    name: 'Harper Lee',
    username: 'harper.lee',
    email: 'harper.lee@dishvibes.com',
    emailVerified: true,
    imageUrl: null,
    roles: ['user'],
    isActive: false,
    createdAt: new Date('2025-07-04T11:30:00.000Z'),
    updatedAt: new Date('2025-08-16T13:25:00.000Z'),
  },
  {
    id: '8bfb7c19-eff4-4b98-a999-35d638a36744',
    name: 'Lucas Walker',
    username: 'lucas.walker',
    email: 'lucas.walker@dishvibes.com',
    emailVerified: true,
    imageUrl:
      'https://images.pexels.com/photos/1043471/pexels-photo-1043471.jpeg?auto=compress&cs=tinysrgb&w=256',
    roles: ['user'],
    isActive: true,
    createdAt: new Date('2025-07-19T08:55:00.000Z'),
    updatedAt: new Date('2025-10-22T18:00:00.000Z'),
  },
  {
    id: '58974257-c502-4e56-8ac3-095d8f3efa88',
    name: 'Evelyn Hall',
    username: 'evelyn.hall',
    email: 'evelyn.hall@dishvibes.com',
    emailVerified: false,
    imageUrl:
      'https://images.pexels.com/photos/1130626/pexels-photo-1130626.jpeg?auto=compress&cs=tinysrgb&w=256',
    roles: ['user'],
    isActive: true,
    createdAt: new Date('2025-08-07T15:10:00.000Z'),
    updatedAt: new Date('2025-11-08T09:45:00.000Z'),
  },
  {
    id: '6bf76102-0bd5-4abd-a3fe-6449bb5f073d',
    name: 'Henry Young',
    username: 'henry.young',
    email: 'henry.young@dishvibes.com',
    emailVerified: true,
    imageUrl: null,
    roles: ['user'],
    isActive: true,
    createdAt: new Date('2025-08-25T10:40:00.000Z'),
    updatedAt: new Date('2025-10-14T12:20:00.000Z'),
  },
  {
    id: '938952f9-3187-422c-b124-92baa40e1b2d',
    name: 'Abigail King',
    username: 'abigail.king',
    email: 'abigail.king@dishvibes.com',
    emailVerified: true,
    imageUrl:
      'https://images.pexels.com/photos/1499327/pexels-photo-1499327.jpeg?auto=compress&cs=tinysrgb&w=256',
    roles: ['admin'],
    isActive: true,
    createdAt: new Date('2025-09-09T13:15:00.000Z'),
    updatedAt: new Date('2025-11-15T17:50:00.000Z'),
  },
];

const main = async (): Promise<void> => {
  const passwordHash = await hashPassword('Password123!');

  for (const user of users) {
    await prisma.user.upsert({
      where: { email: user.email },
      update: {},
      create: {
        ...user,
        passwordHash,
      },
    });
  }

  console.log(`Seeded ${users.length} users`);
};

main()
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
