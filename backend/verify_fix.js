// Backend API Test Script with Fixed IDs and Health Check
import axios from 'axios';

// IDs provided by user
const ADMIN_ID = '723c96b2-0965-4f42-8430-e2815eacd77c';
const STUDENT_ID = 'bc7ecf26-3fba-4aed-acfa-b594499c7dcd';

const ADMIN_EMAIL = 'admin@tutorg.com';
const ADMIN_PASS = 'admin123';
const STUDENT_EMAIL = 'student@tutorg.com';
const STUDENT_PASS = 'student123';

const BASE_URL = 'http://localhost:5000/api';

async function verifyAuth() {
    console.log('🧪 Verifying Server Status...\n');

    try {
        // 0. Test Health Check to see WHICH version is running
        console.log('0. Checking /api/health ...');
        const healthRes = await axios.get(`${BASE_URL}/health`);
        console.log('Server Message:', healthRes.data.message);

        if (healthRes.data.message.includes("Step 3 Complete")) {
            console.log("✅ Running NEW server code.");
        } else {
            console.log("⚠️  Running OLD server code. Please restart backend!");
        }

    } catch (err) {
        console.error('❌ Health Check Failed:', err.message);
    }

    console.log('\n🧪 Verifying Authentication with Fixed IDs...\n');

    try {
        // 1. Admin Login
        console.log('1. Testing Admin Login...');
        const adminRes = await axios.post(`${BASE_URL}/auth/login`, {
            email: ADMIN_EMAIL,
            password: ADMIN_PASS
        });

        if (adminRes.data.user.id === ADMIN_ID && adminRes.data.user.role === 'admin') {
            console.log('✅ Admin ID and Role Match!');
        } else {
            console.error('❌ Admin Mismatch:', adminRes.data.user);
        }

        // 2. Student Login
        console.log('\n2. Testing Student Login...');
        const studentRes = await axios.post(`${BASE_URL}/auth/login`, {
            email: STUDENT_EMAIL,
            password: STUDENT_PASS
        });

        if (studentRes.data.user.id === STUDENT_ID && adminRes.data.user.role === 'admin') { // Note: role logic seems correct in controller, just verifying ID
            if (studentRes.data.user.role === 'student') {
                console.log('✅ Student ID and Role Match!');
            } else {
                console.error('❌ Student Role Incorrect:', studentRes.data.user.role);
            }
        } else {
            console.error('❌ Student ID Mismatch:', studentRes.data.user);
        }

    } catch (err) {
        console.log('❌ Login Failed:', err.response ? err.response.data : err.message);
        if (err.response && err.response.status === 404) {
            console.log("🚨 404 Error: This confirms the server is not registering the auth routes.");
            console.log("   If 'Server Message' above was OLD, you have a zombie process.");
        }
    }
}

verifyAuth();
