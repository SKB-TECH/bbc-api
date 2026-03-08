import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Create a church
  const church = await prisma.church.upsert({
    where: { code: 'MAIN_CHURCH' },
    update: {},
    create: {
      name: 'Main Church',
      code: 'MAIN_CHURCH',
      description: 'Main church for BBC program',
      email: 'contact@mainchurch.com',
      phone: '+1234567890',
      city: 'Main City',
      country: 'Country',
      isActive: true,
    },
  });

  console.log('✅ Church created:', church.name);

  // Create users
  const hashedPassword = await bcrypt.hash('password123', 10);

  const superAdmin = await prisma.user.upsert({
    where: { email: 'admin@bbc.com' },
    update: {},
    create: {
      email: 'admin@bbc.com',
      fullName: 'Super Admin',
      passwordHash: hashedPassword,
      role: 'SUPER_ADMIN',
      churchId: church.id,
      isActive: true,
    },
  });

  const coordinator = await prisma.user.upsert({
    where: { email: 'coordinator@bbc.com' },
    update: {},
    create: {
      email: 'coordinator@bbc.com',
      fullName: 'Program Coordinator',
      passwordHash: hashedPassword,
      role: 'COORDINATOR',
      churchId: church.id,
      isActive: true,
    },
  });

  const teacher = await prisma.user.upsert({
    where: { email: 'teacher@bbc.com' },
    update: {},
    create: {
      email: 'teacher@bbc.com',
      fullName: 'Level Teacher',
      passwordHash: hashedPassword,
      role: 'LEVEL_TEACHER',
      churchId: church.id,
      isActive: true,
    },
  });

  const student = await prisma.user.upsert({
    where: { email: 'student@bbc.com' },
    update: {},
    create: {
      email: 'student@bbc.com',
      fullName: 'John Student',
      passwordHash: hashedPassword,
      role: 'MEMBER',
      churchId: church.id,
      gender: 'MALE',
      isActive: true,
    },
  });

  console.log('✅ Users created');

  // Create a program
  const program = await prisma.program.create({
    data: {
      churchId: church.id,
      title: 'Bible Basic Course - Level 1',
      code: 'BBC_L1',
      description: 'Foundation course for new believers',
      isPublished: true,
    },
  });

  console.log('✅ Program created:', program.title);

  // Create levels
  const level1 = await prisma.level.create({
    data: {
      programId: program.id,
      teacherId: teacher.id,
      title: 'Foundation of Faith',
      code: 'LEVEL_1',
      order: 1,
      description: 'Introduction to Christian faith',
      objectives: 'Understanding basic Christian doctrines',
      isPublished: true,
      passingScore: 70,
      requiresValidation: true,
      estimatedMinutes: 240,
    },
  });

  console.log('✅ Level created:', level1.title);

  // Create modules
  const module1 = await prisma.bbcModule.create({
    data: {
      levelId: level1.id,
      title: 'Who is God?',
      code: 'MOD_1',
      order: 1,
      description: 'Understanding the nature of God',
      objectives: 'Learn about God\'s attributes',
      estimatedMinutes: 60,
      isPublished: true,
    },
  });

  console.log('✅ Module created:', module1.title);

  // Create lessons
  const lesson1 = await prisma.lesson.create({
    data: {
      moduleId: module1.id,
      title: 'God is Creator',
      code: 'LESSON_1',
      order: 1,
      summary: 'God created the heavens and the earth',
      content: 'In the beginning, God created the heavens and the earth...',
      conclusion: 'God is the sovereign creator of all things',
      verseToMemorize: 'Genesis 1:1',
      estimatedMinutes: 30,
      isPublished: true,
    },
  });

  console.log('✅ Lesson created:', lesson1.title);

  // Create lesson verses
  await prisma.lessonVerse.create({
    data: {
      lessonId: lesson1.id,
      reference: 'Genesis 1:1',
      text: 'In the beginning God created the heavens and the earth.',
      order: 1,
      isMemoryVerse: true,
    },
  });

  // Create quizzes
  const quiz1 = await prisma.quiz.create({
    data: {
      lessonId: lesson1.id,
      title: 'Understanding Creation',
      question: 'Who created the heavens and the earth?',
      type: 'MULTIPLE_CHOICE',
      order: 1,
      points: 10,
      isRequired: true,
      options: {
        create: [
          {
            label: 'God',
            order: 1,
            isCorrect: true,
          },
          {
            label: 'Angels',
            order: 2,
            isCorrect: false,
          },
          {
            label: 'Humans',
            order: 3,
            isCorrect: false,
          },
        ],
      },
    },
  });

  console.log('✅ Quiz created:', quiz1.title);

  // Create badges
  await prisma.badge.create({
    data: {
      churchId: church.id,
      category: 'LEVEL',
      code: 'LEVEL_1_COMPLETE',
      name: 'Foundation Complete',
      description: 'Completed Level 1',
      xpReward: 100,
    },
  });

  console.log('✅ Badge created');

  // Enroll student
  await prisma.levelEnrollment.create({
    data: {
      userId: student.id,
      levelId: level1.id,
      assignedTeacherId: teacher.id,
      status: 'ACTIVE',
      enrolledAt: new Date(),
    },
  });

  console.log('✅ Student enrolled');

  console.log('🎉 Seeding completed successfully!');
  console.log('\n📧 Test credentials:');
  console.log('Admin: admin@bbc.com / password123');
  console.log('Coordinator: coordinator@bbc.com / password123');
  console.log('Teacher: teacher@bbc.com / password123');
  console.log('Student: student@bbc.com / password123');
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
