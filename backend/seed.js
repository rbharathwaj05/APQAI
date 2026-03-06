/**
 * Enhanced Seed Script — creates admin, doctors, receptionist, patients, and sample data.
 * Run: npm run seed (or node seed.js)
 */

require('dotenv').config();
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function seed() {
  try {
    // 1. Clear existing
    console.log('Clearing old data...');
    await prisma.notification.deleteMany({});
    await prisma.appointment.deleteMany({});
    await prisma.query.deleteMany({});
    await prisma.user.deleteMany({});

    // 2. Hash password
    const passwordHash = await bcrypt.hash('password123', 10);

    // 3. Create Staff
    console.log('Creating staff accounts...');
    const admin = await prisma.user.create({ data: {
      name: 'System Admin', email: 'admin@medicore.ai', passwordHash, role: 'admin',
    }});

    const receptionist = await prisma.user.create({ data: {
      name: 'Sarah Frontdesk', email: 'sarah@medicore.ai', passwordHash, role: 'receptionist', phone: '555-0100',
    }});

    const docCardio = await prisma.user.create({ data: {
      name: 'Elena Rostova', email: 'dr.rostova@medicore.ai', passwordHash, role: 'doctor', department: 'Cardiology', phone: '555-0201',
    }});

    const docNeuro = await prisma.user.create({ data: {
      name: 'James Chen', email: 'dr.chen@medicore.ai', passwordHash, role: 'doctor', department: 'Neurology', phone: '555-0202',
    }});

    const docGeneral = await prisma.user.create({ data: {
      name: 'Marcus Webb', email: 'dr.webb@medicore.ai', passwordHash, role: 'doctor', department: 'General Practice', phone: '555-0203',
    }});

    // 4. Create Patients
    console.log('Creating patient accounts...');
    const patient1 = await prisma.user.create({ data: {
      name: 'Alice Johnson', email: 'alice@example.com', passwordHash, role: 'patient', phone: '555-1001', dateOfBirth: new Date('1992-05-15'), gender: 'Female'
    }});

    const patient2 = await prisma.user.create({ data: {
      name: 'Bob Smith', email: 'bob@example.com', passwordHash, role: 'patient', phone: '555-1002', dateOfBirth: new Date('1985-11-20'), gender: 'Male'
    }});

    // 5. Create Queries
    console.log('Creating sample queries...');
    const q1 = await prisma.query.create({ data: {
      queryId: `Q-${Date.now().toString().slice(-6)}`,
      patientId: patient1.id,
      symptoms: "I've been having severe chest pain for the last 2 hours. It's radiating to my left arm and I feel breathless. Sweating a lot.",
      urgencyScore: 'Critical',
      department: 'Cardiology',
      summary: 'Acute chest pain radiating to left arm with dyspnea and diaphoresis.',
      status: 'Under Review',
      assignedToId: docCardio.id,
    }});

    const q2 = await prisma.query.create({ data: {
      queryId: `Q-${(Date.now() + 1).toString().slice(-6)}`,
      patientId: patient2.id,
      symptoms: "Mild headache for the past two days. No fever, just a bit annoying when I look at screens.",
      urgencyScore: 'Low',
      department: 'General Practice',
      summary: 'Mild continuous headache for 48 hours, likely tension or eye-strain related.',
      status: 'Responded',
      staffReply: "Hi Bob, this sounds like tension or screen-related eye strain. Please try resting your eyes using the 20-20-20 rule and take over-the-counter pain relief if needed. If it gets worse, let us know.",
      assignedToId: docGeneral.id,
    }});

    const q3 = await prisma.query.create({ data: {
      queryId: `Q-${(Date.now() + 2).toString().slice(-6)}`,
      patientId: patient1.id,
      symptoms: "Woke up with a numb right hand and some tingling in my fingertips. It hasn't gone away after 4 hours.",
      urgencyScore: 'Medium',
      department: 'Neurology',
      summary: 'Persistent paresthesia and numbness in right hand for 4 hours.',
      status: 'Submitted',
    }});

    // 6. Create Appointments
    console.log('Creating sample appointments...');
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);

    const nextWeek = new Date(today);
    nextWeek.setDate(today.getDate() + 7);

    const a1 = await prisma.appointment.create({ data: {
      patientId: patient1.id,
      doctorId: docCardio.id,
      date: tomorrow,
      time: '10:00',
      reason: 'Follow up on chest pain analysis',
      status: 'Confirmed'
    }});

    await prisma.appointment.create({ data: {
      patientId: patient2.id,
      doctorId: docGeneral.id,
      date: nextWeek,
      time: '14:00',
      reason: 'Annual check-up',
      status: 'Pending'
    }});

    // 7. Create Notifications
    console.log('Creating initial notifications...');
    await prisma.notification.create({ data: {
      userId: patient1.id,
      type: 'appointment_confirmed',
      message: `Your appointment with Dr. Rostova on ${tomorrow.toLocaleDateString()} at 10:00 is confirmed.`,
      linkedId: a1.id
    }});

    await prisma.notification.create({ data: {
      userId: patient2.id,
      type: 'query_replied',
      message: `Dr. Webb has replied to your query regarding 'Mild headache'.`,
      linkedId: q2.queryId,
      read: false
    }});

    console.log('\n✅ Seeding Complete!\n');
    console.log('---- PORTAL ACCESS (Password for all: password123) ----');
    console.log('Patient 1:  alice@example.com (Has queries & appointments)');
    console.log('Patient 2:  bob@example.com   (Has answered query)');
    console.log('Admin:      admin@medicore.ai  (Full analytics access)');
    console.log('Doctor:     dr.rostova@medicore.ai (Cardiology)');
    console.log('Doctor:     dr.webb@medicore.ai    (General Practice)');
    console.log('Reception:  sarah@medicore.ai');
    console.log('-------------------------------------------------------\n');

    process.exit(0);
  } catch (err) {
    console.error('❌ Seeding Error:', err);
    process.exit(1);
  }
}

seed();
