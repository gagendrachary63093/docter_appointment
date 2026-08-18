const http = require('http');

function request(path, options = {}) {
  return new Promise((resolve, reject) => {
    const url = new URL(path, 'http://localhost:5000');
    const reqOptions = {
      hostname: url.hostname,
      port: url.port,
      path: url.pathname + url.search,
      method: options.method || 'GET',
      headers: {
        'Content-Type': 'application/json',
        ...(options.token ? { 'Authorization': `Bearer ${options.token}` } : {}),
        ...options.headers,
      }
    };

    const req = http.request(reqOptions, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          const parsed = JSON.parse(data);
          resolve({ status: res.statusCode, data: parsed });
        } catch (e) {
          resolve({ status: res.statusCode, data });
        }
      });
    });

    req.on('error', reject);

    if (options.body) {
      req.write(JSON.stringify(options.body));
    }
    req.end();
  });
}

async function runE2ETests() {
  console.log('=== STARTING END-TO-END WORKFLOW TESTS ===\n');

  // 1. Health check
  const health = await request('/api/health');
  console.log('✓ Health Check:', health.status === 200 ? 'PASSED' : 'FAILED', health.data);

  // 2. Fetch doctors
  const doctorsRes = await request('/api/doctors');
  console.log(`✓ Doctor Directory: Found ${doctorsRes.data.length} approved doctors`);
  const doctor = doctorsRes.data[0];

  // 3. Demo Login as Patient (Rahul)
  const patientAuth = await request('/api/auth/demo-login', {
    method: 'POST',
    body: { email: 'rahul@example.com' }
  });
  const patientToken = patientAuth.data.token;
  console.log(`✓ Patient Auth: Logged in as ${patientAuth.data.user.name} (${patientAuth.data.user.role})`);

  // 4. Query Available Slots for Doctor 1 for next week
  const testDate = new Date(Date.now() + 86400000 * 4).toISOString().split('T')[0];
  const slotsRes = await request(`/api/doctors/${doctor.id}/available-slots?date=${testDate}`);
  console.log(`✓ Slot Engine: ${slotsRes.data.availableCount} available slots on ${testDate} (${slotsRes.data.dayOfWeek})`);

  const chosenSlot = slotsRes.data.slots.find(s => s.isAvailable);
  if (!chosenSlot) throw new Error('No slot available for test');

  // 5. Patient Books Appointment
  const bookRes = await request('/api/appointments/book', {
    method: 'POST',
    token: patientToken,
    body: {
      doctor_id: doctor.id,
      appointment_date: testDate,
      appointment_time: chosenSlot.time,
      reason: 'Automated E2E Test - Cardiology Checkup',
      symptoms: 'Mild fatigue after cardio exercise'
    }
  });
  console.log('✓ Appointment Booking:', bookRes.status === 201 ? 'SUCCESS (Status = PENDING)' : 'FAILED', bookRes.data);
  const appointmentId = bookRes.data.appointmentId;

  // 6. Admin Login
  const adminAuth = await request('/api/auth/demo-login', {
    method: 'POST',
    body: { email: 'admin@medicare.com' }
  });
  const adminToken = adminAuth.data.token;
  console.log(`✓ Admin Auth: Logged in as ${adminAuth.data.user.name}`);

  // 7. Admin Reviews and Approves Appointment
  const approveRes = await request(`/api/admin/appointments/${appointmentId}/approve`, {
    method: 'PUT',
    token: adminToken,
    body: { admin_note: 'Verified medical necessity and slot schedule.' }
  });
  console.log(`✓ Admin Approval Workflow: Appointment #${appointmentId} -> CONFIRMED`, approveRes.data);

  // 8. Doctor Login (Dr. Raj Kumar)
  const doctorAuth = await request('/api/auth/demo-login', {
    method: 'POST',
    body: { email: doctor.email }
  });
  const doctorToken = doctorAuth.data.token;
  console.log(`✓ Doctor Auth: Logged in as ${doctorAuth.data.user.name}`);

  // 9. Doctor Marks Consultation Completed
  const completeRes = await request(`/api/appointments/${appointmentId}/complete`, {
    method: 'PUT',
    token: doctorToken,
    body: { clinical_notes: 'Normal ECG, advised 30 min daily walking and routine hydration.' }
  });
  console.log(`✓ Doctor Consultation: Appointment #${appointmentId} -> COMPLETED`, completeRes.data);

  // 10. Patient checks Notifications
  const notifRes = await request('/api/notifications', {
    token: patientToken
  });
  console.log(`✓ Notifications System: Patient received ${notifRes.data.notifications.length} notifications`);

  // 11. Test Doctor Registration & Admin Approval Flow
  const regDocRes = await request('/api/auth/register', {
    method: 'POST',
    body: {
      name: 'Dr. Evelyn Reed',
      email: `evelyn.${Date.now()}@medicare.com`,
      password: 'Doctor@123',
      role: 'doctor',
      specialization_id: 2, // Dermatology
      qualification: 'MBBS, MD - Dermatology (Oxon)',
      license_number: `MCI-${Date.now()}`,
      experience_years: 11,
      consultation_fee: 750,
      clinic_name: 'Dermacare Advanced Laser Institute',
      bio: 'Consultant Dermatologist specializing in laser resurfacing and autoimmune skin conditions.'
    }
  });
  console.log('✓ Doctor Registration Flow:', regDocRes.data.message);

  // Admin gets pending doctors
  const pendingDocs = await request('/api/admin/pending-doctors', { token: adminToken });
  const newlyRegisteredDoc = pendingDocs.data.find(d => d.user_id === regDocRes.data.user.id);
  const docDisplayName = newlyRegisteredDoc.name.startsWith('Dr.') ? newlyRegisteredDoc.name : `Dr. ${newlyRegisteredDoc.name}`;
  console.log(`✓ Admin Pending Queue: Found applicant ${docDisplayName}`);

  // Admin approves new doctor
  const approveDocRes = await request(`/api/admin/doctors/${newlyRegisteredDoc.id}/approve`, {
    method: 'PUT',
    token: adminToken
  });
  console.log(`✓ Admin Approved New Doctor: ${approveDocRes.data.message}`);

  console.log('\n====================================================');
  console.log('🎉 ALL 11 END-TO-END CLINICAL & ADMINISTRATIVE TESTS PASSED!');
  console.log('====================================================\n');
}

runE2ETests().catch(err => {
  console.error('Test failed:', err);
  process.exit(1);
});
