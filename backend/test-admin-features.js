// Test Admin Features API
import axios from 'axios';
import dotenv from 'dotenv';

dotenv.config();

const BASE_URL = 'http://localhost:5000/api';
const ADMIN_EMAIL = 'admin@tutorg.com';
const ADMIN_PASS = 'admin123';

async function testAdminFeatures() {
    console.log('🧪 Testing Admin Features...\n');

    try {
        // 1. Login as Admin
        console.log('1. Logging in as Admin...');
        const loginRes = await axios.post(`${BASE_URL}/auth/login`, {
            email: ADMIN_EMAIL,
            password: ADMIN_PASS
        });
        const token = loginRes.data.token;
        console.log('✅ Admin Logged In');

        const headers = { Authorization: `Bearer ${token}` };

        // 2. Create a Test Student
        console.log('\n2. Creating Test Student...');
        const testStudentEmail = `test.student.${Date.now()}@test.com`;
        try {
            const createRes = await axios.post(`${BASE_URL}/admin/students`, {
                email: testStudentEmail,
                password: 'password123',
                full_name: 'Test Student Auto'
            }, { headers });
            console.log('✅ Student Created:', createRes.data.student.email);
        } catch (err) {
            console.error('❌ Create Student Failed:', err.response ? err.response.data : err.message);
        }

        // 3. List Students
        console.log('\n3. Listing Students...');
        const listRes = await axios.get(`${BASE_URL}/admin/students`, { headers });
        console.log(`✅ Found ${listRes.data.students.length} students`);

        // Check if our new student is in the list
        const found = listRes.data.students.find(s => s.email === testStudentEmail);
        if (found) {
            console.log('✅ Verified: New student appears in the list');
        } else {
            console.error('❌ Verification Failed: New student NOT found in list');
        }

    } catch (err) {
        console.error('❌ Test Failed:', err.message);
    }
}

testAdminFeatures();
